// Variables globales
let currentUser = null;

// Función para alternar entre login y registro
function showRegisterSection() {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('register-section').classList.remove('hidden');
}

function showLoginSection() {
    document.getElementById('register-section').classList.add('hidden');
    document.getElementById('login-section').classList.remove('hidden');
}

// Función para verificar si hay un usuario logueado
function checkLoggedInUser() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if (user) {
        currentUser = user;
        updateUIForLoggedInUser();
    }
    return user;
}

// Función para actualizar la interfaz cuando hay un usuario logueado
function updateUIForLoggedInUser() {
    const adminLinks = document.querySelectorAll('#admin-link');
    const logoutLinks = document.querySelectorAll('#logout-link');
    
    if (adminLinks.length > 0) {
        adminLinks.forEach(link => link.classList.remove('hidden'));
    }
    
    if (logoutLinks.length > 0) {
        logoutLinks.forEach(link => link.classList.remove('hidden'));
    }
}

// Función para manejar el login
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username && u.password === password);
    
    const messageDiv = document.getElementById('login-message');
    
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        // Redirigir a la página de administración
        window.location.href = 'Pagina de administracion.html';
    } else {
        messageDiv.textContent = 'Usuario o contraseña incorrectos';
        messageDiv.className = 'message error';
    }
}

// Función para manejar el registro
function handleRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    const messageDiv = document.getElementById('register-message');
    
    // Validaciones
    if (password !== confirmPassword) {
        messageDiv.textContent = 'Las contraseñas no coinciden';
        messageDiv.className = 'message error';
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (users.find(u => u.username === username)) {
        messageDiv.textContent = 'El nombre de usuario ya existe';
        messageDiv.className = 'message error';
        return;
    }
    
    if (users.find(u => u.email === email)) {
        messageDiv.textContent = 'El correo electrónico ya está registrado';
        messageDiv.className = 'message error';
        return;
    }
    
    // Registrar nuevo usuario
    const newUser = { username, email, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    messageDiv.textContent = 'Usuario registrado exitosamente. Ahora puedes iniciar sesión.';
    messageDiv.className = 'message success';
    
    document.getElementById('register-form').reset();
    
    // Redirigir a la página de login después de 2 segundos
    setTimeout(() => {
        showLoginSection();
    }, 2000);
}

// Función para cerrar sesión
function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Inicialización cuando se carga la página para registro.html
document.addEventListener('DOMContentLoaded', function() {
    // Verificar si hay usuario logueado
    checkLoggedInUser();
    
    // Configurar eventos para formularios
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
});