export function getAuthToken() {
  // Try multiple keys used historically
  const keys = ['token', 'resq_token', 'resqToken', 'accessToken', 'access_token', 'auth_token'];
  for (const k of keys) {
    const v = localStorage.getItem(k);
    if (v) return v;
  }
  // sometimes stored under nested response: check resq_user.token
  try {
    const user = JSON.parse(localStorage.getItem('user') || localStorage.getItem('resq_user') || '{}');
    if (user && (user.token || user.accessToken)) return user.token || user.accessToken;
  } catch (e) {
    // ignore
  }
  return null;
}
