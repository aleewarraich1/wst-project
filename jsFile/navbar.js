// Navbar Injection — single source of truth for navigation
(function injectNavbar() {
  const href = window.location.href;
  const inPages = href.includes('/pages/');

  const home     = inPages ? '../index.html'    : 'index.html';
  const features = inPages ? 'features.html'    : 'pages/features.html';
  const pricing  = inPages ? 'pricing.html'     : 'pages/pricing.html';
  const dashboard= inPages ? 'dashboard.html'   : 'pages/dashboard.html';
  const generate = inPages ? 'generate.html'    : 'pages/generate.html';
  const history  = inPages ? 'history.html'     : 'pages/history.html';
  const contact  = inPages ? 'contact.html'     : 'pages/contact.html';
  const login    = inPages ? 'login.html'       : 'pages/login.html';
  const register = inPages ? 'register.html'    : 'pages/register.html';

  const navHTML = `
    <nav>
      <a href="${home}">
        <i class="fa-solid fa-qrcode"></i> AI QR Gen
      </a>
      <button class="menu-toggle" id="mobile-toggle" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </button>
      <ul id="nav-menu">
        <li><a href="${home}">Home</a></li>
        <li><a href="${features}">Features</a></li>
        <li><a href="${pricing}">Pricing</a></li>
        <li><a href="${dashboard}">Dashboard</a></li>
        <li class="dropdown">
          <a href="#">Tools <i class="fa-solid fa-chevron-down"></i></a>
          <div class="dropdown-menu">
            <a href="${generate}"><i class="fa-solid fa-wand-magic-sparkles"></i> Generate QR</a>
            <a href="${history}"><i class="fa-solid fa-clock-rotate-left"></i> Scan History</a>
          </div>
        </li>
        <li><a href="${contact}">Contact</a></li>
      </ul>
      <div class="nav-actions">
        <button id="theme-toggle"><i class="fa-solid fa-moon"></i></button>
        <a href="${login}" class="btn btn-outline">Login</a>
        <a href="${register}" class="btn btn-primary">Sign Up</a>
      </div>
    </nav>
  `;

  const placeholder = document.getElementById('navbar-placeholder');
  if (placeholder) {
    placeholder.innerHTML = navHTML;
  }

  // Mobile hamburger toggle
  document.addEventListener('click', function (e) {
    const toggle = document.getElementById('mobile-toggle');
    const menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;
    if (e.target.closest('#mobile-toggle')) {
      menu.classList.toggle('open');
    } else if (!e.target.closest('nav')) {
      menu.classList.remove('open');
    }
  });
})();
