/**
 * Trainee App — db.js
 * All persistence lives in localStorage under `traineeapp_*` keys.
 * DB exposes query/mutation functions; nothing outside this file
 * should touch localStorage directly.
 */
const DB = (() => {

  const K = {
    users: 'traineeapp_users',
    assignments: 'traineeapp_assignments',
    evaluations: 'traineeapp_evaluations',
    absences: 'traineeapp_absences',
    leaveRequests: 'traineeapp_leaverequests',
    notifs: 'traineeapp_notifs',
    seeded: 'traineeapp_seeded',
  };

  const PROGRAMS = [
    { id:'p1', name:'Design (UI/UX)' },
    { id:'p2', name:'Operations & Project Management' },
    { id:'p3', name:'Media & Marketing' },
    { id:'p4', name:'Finance & Accounting' },
    { id:'p5', name:'Software Engineering' },
  ];

  function _load(key) {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  }
  function _save(key, arr) { localStorage.setItem(key, JSON.stringify(arr)); }

  let _users = _load(K.users);
  let _assignments = _load(K.assignments);
  let _evaluations = _load(K.evaluations);
  let _absences = _load(K.absences);
  let _leaveRequests = _load(K.leaveRequests);
  let _notifs = _load(K.notifs);

  function _id(prefix) {
    return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }

  /* ── Programs (fixed) ─────────────────────────── */
  function programs() { return PROGRAMS; }
  function getProgram(id) { return PROGRAMS.find(p => p.id === id) || null; }

  /* ── Users ────────────────────────────────────── */
  function users() { return _users; }
  function activeUsers() { return _users.filter(u => u.active !== false); }
  function findUserByEmail(email) {
    return _users.find(u => u.email.toLowerCase() === String(email).toLowerCase()) || null;
  }
  function findUserById(id) { return _users.find(u => u.id === id) || null; }
  function trainees() { return _users.filter(u => u.role === 'trainee'); }
  function coaches() { return _users.filter(u => u.role === 'coach'); }
  function admins() { return _users.filter(u => u.role === 'admin'); }

  function createUser({ name, email, passwordHash, role, programId = null, phone = '', bio = '' }) {
    const user = {
      id: _id('u'), name, email: email.toLowerCase(), passwordHash, role,
      programId, phone, bio, active: true, joinedAt: new Date().toISOString(),
    };
    _users.push(user);
    _save(K.users, _users);
    return user;
  }

  function updateUser(id, patch) {
    const u = findUserById(id);
    if (!u) return null;
    Object.assign(u, patch);
    _save(K.users, _users);
    return u;
  }

  function setUserActive(id, active) { return updateUser(id, { active }); }

  /* ── Assignments ──────────────────────────────── */
  function assignments() { return _assignments; }
  function assignmentsForCoach(coachId) { return _assignments.filter(a => a.coachId === coachId); }
  function assignmentsForTrainee(traineeId) { return _assignments.filter(a => a.traineeId === traineeId); }
  function isAssigned(coachId, traineeId) {
    return _assignments.some(a => a.coachId === coachId && a.traineeId === traineeId);
  }
  function coachesForTrainee(traineeId) {
    return assignmentsForTrainee(traineeId).map(a => findUserById(a.coachId)).filter(Boolean);
  }
  function traineesForCoach(coachId) {
    return assignmentsForCoach(coachId).map(a => findUserById(a.traineeId)).filter(Boolean);
  }

  function assignCoach(coachId, traineeId, assignedBy) {
    if (isAssigned(coachId, traineeId)) return null;
    const rec = { id: _id('asg'), coachId, traineeId, assignedBy, assignedAt: new Date().toISOString() };
    _assignments.push(rec);
    _save(K.assignments, _assignments);
    Notifier.send(traineeId, '🔗 Coach assigned', `${findUserById(coachId)?.name || 'A coach'} is now your coach.`);
    Notifier.send(coachId, '🔗 New trainee assigned', `${findUserById(traineeId)?.name || 'A trainee'} was assigned to you.`);
    return rec;
  }

  function removeAssignment(id) {
    _assignments = _assignments.filter(a => a.id !== id);
    _save(K.assignments, _assignments);
  }

  /* ── Evaluations ──────────────────────────────── */
  function evaluations() { return _evaluations; }
  function evaluationsForTrainee(traineeId) {
    return _evaluations.filter(e => e.traineeId === traineeId).sort((a, b) => b.date.localeCompare(a.date));
  }
  function evaluationsByCoach(coachId) {
    return _evaluations.filter(e => e.coachId === coachId).sort((a, b) => b.date.localeCompare(a.date));
  }

  function addEvaluation({ coachId, traineeId, date, scores, comments }) {
    if (!Perms.isAssignedCoach(coachId, traineeId)) {
      throw new Error('This coach is not assigned to this trainee.');
    }
    const trainee = findUserById(traineeId);
    const rec = {
      id: _id('ev'), coachId, traineeId, programId: trainee?.programId || null,
      date, scores, comments, createdAt: new Date().toISOString(),
    };
    _evaluations.push(rec);
    _save(K.evaluations, _evaluations);
    Notifier.send(traineeId, '📝 New evaluation', `${findUserById(coachId)?.name || 'Your coach'} submitted a new evaluation.`);
    return rec;
  }

  /* ── Absences ─────────────────────────────────── */
  function absences() { return _absences; }
  function absencesForTrainee(traineeId) {
    return _absences.filter(a => a.traineeId === traineeId).sort((a, b) => b.date.localeCompare(a.date));
  }
  function absencesForTrainees(traineeIds) {
    return _absences.filter(a => traineeIds.includes(a.traineeId)).sort((a, b) => b.date.localeCompare(a.date));
  }

  function addAbsence({ traineeId, date, duration, reason }) {
    const rec = { id: _id('ab'), traineeId, date, duration, reason, createdAt: new Date().toISOString() };
    _absences.push(rec);
    _save(K.absences, _absences);
    const trainee = findUserById(traineeId);
    coachesForTrainee(traineeId).forEach(c =>
      Notifier.send(c.id, '📅 Absence logged', `${trainee?.name || 'A trainee'} logged an absence on ${date}.`)
    );
    return rec;
  }

  /* ── Leave Requests ───────────────────────────── */
  function leaveRequests() { return _leaveRequests; }
  function leaveRequestsForTrainee(traineeId) {
    return _leaveRequests.filter(r => r.traineeId === traineeId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  function leaveRequestsForTrainees(traineeIds) {
    return _leaveRequests.filter(r => traineeIds.includes(r.traineeId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  function addLeaveRequest({ traineeId, startDate, endDate, reason }) {
    const rec = {
      id: _id('lr'), traineeId, startDate, endDate, reason,
      status: 'pending', decidedBy: null, decidedAt: null, createdAt: new Date().toISOString(),
    };
    _leaveRequests.push(rec);
    _save(K.leaveRequests, _leaveRequests);
    const trainee = findUserById(traineeId);
    coachesForTrainee(traineeId).forEach(coach =>
      Notifier.send(coach.id, '🌴 Leave request', `${trainee?.name || 'A trainee'} requested leave from ${startDate} to ${endDate}.`)
    );
    return rec;
  }

  function decideLeaveRequest(id, decision, decider) {
    const rec = _leaveRequests.find(r => r.id === id);
    if (!rec) return null;
    if (!Perms.canManageLeaveRequest(decider, rec.traineeId)) {
      throw new Error('You are not authorized to decide this leave request.');
    }
    if (rec.status !== 'pending') return rec;
    rec.status = decision;
    rec.decidedBy = decider.id;
    rec.decidedAt = new Date().toISOString();
    _save(K.leaveRequests, _leaveRequests);
    Notifier.send(rec.traineeId,
      decision === 'approved' ? '✅ Leave request approved' : '❌ Leave request rejected',
      `Your leave request for ${rec.startDate}${rec.endDate !== rec.startDate ? ' to ' + rec.endDate : ''} was ${decision}.`);
    return rec;
  }

  /* ── Notifications (used by js/notifier.js) ──── */
  function notifsRaw() { return _notifs; }
  function saveNotifs() { _save(K.notifs, _notifs); }

  /* ── Score helpers ────────────────────────────── */
  const SCORE_KEYS = ['technical', 'communication', 'teamwork', 'initiative', 'professionalism'];
  function overallScore(scores) {
    const vals = SCORE_KEYS.map(k => Number(scores[k]) || 0);
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }
  function averageScoreForTrainee(traineeId) {
    const evs = evaluationsForTrainee(traineeId);
    if (!evs.length) return null;
    const total = evs.reduce((sum, e) => sum + overallScore(e.scores), 0);
    return total / evs.length;
  }

  /* ── Seed ─────────────────────────────────────── */
  async function seed() {
    const existingEnough = _users.length > 0 && localStorage.getItem(K.seeded);
    if (existingEnough) return;

    const traineePw = await Utils.sha256('Trainee123!');
    const coachPw = await Utils.sha256('Coach123!');
    const adminPw = await Utils.sha256('Admin123!');

    _users = [];
    _assignments = [];
    _evaluations = [];
    _absences = [];
    _leaveRequests = [];

    const admin = { id:'u_admin', name:'Admin User', email:'admin@traineeapp.local', passwordHash:adminPw, role:'admin', programId:null, phone:'+250 780 000 000', bio:'Platform administrator.', active:true, joinedAt:new Date(Date.now()-1000*60*60*24*200).toISOString() };
    _users.push(admin);

    const coachSeed = [
      { id:'u_coach_p1', name:'Grace Uwase',      email:'grace.uwase@traineeapp.local',      programId:'p1', bio:'UI/UX design lead with 6 years mentoring junior designers.' },
      { id:'u_coach_p2', name:'Eric Manzi',       email:'eric.manzi@traineeapp.local',       programId:'p2', bio:'Operations & PM coach, PMP certified.' },
      { id:'u_coach_p3', name:'Diane Ingabire',   email:'diane.ingabire@traineeapp.local',   programId:'p3', bio:'Media & marketing strategist and coach.' },
      { id:'u_coach_p4', name:'Patrick Habimana', email:'patrick.habimana@traineeapp.local', programId:'p4', bio:'Finance & accounting coach, chartered accountant.' },
      { id:'u_coach_p5', name:'Sandrine Mukamana',email:'sandrine.mukamana@traineeapp.local',programId:'p5', bio:'Software engineering coach, full-stack background.' },
    ];
    coachSeed.forEach(c => _users.push({ ...c, passwordHash:coachPw, role:'coach', phone:'+250 78'+Math.floor(1000000+Math.random()*8999999), active:true, joinedAt:new Date(Date.now()-1000*60*60*24*150).toISOString() }));

    const traineeSeed = [
      { id:'u_tr_p1_1', name:'Aline Niyonsaba',      email:'aline.niyonsaba@traineeapp.local',      programId:'p1' },
      { id:'u_tr_p1_2', name:'Jean Bosco Nkurunziza',email:'jeanbosco.nkurunziza@traineeapp.local', programId:'p1' },
      { id:'u_tr_p2_1', name:'Claudine Uwimana',     email:'claudine.uwimana@traineeapp.local',     programId:'p2' },
      { id:'u_tr_p2_2', name:'Emmanuel Twagirayezu', email:'emmanuel.twagirayezu@traineeapp.local', programId:'p2' },
      { id:'u_tr_p3_1', name:'Divine Iradukunda',    email:'divine.iradukunda@traineeapp.local',    programId:'p3' },
      { id:'u_tr_p3_2', name:'Olivier Ndayisenga',   email:'olivier.ndayisenga@traineeapp.local',   programId:'p3' },
      { id:'u_tr_p4_1', name:'Chantal Mukamurenzi',  email:'chantal.mukamurenzi@traineeapp.local',  programId:'p4' },
      { id:'u_tr_p4_2', name:'Fabrice Nshimiyimana', email:'fabrice.nshimiyimana@traineeapp.local', programId:'p4' },
      { id:'u_tr_p5_1', name:'Alice Mutoni',         email:'alice.mutoni@traineeapp.local',         programId:'p5' },
      { id:'u_tr_p5_2', name:'David Ishimwe',        email:'david.ishimwe@traineeapp.local',        programId:'p5' },
    ];
    traineeSeed.forEach(t => _users.push({ ...t, passwordHash:traineePw, role:'trainee', phone:'+250 78'+Math.floor(1000000+Math.random()*8999999), bio:'', active:true, joinedAt:new Date(Date.now()-1000*60*60*24*90).toISOString() }));

    _save(K.users, _users);

    const coachByProgram = id => coachSeed.find(c => c.programId === id).id;
    traineeSeed.forEach(t => {
      _assignments.push({ id:_id('asg'), coachId:coachByProgram(t.programId), traineeId:t.id, assignedBy:'u_admin', assignedAt:new Date(Date.now()-1000*60*60*24*80).toISOString() });
    });
    _save(K.assignments, _assignments);

    function isoDaysAgo(n) { return new Date(Date.now() - n*24*60*60*1000).toISOString().slice(0,10); }
    function scoreSet(base) {
      return {
        technical: Math.min(5, Math.max(1, base + Math.round(Math.random()*2-1))),
        communication: Math.min(5, Math.max(1, base + Math.round(Math.random()*2-1))),
        teamwork: Math.min(5, Math.max(1, base + Math.round(Math.random()*2-1))),
        initiative: Math.min(5, Math.max(1, base + Math.round(Math.random()*2-1))),
        professionalism: Math.min(5, Math.max(1, base + Math.round(Math.random()*2-1))),
      };
    }
    traineeSeed.forEach((t, i) => {
      const coachId = coachByProgram(t.programId);
      _evaluations.push({ id:_id('ev'), coachId, traineeId:t.id, programId:t.programId, date:isoDaysAgo(45), scores:scoreSet(3), comments:'Solid start to the program; keep building consistency.', createdAt:new Date(Date.now()-1000*60*60*24*45).toISOString() });
      if (i % 2 === 0) {
        _evaluations.push({ id:_id('ev'), coachId, traineeId:t.id, programId:t.programId, date:isoDaysAgo(10), scores:scoreSet(4), comments:'Noticeable improvement since the last review.', createdAt:new Date(Date.now()-1000*60*60*24*10).toISOString() });
      }
    });
    _save(K.evaluations, _evaluations);

    const absenceSeed = [
      { t:'u_tr_p1_2', d:isoDaysAgo(20), dur:'full',  r:'Family emergency' },
      { t:'u_tr_p3_1', d:isoDaysAgo(14), dur:'half',  r:'Medical appointment' },
      { t:'u_tr_p5_2', d:isoDaysAgo(7),  dur:'full',  r:'Illness' },
      { t:'u_tr_p2_1', d:isoDaysAgo(3),  dur:'half',  r:'Personal matter' },
    ];
    absenceSeed.forEach(a => _absences.push({ id:_id('ab'), traineeId:a.t, date:a.d, duration:a.dur, reason:a.r, createdAt:new Date().toISOString() }));
    _save(K.absences, _absences);

    const leaveRequestSeed = [
      { t:'u_tr_p5_1', s:isoDaysAgo(2),  e:isoDaysAgo(-1), r:'Attending a family wedding', status:'pending' },
      { t:'u_tr_p1_1', s:isoDaysAgo(30), e:isoDaysAgo(28), r:'Travel back home', status:'approved', by:'u_coach_p1' },
      { t:'u_tr_p4_2', s:isoDaysAgo(15), e:isoDaysAgo(15), r:'Personal errand', status:'rejected', by:'u_coach_p4' },
    ];
    leaveRequestSeed.forEach(lr => _leaveRequests.push({
      id:_id('lr'), traineeId:lr.t, startDate:lr.s, endDate:lr.e, reason:lr.r,
      status:lr.status, decidedBy:lr.by || null, decidedAt:lr.status === 'pending' ? null : new Date().toISOString(),
      createdAt:new Date().toISOString(),
    }));
    _save(K.leaveRequests, _leaveRequests);

    localStorage.setItem(K.seeded, '1');
  }

  return {
    programs, getProgram,
    users, activeUsers, findUserByEmail, findUserById, trainees, coaches, admins,
    createUser, updateUser, setUserActive,
    assignments, assignmentsForCoach, assignmentsForTrainee, isAssigned, coachesForTrainee, traineesForCoach,
    assignCoach, removeAssignment,
    evaluations, evaluationsForTrainee, evaluationsByCoach, addEvaluation,
    absences, absencesForTrainee, absencesForTrainees, addAbsence,
    leaveRequests, leaveRequestsForTrainee, leaveRequestsForTrainees, addLeaveRequest, decideLeaveRequest,
    notifsRaw, saveNotifs,
    SCORE_KEYS, overallScore, averageScoreForTrainee,
    seed,
  };
})();
