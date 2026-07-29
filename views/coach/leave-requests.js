/**
 * Trainee App — views/coach/leave-requests.js
 * Leave requests from trainees this coach is assigned to. Approve/reject
 * writes go through DB.decideLeaveRequest, which re-checks the assignment
 * via Perms.canManageLeaveRequest — not just hidden in the UI.
 */
const CoachLeaveRequests = (() => {
  function render(c) {
    const traineeIds = Perms.myTraineeIds(State.user.id);
    const requests = DB.leaveRequestsForTrainees(traineeIds);
    const pending = requests.filter(r => r.status === 'pending');

    c.innerHTML = `
      <div class="card" style="margin-bottom:20px">
        <div class="card-title">Pending Requests (${pending.length})</div>
        ${pending.length ? `
          <table><thead><tr><th>Trainee</th><th>Dates</th><th>Reason</th><th></th></tr></thead><tbody>
            ${pending.map(r => `<tr>
              <td>${Utils.escapeHtml(DB.findUserById(r.traineeId)?.name || '—')}</td>
              <td>${Utils.dateRange(r.startDate, r.endDate)}</td>
              <td>${Utils.escapeHtml(r.reason)}</td>
              <td style="text-align:right;white-space:nowrap">
                <button class="btn-sm btn-success" onclick="CoachLeaveRequests.decide('${r.id}','approved')">Approve</button>
                <button class="btn-sm btn-danger" onclick="CoachLeaveRequests.decide('${r.id}','rejected')">Reject</button>
              </td>
            </tr>`).join('')}
          </tbody></table>
        ` : Utils.empty('No pending leave requests')}
      </div>

      <div class="card">
        <div class="card-title">All Leave Requests (${requests.length})</div>
        ${requests.length ? `
          <table><thead><tr><th>Trainee</th><th>Dates</th><th>Reason</th><th>Status</th></tr></thead><tbody>
            ${requests.map(r => `<tr class="clickable" onclick="App.navigate('trainee-detail',{traineeId:'${r.traineeId}'})">
              <td>${Utils.escapeHtml(DB.findUserById(r.traineeId)?.name || '—')}</td>
              <td>${Utils.dateRange(r.startDate, r.endDate)}</td>
              <td>${Utils.escapeHtml(r.reason)}</td>
              <td>${Utils.leaveStatusPill(r.status)}</td>
            </tr>`).join('')}
          </tbody></table>
        ` : Utils.empty('No leave requests from your trainees yet')}
      </div>
    `;
  }

  function decide(id, decision) {
    try {
      DB.decideLeaveRequest(id, decision, State.user);
      Utils.toast(`Leave request ${decision}.`);
      App.navigate('leave-requests');
    } catch (e) {
      Utils.toast(e.message, 'error');
    }
  }

  return { render, decide };
})();
