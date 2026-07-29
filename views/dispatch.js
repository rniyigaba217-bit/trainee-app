/**
 * Trainee App — views/dispatch.js
 * "dashboard" and "evaluations" mean different things per role;
 * this dispatches to the right role-specific renderer, mirroring
 * EduNexus's single-dashboard-registration-branches-on-role pattern.
 */
App.register('dashboard', (c, params) => {
  const role = State.user.role;
  if (role === 'admin') return AdminDashboard.render(c, params);
  if (role === 'coach') return CoachDashboard.render(c, params);
  return TraineeDashboard.render(c, params);
});

App.register('evaluations', (c, params) => {
  const role = State.user.role;
  if (role === 'coach') return CoachEvaluations.render(c, params);
  return TraineeEvaluations.render(c, params);
});

App.register('leave-requests', (c, params) => {
  const role = State.user.role;
  if (role === 'coach') return CoachLeaveRequests.render(c, params);
  return TraineeLeaveRequests.render(c, params);
});
