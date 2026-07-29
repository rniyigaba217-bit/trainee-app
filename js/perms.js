/**
 * Trainee App — perms.js
 * Central rights-management checks. Every write path that touches
 * another user's data must go through here, not just the UI filters.
 */
const Perms = (() => {

  function isAssignedCoach(coachId, traineeId) {
    return DB.isAssigned(coachId, traineeId);
  }

  function canEvaluate(coachId, traineeId) {
    return isAssignedCoach(coachId, traineeId);
  }

  function myTraineeIds(coachId) {
    return DB.traineesForCoach(coachId).map(t => t.id);
  }

  function canSeeTrainee(user, traineeId) {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user.role === 'trainee') return user.id === traineeId;
    if (user.role === 'coach') return isAssignedCoach(user.id, traineeId);
    return false;
  }

  function canManageLeaveRequest(user, traineeId) {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user.role === 'coach') return isAssignedCoach(user.id, traineeId);
    return false;
  }

  function requireRole(...roles) {
    const u = State.user;
    if (!u || !roles.includes(u.role)) {
      Utils.toast('You do not have access to that page.', 'error');
      App.navigate('dashboard');
      return false;
    }
    return true;
  }

  return { isAssignedCoach, canEvaluate, myTraineeIds, canSeeTrainee, canManageLeaveRequest, requireRole };
})();
