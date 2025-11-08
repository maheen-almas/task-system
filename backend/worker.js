const express = require('express');
const router = express.Router();
const db = require('./db');

// Send request to host
router.post('/send-request', (req, res) => {
    const { host_id, worker_id } = req.body;
    db.query('INSERT INTO requests (host_id, worker_id) VALUES (?, ?)', [host_id, worker_id], (err, result) => {
        if(err) return res.status(500).send(err);
        res.send({ success: true });
    });
});

// Get assigned tasks
router.get('/tasks/:worker_id', (req, res) => {
    const worker_id = req.params.worker_id;
    db.query('SELECT * FROM tasks WHERE worker_id = ?', [worker_id], (err, result) => {
        if(err) return res.status(500).send(err);
        res.send(result);
    });
});

// Submit response table
router.post('/submit-response', (req, res) => {
    const { task_id, response } = req.body;
    db.query('UPDATE tasks SET response = ? WHERE id = ?', [JSON.stringify(response), task_id], (err, result) => {
        if(err) return res.status(500).send(err);
        res.send({ success: true });
    });
});

module.exports = router;