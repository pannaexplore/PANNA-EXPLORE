

const GlobalExploreAuth = (function () {

  const USERS_KEY = 'ge_users';
  const SESSION_KEY = 'ge_session';       
  const SESSION_LENGTH_MS = 1000 * 60 * 60 * 24 * 7; 


  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function loadSession() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY));
      if (!s || !s.expires || Date.now() > s.expires) return null;
      return s;
    } catch (e) {
      return null;
    }
  }


  function bufferToHex(buffer) {
    return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function randomSalt() {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return bufferToHex(arr);
  }

  function randomToken() {
    const arr = new Uint8Array(24);
    crypto.getRandomValues(arr);
    return bufferToHex(arr);
  }

  async function hashPassword(password, salt) {
    const enc = new TextEncoder().encode(salt + ':' + password);
    const digest = await crypto.subtle.digest('SHA-256', enc);
    return bufferToHex(digest);
  }


  async function register(name, email, password) {
    const emailLower = email.trim().toLowerCase();
    if (!name.trim()) throw new Error('Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower)) throw new Error('Please enter a valid email address.');
    if (password.length < 8) throw new Error('Password must be at least 8 characters.');

    const users = loadUsers();
    if (users[emailLower]) throw new Error('An account with that email already exists. Try logging in instead.');

    const salt = randomSalt();
    const hash = await hashPassword(password, salt);

    users[emailLower] = {
      name: name.trim(),
      email: emailLower,
      salt,
      hash,
      createdAt: new Date().toISOString()
    };
    saveUsers(users);

    return login(emailLower, password);
  }

  async function login(email, password) {
    const emailLower = email.trim().toLowerCase();
    const users = loadUsers();
    const user = users[emailLower];

    const genericError = 'Incorrect email or password.';
    if (!user) throw new Error(genericError);

    const attemptedHash = await hashPassword(password, user.salt);
    if (attemptedHash !== user.hash) throw new Error(genericError);

    const session = {
      token: randomToken(),
      emailLower,
      expires: Date.now() + SESSION_LENGTH_MS
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    return { name: user.name, email: user.email };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    renderAuthSlot();
  }

  function currentUser() {
    const session = loadSession();
    if (!session) return null;
    const users = loadUsers();
    const user = users[session.emailLower];
    if (!user) return null;
    return { name: user.name, email: user.email };
  }

  function isLoggedIn() {
    return !!currentUser();
  }


  function renderAuthSlot() {
    const slot = document.getElementById('auth-slot');
    if (!slot) return;

    const user = currentUser();
    if (user) {
      const firstName = user.name.split(' ')[0];
      slot.innerHTML = `
        <div class="auth-chip">
          <span class="auth-avatar">${firstName.slice(0, 1).toUpperCase()}</span>
          <span class="auth-greeting">Hi, ${firstName}</span>
          <button type="button" class="auth-logout" id="auth-logout-btn">Log out</button>
        </div>`;
      const btn = document.getElementById('auth-logout-btn');
      if (btn) btn.addEventListener('click', logout);
    } else {
      slot.innerHTML = `<a class="btn btn-outline auth-login-link" href="login.html">Log In</a>`;
    }
  }

  document.addEventListener('DOMContentLoaded', renderAuthSlot);

  return { register, login, logout, currentUser, isLoggedIn, renderAuthSlot };
})();
