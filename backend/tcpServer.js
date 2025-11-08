const { Server } = require('socket.io');

let io = null;

function init(server) {
    io = new Server(server, {
        cors: { origin: "*" }
    });

    io.on('connection', (socket) => {
        console.log('New connection:', socket.id);

        socket.on('join', ({ room }) => {
            socket.join(room);
            console.log('${socket.id} joined room ${room}');
        });

        socket.on('send-task', (data) => {
            io.to(data.host_id).emit('new-task', data);
            console.log('Task sent from host to worker:', data);
        });

        socket.on('task-response', (data) => {
            io.to(data.host_id).emit('task-response', data);
            console.log('Worker response sent to host:', data);
        });

        socket.on('disconnect', () => {
            console.log('Socket disconnected: ${socket.id}');
        });
    });
}

module.exports = { init, io };