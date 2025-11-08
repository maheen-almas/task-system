// Connect to backend and socket.io
const apiBase = 'http://localhost:4000';
const socket = io(apiBase);

// Get worker_id from URL
const urlParams = new URLSearchParams(window.location.search);
const worker_id = urlParams.get('worker_id');

// Elements
const hostInput = document.getElementById('hostIdInput');
const requestBtn = document.getElementById('requestBtn');
const tasksContainer = document.getElementById('tasksContainer');
const uploadInput = document.getElementById('uploadInput');
const tableContainer = document.getElementById('tableContainer');
const submitBtn = document.getElementById('submitBtn');

let currentTaskId = null;
let tableData = [];

// Join socket room after connecting to host
function joinHostRoom(host_id) {
    socket.emit('join', { room: host_id });
}

// Send request to host
requestBtn.addEventListener('click', async () => {
    const host_id = hostInput.value.trim();
    if(!host_id) return alert('Enter Host ID');

    await fetch(${apiBase}/worker/send-request, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ host_id, worker_id })
    });
    joinHostRoom(host_id);
    alert('Request sent to host!');
});

// Listen for new tasks from host
socket.on('new-task', (data) => {
    if(data.worker_id != worker_id) return;
    currentTaskId = data.id;
    displayTask(data.message);
});

// Display task message
function displayTask(message) {
    tasksContainer.innerHTML = <div class="message-box">Task: ${message}</div>;
    tableContainer.innerHTML = '';
}

// Handle file upload (CSV/JSON)
uploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if(!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        const text = event.target.result;
        if(file.name.endsWith('.csv')) {
            tableData = csvToJson(text);
        } else if(file.name.endsWith('.json')) {
            tableData = JSON.parse(text);
        } else {
            return alert('Unsupported file type');
        }
        displayUploadedTable(tableData);
    }
    reader.readAsText(file);
});

// Convert CSV to JSON
function csvToJson(csvText) {
    const lines = csvText.split('\n').filter(l => l.trim() !== '');
    const headers = lines[0].split(',');
    const data = lines.slice(1).map(line => {
        const values = line.split(',');
        const obj = {};
        headers.forEach((h,i) => obj[h.trim()] = values[i].trim());
        return obj;
    });
    return data;
}

// Display table in DOM
function displayUploadedTable(data) {
    tableContainer.innerHTML = '';
    if(!data || data.length === 0) return;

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

    tableContainer.appendChild(table);
}

// Perform selection & projection (attributes selection)
submitBtn.addEventListener('click', async () => {
    if(!currentTaskId) return alert('No task selected!');
    if(tableData.length === 0) return alert('No table uploaded!');

    const selectedColumns = Array.from(document.querySelectorAll('input[name="column"]:checked')).map(c => c.value);
    if(selectedColumns.length === 0) return alert('Select at least one attribute!');

    // Projection: keep only selected columns
    const projectedData = tableData.map(row => {
        const obj = {};
        selectedColumns.forEach(col => obj[col] = row[col]);
        return obj;
    });

    // Send response to backend
    await fetch(${apiBase}/worker/submit-response, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ task_id: currentTaskId, response: projectedData })
    });

    // Notify host in real-time
    const host_id = hostInput.value.trim();
    socket.emit('task-response', { host_id, worker_id, task_id: currentTaskId });

    alert('Response submitted!');
});