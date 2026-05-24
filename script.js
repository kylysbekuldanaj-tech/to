// LocalStorage-тан мәліметтерді алу немесе бос массив құру
let users = JSON.parse(localStorage.getItem('todo_users')) || [];
let currentUser = JSON.parse(localStorage.getItem('todo_current_user')) || null;
let tasks = JSON.parse(localStorage.getItem('todo_tasks')) || [];

// Күй (Режим): 'login' немесе 'register'
let authMode = 'login';

// Элементтерді алу
const authContainer = document.getElementById('auth-container');
const appContainer = document.getElementById('app-container');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const toggleAuthText = document.getElementById('toggle-auth-text');
const authMessage = document.getElementById('auth-message');

const userDisplayName = document.getElementById('user-display-name');
const userAvatar = document.getElementById('user-avatar');
const logoutBtn = document.getElementById('logout-btn');

const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const btnCancelInput = document.getElementById('btn-cancel-input');

// Бастапқы тексеріс: Пайдаланушы бұрын кірген бе?
if (currentUser) {
    showApp();
}

// Авторизация режимін ауыстыру (Кіру <-> Тіркелу)
toggleAuthText.addEventListener('click', () => {
    authMessage.textContent = '';
    if (authMode === 'login') {
        authMode = 'register';
        authTitle.textContent = 'Тіркелу';
        authSubmitBtn.textContent = 'Тіркелу';
        toggleAuthText.textContent = 'Аккаунтыңыз бар ма? Кіру';
    } else {
        authMode = 'login';
        authTitle.textContent = 'Жүйеге кіру';
        authSubmitBtn.textContent = 'Кіру';
        toggleAuthText.textContent = 'Аккаунтыңыз жоқ па? Тіркелу';
    }
});

// Логин / Регистрация формасын өңдеу
authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;

    if (authMode === 'register') {
        // Тіркелу логикасы
        const userExists = users.some(u => u.email === email);
        if (userExists) {
            authMessage.style.color = 'red';
            authMessage.textContent = 'Бұл email тіркеліп қойған!';
        } else {
            users.push({ email, password });
            localStorage.setItem('todo_users', JSON.stringify(users));
            authMessage.style.color = 'green';
            authMessage.textContent = 'Тіркелу сәтті өтті! Енді кіре аласыз.';
            // Автоматты түрде кіру режиміне ауыстыру
            setTimeout(() => toggleAuthText.click(), 1000);
        }
    } else {
        // Кіру логикасы
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            currentUser = user;
            localStorage.setItem('todo_current_user', JSON.stringify(currentUser));
            showApp();
        } else {
            authMessage.style.color = 'red';
            authMessage.textContent = 'Логин немесе пароль қате!';
        }
    }
    authForm.reset();
});

// Қолданба интерфейсін көрсету
function showApp() {
    authContainer.style.display = 'none';
    appContainer.style.display = 'flex';
    userDisplayName.textContent = currentUser.email;
    userAvatar.textContent = currentUser.email.charAt(0).toUpperCase();
    renderTasks();
}

// Жүйеден шығу (Logout)
logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('todo_current_user');
    currentUser = null;
    appContainer.style.display = 'none';
    authContainer.style.display = 'flex';
});

// ТАПСЫРМАЛАРМЕН ЖҰМЫС

// Тапсырмаларды экранға шығару
function renderTasks() {
    taskList.innerHTML = '';
    // Тек қазіргі жүйеге кіріп тұрған қолданушының тапсырмаларын сүзгілеу
    const userTasks = tasks.filter(t => t.userEmail === currentUser.email);

    userTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = task-item ${task.
completed ? 'completed' : ''};
        
        li.innerHTML = `
            <div class="task-left">
                <span class="checkbox-circle" onclick="toggleTask(${task.id})"></span>
                <div class="task-info">
                    <span class="task-text">${escapeHTML(task.text)}</span>
                    ${task.date ? <span class="task-date">📅 ${task.date}</span> : ''}
                </div>
            </div>
            <button class="delete-btn" onclick="deleteTask(${task.id})">❌</button>
        `;
        taskList.appendChild(li);
    });
}

// Жаңа тапсырма қосу
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const taskText = document.getElementById('task-text').value.trim();
    const taskDate = document.getElementById('task-date').value;

    if (!taskText) return;

    const newTask = {
        id: Date.now(),
        userEmail: currentUser.email,
        text: taskText,
        date: taskDate || null,
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    taskForm.reset();
});

// Тапсырманы орындалды қылу
window.toggleTask = function(id) {
    tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks();
    renderTasks();
};

// Тапсырманы өшіру
window.deleteTask = function(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
};

// Cancel батырмасы жұмысы
btnCancelInput.addEventListener('click', () => taskForm.reset());

// Мәліметтерді сақтау
function saveTasks() {
    localStorage.setItem('todo_tasks', JSON.stringify(tasks));
}

// Қауіпсіздік үшін мәтінді тазалау (XSS-тен қорғау)
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}