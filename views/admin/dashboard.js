/**
 * Trainee App — views/admin/dashboard.js
 */
const AdminDashboard = (() => {
  function render(c) {
    const trainees = DB.trainees().filter(t => t.active !== false);
    const coaches = DB.coaches().filter(u => u.active !== false);
    const programs = DB.programs();
    const now = new Date().toISOString().slice(0, 7);
    const evalsThisMonth = DB.evaluations().filter(e => e.date.startsWith(now));
    const absencesThisMonth = DB.absences().filter(a => a.date.startsWith(now));
    const unassigned = trainees.filter(t => DB.assignmentsForTrainee(t.id).length === 0);

    const perProgram = programs.map(p => ({
      label: p.name.split(' ')[0],
      value: trainees.filter(t => t.programId === p.id).length,
      color: 'var(--accent)',
    }));

    const recentEvals = [...DB.evaluations()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

    c.innerHTML = `
      <div class="stats-grid">
        ${Utils.statCard('🧑‍🎓', 'rgba(16,185,129,.15)', trainees.length, 'Active Trainees')}
        ${Utils.statCard('🎯', 'rgba(13,148,136,.15)', coaches.length, 'Coaches')}
        ${Utils.statCard('🎓', 'rgba(167,139,250,.15)', programs.length, 'Programs')}
        ${Utils.statCard('📝', 'rgba(245,158,11,.15)', DB.evaluations().length, 'Total Evaluations', `${evalsThisMonth.length} this month`)}
        ${Utils.statCard('📅', 'rgba(248,113,113,.15)', DB.absences().length, 'Total Absences', `${absencesThisMonth.length} this month`)}
        ${Utils.statCard('⚠️', unassigned.length ? 'rgba(248,113,113,.15)' : 'rgba(34,197,94,.15)', unassigned.length, 'Trainees without a coach')}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">Trainees by Program</div>
          ${Utils.barChart(perProgram)}
        </div>
        <div class="card">
          <div class="card-title">Trainees Needing a Coach</div>
          ${unassigned.length ? `
            <table><thead><tr><th>Name</th><th>Program</th><th></th></tr></thead><tbody>
              ${unassigned.map(t => `<tr class="clickable" onclick="App.navigate('student-detail',{traineeId:'${t.id}'})">
                <td>${Utils.escapeHtml(t.name)}</td>
                <td>${Utils.pill(DB.getProgram(t.programId)?.name || '—')}</td>
                <td style="text-align:right"><button class="btn-sm btn-primary" onclick="event.stopPropagation();App.navigate('student-detail',{traineeId:'${t.id}'})">Assign</button></td>
              </tr>`).join('')}
            </tbody></table>
          ` : Utils.empty('Every trainee has a coach assigned 🎉')}
        </div>
      </div>

      <div class="card">
        <div class="card-title">Recent Evaluations</div>
        ${recentEvals.length ? `
          <table>
            <thead><tr><th>Trainee</th><th>Coach</th><th>Program</th><th>Date</th><th>Score</th></tr></thead>
            <tbody>
              ${recentEvals.map(e => {
                const score = DB.overallScore(e.scores);
                return `<tr class="clickable" onclick="App.navigate('student-detail',{traineeId:'${e.traineeId}'})">
                  <td>${Utils.escapeHtml(DB.findUserById(e.traineeId)?.name || '—')}</td>
                  <td>${Utils.escapeHtml(DB.findUserById(e.coachId)?.name || '—')}</td>
                  <td>${Utils.pill(DB.getProgram(e.programId)?.name || '—')}</td>
                  <td>${Utils.formatDate(e.date)}</td>
                  <td>${Utils.pill(score.toFixed(1) + '/5', Utils.scorePill(score))}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        ` : Utils.empty('No evaluations yet')}
      </div>
    `;
  }
  return { render };
})();
