/**
 * Trainee App — state.js
 * Holds the current session and per-role navigation config.
 */
const State = (() => {
  let currentPage = '';
  let _user = null; // full user record from DB (without passwordHash) once logged in

  const navConfig = {
    admin: [
      { section:'Overview' },
      { id:'dashboard',   label:'Dashboard',   icon:'🏠' },
      { section:'Operations' },
      { id:'students',    label:'Students',    icon:'🧑‍🎓' },
      { id:'coaches',     label:'Coaches',     icon:'🎯' },
      { section:'Manage' },
      { id:'users',       label:'Users',       icon:'👥' },
      { id:'assignments', label:'Assignments', icon:'🔗' },
      { id:'programs',    label:'Programs',    icon:'🎓' },
    ],
    coach: [
      { section:'Overview' },
      { id:'dashboard',      label:'Dashboard',      icon:'🏠' },
      { section:'Trainees' },
      { id:'my-trainees',    label:'My Trainees',    icon:'🧑‍🎓' },
      { id:'new-evaluation', label:'New Evaluation', icon:'📝' },
      { id:'evaluations',    label:'Evaluation History', icon:'📊' },
      { id:'leave-requests', label:'Leave Requests', icon:'🌴' },
    ],
    trainee: [
      { section:'Overview' },
      { id:'dashboard',   label:'Dashboard',      icon:'🏠' },
      { section:'My Records' },
      { id:'absences',    label:'My Absences',    icon:'📅' },
      { id:'leave-requests', label:'Leave Requests', icon:'🌴' },
      { id:'evaluations', label:'My Evaluations', icon:'📊' },
      { id:'profile',     label:'My Profile',     icon:'👤' },
    ],
  };

  const pageTitles = {
    dashboard:'Dashboard', users:'Users', assignments:'Coach Assignments', programs:'Programs',
    students:'Students', 'student-detail':'Student Profile', coaches:'Coaches', 'coach-detail':'Coach Profile',
    'my-trainees':'My Trainees', 'new-evaluation':'New Evaluation', evaluations:'Evaluations',
    absences:'My Absences', profile:'My Profile', 'trainee-detail':'Trainee Detail',
    'leave-requests':'Leave Requests',
  };

  return {
    get currentPage() { return currentPage; },
    set currentPage(v) { currentPage = v; },
    get user() { return _user; },
    setUser(u) { _user = u; },
    clearUser() { _user = null; },
    navConfig,
    pageTitles,
  };
})();
