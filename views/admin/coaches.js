/**
 * Trainee App — views/admin/coaches.js
 */
const AdminCoaches = (() => {
  let search = '';

  function render(c) {
    if (!Perms.requireRole('admin')) return;
    c.innerHTML = `
      <div class="card">
        <div class="card-title">Coaches (${DB.coaches().length})</div>
        <div class="filter-bar" style="margin-bottom:16px">
          <input class="search-input" placeholder="Search by name or email…" oninput="AdminCoaches.onSearch(this.value)" />
        </div>
        <div id="coaches-table-wrap"></div>
      </div>
    `;
    _renderList();
  }

  function onSearch(v) { search = v.toLowerCase(); _renderList(); }

  function _renderList() {
    let list = DB.coaches();
    if (search) list = list.filter(coach => coach.name.toLowerCase().includes(search) || coach.email.toLowerCase().includes(search));
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));

    const wrap = document.getElementById('coaches-table-wrap');
    wrap.innerHTML = list.length ? `
      <table>
        <thead><tr><th>Name</th><th>Specialty</th><th>Trainees</th><th>Evaluations Given</th><th>Avg. Score Given</th><th>Status</th></tr></thead>
        <tbody>
          ${list.map(coach => {
            const trainees = DB.traineesForCoach(coach.id);
            const evals = DB.evaluationsByCoach(coach.id);
            const avg = evals.length ? evals.reduce((s, e) => s + DB.overallScore(e.scores), 0) / evals.length : null;
            return `<tr class="clickable" onclick="App.navigate('coach-detail',{coachId:'${coach.id}'})">
              <td>${Utils.escapeHtml(coach.name)}</td>
              <td>${coach.programId ? Utils.pill(DB.getProgram(coach.programId)?.name || '—') : '—'}</td>
              <td>${trainees.length}</td>
              <td>${evals.length}</td>
              <td>${avg !== null ? Utils.pill(avg.toFixed(1) + '/5', Utils.scorePill(avg)) : '—'}</td>
              <td>${coach.active === false ? Utils.pill('Disabled', 'pill-red') : Utils.pill('Active', 'pill-green')}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    ` : Utils.empty('No coaches match your search');
  }

  return { render, onSearch };
})();

App.register('coaches', AdminCoaches.render);
