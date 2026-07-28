/**
 * Trainee App — views/admin/coach-detail.js
 * The mirror image of student-detail.js — assign/remove trainees
 * for this coach right where you're looking at their workload.
 */
const AdminCoachDetail = (() => {
  function render(c, params) {
    if (!Perms.requireRole('admin')) return;
    const coachId = params && params.coachId;
    const coach = coachId && DB.findUserById(coachId);
    if (!coach) { Utils.toast('Coach not found.', 'error'); return App.navigate('coaches'); }

    const trainees = DB.traineesForCoach(coachId);
    const evals = DB.evaluationsByCoach(coachId);
    const avg = evals.length ? evals.reduce((s, e) => s + DB.overallScore(e.scores), 0) / evals.length : null;
    const availableTrainees = DB.trainees().filter(t => t.active !== false && !DB.isAssigned(coachId, t.id));

    c.innerHTML = `
      <div class="back-link" onclick="App.navigate('coaches')">← Back to Coaches</div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">
            ${Utils.escapeHtml(coach.name)}
            <button class="btn-sm btn-secondary" onclick="AdminUsers.openEdit('${coach.id}')">Edit</button>
          </div>
          <div class="score-row"><span class="score-label">Specialty</span>${coach.programId ? Utils.pill(DB.getProgram(coach.programId)?.name || '—') : '—'}</div>
          <div class="score-row"><span class="score-label">Email</span><span>${Utils.escapeHtml(coach.email)}</span></div>
          <div class="score-row"><span class="score-label">Phone</span><span>${Utils.escapeHtml(coach.phone || '—')}</span></div>
          <div class="score-row"><span class="score-label">Joined</span><span>${Utils.formatDate(coach.joinedAt)}</span></div>
          <div class="score-row"><span class="score-label">Evaluations Given</span><span style="font-weight:700">${evals.length}</span></div>
          <div class="score-row"><span class="score-label">Avg. Score Given</span>${avg !== null ? Utils.pill(avg.toFixed(1) + '/5', Utils.scorePill(avg)) : '—'}</div>
          <div class="score-row"><span class="score-label">Status</span>${coach.active === false ? Utils.pill('Disabled', 'pill-red') : Utils.pill('Active', 'pill-green')}</div>
        </div>

        <div class="card">
          <div class="card-title">Assigned Trainees (${trainees.length})</div>
          ${trainees.length ? trainees.map(t => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
              <div style="display:flex;align-items:center;gap:10px;cursor:pointer" onclick="App.navigate('student-detail',{traineeId:'${t.id}'})">
                <div class="avatar">${Utils.initials(t.name)}</div>
                <div>
                  <div style="font-weight:600">${Utils.escapeHtml(t.name)}</div>
                  <div style="font-size:.78rem;color:var(--text2)">${DB.getProgram(t.programId)?.name || ''}</div>
                </div>
              </div>
              <button class="btn-sm btn-danger" onclick="AdminCoachDetail.unassign('${coach.id}','${t.id}')">Remove</button>
            </div>
          `).join('') : Utils.empty('No trainees assigned yet.')}

          <div style="margin-top:16px">
            <label style="display:block;color:var(--text2);font-size:.85rem;margin-bottom:6px;font-weight:500">Assign a Trainee</label>
            <div style="display:flex;gap:8px">
              <select id="assign-trainee-select" style="flex:1;background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:9px 12px;color:var(--text)">
                ${availableTrainees.length ? availableTrainees.map(t => `<option value="${t.id}">${Utils.escapeHtml(t.name)} — ${DB.getProgram(t.programId)?.name || ''}</option>`).join('') : '<option value="">No available trainees</option>'}
              </select>
              <button class="btn-sm btn-primary" ${availableTrainees.length ? '' : 'disabled'} onclick="AdminCoachDetail.assign('${coach.id}')">Assign</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Evaluations Given (${evals.length})</div>
        ${evals.length ? `
          <table>
            <thead><tr><th>Trainee</th><th>Program</th><th>Date</th><th>Score</th></tr></thead>
            <tbody>
              ${evals.map(e => {
                const score = DB.overallScore(e.scores);
                return `<tr class="clickable" onclick="App.navigate('student-detail',{traineeId:'${e.traineeId}'})">
                  <td>${Utils.escapeHtml(DB.findUserById(e.traineeId)?.name || '—')}</td>
                  <td>${Utils.pill(DB.getProgram(e.programId)?.name || '—')}</td>
                  <td>${Utils.formatDate(e.date)}</td>
                  <td>${Utils.pill(score.toFixed(1) + '/5', Utils.scorePill(score))}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        ` : Utils.empty('No evaluations given yet')}
      </div>
    `;
  }

  function assign(coachId) {
    const traineeId = document.getElementById('assign-trainee-select').value;
    if (!traineeId) return;
    const rec = DB.assignCoach(coachId, traineeId, State.user.id);
    if (!rec) return Utils.toast('This trainee is already assigned to this coach.', 'error');
    Utils.toast('Trainee assigned.');
    App.navigate('coach-detail', { coachId });
  }

  function unassign(coachId, traineeId) {
    const asg = DB.assignmentsForCoach(coachId).find(a => a.traineeId === traineeId);
    if (!asg) return;
    Utils.confirmDialog('Remove this trainee from this coach?', () => {
      DB.removeAssignment(asg.id);
      Utils.toast('Trainee removed.');
      App.navigate('coach-detail', { coachId });
    });
  }

  return { render, assign, unassign };
})();

App.register('coach-detail', AdminCoachDetail.render);
