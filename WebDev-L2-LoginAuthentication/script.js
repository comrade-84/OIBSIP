const userKey = 'northstar-users';
const sessionKey = 'northstar-session';
let mode = 'login';
const authForm = document.querySelector('#auth-form');
const feedback = document.querySelector('#feedback');

function getUsers() {
  try { const users = JSON.parse(localStorage.getItem(userKey) || '[]'); return Array.isArray(users) ? users : []; }
  catch { return []; }
}
function setFeedback(text) { feedback.textContent = text; }
function setLoading(button, loading, text, defaultText) {
  button.classList.toggle('is-loading', loading);
  button.disabled = loading;
  button.setAttribute('aria-busy', loading);
  button.textContent = loading ? text : (defaultText || (mode === 'login' ? 'Log in' : 'Create account'));
}
function showDashboard(email) {
  document.querySelector('#auth-view').hidden = true;
  document.querySelector('#dashboard').hidden = false;
  document.querySelector('#user-email').textContent = email;
}
function showAuth() { document.querySelector('#auth-view').hidden = false; document.querySelector('#dashboard').hidden = true; }
function updateMode(nextMode) {
  mode = nextMode;
  document.querySelectorAll('.tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.mode === mode));
  document.querySelector('#form-title').textContent = mode === 'login' ? 'Welcome back' : 'Create your account';
  document.querySelector('#form-help').textContent = mode === 'login' ? 'Log in to continue to your dashboard.' : 'Start your private Northstar space.';
  document.querySelector('#submit-button').textContent = mode === 'login' ? 'Log in' : 'Create account';
  document.querySelector('#password-hint').hidden = mode === 'login';
  document.querySelector('#password').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
  setFeedback('');
}
document.querySelector('.tabs').addEventListener('click', (event) => { const tab = event.target.closest('.tab'); if (tab) updateMode(tab.dataset.mode); });
authForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (authForm.classList.contains('is-loading')) return;
  const email = document.querySelector('#email').value.trim().toLowerCase();
  const password = document.querySelector('#password').value;
  const users = getUsers();
  if (!email || !email.includes('@') || !password) return setFeedback('Please enter a valid email and password.');
  if (mode === 'register') {
    if (password.length < 8 || !/\d/.test(password)) return setFeedback('Password must be at least 8 characters and include a number.');
    if (users.some((user) => user.email === email)) return setFeedback('An account with these details already exists.');
  } else if (!users.some((user) => user.email === email && user.password === password)) return setFeedback('The email or password is incorrect.');
  const submitButton = document.querySelector('#submit-button');
  authForm.classList.add('is-loading');
  setLoading(submitButton, true, mode === 'login' ? 'Signing in...' : 'Creating account...');
  window.setTimeout(() => {
    if (mode === 'register') {
      users.push({ email, password });
      localStorage.setItem(userKey, JSON.stringify(users));
    }
    localStorage.setItem(sessionKey, email);
    authForm.classList.remove('is-loading');
    setLoading(submitButton, false);
    showDashboard(email);
    authForm.reset();
  }, 700);
});
document.querySelector('#logout-button').addEventListener('click', (event) => {
  const button = event.currentTarget;
  setLoading(button, true, 'Signing out...', 'Log out');
  window.setTimeout(() => {
    localStorage.removeItem(sessionKey);
    setLoading(button, false, '', 'Log out');
    showAuth();
    updateMode('login');
  }, 500);
});
const session = localStorage.getItem(sessionKey);
if (session) showDashboard(session);
