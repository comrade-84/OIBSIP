const storageKey = 'daylight-tasks';
let tasks = loadTasks();
const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const editDialog = document.querySelector('#edit-dialog');
const editForm = document.querySelector('#edit-form');
const editInput = document.querySelector('#edit-input');
const deleteDialog = document.querySelector('#delete-dialog');
const deleteForm = document.querySelector('#delete-form');
let editingTask = null;
let editTrigger = null;
let deletingTask = null;
let deleteTrigger = null;

function loadTasks() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}
function saveTasks() { localStorage.setItem(storageKey, JSON.stringify(tasks)); }
function formatTime(timestamp) { return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(timestamp)); }

function render() {
  const pending = document.querySelector('#pending-list');
  const completed = document.querySelector('#completed-list');
  pending.replaceChildren(); completed.replaceChildren();
  tasks.forEach((task) => {
    const item = document.querySelector('#task-template').content.cloneNode(true);
    const row = item.querySelector('.task-item');
    row.dataset.id = task.id;
    row.classList.toggle('completed', task.completed);
    item.querySelector('.task-text').textContent = task.text;
    item.querySelector('.task-time').textContent = `Added ${formatTime(task.createdAt)}`;
    item.querySelector('.complete-button').setAttribute('aria-label', task.completed ? `Mark ${task.text} pending` : `Complete ${task.text}`);
    item.querySelector('.delete-button').setAttribute('aria-label', `Delete ${task.text}`);
    (task.completed ? completed : pending).append(item);
  });
  document.querySelector('#pending-count').textContent = `${tasks.filter((task) => !task.completed).length} pending`;
  document.querySelector('#completed-count').textContent = `${tasks.filter((task) => task.completed).length} completed`;
  document.querySelector('#pending-empty').hidden = tasks.some((task) => !task.completed);
  document.querySelector('#completed-empty').hidden = tasks.some((task) => task.completed);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({ id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() });
  saveTasks(); render(); form.reset(); input.focus();
});
document.querySelector('.columns').addEventListener('click', (event) => {
  const row = event.target.closest('.task-item');
  if (!row) return;
  const task = tasks.find((item) => item.id === row.dataset.id);
  if (!task) return;
  if (event.target.closest('.edit-button')) {
    editingTask = task;
    editTrigger = event.target.closest('.edit-button');
    editInput.value = task.text;
    editDialog.showModal();
    editInput.focus();
    editInput.select();
    return;
  }
  if (event.target.closest('.delete-button')) {
    deletingTask = task;
    deleteTrigger = event.target.closest('.delete-button');
    deleteDialog.showModal();
    return;
  }
  if (event.target.closest('.complete-button')) task.completed = !task.completed;
  saveTasks(); render();
});
editInput.addEventListener('input', () => editInput.setCustomValidity(''));
editForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const edited = editInput.value.trim();
  if (!edited) {
    editInput.setCustomValidity('Enter a task description.');
    editInput.reportValidity();
    return;
  }
  if (!editingTask) return;
  editInput.setCustomValidity('');
  editingTask.text = edited;
  saveTasks();
  render();
  editDialog.close();
});
document.querySelector('#cancel-edit').addEventListener('click', () => editDialog.close());
editDialog.addEventListener('close', () => {
  if (editTrigger?.isConnected) editTrigger.focus();
  else input.focus();
  editingTask = null;
  editTrigger = null;
});
deleteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!deletingTask) return;
  tasks = tasks.filter((task) => task.id !== deletingTask.id);
  saveTasks();
  render();
  deleteDialog.close();
});
document.querySelector('#cancel-delete').addEventListener('click', () => deleteDialog.close());
deleteDialog.addEventListener('close', () => {
  if (deleteTrigger?.isConnected) deleteTrigger.focus();
  else input.focus();
  deletingTask = null;
  deleteTrigger = null;
});
render();
