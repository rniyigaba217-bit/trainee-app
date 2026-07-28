/**
 * Trainee App — notifier.js
 * Lightweight per-user notification bell + panel.
 */
const Notifier = (() => {

  function send(userId, title, body) {
    const notifs = DB.notifsRaw();
    notifs.unshift({ id:`ntf_${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`, userId, title, body, read:false, createdAt:new Date().toISOString() });
    DB.saveNotifs();
    if (State.user && State.user.id === userId) render();
  }

  function forUser(userId) {
    return DB.notifsRaw().filter(n => n.userId === userId);
  }

  function unreadCount(userId) {
    return forUser(userId).filter(n => !n.read).length;
  }

  function markAllRead(userId) {
    DB.notifsRaw().forEach(n => { if (n.userId === userId) n.read = true; });
    DB.saveNotifs();
  }

  function render() {
    const badge = document.getElementById('notif-badge');
    const list = document.getElementById('notif-list');
    if (!State.user || !badge || !list) return;
    const mine = forUser(State.user.id);
    const unread = mine.filter(n => !n.read).length;
    badge.style.display = unread > 0 ? 'flex' : 'none';
    badge.textContent = unread > 9 ? '9+' : String(unread);
    list.innerHTML = mine.length
      ? mine.slice(0, 20).map(n => `
        <div class="notif-item">
          <div class="notif-row">
            ${!n.read ? '<div class="notif-dot"></div>' : '<div style="width:8px"></div>'}
            <div>
              <div class="notif-title">${Utils.escapeHtml(n.title)}</div>
              <div class="notif-sub">${Utils.escapeHtml(n.body)}</div>
              <div class="notif-time">${Utils.timeAgo(n.createdAt)}</div>
            </div>
          </div>
        </div>`).join('')
      : Utils.empty('No notifications yet');
  }

  function toggle() {
    const panel = document.getElementById('notif-panel');
    panel.classList.toggle('open');
    if (panel.classList.contains('open') && State.user) {
      markAllRead(State.user.id);
      render();
    }
  }

  return { send, forUser, unreadCount, markAllRead, render, toggle };
})();
