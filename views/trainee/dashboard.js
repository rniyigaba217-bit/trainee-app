/**
 * Trainee App — views/trainee/dashboard.js
 */
const TraineeDashboard = (() => {
  function render(c) {
    const traineeId = State.user.id;
    const evals = DB.evaluationsForTrainee(traineeId);
    const absences = DB.absencesForTrainee(traineeId);
    const coaches = DB.coachesForTrainee(traineeId);
    const avg = DB.averageScoreForTrainee(traineeId);
    const latest = evals[0];

    let trend = '';
    if (evals.length >= 2) {
      const diff = DB.overallScore(evals[0].scores) - DB.overallScore(evals[1].scores);
      trend = diff > 0 ? `<span class="up">▲ improving</span>` : diff < 0 ? `<span class="down">▼ declining</span>` : 'steady';
    }

    c.innerHTML = `
      <div class="stats-grid">
        ${Utils.statCard('⭐', 'rgba(16,185,129,.15)', avg !== null ? avg.toFixed(1) + '/5' : '—', 'Average Score', trend)}
        ${Utils.statCard('📝', 'rgba(13,148,136,.15)', evals.length, 'Evaluations Received')}
        ${Utils.statCard('📅', 'rgba(248,113,113,.15)', absences.length, 'Absences Logged')}
        ${Utils.statCard('🎯', 'rgba(167,139,250,.15)', coaches.length, coaches.length === 1 ? 'My Coach' : 'My Coaches')}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">Latest Evaluation Breakdown</div>
          ${latest ? Utils.barChart(DB.SCORE_KEYS.map(k => ({ label: k.slice(0,4), value: latest.scores[k], color: Utils.scoreColor(latest.scores[k]) }))) : Utils.empty('No evaluations yet')}
        </div>
        <div class="card">
          <div class="card-title">My Coach${coaches.length === 1 ? '' : 'es'}</div>
          ${coaches.length ? coaches.map(coach => `
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
              <div class="avatar">${Utils.initials(coach.name)}</div>
              <div>
                <div style="font-weight:600">${Utils.escapeHtml(coach.name)}</div>
                <div style="font-size:.78rem;color:var(--text2)">${Utils.escapeHtml(coach.email)}</div>
              </div>
            </div>`).join('') : Utils.empty('No coach assigned yet. An admin will assign one soon.')}
        </div>
      </div>
    `;
  }
  return { render };
})();
