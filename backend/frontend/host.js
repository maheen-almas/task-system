// Connect to backend and socket.io
const apiBase = 'http://localhost:4000';
const socket = io(apiBase);

// Get host_id from URL query
const urlParams = new URLSearchParams(window.location.search);
const host_id = urlParams.get('host_id');

// Join host room for socket communication
socket.emit('join', { room: host_id });

// Elements
const requestTable = document.getElementById('requestsTable');
const tasksTable = document.getElementById('tasksTable');
const assignForm = document.getElementById('assignForm');
const workerSelect = document.getElementById('workerSelect');
const taskMessage = document.getElementById('taskMessage');
const chartContainer = document.getElementById('chartContainer');

// Fetch pending worker requests
async function fetchRequests() {
    const res = await fetch(${apiBase}/host/requests/${host_id});
    const requests = await res.json();

    requestTable.innerHTML = `
        <tr>
            <th>Worker Gmail</th>
            <th>Status</th>
            <th>Action</th>
        </tr>
    `;

    requests.forEach(req => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${req.gmail}</td>
            <td>${req.status}</td>
            <td>
                ${req.status === 'pending' ? `
                    <button onclick="handleRequest(${req.id}, 'accepted')">Accept</button>
                    <button onclick="handleRequest(${req.id}, 'rejected')">Reject</button>
                ` : ''}
            </td>
        `;
        requestTable.appendChild(tr);
    });

    // Update worker dropdown for task assignment
    workerSelect.innerHTML = '';
    requests.filter(r => r.status === 'accepted').forEach(r => {
        const option = document.createElement('option');
        option.value = r.id; // request id = worker id in our system
        option.textContent = r.gmail;
        workerSelect.appendChild(option);
    });
}

// Handle accept/reject request
async function handleRequest(requestId, action) {
    await fetch(${apiBase}/host/requests/${requestId}, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ action })
    });
    fetchRequests();
}

// Fetch tasks assigned to host
async function fetchTasks() {
    const res = await fetch(${apiBase}/host/tasks/${host_id});
    const tasks = await res.json();

    tasksTable.innerHTML = `
        <tr>
            <th>Worker ID</th>
            <th>Task Message</th>
            <th>Response</th>
        </tr>
    `;

    tasks.forEach(task => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${task.worker_id}</td>
            <td>${task.message}</td>
            <td>
                ${task.response ? <button onclick="viewResponse(${task.id})">View Table</button> : 'Pending'}
            </td>
        `;
        tasksTable.appendChild(tr);
    });
}

// Assign a task to a worker
assignForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const worker_id = workerSelect.value;
    const message = taskMessage.value;

    await fetch(${apiBase}/host/assign-task, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ host_id, worker_id, message })
    });

    // Send via socket for real-time
    socket.emit('send-task', { host_id, worker_id, message });
    taskMessage.value = '';
    fetchTasks();
});

// Receive task response in real-time
socket.on('task-response', (data) => {
    alert(Received response from worker ID ${data.worker_id});
    fetchTasks();
});

// View worker response table
function viewResponse(taskId) {
    fetch(${apiBase}/host/tasks/${host_id})
    .then(res => res.json())
    .then(tasks => {
        const task = tasks.find(t => t.id === taskId);
        if(task && task.response){
            const tableData = JSON.parse(task.response);
            displayTable(tableData);
        }
    });
}

// Display table in chart container
function displayTable(data) {
    chartContainer.innerHTML = '';
    if(!data || data.length === 0) {
        chartContainer.textContent = 'No data to display';
        return;
    }

    // Create table
    const table = document.createElement('table');
    const headers = Object.keys(data[0]);
    const thead = document.createElement('tr');
    headers.forEach(h => {
        const th = document.createElement('th');
        th.textContent = h;
        thead.appendChild(th);
    });
    table.appendChild(thead);

    data.forEach(row => {
        const tr = document.createElement('tr');
        headers.forEach(h => {
            const td = document.createElement('td');
            td.textContent = row[h];
            tr.appendChild(td);
        });
        table.appendChild(tr);
    });

    chartContainer.appendChild(table);
}

// Initial fetch
fetchRequests();
fetchTasks();