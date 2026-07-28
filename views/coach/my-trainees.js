/**
 * Trainee App — views/coach/my-trainees.js
 */
const CoachMyTrainees = (() => {
  function render(c) {
    if (!Perms.requireRole('coach')) return;
    const trainees = DB.traineesForCoach(State.user.id).sort((a, b) => a.name.localeCompare(b.name));
    c.innerHTML = `
      <div class="card">
        <div class="card-title">My Trainees (${trainees.length})</div>
        ${trainees.length ? `
          <table>
            <thead><tr><th>Name</th><th>Program</th><th>Avg. Score</th><th>Absences</th><th></th></tr></thead>
            <tbody>
              ${trainees.map(t => {
                const avg = DB.averageScoreForTrainee(t.id);
                const absences = DB.absencesForTrainee(t.id).length;
                return `<tr class="clickable" onclick="App.navigate('trainee-detail',{traineeId:'${t.id}'})">
                  <td>${Utils.escapeHtml(t.name)}</td>
                  <td>${Utils.pill(DB.getProgram(t.programId)?.name || '—')}</td>
                  <td>${avg !== null ? Utils.pill(avg.toFixed(1) + '/5', Utils.scorePill(avg)) : '—'}</td>
                  <td>${absences}</td>
                  <td style="text-align:right"><button class="btn-sm btn-secondary" onclick="event.stopPropagation();App.navigate('trainee-detail',{traineeId:'${t.id}'})">View</button></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        ` : Utils.empty('No trainees have been assigned to you yet. Ask an admin to assign one.')}
      </div>
    `;
  }
  return { render };
})();

App.register('my-trainees', CoachMyTrainees.render);
