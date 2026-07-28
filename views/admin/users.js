/**
 * Trainee App — views/admin/users.js
 * Admin manages coach, trainee, and admin accounts.
 */
const AdminUsers = (() => {
  const filters = { search: '', role: 'all' };

  function render(c) {
    if (!Perms.requireRole('admin')) return;
    c.innerHTML = `
      <div class="section-header">
        <div class="section-title">Users</div>
        <button class="btn-sm btn-primary" onclick="AdminUsers.openCreate()">+ New User</button>
      </div>
      <div class="card">
        <div class="filter-bar" style="margin-bottom:16px">
          <input class="search-input" placeholder="Search by name or email…" oninput="AdminUsers.onSearch(this.value)" />
          <select onchange="AdminUsers.onRoleFilter(this.value)">
            <option value="all">All roles</option>
            <option value="admin">Admins</option>
            <option value="coach">Coaches</option>
            <option value="trainee">Trainees</option>
          </select>
        </div>
        <div id="users-table-wrap"></div>
      </div>
    `;
    _renderList();
  }

  function onSearch(v) { filters.search = v.toLowerCase(); _renderList(); }
  function onRoleFilter(v) { filters.role = v; _renderList(); }

  function _renderList() {
    let list = DB.users();
    if (filters.role !== 'all') list = list.filter(u => u.role === filters.role);
    if (filters.search) list = list.filter(u => u.name.toLowerCase().includes(filters.search) || u.email.toLowerCase().includes(filters.search));
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));

    const wrap = document.getElementById('users-table-wrap');
    wrap.innerHTML = list.length ? `
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Program</th><th>Status</th><th></th></tr></thead>
        <tbody>
          ${list.map(u => `
            <tr>
              <td>${Utils.escapeHtml(u.name)}</td>
              <td>${Utils.escapeHtml(u.email)}</td>
              <td>${Utils.pill(u.role, u.role === 'admin' ? 'pill-info' : u.role === 'coach' ? 'pill-accent' : 'pill-green')}</td>
              <td>${u.programId ? Utils.pill(DB.getProgram(u.programId)?.name || '—') : '—'}</td>
              <td>${u.active === false ? Utils.pill('Disabled', 'pill-red') : Utils.pill('Active', 'pill-green')}</td>
              <td style="text-align:right;white-space:nowrap">
                <button class="btn-sm btn-secondary" onclick="AdminUsers.openEdit('${u.id}')">Edit</button>
                ${u.role !== 'admin' ? `<button class="btn-sm ${u.active === false ? 'btn-success' : 'btn-danger'}" onclick="AdminUsers.toggleActive('${u.id}')">${u.active === false ? 'Enable' : 'Disable'}</button>` : ''}
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    ` : Utils.empty('No users match your filters');
  }

  function toggleActive(id) {
    const u = DB.findUserById(id);
    DB.setUserActive(id, u.active === false);
    Utils.toast(`${u.name} ${u.active === false ? 'disabled' : 'enabled'}.`);
    _renderList();
  }

  function openCreate() {
    const programOptions = DB.programs().map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    Utils.openModal('New User', `
      <div class="form-group">
        <label>Role</label>
        <select id="nu-role" onchange="AdminUsers.onRoleChange()">
          <option value="trainee">Trainee</option>
          <option value="coach">Coach</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Full Name</label><input id="nu-name" placeholder="Jane Doe" /></div>
        <div class="form-group"><label>Email</label><input id="nu-email" type="email" placeholder="jane@traineeapp.local" /></div>
      </div>
      <div class="form-group" id="nu-program-wrap">
        <label id="nu-program-label">Program</label>
        <select id="nu-program"><option value="">Select a program…</option>${programOptions}</select>
      </div>
      <div class="form-group"><label>Temporary Password</label><input id="nu-password" type="text" placeholder="At least 6 characters" /></div>
      <div id="nu-error" class="form-error"></div>
      <button class="btn" onclick="AdminUsers.submitCreate()">Create User</button>
    `);
  }

  function onRoleChange() {
    const role = document.getElementById('nu-role').value;
    document.getElementById('nu-program-wrap').style.display = role === 'admin' ? 'none' : 'block';
    document.getElementById('nu-program-label').textContent = role === 'coach' ? 'Specialty Program (optional)' : 'Program';
  }

  async function submitCreate() {
    const role = document.getElementById('nu-role').value;
    const name = document.getElementById('nu-name').value.trim();
    const email = document.getElementById('nu-email').value.trim().toLowerCase();
    const programId = document.getElementById('nu-program').value || null;
    const password = document.getElementById('nu-password').value;
    const err = document.getElementById('nu-error');
    err.style.display = 'none';

    if (!name || !email || !password) return _err(err, 'Please fill in all required fields.');
    if (password.length < 6) return _err(err, 'Password must be at least 6 characters.');
    if (role === 'trainee' && !programId) return _err(err, 'Please select a program for this trainee.');
    if (DB.findUserByEmail(email)) return _err(err, 'A user with that email already exists.');

    const passwordHash = await Utils.sha256(password);
    const user = DB.createUser({ name, email, passwordHash, role, programId: role === 'admin' ? null : programId });
    Utils.closeModal();
    Utils.toast(`${user.name} created as ${role}.`);
    _renderList();
  }

  function openEdit(id) {
    const u = DB.findUserById(id);
    const programOptions = DB.programs().map(p => `<option value="${p.id}" ${u.programId === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
    Utils.openModal(`Edit ${u.name}`, `
      <div class="form-row">
        <div class="form-group"><label>Full Name</label><input id="eu-name" value="${Utils.escapeHtml(u.name)}" /></div>
        <div class="form-group"><label>Phone</label><input id="eu-phone" value="${Utils.escapeHtml(u.phone || '')}" /></div>
      </div>
      ${u.role !== 'admin' ? `
      <div class="form-group">
        <label>${u.role === 'coach' ? 'Specialty Program' : 'Program'}</label>
        <select id="eu-program"><option value="">—</option>${programOptions}</select>
      </div>` : ''}
      <div class="form-group"><label>Bio</label><textarea id="eu-bio" rows="3">${Utils.escapeHtml(u.bio || '')}</textarea></div>
      <button class="btn" onclick="AdminUsers.submitEdit('${u.id}')">Save Changes</button>
    `);
  }

  function submitEdit(id) {
    const patch = {
      name: document.getElementById('eu-name').value.trim(),
      phone: document.getElementById('eu-phone').value.trim(),
      bio: document.getElementById('eu-bio').value.trim(),
    };
    const programEl = document.getElementById('eu-program');
    if (programEl) patch.programId = programEl.value || null;
    DB.updateUser(id, patch);
    Utils.closeModal();
    Utils.toast('User updated.');
    _renderList();
  }

  function _err(el, msg) { el.textContent = msg; el.style.display = 'block'; }

  return { render, onSearch, onRoleFilter, toggleActive, openCreate, onRoleChange, submitCreate, openEdit, submitEdit };
})();

App.register('users', AdminUsers.render);
