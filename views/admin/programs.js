/**
 * Trainee App — views/admin/programs.js
 * Read-only overview of the five fixed programs.
 */
const AdminPrograms = (() => {
  function render(c) {
    if (!Perms.requireRole('admin')) return;
    const programs = DB.programs();
    c.innerHTML = `
      <div class="grid-3">
        ${programs.map(p => {
          const trainees = DB.trainees().filter(t => t.programId === p.id && t.active !== false);
          const coaches = DB.coaches().filter(u => u.programId === p.id && u.active !== false);
          const avg = trainees.length
            ? trainees.reduce((sum, t) => sum + (DB.averageScoreForTrainee(t.id) || 0), 0) / trainees.length
            : null;
          return `
          <div class="card">
            <div class="card-title">${p.name}</div>
            <div class="score-row"><span class="score-label">Trainees</span><span style="font-weight:700">${trainees.length}</span></div>
            <div class="score-row"><span class="score-label">Coaches</span><span style="font-weight:700">${coaches.length}</span></div>
            <div class="score-row"><span class="score-label">Avg. Score</span><span style="font-weight:700">${avg !== null ? avg.toFixed(1) + '/5' : '—'}</span></div>
          </div>`;
        }).join('')}
      </div>
    `;
  }
  return { render };
})();

App.register('programs', AdminPrograms.render);
