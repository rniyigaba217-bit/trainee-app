/**
 * Trainee App — views/register.js
 * Trainee self-registration. Coach and admin accounts are admin-created only.
 */
const RegisterView = (() => {
  function render(container) {
    const programOptions = DB.programs().map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    container.innerHTML = `
      <div class="login-box">
        <div class="theme-toggle login-theme-toggle" onclick="Theme.toggle()" title="Toggle light/dark mode">
          <div class="knob">🌙</div>
        </div>
        <div class="logo">
          <h1>Create Account</h1>
          <p>Register as a trainee</p>
        </div>
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" id="reg-name" placeholder="Jane Doe" />
        </div>
        <div class="form-group">
          <label>Email Address</label>
          <input type="email" id="reg-email" placeholder="you@example.com" autocomplete="email" />
        </div>
        <div class="form-group">
          <label>Program</label>
          <select id="reg-program">
            <option value="">Select your program…</option>
            ${programOptions}
          </select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="reg-password" placeholder="At least 6 characters" autocomplete="new-password" />
          </div>
          <div class="form-group">
            <label>Confirm Password</label>
            <input type="password" id="reg-confirm" placeholder="Repeat password" autocomplete="new-password"
                   onkeydown="if(event.key==='Enter')Auth.register()" />
          </div>
        </div>
        <div id="reg-error" class="form-error"></div>
        <button class="btn" id="reg-btn" onclick="Auth.register()">Create Account</button>
        <div class="auth-switch">Already have an account? <a onclick="App.showAuthPage('login')">Sign in</a></div>
      </div>
    `;
  }
  return { render };
})();
