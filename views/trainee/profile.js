/**
 * Trainee App — views/trainee/profile.js
 */
const TraineeProfile = (() => {
  function render(c) {
    if (!Perms.requireRole('trainee')) return;
    const u = State.user;
    c.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-title">My Details</div>
          <div class="form-group"><label>Full Name</label><input id="pf-name" value="${Utils.escapeHtml(u.name)}" /></div>
          <div class="form-group"><label>Email</label><input value="${Utils.escapeHtml(u.email)}" disabled /></div>
          <div class="form-group"><label>Program</label><input value="${DB.getProgram(u.programId)?.name || '—'}" disabled /></div>
          <div class="form-group"><label>Phone</label><input id="pf-phone" value="${Utils.escapeHtml(u.phone || '')}" /></div>
          <div class="form-group"><label>Bio</label><textarea id="pf-bio" rows="3">${Utils.escapeHtml(u.bio || '')}</textarea></div>
          <div id="pf-error" class="form-error"></div>
          <button class="btn" onclick="TraineeProfile.saveProfile()">Save Changes</button>
        </div>

        <div class="card">
          <div class="card-title">Change Password</div>
          <div class="form-group"><label>Current Password</label><input type="password" id="pw-current" /></div>
          <div class="form-group"><label>New Password</label><input type="password" id="pw-new" placeholder="At least 6 characters" /></div>
          <div class="form-group"><label>Confirm New Password</label><input type="password" id="pw-confirm" /></div>
          <div id="pw-error" class="form-error"></div>
          <button class="btn" onclick="TraineeProfile.changePassword()">Update Password</button>
        </div>
      </div>
    `;
  }

  function saveProfile() {
    const patch = {
      name: document.getElementById('pf-name').value.trim(),
      phone: document.getElementById('pf-phone').value.trim(),
      bio: document.getElementById('pf-bio').value.trim(),
    };
    const err = document.getElementById('pf-error');
    if (!patch.name) { err.textContent = 'Name cannot be empty.'; err.style.display = 'block'; return; }
    err.style.display = 'none';
    const updated = DB.updateUser(State.user.id, patch);
    State.setUser(updated);
    document.getElementById('sidebar-uname').textContent = updated.name;
    Utils.toast('Profile updated.');
  }

  async function changePassword() {
    const current = document.getElementById('pw-current').value;
    const next = document.getElementById('pw-new').value;
    const confirm = document.getElementById('pw-confirm').value;
    const err = document.getElementById('pw-error');
    err.style.display = 'none';

    const currentHash = await Utils.sha256(current);
    if (currentHash !== State.user.passwordHash) { err.textContent = 'Current password is incorrect.'; err.style.display = 'block'; return; }
    if (next.length < 6) { err.textContent = 'New password must be at least 6 characters.'; err.style.display = 'block'; return; }
    if (next !== confirm) { err.textContent = 'New passwords do not match.'; err.style.display = 'block'; return; }

    const newHash = await Utils.sha256(next);
    const updated = DB.updateUser(State.user.id, { passwordHash: newHash });
    State.setUser(updated);
    document.getElementById('pw-current').value = '';
    document.getElementById('pw-new').value = '';
    document.getElementById('pw-confirm').value = '';
    Utils.toast('Password updated.');
  }

  return { render, saveProfile, changePassword };
})();

App.register('profile', TraineeProfile.render);
