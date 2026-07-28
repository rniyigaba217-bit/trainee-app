/**
 * Trainee App — app.js
 * Tiny page router for the authenticated app shell.
 */
const App = (() => {

  const views = {};

  function register(pageId, renderFn) { views[pageId] = renderFn; }

  function navigate(page, params) {
    State.currentPage = page;
    Nav.setActive(page);
    document.getElementById('notif-panel').classList.remove('open');
    Nav.closeSidebar();
    document.getElementById('page-title').textContent = State.pageTitles[page] || page;

    const c = document.getElementById('main-content');
    c.innerHTML = '';
    if (views[page]) {
      views[page](c, params);
    } else {
      c.innerHTML = Utils.empty(`Page "${page}" not found`);
    }
  }

  function showAuthPage(which) {
    document.getElementById('login-screen').style.display = which === 'login' ? 'flex' : 'none';
    document.getElementById('register-screen').style.display = which === 'register' ? 'flex' : 'none';
  }

  async function init() {
    LoginView.render(document.getElementById('login-screen'));
    RegisterView.render(document.getElementById('register-screen'));
    Theme.sync();
    await DB.seed();
    await Auth.init();
  }

  return { register, navigate, showAuthPage, init };
})();
