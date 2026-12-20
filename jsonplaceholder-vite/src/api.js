// Wrapper responsável exclusivamente pela comunicação com a API.
const BASE_URL = 'https://jsonplaceholder.typicode.com';

async function request(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}`);
  if (!response.ok) {
    throw new Error(`Erro na API (${response.status}): ${response.statusText}`);
  }
  return response.json();
}

export const api = {
  getUsers: () => request('/users'),
  getTodosByUser: (userId) => request(`/users/${userId}/todos`),
};
