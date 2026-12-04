const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database Setup
const DB_FILE = process.env.DB_PATH || path.join(process.env.RAILWAY_VOLUME_MOUNT_PATH || '/data', 'campus_items.db');
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
const db = new sqlite3.Database(DB_FILE, (err) => {
    if (err) console.error(err.message);
    else console.log('Lost & Found Database Connected!');
});

// Table banayein
db.run(`CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    itemName TEXT NOT NULL,
    location TEXT NOT NULL,
    contact TEXT NOT NULL
)`);

// Saare items dekhein
app.get('/api/items', (req, res) => {
    db.all('SELECT * FROM items ORDER BY id DESC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Naya item add karein
app.post('/api/items', (req, res) => {
    const { type, itemName, location, contact } = req.body;
    db.run('INSERT INTO items (type, itemName, location, contact) VALUES (?, ?, ?, ?)',
        [type, itemName, location, contact],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, type, itemName, location, contact });
        });
});

// Item delete/resolve karein
app.delete('/api/items/:id', (req, res) => {
    db.run('DELETE FROM items WHERE id = ?', req.params.id, function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ deleted: this.changes });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});