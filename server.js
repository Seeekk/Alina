const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const db = new sqlite3.Database('./season.db');

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Создаем таблицы, если ещё не созданы
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    email TEXT,
    password TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    date TEXT,
    message TEXT
  )`);
});

// Раньше было:
// app.use(express.static(path.join(__dirname, 'public')));
// Меняем на:
app.use(express.static(path.join(__dirname, 'frodmi2')));

// Роут для регистрации
app.post('/register', (req, res) => {
  const { username, email, password } = req.body;
  const stmt = db.prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
  stmt.run(username, email, password, function(err){
    if(err){
      if(err.message.includes('UNIQUE')) {
        res.status(400).json({ error: "Имя пользователя уже занято" });
      } else {
        res.status(500).json({ error: "Ошибка сервера" });
      }
    } else {
      res.json({ success: true });
    }
  });
  stmt.finalize();
});

// Роут для входа
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get("SELECT * FROM users WHERE username=? AND password=?", [username, password], (err, row) => {
    if(err) return res.status(500).json({ error: "Ошибка сервера" });
    if(row) res.json({ success: true });
    else res.status(401).json({ error: "Неверное имя пользователя или пароль" });
  });
});

// Роут для бронирования
app.post('/booking', (req, res) => {
  const { name, email, date, message } = req.body;
  const stmt = db.prepare("INSERT INTO bookings (name, email, date, message) VALUES (?, ?, ?, ?)");
  stmt.run(name, email, date, message, function(err){
    if(err) res.status(500).json({ error: "Ошибка сервера" });
    else res.json({ success: true });
  });
  stmt.finalize();
});

app.listen(3000, () => {
  console.log("Server started on http://localhost:3000");
});
