const express = require('express');
const router = express.Router();
const db = require('./db');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

router.post('/register', async (req, res) => {
    const { gmail, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    let host_id = null;
    if(role === 'host') {
        host_id = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit host ID
    }
    const ip_address = req.ip || '127.0.0.1';
    db.query('INSERT INTO users (gmail, password, role, host_id, ip_address) VALUES (?, ?, ?, ?, ?)',
        [gmail, hashedPassword, role, host_id, ip_address],
        (err, result) => {
            if(err) return res.status(500).send(err);
            res.send({ success: true, host_id });
        });
});

router.post('/login', (req, res) => {
    const { gmail, password } = req.body;
    db.query('SELECT * FROM users WHERE gmail = ?', [gmail], async (err, results) => {
        if(err) return res.status(500).send(err);
        if(results.length === 0) return res.status(400).send({ error: 'User not found' });

        const user = results[0];
        const match = await bcrypt.compare(password, user.password);
        if(!match) return res.status(400).send({ error: 'Incorrect password' });

        res.send({ success: true, user });
    });
});

module.exports = router;