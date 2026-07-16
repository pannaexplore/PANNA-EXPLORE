

document.addEventListener('DOMContentLoaded', () => {

  const loggedInView = document.getElementById('auth-loggedin-view');
  const formsView = document.getElementById('auth-forms-view');

  function showLoggedInState() {
    const user = GlobalExploreAuth.currentUser();
    if (!user) return false;
    loggedInView.style.display = 'block';
    formsView.style.display = 'none';
    document.getElementById('loggedin-heading').textContent = `You're logged in, ${user.name.split(' ')[0]}`;
    document.getElementById('loggedin-sub').textContent = `Signed in as ${user.email}`;
    return true;
  }

  if (!showLoggedInState()) {
    loggedInView.style.display = 'none';
    formsView.style.display = 'block';
  }

  document.getElementById('loggedin-logout').addEventListener('click', () => {
    GlobalExploreAuth.logout();
    loggedInView.style.display = 'none';
    formsView.style.display = 'block';
  });


  function switchTab(target) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === target));
    document.getElementById('login-form-wrap').classList.toggle('active', target === 'login');
    document.getElementById('register-form-wrap').classList.toggle('active', target === 'register');
    document.getElementById('login-error').classList.remove('visible');
    document.getElementById('register-error').classList.remove('visible');
  }

  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  document.querySelectorAll('[data-switch-to]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(link.dataset.switchTo);
    });
  });


  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorBox = document.getElementById('login-error');
    errorBox.classList.remove('visible');

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';
    try {
      await GlobalExploreAuth.login(email, password);
      GlobalExploreAuth.renderAuthSlot();
      showLoggedInState();
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.add('visible');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Log In';
    }
  });


  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorBox = document.getElementById('register-error');
    errorBox.classList.remove('visible');

    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');

    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating account...';
    try {
      await GlobalExploreAuth.register(name, email, password);
      GlobalExploreAuth.renderAuthSlot();
      showLoggedInState();
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.add('visible');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create Account';
    }
  });
});
