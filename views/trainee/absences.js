/**
 * Trainee App — views/trainee/absences.js
 * A trainee can only ever write to their own absence records —
 * traineeId is always State.user.id, never taken from user input.
 */
const TraineeAbsences = (() => {
  function render(c) {
    if (!Perms.requireRole('trainee')) return;
    const absences = DB.absencesForTrainee(State.user.id);
    c.innerHTML = `
      <div class="card" style="max-width:520px;margin-bottom:20px">
        <div class="card-title">Log an Absence</div>
        <div class="form-group">
          <label>Date</label>
          <input type="date" id="ab-date" value="${new Date().toISOString().slice(0,10)}" />
        </div>
        <div class="form-group">
          <label>Duration</label>
          <select id="ab-duration">
            <option value="full">Full day</option>
            <option value="half">Half day</option>
          </select>
        </div>
        <div class="form-group">
          <label>Reason</label>
          <textarea id="ab-reason" rows="3" placeholder="Briefly explain the reason for your absence…"></textarea>
        </div>
        <div id="ab-error" class="form-error"></div>
        <button class="btn" onclick="TraineeAbsences.submit()">Log Absence</button>
      </div>

      <div class="card">
        <div class="card-title">My Absence History (${absences.length})</div>
        ${absences.length ? `
          <table><thead><tr><th>Date</th><th>Type</th><th>Reason</th></tr></thead><tbody>
            ${absences.map(a => `<tr>
              <td>${Utils.formatDate(a.date)}</td>
              <td>${Utils.pill(a.duration === 'full' ? 'Full day' : 'Half day', a.duration === 'full' ? 'pill-red' : 'pill-yellow')}</td>
              <td>${Utils.escapeHtml(a.reason)}</td>
            </tr>`).join('')}
          </tbody></table>
        ` : Utils.empty('No absences logged yet')}
      </div>
    `;
  }

  function submit() {
    const date = document.getElementById('ab-date').value;
    const duration = document.getElementById('ab-duration').value;
    const reason = document.getElementById('ab-reason').value.trim();
    const err = document.getElementById('ab-error');
    err.style.display = 'none';
    if (!date || !reason) { err.textContent = 'Please provide a date and a reason.'; err.style.display = 'block'; return; }

    DB.addAbsence({ traineeId: State.user.id, date, duration, reason });
    Utils.toast('Absence logged.');
    App.navigate('absences');
  }

  return { render, submit };
})();

App.register('absences', TraineeAbsences.render);
