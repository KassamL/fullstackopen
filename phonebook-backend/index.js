const express = require('express')
const morgan = require('morgan')
const app = express();

morgan.token('body', (req, res) => {
    return JSON.stringify(req.body);
});

app.use(express.json());

app.use(morgan(':method :url :status :response-time ms :body'))

let persons = [
    { 
      "id": "1",
      "name": "Arto Hellas", 
      "number": "040-123456"
    },
    { 
      "id": "2",
      "name": "Ada Lovelace", 
      "number": "39-44-5323523"
    },
    { 
      "id": "3",
      "name": "Dan Abramov", 
      "number": "12-43-234345"
    },
    { 
      "id": "4",
      "name": "Mary Poppendieck", 
      "number": "39-23-6423122"
    }
]

app.get('/', (req, res) => {
    res.send('Hello World');
});

app.listen(3001, () => {
    console.log('Server is running on port 3001');
});

app.delete('/api/persons/:id', (req, res) => {
    const id = req.params.id;
    persons = persons.filter(person => person.id !== id);
    res.status(204).end();
});

app.get('/api/persons', (req, res) => {
    res.json(persons);
});

app.get('/api/persons/:id', (req, res) => {
    const id = req.params.id;
    const person = persons.find(person => person.id === id);
    if (person) {
        res.json(person);
    } else {
        res.status(404).end();
    }
});

app.get('/info', (req, res) => {
    res.send(`<p>Phonebook has info for ${persons.length} people</p>
    <p>${new Date()}</p>`);
});

app.post('/api/persons', (req, res) => {
    const person = req.body;
    if (!person.name || !person.number) {
        return res.status(400).json({ error: 'name or number is missing' });
    }
    if (persons.find(p => p.name === person.name)) {
        return res.status(400).json({ error: 'name must be unique' });
    }
    person.id = Math.floor(Math.random() * 1000000).toString();
    persons.push(person);
    res.json(person);
});