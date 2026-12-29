let tasks = load();
let currentFilter = "all";

const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const countEl = document.getElementById("count");
const filterBtns = document.querySelectorAll(".filter-btn");
const clearDoneBtn = document.getElementById("clear-done");

// Load tasks safely from localStorage
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem("tasks"));
    return Array.isArray(saved) ? saved : [];
  } catch (e) {
    return [];
  }
}

// Save tasks to localStorage
function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Render task list from state array
function render() {
  list.innerHTML = "";

  const filteredTasks = tasks.filter(function (t) {
    if (currentFilter === "active") return !t.done;
    if (currentFilter === "done") return t.done;
    return true;
  });

  if (filteredTasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-msg";
    empty.textContent =
      tasks.length === 0
        ? "No tasks yet. Add your first task above!"
        : "No tasks in this view.";
    list.appendChild(empty);
  } else {
    filteredTasks.forEach(function (t) {
      const li = document.createElement("li");
      li.dataset.id = t.id;
      li.className = t.done ? "task-item done" : "task-item";

      const left = document.createElement("div");
      left.className = "task-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "task-check";
      checkbox.checked = t.done;
      checkbox.dataset.action = "toggle";
      checkbox.setAttribute("aria-label", "Mark task complete");

      const label = document.createElement("span");
      label.className = "task-text";
      label.textContent = t.text; // Safe against HTML injection

      left.append(checkbox, label);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-delete";
      delBtn.textContent = "Delete";
      delBtn.dataset.action = "delete";

      li.append(left, delBtn);
      list.appendChild(li);
    });
  }

  const leftCount = tasks.filter(function (t) {
    return !t.done;
  }).length;
  countEl.textContent = leftCount + (leftCount === 1 ? " task left" : " tasks left");
}

// Add new task (works for both Add button click & Enter key)
form.addEventListener("submit", function (e) {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  save();
  render();
});

// Event delegation for toggle and delete
list.addEventListener("click", function (e) {
  const action = e.target.dataset.action;
  if (!action) return;

  const item = e.target.closest("li");
  if (!item || !item.dataset.id) return;
  const id = Number(item.dataset.id);

  if (action === "delete") {
    tasks = tasks.filter(function (t) {
      return t.id !== id;
    });
  } else if (action === "toggle") {
    tasks.forEach(function (t) {
      if (t.id === id) t.done = !t.done;
    });
  }

  save();
  render();
});

// Filter buttons
filterBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach(function (b) {
      b.classList.toggle("active", b === btn);
    });
    render();
  });
});

// Clear completed tasks
clearDoneBtn.addEventListener("click", function () {
  tasks = tasks.filter(function (t) {
    return !t.done;
  });
  save();
  render();
});

// Initial render
render();