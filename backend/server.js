const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

if (!process.env.JWT_SECRET) throw new Error('Set JWT_SECRET in the .env file');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: process.env.DB_PASSWORD || '',
  database: 'auth_db',
});

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).send('Username and password are required');
  const hashed = await bcrypt.hash(password, 10); // never store the plain password
  db.query('INSERT INTO users (username, password) VALUES (?, ?)', [username, hashed], (err) => {
    if (err?.code === 'ER_DUP_ENTRY') return res.status(409).send('Username already taken');
    if (err) return res.status(500).send('Database error');
    res.status(201).send('User registered');
  });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).send('Username and password are required');
  db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) return res.status(500).send('Database error');
    if (results.length === 0) return res.status(401).send('Invalid credentials');
    const match = await bcrypt.compare(password, results[0].password);
    if (!match) return res.status(401).send('Invalid credentials');
    const token = jwt.sign({ id: results[0].id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  });
});

// Middleware: allow the request only with a valid JWT
function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  const token = (header || '').replace(/^Bearer\s*/, ''); // accept "Bearer <token>"
  if (!token) return res.status(403).send('Token required');
  jwt.verify(token, process.env.JWT_SECRET, (err, data) => {
    if (err) return res.status(403).send('Invalid token');
    req.userId = data.id;
    next();
  });
}

app.get('/protected', verifyToken, (req, res) => res.send('This is a protected route'));

// Task: protected profile update
app.put('/update-profile', verifyToken, (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).send('Name and email are required');
  // The id comes from the token, so users can only change their own row
  db.query('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, req.userId], (err) => {
    if (err) return res.status(500).send('Database error');
    res.send('Profile updated');
  });
});

app.listen(5000, () => console.log('Backend running on port 5000'));
