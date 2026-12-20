import './style.css';
import { api } from './api.js';
import { bindSearch, renderUsers, renderTodos, setUserSelectHandler, showFeedback, showTasksError, showTasksLoading, updateStats } from './dom.js';

let users = [];

async function selectUser(userId) {
  const user = users.find((item) => item.id === userId);
  if (!user) return;
  showTasksLoading();
  try {
    const todos = await api.getTodosByUser(userId);
    renderTodos(user, todos);
  } catch (error) {
    showTasksError(error.message);
  }
}

async function init() {
  bindSearch();
  setUserSelectHandler(selectUser);
  try {
    users = await api.getUsers();
    // Carrega os to-dos de todos os usuários para compor os indicadores gerais.
    const todoGroups = await Promise.all(users.map((user) => api.getTodosByUser(user.id)));
    const allTodos = todoGroups.flat();
    updateStats({ users: users.length, todos: allTodos.length, completed: allTodos.filter((todo) => todo.completed).length });
    renderUsers(users);
    showFeedback('Usuários carregados. Selecione um para consultar suas tarefas.');
    if (users.length) selectUser(users[0].id);
  } catch (error) {
    showFeedback(`Não foi possível conectar à API: ${error.message}`, 'error');
    updateStats({ users: '—', todos: '—', completed: '—' });
  }
}

init();
