/**
 * Trainee App — views/trainee/evaluations.js
 * Read-only — a trainee can view but never edit an evaluation.
 */
const TraineeEvaluations = (() => {
  function render(c) {
    const evals = DB.evaluationsForTrainee(State.user.id);
    c.innerHTML = `
      <div class="card">
        <div class="card-title">My Evaluations (${evals.length})</div>
        ${evals.length ? evals.map(e => _evalCard(e)).join('') : Utils.empty('No evaluations yet. Your coach will add one after your next review.')}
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

  return { render };
})();
