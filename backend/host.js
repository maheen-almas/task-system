const express = require('express');
const router = express.Router();
const db = require('./db');

// View all pending requests
router.get('/requests/:host_id', (req, res) => {
    const host_id = req.params.host_id;
    db.query('SELECT r.id, u.gmail, r.status FROM requests r JOIN users u ON r.worker_id = u.id WHERE r.host_id = ?',
        [host_id], (err, results) => {
            if(err) return res.status(500).send(err);
            res.send(results);
        });
});

// Accept/Reject request
router.post('/requests/:id', (req, res) => {
    const requestId = req.params.id;
    const { action } = req.body; // accepted or rejected
    db.query('UPDATE requests SET status = ? WHERE id = ?', [action, requestId], (err, result) => {
        if(err) return res.status(500).send(err);
        res.send({ success: true });
    });
});

// Assign task to worker
router.post('/assign-task', (req, res) => {
    const { host_id, worker_id, message } = req.body;
    db.query('INSERT INTO tasks (host_id, worker_id, message) VALUES (?, ?, ?)', [host_id, worker_id, message],
        (err, result) => {
            if(err) return res.status(500).send(err);
            res.send({ success: true });
        });
});

// Get all tasks from workers
router.get('/tasks/:host_id', (req, res) => {
    const host_id = req.params.host_id;
    db.query('SELECT * FROM tasks WHERE host_id = ?', [host_id], (err, result) => {
        if(err) return res.status(500).send(err);
        res.send(result);
    });
});

module.exports = router;