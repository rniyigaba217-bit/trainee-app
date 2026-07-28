/**
 * Trainee App — views/login.js
 * Renders the login card into #login-screen.
 */
const LoginView = (() => {
  function render(container) {
    container.innerHTML = `
      <div class="login-box">
        <div class="theme-toggle login-theme-toggle" onclick="Theme.toggle()" title="Toggle light/dark mode">
          <div class="knob">🌙</div>
        </div>
        <div class="logo">
          <h1>Trainee App</h1>
          <p>Coaching &amp; Progress Tracker</p>
        </div>
        <div class="form-group">
          <label>Email Address</label>
          <input type="email" id="login-email" placeholder="you@traineeapp.local" autocomplete="email"
                 onkeydown="if(event.key==='Enter')document.getElementById('login-password').focus()" />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" id="login-password" placeholder="••••••••" autocomplete="current-password"
                 onkeydown="if(event.key==='Enter')Auth.login()" />
        </div>
        <div id="login-error" class="form-error"></div>
        <button class="btn" id="login-btn" onclick="Auth.login()">Sign In</button>

        <div class="auth-switch">Trainee without an account? <a onclick="App.showAuthPage('register')">Register here</a></div>

        <div class="divider"><div class="line"></div><span>try a demo role</span><div class="line"></div></div>
        <div class="demo-roles">
          <button class="demo-btn" onclick="Auth.demoLogin('admin')">🛡️ Admin</button>
          <button class="demo-btn" onclick="Auth.demoLogin('coach')">🎯 Coach</button>
          <button class="demo-btn" onclick="Auth.demoLogin('trainee')">🧑‍🎓 Trainee</button>
        </div>
      </div>
    `;
  }
  return { render };
})();
