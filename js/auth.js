/**
 * Trainee App — auth.js
 * Login / register / logout / demo-login + brute-force lockout.
 * Passwords are hashed with SHA-256 before ever touching storage —
 * this is app-level auth suited to a local/offline tool, not a
 * server-verified security boundary (there is no server).
 */
const Auth = (() => {

  const SESSION_KEY  = 'traineeapp_session';
  const ATTEMPTS_KEY = 'traineeapp_attempts';
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_MS   = 5 * 60 * 1000;

  const DEMO_IDS = { admin:'u_admin', coach:'u_coach_p5', trainee:'u_tr_p5_1' };

  async function init() {
    const savedId = localStorage.getItem(SESSION_KEY);
    if (!savedId) return;
    const user = DB.findUserById(savedId);
    if (user && user.active !== false) {
      _mountApp(user);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  async function login() {
    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;
    _clearError('login-error');

    if (!email || !password) return _showError('login-error', 'Please enter your email and password.');
    if (_isLockedOut()) return _showError('login-error', 'Too many failed attempts. Please wait 5 minutes and try again.');

    _setLoading('login-btn', true, 'Sign In');
    const user = DB.findUserByEmail(email);
    const hash = await Utils.sha256(password);

    if (!user || hash !== user.passwordHash) {
      _recordFailure();
      _setLoading('login-btn', false, 'Sign In');
      return _showError('login-error', 'Incorrect email or password.');
    }
    if (user.active === false) {
      _setLoading('login-btn', false, 'Sign In');
      return _showError('login-error', 'This account has been disabled. Contact an administrator.');
    }

    localStorage.removeItem(ATTEMPTS_KEY);
    localStorage.setItem(SESSION_KEY, user.id);
    _setLoading('login-btn', false, 'Sign In');
    _mountApp(user);
  }

  async function register() {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const programId = document.getElementById('reg-program').value;
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    _clearError('reg-error');

    if (!name || !email || !programId || !password) return _showError('reg-error', 'Please fill in all fields.');
    if (password.length < 6) return _showError('reg-error', 'Password must be at least 6 characters.');
    if (password !== confirm) return _showError('reg-error', 'Passwords do not match.');
    if (DB.findUserByEmail(email)) return _showError('reg-error', 'An account with that email already exists.');

    _setLoading('reg-btn', true, 'Create Account');
    const passwordHash = await Utils.sha256(password);
    const user = DB.createUser({ name, email, passwordHash, role:'trainee', programId });
    localStorage.setItem(SESSION_KEY, user.id);
    _setLoading('reg-btn', false, 'Create Account');
    Utils.toast(`Welcome, ${user.name.split(' ')[0]}!`);
    _mountApp(user);
  }

  function logout() {
    State.clearUser();
    localStorage.removeItem(SESSION_KEY);
    document.getElementById('app').style.display = 'none';
    document.getElementById('login-screen').style.display = 'flex';
    App.showAuthPage('login');
  }

  function demoLogin(role) {
    const user = DB.findUserById(DEMO_IDS[role]);
    if (!user) return;
    localStorage.removeItem(ATTEMPTS_KEY);
    localStorage.setItem(SESSION_KEY, user.id);
    _mountApp(user);
  }

  function _mountApp(user) {
    State.setUser(user);
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('register-screen').style.display = 'none';
    document.getElementById('app').style.display = 'flex';

    const roleLabels = { admin:'Administrator', coach:'Coach', trainee:'Trainee' };
    document.getElementById('sidebar-avatar').textContent = Utils.initials(user.name);
    document.getElementById('sidebar-uname').textContent = user.name;
    let roleLine = roleLabels[user.role];
    if (user.role === 'trainee') roleLine += ` · ${DB.getProgram(user.programId)?.name || ''}`;
    document.getElementById('sidebar-urole').textContent = roleLine;
    document.getElementById('topbar-role-label').textContent = roleLabels[user.role];

    Nav.build();
    Notifier.render();
    App.navigate('dashboard');
  }

  function _isLockedOut() {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return false;
    const { count, lastAt } = JSON.parse(raw);
    if ((Date.now() - lastAt) >= LOCKOUT_MS) { localStorage.removeItem(ATTEMPTS_KEY); return false; }
    return count >= MAX_ATTEMPTS;
  }
  function _recordFailure() {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    const data = raw ? JSON.parse(raw) : { count:0, lastAt:0 };
    data.count += 1; data.lastAt = Date.now();
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(data));
  }
  function _showError(elId, msg) {
    const el = document.getElementById(elId);
    if (el) { el.textContent = msg; el.style.display = 'block'; }
  }
  function _clearError(elId) {
    const el = document.getElementById(elId);
    if (el) { el.textContent = ''; el.style.display = 'none'; }
  }
  function _setLoading(btnId, on, label) {
    const btn = document.getElementById(btnId);
    if (btn) { btn.disabled = on; btn.textContent = on ? 'Please wait…' : label; }
  }

  return { init, login, register, logout, demoLogin };
})();
