const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;
const TASKS_FILE = path.join(__dirname, 'tasks.json');

// Middleware
app.use(cors());
app.use(express.json());

// Initialize tasks.json if it doesn't exist
async function initializeTasksFile() {
    try {
        await fs.access(TASKS_FILE);
    } catch {
        await fs.writeFile(TASKS_FILE, JSON.stringify([], null, 2));
        console.log('✅ Created tasks.json file');
    }
}

// Read tasks from file
async function readTasks() {
    try {
        const data = await fs.readFile(TASKS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('❌ Error reading tasks:', error);
        return [];
    }
}

// Write tasks to file
async function writeTasks(tasks) {
    try {
        await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2));
    } catch (error) {
        console.error('❌ Error writing tasks:', error);
        throw error;
    }
}

// GET /tasks — fetch all tasks
app.get('/tasks', async (req, res) => {
    try {
        const tasks = await readTasks();
        res.json({ success: true, tasks });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to fetch tasks' });
    }
});

// POST /tasks — add a new task
app.post('/tasks', async (req, res) => {
    try {
        const { task } = req.body;

        if (!task || task.trim() === '') {
            return res.status(400).json({ success: false, error: 'Task cannot be empty' });
        }

        const tasks = await readTasks();
        const newTask = {
            id: Date.now(),
            task: task.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
        await writeTasks(tasks);

        res.status(201).json({ success: true, task: newTask });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to add task' });
    }
});

// DELETE /tasks/:id — delete a task
app.delete('/tasks/:id', async (req, res) => {
    try {
        const taskId = parseInt(req.params.id);
        const tasks = await readTasks();
        const filteredTasks = tasks.filter(task => task.id !== taskId);

        if (tasks.length === filteredTasks.length) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }

        await writeTasks(filteredTasks);
        res.json({ success: true, message: 'Task deleted' });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to delete task' });
    }
});

// PUT /tasks/:id — toggle task completed
app.put('/tasks/:id', async (req, res) => {
    try {
        const taskId = parseInt(req.params.id);
        const tasks = await readTasks();
        const task = tasks.find(t => t.id === taskId);

        if (!task) {
            return res.status(404).json({ success: false, error: 'Task not found' });
        }

        task.completed = !task.completed;
        await writeTasks(tasks);

        res.json({ success: true, task });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to update task' });
    }
});

// Start server
async function startServer() {
    await initializeTasksFile();
    app.listen(PORT, () => {
        console.log(`🚀 Server running at http://localhost:${PORT}`);
        console.log(`📝 Tasks are stored in: ${TASKS_FILE}`);
    });
}

startServer();
