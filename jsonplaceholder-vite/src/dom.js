// Módulo responsável por renderizar e manipular a interface (DOM).
const $ = (selector) => document.querySelector(selector);
const userList = $('#user-list');
const tasksContent = $('#tasks-content');
let selectedUserId = null;
let allUsers = [];
let onUserSelect = () => {};

const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

export function setUserSelectHandler(handler) { onUserSelect = handler; }
export function showFeedback(message, type = 'info') {
  const feedback = $('#feedback');
  feedback.textContent = message;
  feedback.className = `feedback ${type}`;
  feedback.hidden = !message;
}
export function updateStats({ users, todos, completed }) {
  $('#user-count').textContent = users;
  $('#todo-count').textContent = todos;
  $('#done-count').textContent = completed;
}
export function renderUsers(users) {
  allUsers = users;
  userList.innerHTML = users.map((user, index) => `
    <button class="user-item ${user.id === selectedUserId ? 'active' : ''}" data-user-id="${user.id}" type="button">
      <span class="avatar avatar-${(index % 6) + 1}">${escapeHTML(user.name.charAt(0).toUpperCase())}</span>
      <span class="user-info"><strong>${escapeHTML(user.name)}</strong><small>${escapeHTML(user.email)}</small></span>
      <span class="user-arrow">›</span>
    </button>`).join('');
  userList.querySelectorAll('[data-user-id]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedUserId = Number(button.dataset.userId);
      renderUsers(allUsers);
      onUserSelect(selectedUserId);
    });
  });
}
export function filterUsers(term) {
  const normalized = term.trim().toLocaleLowerCase('pt-BR');
  renderUsers(allUsers.filter((user) => `${user.name} ${user.email}`.toLocaleLowerCase('pt-BR').includes(normalized)));
}
export function renderTodos(user, todos) {
  const completed = todos.filter((todo) => todo.completed).length;
  const percentage = todos.length ? Math.round((completed / todos.length) * 100) : 0;
  $('#tasks-title').textContent = user.name;
  $('#task-progress').textContent = `${completed}/${todos.length} concluídas`;
  tasksContent.innerHTML = `
    <div class="progress-track"><span style="width:${percentage}%"></span></div>
    <div class="progress-caption"><span>Progresso das tarefas</span><strong>${percentage}%</strong></div>
    <div class="todo-list">${todos.map((todo) => `
      <article class="todo-item ${todo.completed ? 'is-complete' : ''}">
        <span class="todo-check">${todo.completed ? '✓' : ''}</span>
        <span class="todo-title">${escapeHTML(todo.title)}</span>
        <span class="todo-status">${todo.completed ? 'Concluída' : 'Pendente'}</span>
      </article>`).join('')}</div>`;
}
export function showTasksLoading() {
  $('#tasks-title').textContent = 'Carregando...';
  $('#task-progress').textContent = '';
  tasksContent.innerHTML = '<div class="loading-line">Buscando tarefas deste usuário...</div>';
}
export function showTasksError(message) {
  $('#tasks-title').textContent = 'Não foi possível carregar';
  tasksContent.innerHTML = `<div class="empty-state"><strong>Ops! Ocorreu um erro.</strong><p>${escapeHTML(message)}</p></div>`;
}
export function bindSearch() { $('#search').addEventListener('input', (event) => filterUsers(event.target.value)); }
