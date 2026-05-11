// Global JS Logic
document.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('global-loader');

  // Hide loader on page load
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (loader) {
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
      }
    }, 400);
  });

  // ───── Theme Toggle (dark default) ─────
  const themeToggleBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('aiqr_theme');

  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
  }
  updateThemeIcon();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      const isLight = document.body.classList.contains('light-mode');
      localStorage.setItem('aiqr_theme', isLight ? 'light' : 'dark');
      updateThemeIcon();
      // Dispatch event for other scripts (like charts) to update
      document.dispatchEvent(new CustomEvent('themeChanged', { detail: { isLight } }));
    });
  }

  function updateThemeIcon() {
    if (!themeToggleBtn) return;
    const isLight = document.body.classList.contains('light-mode');
    themeToggleBtn.innerHTML = isLight
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }

  // ───── Active nav link (class-based, no inline styles) ─────
  const navLinks = document.querySelectorAll('.nav-links a, nav ul a');
  const currentPath = window.location.pathname;
  navLinks.forEach(link => {
    const linkHref = link.getAttribute('href');
    if (!linkHref || linkHref === '#') return;
    const normalized = linkHref.replace('../', '').replace('./', '');
    if (currentPath.endsWith(normalized)) {
      link.classList.add('active');
    }
  });
});

// ───── Toast Notification System ─────
window.showToast = function (message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconMap = {
    success: 'fa-solid fa-circle-check',
    error:   'fa-solid fa-circle-xmark',
    warning: 'fa-solid fa-triangle-exclamation',
    info:    'fa-solid fa-circle-info'
  };

  toast.innerHTML = `<i class="${iconMap[type] || iconMap.info}"></i><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => { if (container.contains(toast)) container.removeChild(toast); }, 400);
  }, 3000);
};
