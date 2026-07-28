/**
 * Trainee App — views/admin/assignments.js
 * Only an admin can link a coach to a trainee — this is the sole
 * place that grants a coach the right to evaluate that trainee.
 */
const AdminAssignments = (() => {
  let programFilter = 'all';

  function render(c) {
    if (!Perms.requireRole('admin')) return;
    const trainees = DB.trainees().filter(t => t.active !== false).sort((a, b) => a.name.localeCompare(b.name));
    const coaches = DB.coaches().filter(u => u.active !== false).sort((a, b) => a.name.localeCompare(b.name));
    const programOptions = DB.programs().map(p => `<option value="${p.id}">${p.name}</option>`).join('');

    c.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-title">Assign a Coach to a Trainee</div>
          <div class="form-group">
            <label>Trainee</label>
            <select id="asg-trainee">
              <option value="">Select a trainee…</option>
              ${trainees.map(t => `<option value="${t.id}">${Utils.escapeHtml(t.name)} — ${DB.getProgram(t.programId)?.name || ''}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Coach</label>
            <select id="asg-coach">
              <option value="">Select a coach…</option>
              ${coaches.map(coach => `<option value="${coach.id}">${Utils.escapeHtml(coach.name)}${coach.programId ? ' — ' + DB.getProgram(coach.programId)?.name : ''}</option>`).join('')}
            </select>
          </div>
          <div id="asg-error" class="form-error"></div>
          <button class="btn" onclick="AdminAssignments.submit()">Assign Coach</button>
        </div>
        <div class="card">
          <div class="card-title">How this works</div>
          <p style="color:var(--text2);font-size:.88rem;line-height:1.7">
            A coach can only submit an evaluation for a trainee once they appear here as an assigned pair.
            A trainee can have more than one coach if needed. Remove a row below to revoke a coach's access
            to that trainee's evaluations.
          </p>
        </div>
      </div>

      <div class="card">
        <div class="section-header" style="margin-bottom:12px">
          <div class="card-title" style="margin:0">Current Assignments</div>
          <select onchange="AdminAssignments.onFilter(this.value)">
            <option value="all">All programs</option>
            ${programOptions}
          </select>
        </div>
        <div id="asg-table-wrap"></div>
      </div>
    `;
    _renderTable();
  }

  function onFilter(v) { programFilter = v; _renderTable(); }

  function _renderTable() {
    let list = DB.assignments();
    if (programFilter !== 'all') list = list.filter(a => DB.findUserById(a.traineeId)?.programId === programFilter);
    list = [...list].sort((a, b) => (DB.findUserById(a.traineeId)?.name || '').localeCompare(DB.findUserById(b.traineeId)?.name || ''));

    const wrap = document.getElementById('asg-table-wrap');
    wrap.innerHTML = list.length ? `
      <table>
        <thead><tr><th>Trainee</th><th>Program</th><th>Coach</th><th>Assigned</th><th></th></tr></thead>
        <tbody>
          ${list.map(a => {
            const trainee = DB.findUserById(a.traineeId);
            const coach = DB.findUserById(a.coachId);
            return `<tr>
              <td>${Utils.escapeHtml(trainee?.name || 'Unknown')}</td>
              <td>${Utils.pill(DB.getProgram(trainee?.programId)?.name || '—')}</td>
              <td>${Utils.escapeHtml(coach?.name || 'Unknown')}</td>
              <td>${Utils.formatDate(a.assignedAt)}</td>
              <td style="text-align:right"><button class="btn-sm btn-danger" onclick="AdminAssignments.remove('${a.id}')">Remove</button></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    ` : Utils.empty('No assignments match this filter');
  }

  function submit() {
    const traineeId = document.getElementById('asg-trainee').value;
    const coachId = document.getElementById('asg-coach').value;
    const err = document.getElementById('asg-error');
    err.style.display = 'none';
    if (!traineeId || !coachId) { err.textContent = 'Please select both a trainee and a coach.'; err.style.display = 'block'; return; }
    const rec = DB.assignCoach(coachId, traineeId, State.user.id);
    if (!rec) { err.textContent = 'This coach is already assigned to this trainee.'; err.style.display = 'block'; return; }
    Utils.toast('Coach assigned successfully.');
    render(document.getElementById('main-content'));
  }

  function remove(id) {
    Utils.confirmDialog('Remove this coach assignment? The coach will no longer be able to evaluate this trainee.', () => {
      DB.removeAssignment(id);
      Utils.toast('Assignment removed.');
      _renderTable();
    });
  }

  return { render, onFilter, submit, remove };
})();

App.register('assignments', AdminAssignments.render);
