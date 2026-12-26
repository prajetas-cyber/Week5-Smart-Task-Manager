
// Smart Task Manager - JavaScript

let tasks = JSON.parse(localStorage.getItem("smartTasks")) || [];
let editingId = null;

// Select HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priority");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterTasks = document.getElementById("filterTasks");

// Save tasks
function saveTasks() {
    localStorage.setItem("smartTasks", JSON.stringify(tasks));
}

// Update dashboard
function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById("progressFill").style.width = percentage + "%";
    document.getElementById("progressText").textContent =
        percentage + "% Completed";
}

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const filterValue = filterTasks.value;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchText);

        const matchesFilter =
            filterValue === "All" ||
            (filterValue === "Completed" && task.completed) ||
            (filterValue === "Pending" && !task.completed);

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = "<p>No tasks found. Add a new task!</p>";
    }

    filteredTasks.forEach(task => {
        const taskElement = document.createElement("div");

        taskElement.className =
            task.completed ? "task-item completed" : "task-item";

        taskElement.innerHTML = `
            <div>
                <h3>${escapeHTML(task.title)}</h3>
                <p>${task.completed ? "Completed" : "Pending"}</p>
                <div class="priority ${task.priority}">
                    ${task.priority} Priority
                </div>
            </div>

            <div class="task-actions">
                <button onclick="toggleTask(${task.id})">
                    ${task.completed ? "Undo" : "Complete"}
                </button>

                <button onclick="editTask(${task.id})">
                    Edit
                </button>

                <button onclick="deleteTask(${task.id})">
                    Delete
                </button>
            </div>
        `;

        taskList.appendChild(taskElement);
    });

    updateDashboard();
}

// Prevent user text from being treated as HTML
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Add or update task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();
    const priority = priorityInput.value;

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    if (editingId !== null) {
        const task = tasks.find(item => item.id === editingId);

        if (task) {
            task.title = title;
            task.priority = priority;
        }

        editingId = null;
    } else {
        const newTask = {
            id: Date.now(),
            title: title,
            priority: priority,
            completed: false
        };

        tasks.push(newTask);
    }

    saveTasks();
    taskForm.reset();
    displayTasks();
});

// Complete or undo task
function toggleTask(id) {
    const task = tasks.find(item => item.id === id);

    if (task) {
        task.completed = !task.completed;
        saveTasks();
        displayTasks();
    }
}

// Edit task
function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (task) {
        taskInput.value = task.title;
        priorityInput.value = task.priority;
        editingId = id;
        taskInput.focus();
    }
}

// Delete task
function deleteTask(id) {
    if (confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(item => item.id !== id);

        if (editingId === id) {
            editingId = null;
            taskForm.reset();
        }

        saveTasks();
        displayTasks();
    }
}

// Search and filter events
searchInput.addEventListener("input", displayTasks);
filterTasks.addEventListener("change", displayTasks);

// Initial display
displayTasks();
