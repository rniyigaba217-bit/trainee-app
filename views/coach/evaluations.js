/**
 * Trainee App — views/coach/evaluations.js
 * Evaluation history for evaluations THIS coach has given.
 */
const CoachEvaluations = (() => {
  function render(c) {
    const evals = DB.evaluationsByCoach(State.user.id);
    c.innerHTML = `
      <div class="card">
        <div class="card-title">Evaluations I've Given (${evals.length})</div>
        ${evals.length ? `
          <table>
            <thead><tr><th>Trainee</th><th>Program</th><th>Date</th><th>Score</th><th></th></tr></thead>
            <tbody>
              ${evals.map(e => {
                const score = DB.overallScore(e.scores);
                return `<tr class="clickable" onclick="App.navigate('trainee-detail',{traineeId:'${e.traineeId}'})">
                  <td>${Utils.escapeHtml(DB.findUserById(e.traineeId)?.name || '—')}</td>
                  <td>${Utils.pill(DB.getProgram(e.programId)?.name || '—')}</td>
                  <td>${Utils.formatDate(e.date)}</td>
                  <td>${Utils.pill(score.toFixed(1) + '/5', Utils.scorePill(score))}</td>
                  <td style="text-align:right"><button class="btn-sm btn-secondary" onclick="event.stopPropagation();App.navigate('trainee-detail',{traineeId:'${e.traineeId}'})">View</button></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        ` : Utils.empty('You have not submitted any evaluations yet.')}
      </div>
    `;
  }
  return { render };
})();
