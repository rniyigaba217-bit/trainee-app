/**
 * Trainee App — views/coach/new-evaluation.js
 * The trainee dropdown is built ONLY from Perms.myTraineeIds, and
 * DB.addEvaluation re-checks Perms.isAssignedCoach before writing —
 * this is the "only an assigned coach can evaluate" requirement.
 */
const CoachNewEvaluation = (() => {
  const LABELS = { technical:'Technical / Domain Skill', communication:'Communication', teamwork:'Teamwork', initiative:'Initiative', professionalism:'Professionalism' };
  let scores = {};

  function render(c, params) {
    if (!Perms.requireRole('coach')) return;
    const coachId = State.user.id;
    const trainees = DB.traineesForCoach(coachId).sort((a, b) => a.name.localeCompare(b.name));

    if (!trainees.length) {
      c.innerHTML = `<div class="card">${Utils.empty('You have no assigned trainees yet. Ask an admin to assign one before submitting an evaluation.')}</div>`;
      return;
    }

    scores = { technical:3, communication:3, teamwork:3, initiative:3, professionalism:3 };
    const preselect = params && params.traineeId && trainees.some(t => t.id === params.traineeId) ? params.traineeId : '';

    c.innerHTML = `
      <div class="card" style="max-width:640px">
        <div class="card-title">New Evaluation</div>
        <div class="form-group">
          <label>Trainee</label>
          <select id="ev-trainee">
            <option value="">Select one of your assigned trainees…</option>
            ${trainees.map(t => `<option value="${t.id}" ${t.id === preselect ? 'selected' : ''}>${Utils.escapeHtml(t.name)} — ${DB.getProgram(t.programId)?.name || ''}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Date</label>
          <input type="date" id="ev-date" value="${new Date().toISOString().slice(0,10)}" />
        </div>

        ${DB.SCORE_KEYS.map(k => `
          <div class="form-group">
            <label>${LABELS[k]}</label>
            <div class="star-select" id="stars-${k}">${_starsHtml(k)}</div>
          </div>
        `).join('')}

        <div class="form-group">
          <label>Comments</label>
          <textarea id="ev-comments" rows="4" placeholder="Overall feedback for this evaluation…"></textarea>
        </div>
        <div id="ev-error" class="form-error"></div>
        <button class="btn" onclick="CoachNewEvaluation.submit()">Submit Evaluation</button>
      </div>
    `;
  }

  function _starsHtml(key) {
    return [1, 2, 3, 4, 5].map(i =>
      `<button type="button" class="star-btn ${i <= scores[key] ? 'on' : ''}" onclick="CoachNewEvaluation.setScore('${key}',${i})">★</button>`
    ).join('');
  }

  function setScore(key, val) {
    scores[key] = val;
    document.getElementById(`stars-${key}`).innerHTML = _starsHtml(key);
  }

  function submit() {
    const traineeId = document.getElementById('ev-trainee').value;
    const date = document.getElementById('ev-date').value;
    const comments = document.getElementById('ev-comments').value.trim();
    const err = document.getElementById('ev-error');
    err.style.display = 'none';

    if (!traineeId) { err.textContent = 'Please select a trainee.'; err.style.display = 'block'; return; }
    if (!date) { err.textContent = 'Please select a date.'; err.style.display = 'block'; return; }

    try {
      DB.addEvaluation({ coachId: State.user.id, traineeId, date, scores: { ...scores }, comments });
      Utils.toast('Evaluation submitted.');
      App.navigate('trainee-detail', { traineeId });
    } catch (e) {
      err.textContent = e.message || 'Could not submit this evaluation.';
      err.style.display = 'block';
    }
  }

  return { render, setScore, submit };
})();

App.register('new-evaluation', CoachNewEvaluation.render);
