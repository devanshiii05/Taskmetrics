const API_URL = 'http://localhost:3000';

// DOM elements
const taskInput = document.querySelector('.add-task-section input');
const addButton = document.querySelector('.add-task-section .btn-add');
const taskList = document.querySelector('.task-list');
const emptyMessage = document.querySelector('.empty-message');
const totalTasksEl = document.querySelector('#totalTasks');
const completedTasksEl = document.querySelector('#completedTasks');

let tasks = [];

// Initialize app
async function init() {
    await loadTasks();
    setupEventListeners();
}

// Event listeners
function setupEventListeners() {
    addButton.addEventListener('click', handleAddTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAddTask();
    });
}

// Load tasks from backend
async function loadTasks() {
    try {
        const response = await fetch(`${API_URL}/tasks`);
        const data = await response.json();
        console.log('Loaded tasks from backend:', data); // <- debug
        if (data.success) {
            tasks = data.tasks;
            console.log('Tasks array after load:', tasks); // <- debug
            renderTasks();
        }
    } catch (error) {
        console.error('Error loading tasks:', error);
        showError('Failed to load tasks. Make sure the server is running.');
    }
}


// Add new task
async function handleAddTask() {
    const taskText = taskInput.value.trim();
    if (!taskText) {
        showError('Please enter a task!');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ task: taskText })
        });

        const data = await response.json();

        if (data.success) {
            taskInput.value = '';
            taskInput.focus();
            await loadTasks(); // <-- reload tasks from backend to fix empty message
        } else {
            showError(data.error || 'Failed to add task');
        }
    } catch (error) {
        console.error('Error adding task:', error);
        showError('Failed to add task. Make sure the server is running.');
    }
}

// Delete task
async function deleteTask(taskId) {
    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadTasks(); // reload tasks after deletion
        } else {
            showError(data.error || 'Failed to delete task');
        }
    } catch (error) {
        console.error('Error deleting task:', error);
        showError('Failed to delete task');
    }
}

// Toggle task complete
async function toggleTask(taskId) {
    try {
        const response = await fetch(`${API_URL}/tasks/${taskId}`, {
            method: 'PUT'
        });

        const data = await response.json();

        if (data.success) {
            await loadTasks(); // reload tasks after toggle
        } else {
            showError(data.error || 'Failed to update task');
        }
    } catch (error) {
        console.error('Error toggling task:', error);
        showError('Failed to update task');
    }
}

// Render tasks
function renderTasks() {
    taskList.innerHTML = '';

    // Show or hide the empty message
    if (!tasks || tasks.length === 0) {
        emptyMessage.classList.remove('hidden'); // show
    } else {
        emptyMessage.classList.add('hidden'); // hide

        // Render each task
        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = task.completed ? 'completed' : '';

            const date = new Date(task.createdAt);
            const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${escapeHtml(task.task)}</span>
                </div>
                <span class="task-date">${formattedDate}</span>
                <button class="delete-btn">🗑️</button>
            `;

            // Checkbox toggle
            const checkbox = li.querySelector('input[type="checkbox"]');
            checkbox.addEventListener('change', () => toggleTask(task.id));

            // Delete button
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            taskList.appendChild(li);
        });
    }

    updateStats();
}

// Update stats
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;

    totalTasksEl.textContent = `Total: ${total}`;
    completedTasksEl.textContent = `Completed: ${completed}`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show error
function showError(message) {
    alert(message);
}

// Start app
document.addEventListener('DOMContentLoaded', init);


