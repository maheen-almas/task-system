

// backend/server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const http = require('http');

const authRoutes = require('./auth');
const hostRoutes = require('./host');
const workerRoutes = require('./worker');
const taskRoutes = require('./task');
const { init: initTCPServer } = require('./tcpServer');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(bodyParser.json());

app.use('/auth', authRoutes);
app.use('/host', hostRoutes);
app.use('/worker', workerRoutes);
app.use('/task', taskRoutes);

initTCPServer(server);

const PORT = 4000;
server.listen(PORT, () => {
  console.log('Server running on port ' + PORT );  // <-- backticks
});