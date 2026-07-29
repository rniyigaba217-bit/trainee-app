/**
 * Trainee App — views/trainee/leave-requests.js
 * A trainee can only ever request leave for themselves — traineeId is
 * always State.user.id, never taken from user input.
 */
const TraineeLeaveRequests = (() => {
  function render(c) {
    if (!Perms.requireRole('trainee')) return;
    const requests = DB.leaveRequestsForTrainee(State.user.id);
    const today = new Date().toISOString().slice(0, 10);
    c.innerHTML = `
      <div class="card" style="max-width:520px;margin-bottom:20px">
        <div class="card-title">Request Leave</div>
        <div class="form-group">
          <label>Start Date</label>
          <input type="date" id="lr-start" value="${today}" />
        </div>
        <div class="form-group">
          <label>End Date</label>
          <input type="date" id="lr-end" value="${today}" />
        </div>
        <div class="form-group">
          <label>Reason</label>
          <textarea id="lr-reason" rows="3" placeholder="Briefly explain the reason for your leave…"></textarea>
        </div>
        <div id="lr-error" class="form-error"></div>
        <button class="btn" onclick="TraineeLeaveRequests.submit()">Submit Request</button>
      </div>

      <div class="card">
        <div class="card-title">My Leave Request History (${requests.length})</div>
        ${requests.length ? `
          <table><thead><tr><th>Dates</th><th>Reason</th><th>Status</th></tr></thead><tbody>
            ${requests.map(r => `<tr>
              <td>${Utils.dateRange(r.startDate, r.endDate)}</td>
              <td>${Utils.escapeHtml(r.reason)}</td>
              <td>${Utils.leaveStatusPill(r.status)}</td>
            </tr>`).join('')}
          </tbody></table>
        ` : Utils.empty('No leave requests yet')}
      </div>
    `;
  }

  function submit() {
    const startDate = document.getElementById('lr-start').value;
    const endDate = document.getElementById('lr-end').value;
    const reason = document.getElementById('lr-reason').value.trim();
    const err = document.getElementById('lr-error');
    err.style.display = 'none';
    if (!startDate || !endDate || !reason) { err.textContent = 'Please provide a start date, end date, and a reason.'; err.style.display = 'block'; return; }
    if (endDate < startDate) { err.textContent = 'End date cannot be before the start date.'; err.style.display = 'block'; return; }

    DB.addLeaveRequest({ traineeId: State.user.id, startDate, endDate, reason });
    Utils.toast('Leave request submitted.');
    App.navigate('leave-requests');
  }

  return { render, submit };
})();
