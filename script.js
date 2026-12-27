"use strict";

const STORAGE_KEY = "taskflow.tasks";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const emptyTitle = document.getElementById("empty-title");
const emptyCopy = document.getElementById("empty-copy");
const formMessage = document.getElementById("form-message");
const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");
const pendingCount = document.getElementById("pending-count");
const listCount = document.getElementById("list-count");
const clearCompletedButton = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-button");

let tasks = loadTasks();
let activeFilter = "all";

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(savedTasks)) return [];

    return savedTasks.filter((task) =>
      task &&
      typeof task.id === "string" &&
      typeof task.text === "string" &&
      typeof task.completed === "boolean"
    );
  } catch (error) {
    console.error("Could not load saved tasks from LocalStorage.", error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks to LocalStorage.", error);
    formMessage.textContent = "Your browser could not save this change. Check available storage.";
  }
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function updateStatistics() {
  const completed = tasks.filter((task) => task.completed).length;
  totalCount.textContent = String(tasks.length);
  completedCount.textContent = String(completed);
  pendingCount.textContent = String(tasks.length - completed);
  listCount.textContent = String(tasks.length);
  clearCompletedButton.hidden = completed === 0;
}

function makeDeleteButton(taskId) {
  const button = document.createElement("button");
  button.className = "delete-button";
  button.type = "button";
  button.setAttribute("aria-label", "Delete task");
  button.dataset.taskId = taskId;

  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("fill", "none");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M4 7h16m-10 4v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.7");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  icon.append(path);
  button.append(icon);
  return button;
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task-item${task.completed ? " is-completed" : ""}`;
  item.dataset.taskId = task.id;

  const checkbox = document.createElement("input");
  checkbox.className = "task-check";
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark "${task.text}" as completed`);
  checkbox.dataset.taskId = task.id;

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;

  item.append(checkbox, text, makeDeleteButton(task.id));
  return item;
}

function renderTasks() {
  const filteredTasks = tasks.filter((task) => {
    if (activeFilter === "pending") return !task.completed;
    if (activeFilter === "completed") return task.completed;
    return true;
  });

  taskList.replaceChildren(...filteredTasks.map(createTaskElement));
  updateStatistics();
  emptyState.hidden = filteredTasks.length > 0;

  if (tasks.length === 0) {
    emptyTitle.textContent = "A clear page";
    emptyCopy.textContent = "Add your first task above and make today yours.";
  } else if (filteredTasks.length === 0) {
    emptyTitle.textContent = "Nothing to see here";
    emptyCopy.textContent = activeFilter === "pending"
      ? "You have no pending tasks. Enjoy the breathing room."
      : "No completed tasks yet. Your next win is waiting.";
  }
}

function addTask(text) {
  tasks.unshift({ id: createId(), text, completed: false });
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  formMessage.textContent = "";

  if (!text) {
    formMessage.textContent = "Please enter a task before adding it.";
    taskInput.focus();
    return;
  }

  addTask(text);
  taskInput.value = "";
  taskInput.focus();
});

taskList.addEventListener("change", (event) => {
  if (!event.target.matches(".task-check")) return;

  const task = tasks.find((item) => item.id === event.target.dataset.taskId);
  if (!task) return;
  task.completed = event.target.checked;
  saveTasks();
  renderTasks();
});

taskList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-button");
  if (!deleteButton) return;

  tasks = tasks.filter((task) => task.id !== deleteButton.dataset.taskId);
  saveTasks();
  renderTasks();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    renderTasks();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

function displayToday() {
  const today = new Date();
  document.getElementById("date-day").textContent = String(today.getDate()).padStart(2, "0");
  document.getElementById("date-month").textContent = new Intl.DateTimeFormat(undefined, { month: "short" }).format(today);
}

displayToday();
renderTasks();
