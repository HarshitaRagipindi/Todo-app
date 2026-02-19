// State
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// DOM Elements
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompleted');
const themeToggle = document.getElementById('themeToggle');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const progressPercent = document.getElementById('progressPercent');
const totalTodos = document.getElementById('totalTodos');
const activeTodos = document.getElementById('activeTodos');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    renderTodos();
    updateStats();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderTodos();
        });
    });
    
    clearCompletedBtn.addEventListener('click', clearCompleted);
    themeToggle.addEventListener('click', toggleTheme);
}

// Add Todo
function addTodo() {
    const text = todoInput.value.trim();
    
    if (!text) {
        alert('Please enter a task!');
        return;
    }
    
    const todo = {
        id: generateId(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(todo);
    saveTodos();
    renderTodos();
    updateStats();
    todoInput.value = '';
}

// Render Todos
function renderTodos() {
    const filtered = getFilteredTodos();
    
    if (filtered.length === 0) {
        todoList.innerHTML = '';
        emptyState.classList.add('show');
        return;
    }
    
    emptyState.classList.remove('show');
    
    todoList.innerHTML = filtered.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} 
                   onchange="toggleTodo('${todo.id}')">
            <span class="todo-text">${todo.text}</span>
            <div class="todo-actions">
                <button class="btn-action btn-edit" onclick="editTodo('${todo.id}')" title="Edit">✏️</button>
                <button class="btn-action btn-delete" onclick="deleteTodo('${todo.id}')" title="Delete">🗑️</button>
            </div>
        </li>
    `).join('');
}

// Toggle Todo
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// Edit Todo
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    const todoItem = document.querySelector(`[data-id="${id}"]`);
    todoItem.classList.add('editing');
    
    todoItem.innerHTML = `
        <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} disabled>
        <input type="text" class="edit-input" value="${todo.text}" id="edit-${id}">
        <div class="edit-actions">
            <button class="btn-save" onclick="saveEdit('${id}')">Save</button>
            <button class="btn-cancel" onclick="cancelEdit('${id}')">Cancel</button>
        </div>
    `;
    
    document.getElementById(`edit-${id}`).focus();
    document.getElementById(`edit-${id}`).select();
}

// Save Edit
function saveEdit(id) {
    const input = document.getElementById(`edit-${id}`);
    const newText = input.value.trim();
    
    if (!newText) {
        alert('Task cannot be empty!');
        return;
    }
    
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.text = newText;
        saveTodos();
        renderTodos();
    }
}

// Cancel Edit
function cancelEdit(id) {
    renderTodos();
}

// Delete Todo
function deleteTodo(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// Clear Completed
function clearCompleted() {
    const completedCount = todos.filter(t => t.completed).length;
    
    if (completedCount === 0) {
        alert('No completed tasks to clear!');
        return;
    }
    
    if (confirm(`Delete ${completedCount} completed task(s)?`)) {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// Get Filtered Todos
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(t => !t.completed);
        case 'completed':
            return todos.filter(t => t.completed);
        default:
            return todos;
    }
}

// Update Stats
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const active = total - completed;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${completed} of ${total} completed`;
    progressPercent.textContent = `${percentage}%`;
    totalTodos.textContent = `${total} total task${total !== 1 ? 's' : ''}`;
    activeTodos.textContent = `${active} active`;
}

// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('todoTheme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('todoTheme');
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
}

// Utility Functions
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function generateId() {
    return 'todo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}
