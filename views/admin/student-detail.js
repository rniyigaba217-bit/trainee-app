/**
 * Trainee App — views/admin/student-detail.js
 * Admin's per-student page — this is where "assign a coach to this
 * student" and "remove a coach from this student" live in-context,
 * alongside that student's real evaluation and absence history.
 */
const AdminStudentDetail = (() => {
  function render(c, params) {
    if (!Perms.requireRole('admin')) return;
    const traineeId = params && params.traineeId;
    const trainee = traineeId && DB.findUserById(traineeId);
    if (!trainee) { Utils.toast('Student not found.', 'error'); return App.navigate('students'); }

    const coaches = DB.coachesForTrainee(traineeId);
    const evals = DB.evaluationsForTrainee(traineeId);
    const absences = DB.absencesForTrainee(traineeId);
    const leaveRequests = DB.leaveRequestsForTrainee(traineeId);
    const avg = DB.averageScoreForTrainee(traineeId);
    const availableCoaches = DB.coaches().filter(coach => coach.active !== false && !DB.isAssigned(coach.id, traineeId));

    c.innerHTML = `
      <div class="back-link" onclick="App.navigate('students')">← Back to Students</div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">
            ${Utils.escapeHtml(trainee.name)}
            <button class="btn-sm btn-secondary" onclick="AdminUsers.openEdit('${trainee.id}')">Edit</button>
          </div>
          <div class="score-row"><span class="score-label">Program</span>${Utils.pill(DB.getProgram(trainee.programId)?.name || '—')}</div>
          <div class="score-row"><span class="score-label">Email</span><span>${Utils.escapeHtml(trainee.email)}</span></div>
          <div class="score-row"><span class="score-label">Phone</span><span>${Utils.escapeHtml(trainee.phone || '—')}</span></div>
          <div class="score-row"><span class="score-label">Joined</span><span>${Utils.formatDate(trainee.joinedAt)}</span></div>
          <div class="score-row"><span class="score-label">Average Score</span>${avg !== null ? Utils.pill(avg.toFixed(1) + '/5', Utils.scorePill(avg)) : '—'}</div>
          <div class="score-row"><span class="score-label">Status</span>${trainee.active === false ? Utils.pill('Disabled', 'pill-red') : Utils.pill('Active', 'pill-green')}</div>
        </div>

        <div class="card">
          <div class="card-title">Assigned Coach${coaches.length === 1 ? '' : 'es'} (${coaches.length})</div>
          ${coaches.length ? coaches.map(coach => `
            <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
              <div style="display:flex;align-items:center;gap:10px;cursor:pointer" onclick="App.navigate('coach-detail',{coachId:'${coach.id}'})">
                <div class="avatar">${Utils.initials(coach.name)}</div>
                <div>
                  <div style="font-weight:600">${Utils.escapeHtml(coach.name)}</div>
                  <div style="font-size:.78rem;color:var(--text2)">${Utils.escapeHtml(coach.email)}</div>
                </div>
              </div>
              <button class="btn-sm btn-danger" onclick="AdminStudentDetail.unassign('${coach.id}','${trainee.id}')">Remove</button>
            </div>
          `).join('') : Utils.empty('No coach assigned yet.')}

          <div style="margin-top:16px">
            <label style="display:block;color:var(--text2);font-size:.85rem;margin-bottom:6px;font-weight:500">Assign a Coach</label>
            <div style="display:flex;gap:8px">
              <select id="assign-coach-select" style="flex:1;background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:9px 12px;color:var(--text)">
                ${availableCoaches.length ? availableCoaches.map(coach => `<option value="${coach.id}">${Utils.escapeHtml(coach.name)}${coach.programId ? ' — ' + DB.getProgram(coach.programId)?.name : ''}</option>`).join('') : '<option value="">No available coaches</option>'}
              </select>
              <button class="btn-sm btn-primary" ${availableCoaches.length ? '' : 'disabled'} onclick="AdminStudentDetail.assign('${trainee.id}')">Assign</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Leave Requests (${leaveRequests.length})</div>
        ${leaveRequests.length ? `
          <table><thead><tr><th>Dates</th><th>Reason</th><th>Status</th><th></th></tr></thead><tbody>
            ${leaveRequests.map(r => `<tr>
              <td>${Utils.dateRange(r.startDate, r.endDate)}</td>
              <td>${Utils.escapeHtml(r.reason)}</td>
              <td>${Utils.leaveStatusPill(r.status)}</td>
              <td style="text-align:right;white-space:nowrap">
                ${r.status === 'pending' ? `
                  <button class="btn-sm btn-success" onclick="AdminStudentDetail.decideLeave('${r.id}','approved')">Approve</button>
                  <button class="btn-sm btn-danger" onclick="AdminStudentDetail.decideLeave('${r.id}','rejected')">Reject</button>
                ` : ''}
              </td>
            </tr>`).join('')}
          </tbody></table>
        ` : Utils.empty('No leave requests on record')}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">Evaluation History (${evals.length})</div>
          ${evals.length ? evals.map(e => _evalCard(e)).join('') : Utils.empty('No evaluations yet')}
        </div>
        <div class="card">
          <div class="card-title">Absence History (${absences.length})</div>
          ${absences.length ? `
            <table><thead><tr><th>Date</th><th>Type</th><th>Reason</th></tr></thead><tbody>
              ${absences.map(a => `<tr>
                <td>${Utils.formatDate(a.date)}</td>
                <td>${Utils.pill(a.duration === 'full' ? 'Full day' : 'Half day', a.duration === 'full' ? 'pill-red' : 'pill-yellow')}</td>
                <td>${Utils.escapeHtml(a.reason)}</td>
              </tr>`).join('')}
            </tbody></table>
          ` : Utils.empty('No absences on record')}
        </div>
      </div>
    `;
  }

  function _evalCard(e) {
    const rows = DB.SCORE_KEYS.map(k => `
      <div class="score-row">
        <span class="score-label">${k[0].toUpperCase() + k.slice(1)}</span>
        ${Utils.progressBar(e.scores[k] * 20, Utils.scoreColor(e.scores[k]))}
        <span class="score-val">${e.scores[k]}</span>
      </div>`).join('');
    return `
      <div style="border:1px solid var(--border);border-radius:10px;padding:16px;margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <strong>${Utils.formatDate(e.date)}</strong>
          ${Utils.pill(DB.overallScore(e.scores).toFixed(1) + '/5', Utils.scorePill(DB.overallScore(e.scores)))}
        </div>
        ${rows}
        ${e.comments ? `<p style="color:var(--text2);font-size:.85rem;margin-top:10px;line-height:1.6">"${Utils.escapeHtml(e.comments)}"</p>` : ''}
        <div style="font-size:.75rem;color:var(--text2);margin-top:8px">by ${Utils.escapeHtml(DB.findUserById(e.coachId)?.name || '—')}</div>
      </div>`;
  }

  function assign(traineeId) {
    const coachId = document.getElementById('assign-coach-select').value;
    if (!coachId) return;
    const rec = DB.assignCoach(coachId, traineeId, State.user.id);
    if (!rec) return Utils.toast('This coach is already assigned to this student.', 'error');
    Utils.toast('Coach assigned.');
    App.navigate('student-detail', { traineeId });
  }

  function unassign(coachId, traineeId) {
    const asg = DB.assignmentsForTrainee(traineeId).find(a => a.coachId === coachId);
    if (!asg) return;
    Utils.confirmDialog('Remove this coach from this student?', () => {
      DB.removeAssignment(asg.id);
      Utils.toast('Coach removed.');
      App.navigate('student-detail', { traineeId });
    });
  }

  function decideLeave(id, decision) {
    const traineeId = DB.leaveRequests().find(r => r.id === id)?.traineeId;
    try {
      DB.decideLeaveRequest(id, decision, State.user);
      Utils.toast(`Leave request ${decision}.`);
      App.navigate('student-detail', { traineeId });
    } catch (e) {
      Utils.toast(e.message, 'error');
    }
  }

  return { render, assign, unassign, decideLeave };
})();

App.register('student-detail', AdminStudentDetail.render);
