# Padel Tournament Auto-Responder Bot

## Project Overview

WhatsApp bot that monitors a group chat for padel tournament announcements and automatically replies with the user's name to register interest.

## Architecture

```
padel-bot/
├── src/
│   ├── index.ts              # Entry point, WhatsApp client init
│   ├── messageHandler.ts     # Message detection logic
│   ├── config.ts             # Configuration (group ID, trigger patterns, response)
│   └── types.ts              # TypeScript interfaces
├── .wwebjs_auth/             # WhatsApp session data (gitignored)
├── package.json
├── tsconfig.json
├── .env                      # Environment variables (gitignored)
├── .env.example
└── README.md
```

## Stack

| Component | Choice | Rationale |
|-----------|--------|-----------|
| Runtime | Node.js 20+ | Required for whatsapp-web.js |
| Language | TypeScript | Type safety, better DX |
| WhatsApp | whatsapp-web.js | Free, works with personal accounts, no Meta verification |
| Session | LocalAuth | Persistent login via local file storage |

## Core Logic

### Message Detection

Trigger conditions (ALL must match):
1. Message is from target group (configured group ID)
2. Message contains padel keyword
3. Message contains tournament/event keywords
4. Message contains call-to-action (join/sign up/text here)

### Example Trigger Message

```
🎉 AMERICANO TOURNAMENT! 🎾
Hey everyone! 👋
This Thursday, join us at Good Story Club for a fun and friendly Americano Tournament! 😄
Meet new people, play short matches, and switch partners every round — it's all about good vibes, laughter, and great games! 💪✨
📅 Thursday, 22th of January 
⏰ Starts at 4:00 PM
✅ All Players Confirmed!
Don't miss out — text here to join and be part of the fun! 🏆
Let's make it a great day of padel, smiles, and friendly competition! 💥
```

### Trigger Patterns

```typescript
const PADEL_PATTERNS = [
  /padel/i,
  /paddle/i
];

const TOURNAMENT_PATTERNS = [
  /tournament/i,
  /americano/i,
  /competition/i,
  /event/i
];

const CALL_TO_ACTION_PATTERNS = [
  /join/i,
  /sign up/i,
  /text here/i,
  /register/i,
  /let me know/i,
  /who('s| is) in/i
];
```

Detection logic: message must match at least one pattern from EACH category (PADEL + TOURNAMENT + CALL_TO_ACTION).

### Auto-Response

When triggered:
1. Wait 8 seconds (fixed delay, appears natural)
2. Reply with configured name (e.g., "Lukas")
3. Log the action

## Configuration (.env)

```
WHATSAPP_GROUP_ID=          # Target group JID (e.g., 123456789@g.us)
RESPONSE_NAME=Lukas         # Name to reply with
RESPONSE_DELAY_MS=8000      # Delay before response (8 seconds)
DRY_RUN=false               # If true, log but don't send
```

## Setup Steps

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and configure
3. Run `npm run dev`
4. Scan QR code with WhatsApp (first run only)
5. Find group ID by logging incoming messages
6. Test in test group before going live

## Testing

### Create Test Group

1. Open WhatsApp
2. Create new group called "Padel Bot Test"
3. Add one friend (or create with friend, then they leave)
4. You now have a safe testing environment

### Testing Sequence

```
Phase 1: Discovery (DRY_RUN=true, no group ID set)
─────────────────────────────────────────────────
1. Start bot: npm run dev
2. Scan QR code
3. Send any message in test group
4. Copy group ID from console logs
5. Paste ID into .env WHATSAPP_GROUP_ID

Phase 2: Detection Testing (DRY_RUN=true)
─────────────────────────────────────────────────
1. Restart bot with group ID configured
2. Send test messages in test group:

   SHOULD TRIGGER:
   ✓ "Padel tournament this Saturday, text here to join!"
   ✓ "Americano event at the club, join us!"
   ✓ "🎾 PADEL COMPETITION! Sign up below"
   ✓ [paste the real example message from above]

   SHOULD NOT TRIGGER:
   ✗ "Anyone want to play padel tomorrow?"
   ✗ "Great tournament yesterday!"
   ✗ "Join us for dinner"
   ✗ "Padel shoes for sale"

3. Check console: should see "[WOULD RESPOND]" for triggers only

Phase 3: Live Testing (DRY_RUN=false)
─────────────────────────────────────────────────
1. Set DRY_RUN=false in .env
2. Restart bot
3. Send trigger message in test group
4. Verify bot responds with your name after 8 seconds

Phase 4: Production
─────────────────────────────────────────────────
1. Get real padel group ID (send message, check logs)
2. Update WHATSAPP_GROUP_ID in .env
3. Restart bot
4. Bot now monitors real group
```

### Test Messages Copy-Paste

```
# Test 1 - Should trigger
🎾 PADEL TOURNAMENT 🎾
Join us this weekend for an Americano!
Text here to sign up!

# Test 2 - Should trigger  
Hey everyone, padel competition next Friday.
Let me know if you want to join!

# Test 3 - Should NOT trigger (no call to action)
Great padel tournament yesterday, thanks everyone!

# Test 4 - Should NOT trigger (no padel keyword)
Tennis tournament this Saturday, sign up now!

# Test 5 - Should NOT trigger (casual chat)
Who wants to play padel tomorrow afternoon?
```

## Key Implementation Notes

### Finding Group ID

On first run, log all incoming messages to identify the group JID:

```typescript
client.on('message', msg => {
  if (msg.from.endsWith('@g.us')) {
    console.log(`Group: ${msg.from} | Message: ${msg.body}`);
  }
});
```

### Session Persistence

Use LocalAuth strategy to avoid re-scanning QR:

```typescript
const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true }
});
```

### Error Handling

- Reconnect on disconnect
- Log all errors to file
- Graceful shutdown on SIGINT

## Dependencies

```json
{
  "dependencies": {
    "whatsapp-web.js": "^1.26.0",
    "qrcode-terminal": "^0.12.0",
    "dotenv": "^16.4.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "tsx": "^4.0.0"
  }
}
```

## Commands

```bash
npm run dev      # Development with hot reload (tsx watch)
npm run build    # Compile TypeScript
npm start        # Run compiled JS in production
```

## Potential Enhancements (Not MVP)

- Web dashboard (React/Vite) for configuration
- Multiple group support
- Time-based activation (only respond during certain hours)
- Duplicate detection (don't respond to same tournament twice)
- Notification when triggered (email/Telegram)

## Risks and Mitigations

| Risk | Mitigation |
|------|------------|
| WhatsApp ban | Use realistic delays, don't spam, personal use only |
| Session expiry | LocalAuth persists session, re-scan if needed |
| Puppeteer crashes | Process manager (pm2) for auto-restart |
| False positives | Strict pattern matching, DRY_RUN testing |

## Claude Code Instructions

When implementing:
1. Start with minimal working version (just detection + logging)
2. Add response capability after detection is verified
3. Use strict TypeScript (no `any`)
4. Handle all async errors
5. Log extensively during development
