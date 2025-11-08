const apiBase = 'http://localhost:4000';

document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const gmail = document.getElementById('gmail').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    const res = await fetch(${apiBase}/auth/register, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ gmail, password, role })
    });
    const data = await res.json();
    alert('Registered successfully! ' + (data.host_id ? 'Host ID: ' + data.host_id : ''));
});

document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const gmail = document.getElementById('gmail').value;
    const password = document.getElementById('password').value;

    const res = await fetch(${apiBase}/auth/login, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ gmail, password })
    });
    const data = await res.json();
    if(data.success){
        if(data.user.role === 'host'){
            window.location.href = 'host-dashboard.html?host_id=' + data.user.host_id;
        } else {
            window.location.href = 'worker-dashboard.html?worker_id=' + data.user.id;
        }
    } else {
        alert(data.error);
    }
});