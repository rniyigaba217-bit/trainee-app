/**
 * Trainee App — views/admin/students.js
 * Admin's operational view of every trainee — the live numbers here
 * (coach, avg score, absences) are the same DB reads the coach and
 * trainee views use, so anything a coach logs shows up here too.
 */
const AdminStudents = (() => {
  const filters = { search: '', program: 'all' };

  function render(c) {
    if (!Perms.requireRole('admin')) return;
    const programOptions = DB.programs().map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    c.innerHTML = `
      <div class="card">
        <div class="card-title">Students (${DB.trainees().length})</div>
        <div class="filter-bar" style="margin-bottom:16px">
          <input class="search-input" placeholder="Search by name or email…" oninput="AdminStudents.onSearch(this.value)" />
          <select onchange="AdminStudents.onProgramFilter(this.value)">
            <option value="all">All programs</option>
            ${programOptions}
          </select>
        </div>
        <div id="students-table-wrap"></div>
      </div>
    `;
    _renderList();
  }

  function onSearch(v) { filters.search = v.toLowerCase(); _renderList(); }
  function onProgramFilter(v) { filters.program = v; _renderList(); }

  function _renderList() {
    let list = DB.trainees();
    if (filters.program !== 'all') list = list.filter(t => t.programId === filters.program);
    if (filters.search) list = list.filter(t => t.name.toLowerCase().includes(filters.search) || t.email.toLowerCase().includes(filters.search));
    list = [...list].sort((a, b) => a.name.localeCompare(b.name));

    const wrap = document.getElementById('students-table-wrap');
    wrap.innerHTML = list.length ? `
      <table>
        <thead><tr><th>Name</th><th>Program</th><th>Coach</th><th>Avg. Score</th><th>Evaluations</th><th>Absences</th><th>Status</th></tr></thead>
        <tbody>
          ${list.map(t => {
            const coaches = DB.coachesForTrainee(t.id);
            const avg = DB.averageScoreForTrainee(t.id);
            const evalCount = DB.evaluationsForTrainee(t.id).length;
            const absCount = DB.absencesForTrainee(t.id).length;
            return `<tr class="clickable" onclick="App.navigate('student-detail',{traineeId:'${t.id}'})">
              <td>${Utils.escapeHtml(t.name)}</td>
              <td>${Utils.pill(DB.getProgram(t.programId)?.name || '—')}</td>
              <td>${coaches.length ? Utils.escapeHtml(coaches.map(cc => cc.name).join(', ')) : Utils.pill('Unassigned', 'pill-red')}</td>
              <td>${avg !== null ? Utils.pill(avg.toFixed(1) + '/5', Utils.scorePill(avg)) : '—'}</td>
              <td>${evalCount}</td>
              <td>${absCount}</td>
              <td>${t.active === false ? Utils.pill('Disabled', 'pill-red') : Utils.pill('Active', 'pill-green')}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    ` : Utils.empty('No students match your filters');
  }

  return { render, onSearch, onProgramFilter };
})();

App.register('students', AdminStudents.render);
