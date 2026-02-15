import 'dotenv/config';
import { Client, LocalAuth, Message } from 'whatsapp-web.js';
// @ts-expect-error no types for qrcode-terminal
import qrcode from 'qrcode-terminal';
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'fs';
import { join } from 'path';

// Config
const GROUP_ID = process.env.WHATSAPP_GROUP_ID || '';
const RESPONSE_NAME = process.env.RESPONSE_NAME || 'Lukas';
const DELAY_MS = parseInt(process.env.RESPONSE_DELAY_MS || '8000', 10);
const DRY_RUN = process.env.DRY_RUN !== 'false';
const COOLDOWN_HOURS = parseInt(process.env.COOLDOWN_HOURS || '24', 10);
const COOLDOWN_FILE = join(process.cwd(), '.cooldown');

// Cooldown functions
function getCooldownRemaining(): number | null {
  if (!existsSync(COOLDOWN_FILE)) return null;
  const timestamp = parseInt(readFileSync(COOLDOWN_FILE, 'utf-8'), 10);
  const expiresAt = timestamp + COOLDOWN_HOURS * 60 * 60 * 1000;
  const remaining = expiresAt - Date.now();
  return remaining > 0 ? remaining : null;
}

function setCooldown(): void {
  writeFileSync(COOLDOWN_FILE, Date.now().toString());
}

function resetCooldown(): void {
  if (existsSync(COOLDOWN_FILE)) {
    unlinkSync(COOLDOWN_FILE);
  }
  console.log(`[COOLDOWN] Reset manually - ready to respond`);
}

function logCooldownStatus(): void {
  const remaining = getCooldownRemaining();
  if (remaining) {
    const hours = (remaining / (60 * 60 * 1000)).toFixed(1);
    console.log(`[COOLDOWN] Active, ${hours} hours remaining (press 'r' to reset)`);
  } else {
    console.log(`[COOLDOWN] Inactive, ready to respond`);
  }
}

// Trigger patterns - message must match at least one from EACH category
const PADEL_PATTERNS = [/padel/i, /paddle/i];
const TOURNAMENT_PATTERNS = [/tournament/i, /americano/i, /competition/i, /event/i];
const CALL_TO_ACTION_PATTERNS = [/join/i, /sign up/i, /text here/i, /register/i, /let me know/i, /who('s| is) in/i];

function shouldTrigger(body: string): boolean {
  const hasPadel = PADEL_PATTERNS.some(p => p.test(body));
  const hasTournament = TOURNAMENT_PATTERNS.some(p => p.test(body));
  const hasCallToAction = CALL_TO_ACTION_PATTERNS.some(p => p.test(body));
  console.log(`[DEBUG] Pattern match: padel=${hasPadel}, tournament=${hasTournament}, callToAction=${hasCallToAction}`);
  return hasPadel && hasTournament && hasCallToAction;
}

// Check if a line is an empty slot: exactly "🎾" with optional trailing whitespace
function isEmptySlot(line: string): boolean {
  return /^🎾\s*$/.test(line);
}

type SlotAction = 'filled_slot' | 'added_to_waitlist' | 'created_waitlist';

// Modify message to add name - either fill empty slot or add to/create waitlist
function addNameToMessage(body: string, name: string): { message: string; action: SlotAction } {
  const lines = body.split('\n');

  // Try to fill first empty slot
  let filled = false;
  const modifiedLines = lines.map(line => {
    if (!filled && isEmptySlot(line)) {
      filled = true;
      return `🎾 ${name} 👋`;
    }
    return line;
  });

  if (filled) {
    return { message: modifiedLines.join('\n'), action: 'filled_slot' };
  }

  // No empty slots - check for existing waitlist
  const hasWaitlist = body.includes('▪️Wait list');

  if (hasWaitlist) {
    // Append to existing waitlist
    return { message: `${body}\n🎾 ${name} `, action: 'added_to_waitlist' };
  } else {
    // Create waitlist and add name
    return { message: `${body}\n▪️Wait list\n🎾 ${name} `, action: 'created_waitlist' };
  }
}

async function handleMessage(msg: Message): Promise<void> {
  // Log all group messages to help find group ID
  const groupId = msg.from.endsWith('@g.us') ? msg.from : msg.to.endsWith('@g.us') ? msg.to : null;
  if (groupId) {
    console.log(`[GROUP] ${groupId}: ${msg.body.slice(0, 100)}...`);
  }

  // Skip own messages
  if (msg.fromMe) {
    console.log(`[DEBUG] Skipped: own message`);
    return;
  }

  // Filter: only target group
  if (GROUP_ID && msg.from !== GROUP_ID) {
    console.log(`[DEBUG] Skipped: wrong group (expected ${GROUP_ID}, got ${msg.from})`);
    return;
  }

  // Check trigger
  if (!shouldTrigger(msg.body)) {
    console.log(`[DEBUG] Skipped: no trigger match`);
    return;
  }

  console.log(`[TRIGGER] Detected tournament announcement`);

  // Add name to message (fill slot or add to waitlist)
  const { message: modifiedMessage, action } = addNameToMessage(msg.body, RESPONSE_NAME);

  const actionLogs: Record<SlotAction, string> = {
    filled_slot: '[SLOT] Filled empty slot',
    added_to_waitlist: '[WAITLIST] Added to existing waitlist',
    created_waitlist: '[WAITLIST] Created waitlist and added name',
  };
  console.log(actionLogs[action]);

  // Check cooldown
  const remaining = getCooldownRemaining();
  if (remaining) {
    const hours = (remaining / (60 * 60 * 1000)).toFixed(1);
    console.log(`[COOLDOWN] Skipping, ${hours} hours remaining`);
    return;
  }

  if (DRY_RUN) {
    console.log(`[WOULD RESPOND] Modified message after ${DELAY_MS}ms`);
    return;
  }

  // Wait then respond with the full modified message
  await new Promise(resolve => setTimeout(resolve, DELAY_MS));
  await client.sendMessage(msg.from, modifiedMessage, { sendSeen: false });
  setCooldown();
  console.log(`[SENT] Responded with modified message`);
}

// Initialize client
const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true }
});

client.on('qr', (qr) => {
  console.log('Scan QR code to log in:');
  qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
  console.log('WhatsApp client ready!');
  console.log(`Config: GROUP_ID=${GROUP_ID || '(logging all)'}, DRY_RUN=${DRY_RUN}`);
});

client.on('message_create', (msg) => {
  handleMessage(msg).catch(err => console.error('[ERROR]', err));
});

client.on('disconnected', (reason) => {
  console.log('Disconnected:', reason);
  console.log('Attempting to reconnect...');
  client.initialize();
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await client.destroy();
  process.exit(0);
});

// Listen for 'r' keypress to reset cooldown
if (process.stdin.isTTY) {
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on('data', (key) => {
    if (key.toString() === 'r') {
      resetCooldown();
    } else if (key.toString() === '\u0003') {
      // Ctrl+C
      process.emit('SIGINT', 'SIGINT');
    }
  });
}

client.initialize();
console.log('Starting WhatsApp bot...');
logCooldownStatus();
