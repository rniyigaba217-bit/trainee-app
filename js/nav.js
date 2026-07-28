/**
 * Trainee App — nav.js
 * Builds the sidebar nav for the current role and handles mobile toggle.
 */
const Nav = (() => {

  function build() {
    const user = State.user;
    const items = State.navConfig[user.role] || [];
    const nav = document.getElementById('sidebar-nav');
    nav.innerHTML = items.map(it => {
      if (it.section) return `<div class="nav-section">${it.section}</div>`;
      return `<div class="nav-item" data-page="${it.id}" onclick="App.navigate('${it.id}')">
        <span class="icon">${it.icon}</span><span>${it.label}</span>
      </div>`;
    }).join('');
  }

  function setActive(page) {
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.page === page);
    });
  }

  function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar-overlay').classList.toggle('open');
  }
  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('open');
  }

  return { build, setActive, toggleSidebar, closeSidebar };
})();
