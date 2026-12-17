const KEY = "taskboard.tasks";
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const statusText = document.querySelector("#status");
const filterButtons = document.querySelectorAll("[data-filter]");

let tasks = load();
let filter = "all";
let editingId = null;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(tasks));
  } catch {
    alert("Your browser could not save the tasks.");
  }
}

function makeButton(text, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

function update() {
  save();
  render();
}

function makeItem(task) {
  const item = document.createElement("li");
  item.classList.toggle("done", task.done);

  if (task.id === editingId) {
    const editor = document.createElement("input");
    editor.type = "text";
    editor.maxLength = 120;
    editor.value = task.title;
    editor.setAttribute("aria-label", "Edit task");

    const commit = () => {
      const title = editor.value.trim();
      if (!title) return editor.focus();
      task.title = title;
      editingId = null;
      update();
    };
    const cancel = () => {
      editingId = null;
      render();
    };
    editor.addEventListener("keydown", (event) => {
      if (event.key === "Enter") commit();
      if (event.key === "Escape") cancel();
    });
    item.append(editor, makeButton("Save", commit), makeButton("Cancel", cancel));
    return item;
  }

  const check = document.createElement("input");
  check.type = "checkbox";
  check.checked = task.done;
  check.setAttribute("aria-label", "Done: " + task.title);
  check.addEventListener("change", () => {
    task.done = check.checked;
    update();
  });

  const title = document.createElement("span");
  title.className = "title";
  title.textContent = task.title;

  const edit = makeButton("Edit", () => {
    editingId = task.id;
    render();
    list.querySelector('input[type="text"]').focus();
  });
  const remove = makeButton("Delete", () => {
    tasks = tasks.filter((t) => t.id !== task.id);
    update();
  });

  item.append(check, title, edit, remove);
  return item;
}

function render() {
  const visible = tasks.filter((task) =>
    filter === "all" ? true : filter === "done" ? task.done : !task.done
  );
  list.replaceChildren(...visible.map(makeItem));

  const left = tasks.filter((task) => !task.done).length;
  statusText.textContent = visible.length
    ? `${left} active ${left === 1 ? "task" : "tasks"}`
    : "No tasks to show here.";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  tasks.push({ id: Date.now(), title, done: false });
  form.reset();
  update();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    editingId = null;
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    render();
  });
});

render();
