/**
 * Trainee App — utils.js
 * Reusable UI helpers + crypto helper used across all views.
 */
const Utils = (() => {

  async function sha256(str) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function openModal(title, bodyHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-overlay').classList.add('open');
  }
  function closeModal() { document.getElementById('modal-overlay').classList.remove('open'); }

  function initials(name) {
    return (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }

  function scoreColor(v) {
    if (v >= 4) return 'var(--green)';
    if (v >= 3) return 'var(--yellow)';
    return 'var(--red)';
  }
  function scorePill(v) {
    if (v >= 4) return 'pill-green';
    if (v >= 3) return 'pill-yellow';
    return 'pill-red';
  }

  function progressBar(pct, color = 'var(--accent)') {
    return `<div class="progress-bar"><div class="progress-fill" style="width:${Math.max(0,Math.min(100,pct))}%;background:${color}"></div></div>`;
  }

  function statCard(icon, iconBg, value, label, sub = '') {
    return `
    <div class="stat-card">
      <div class="stat-icon" style="background:${iconBg}">${icon}</div>
      <div class="stat-info">
        <div class="stat-value">${value}</div>
        <div class="stat-label">${label}</div>
        ${sub ? `<div class="stat-change">${sub}</div>` : ''}
      </div>
    </div>`;
  }

  function barChart(data) {
    const max = Math.max(1, ...data.map(d => d.value));
    return `
    <div class="bar-chart">
      ${data.map(d => `
      <div class="bar" style="height:${(d.value/max)*100}%;background:${d.color || 'var(--accent)'}">
        <div class="bar-val">${d.value}</div>
        <div class="bar-label">${d.label}</div>
      </div>`).join('')}
    </div>`;
  }

  function pill(text, cls = 'pill-accent') { return `<span class="pill ${cls}">${text}</span>`; }
  function empty(msg = 'Nothing here yet') { return `<div class="empty">${msg}</div>`; }

  function leaveStatusPill(status) {
    if (status === 'approved') return pill('Approved', 'pill-green');
    if (status === 'rejected') return pill('Rejected', 'pill-red');
    return pill('Pending', 'pill-yellow');
  }
  function dateRange(startDate, endDate) {
    return startDate === endDate ? formatDate(startDate) : `${formatDate(startDate)} – ${formatDate(endDate)}`;
  }

  function toast(message, type = 'success') {
    const t = document.createElement('div');
    t.style.cssText = `
      position:fixed;bottom:24px;right:24px;z-index:999;
      background:${type === 'success' ? 'var(--green)' : type === 'error' ? 'var(--red)' : 'var(--accent)'};
      color:#fff;padding:12px 20px;border-radius:10px;font-size:.9rem;
      font-weight:600;box-shadow:0 4px 20px rgba(0,0,0,.4);
      animation:fadeIn .3s ease;max-width:320px;
    `;
    t.textContent = message;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }

  function confirmDialog(message, onYes) {
    openModal('Confirm', `
      <p style="color:var(--text2);margin-bottom:20px">${message}</p>
      <div style="display:flex;gap:10px">
        <button class="btn-sm btn-secondary" style="flex:1" onclick="Utils.closeModal()">Cancel</button>
        <button class="btn-sm btn-danger" style="flex:1" id="confirm-yes-btn">Confirm</button>
      </div>`);
    document.getElementById('confirm-yes-btn').onclick = () => { closeModal(); onYes(); };
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso.length <= 10 ? iso + 'T00:00:00' : iso);
    return d.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' });
  }
  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return formatDate(iso);
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  return {
    sha256, openModal, closeModal, initials,
    scoreColor, scorePill, progressBar, statCard, barChart,
    pill, empty, leaveStatusPill, dateRange, toast, confirmDialog, formatDate, timeAgo, escapeHtml,
  };
})();

/* Global click handlers for closing panels/modals */
document.addEventListener('click', e => {
  const panel = document.getElementById('notif-panel');
  if (panel?.classList.contains('open') && !panel.contains(e.target) && !e.target.closest('.icon-btn[data-notif-btn]')) {
    panel.classList.remove('open');
  }
  const overlay = document.getElementById('modal-overlay');
  if (overlay?.classList.contains('open') && e.target === overlay) {
    Utils.closeModal();
  }
});
