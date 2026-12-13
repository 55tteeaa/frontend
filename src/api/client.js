export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('campus_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Nu se poate contacta API-ul la ${API_URL}. Verifică dacă backend-ul rulează și dacă adresa este accesibilă din browser.`
      );
    }
    throw error;
  }

  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || 'A apărut o eroare de rețea.');
    error.status = response.status;
    throw error;
  }
  return data;
}