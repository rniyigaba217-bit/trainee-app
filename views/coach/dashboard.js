/**
 * Trainee App — views/coach/dashboard.js
 */
const CoachDashboard = (() => {
  function render(c) {
    const coachId = State.user.id;
    const myTrainees = DB.traineesForCoach(coachId).filter(t => t.active !== false);
    const myEvals = DB.evaluationsByCoach(coachId);
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const needsReview = myTrainees.filter(t => {
      const evs = DB.evaluationsForTrainee(t.id).filter(e => e.coachId === coachId);
      return !evs.length || new Date(evs[0].date).getTime() < cutoff;
    });
    const recentAbsences = DB.absencesForTrainees(myTrainees.map(t => t.id)).slice(0, 6);
    const avgGiven = myEvals.length ? myEvals.reduce((s, e) => s + DB.overallScore(e.scores), 0) / myEvals.length : null;

    c.innerHTML = `
      <div class="stats-grid">
        ${Utils.statCard('🧑‍🎓', 'rgba(16,185,129,.15)', myTrainees.length, 'Assigned Trainees')}
        ${Utils.statCard('📝', 'rgba(13,148,136,.15)', myEvals.length, 'Evaluations Given')}
        ${Utils.statCard('⭐', 'rgba(245,158,11,.15)', avgGiven !== null ? avgGiven.toFixed(1) : '—', 'Average Score Given')}
        ${Utils.statCard('⏰', needsReview.length ? 'rgba(248,113,113,.15)' : 'rgba(34,197,94,.15)', needsReview.length, 'Due for Review')}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">Trainees Due for a Review <span style="font-weight:400;color:var(--text2);font-size:.78rem">(no evaluation in 30+ days)</span></div>
          ${needsReview.length ? `
            <table><thead><tr><th>Name</th><th>Program</th><th></th></tr></thead><tbody>
              ${needsReview.map(t => `<tr>
                <td>${Utils.escapeHtml(t.name)}</td>
                <td>${Utils.pill(DB.getProgram(t.programId)?.name || '—')}</td>
                <td style="text-align:right"><button class="btn-sm btn-primary" onclick="App.navigate('new-evaluation',{traineeId:'${t.id}'})">Evaluate</button></td>
              </tr>`).join('')}
            </tbody></table>
          ` : Utils.empty('Everyone is up to date 🎉')}
        </div>
        <div class="card">
          <div class="card-title">Recent Absences Among My Trainees</div>
          ${recentAbsences.length ? `
            <table><thead><tr><th>Trainee</th><th>Date</th><th>Type</th></tr></thead><tbody>
              ${recentAbsences.map(a => `<tr>
                <td>${Utils.escapeHtml(DB.findUserById(a.traineeId)?.name || '—')}</td>
                <td>${Utils.formatDate(a.date)}</td>
                <td>${Utils.pill(a.duration === 'full' ? 'Full day' : 'Half day', a.duration === 'full' ? 'pill-red' : 'pill-yellow')}</td>
              </tr>`).join('')}
            </tbody></table>
          ` : Utils.empty('No recent absences')}
        </div>
      </div>
    `;
  }
  return { render };
})();
