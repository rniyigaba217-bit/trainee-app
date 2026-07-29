/**
 * Trainee App — views/coach/trainee-detail.js
 * Drill-down profile a coach may only open for a trainee they are
 * assigned to — enforced via Perms.canSeeTrainee, not just the UI.
 */
const CoachTraineeDetail = (() => {
  function render(c, params) {
    if (!Perms.requireRole('coach', 'admin')) return;
    const traineeId = params && params.traineeId;
    const trainee = traineeId && DB.findUserById(traineeId);

    if (!trainee || !Perms.canSeeTrainee(State.user, traineeId)) {
      Utils.toast('You are not assigned to that trainee.', 'error');
      return App.navigate('my-trainees');
    }

    const evals = DB.evaluationsForTrainee(traineeId);
    const absences = DB.absencesForTrainee(traineeId);
    const leaveRequests = DB.leaveRequestsForTrainee(traineeId);
    const avg = DB.averageScoreForTrainee(traineeId);

    c.innerHTML = `
      <div class="back-link" onclick="App.navigate('my-trainees')">← Back to My Trainees</div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">${Utils.escapeHtml(trainee.name)}</div>
          <div class="score-row"><span class="score-label">Program</span>${Utils.pill(DB.getProgram(trainee.programId)?.name || '—')}</div>
          <div class="score-row"><span class="score-label">Email</span><span>${Utils.escapeHtml(trainee.email)}</span></div>
          <div class="score-row"><span class="score-label">Phone</span><span>${Utils.escapeHtml(trainee.phone || '—')}</span></div>
          <div class="score-row"><span class="score-label">Joined</span><span>${Utils.formatDate(trainee.joinedAt)}</span></div>
          <div class="score-row"><span class="score-label">Average Score</span>${avg !== null ? Utils.pill(avg.toFixed(1) + '/5', Utils.scorePill(avg)) : '—'}</div>
          <button class="btn-sm btn-primary" style="margin-top:10px" onclick="App.navigate('new-evaluation',{traineeId:'${trainee.id}'})">+ New Evaluation</button>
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
                  <button class="btn-sm btn-success" onclick="CoachTraineeDetail.decideLeave('${r.id}','approved')">Approve</button>
                  <button class="btn-sm btn-danger" onclick="CoachTraineeDetail.decideLeave('${r.id}','rejected')">Reject</button>
                ` : ''}
              </td>
            </tr>`).join('')}
          </tbody></table>
        ` : Utils.empty('No leave requests on record')}
      </div>

      <div class="card">
        <div class="card-title">Evaluation History (${evals.length})</div>
        ${evals.length ? evals.map(e => _evalCard(e)).join('') : Utils.empty('No evaluations yet')}
      </div>
    `;
  }

  function decideLeave(id, decision) {
    try {
      DB.decideLeaveRequest(id, decision, State.user);
      Utils.toast(`Leave request ${decision}.`);
      App.navigate('trainee-detail', { traineeId: DB.leaveRequests().find(r => r.id === id)?.traineeId });
    } catch (e) {
      Utils.toast(e.message, 'error');
    }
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

  return { render, decideLeave };
})();

App.register('trainee-detail', CoachTraineeDetail.render);
