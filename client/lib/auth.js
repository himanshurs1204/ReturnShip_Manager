const TOKEN_KEY = 'returndesk_token';
const AGENT_KEY = 'returndesk_agent';

export function saveSession(token, agent) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(AGENT_KEY, JSON.stringify(agent));
}
export function getToken() { return typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY); }
export function getAgent() {
  if (typeof window === 'undefined') return null;
  const value = localStorage.getItem(AGENT_KEY);
  return value ? JSON.parse(value) : null;
}
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(AGENT_KEY);
}
