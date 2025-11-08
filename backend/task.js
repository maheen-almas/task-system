const express = require('express');
const router = express.Router();
const db = require('./db');

// Assign a new task to a worker
router.post('/assign', (req, res) => {
    const { host_id, worker_id, message } = req.body;

    db.query(
        'INSERT INTO tasks (host_id, worker_id, message) VALUES (?, ?, ?)',
        [host_id, worker_id, message],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.send({ success: true, task_id: result.insertId });
        }
    );
});

// Get all tasks for a host
router.get('/host/:host_id', (req, res) => {
    const host_id = req.params.host_id;

    db.query(
        'SELECT t.id, t.worker_id, u.gmail AS worker_gmail, t.message, t.response FROM tasks t JOIN users u ON t.worker_id = u.id WHERE t.host_id = ?',
        [host_id],
        (err, results) => {
            if (err) return res.status(500).send(err);
            res.send(results);
        }
    );
});

// Get all tasks assigned to a worker
router.get('/worker/:worker_id', (req, res) => {
    const worker_id = req.params.worker_id;

    db.query(
        'SELECT * FROM tasks WHERE worker_id = ?',
        [worker_id],
        (err, results) => {
            if (err) return res.status(500).send(err);
            res.send(results);
        }
    );
});

// Worker submits response table
router.post('/submit-response', (req, res) => {
    const { task_id, response } = req.body;

    db.query(
        'UPDATE tasks SET response = ? WHERE id = ?',
        [JSON.stringify(response), task_id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.send({ success: true });
        }
    );
});

module.exports = router;