// Global JS Logic
document.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('global-loader');
  
  // Hide loader
  window.addEventListener('load', () => {
    setTimeout(() => {
      if (loader) {
        loader.style.opacity = '0';
        loader.style.visibility = 'hidden';
      }
    }, 400);
  });

  // ───── Theme Toggle (Dark by default) ─────
  const themeToggleBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('aiqr_theme');

  // Apply saved theme (dark is default, no class needed)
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
    });
  }

  function updateThemeIcon() {
    if (!themeToggleBtn) return;
    const isLight = document.body.classList.contains('light-mode');
    themeToggleBtn.innerHTML = isLight
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
  }

  // Mobile menu functionality removed as per laptop-view requirement

  // ───── Active nav link ─────
  const navLinks = document.querySelectorAll('.nav-links a');
  const currentPath = window.location.pathname;
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href && currentPath.endsWith(href.replace('../', '').replace('./', ''))) {
      link.style.color = 'var(--secondary-color)';
    }
  });
});

// ───── Toast Notification System ─────
window.showToast = function(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let iconClass = 'fa-solid fa-circle-info';
  if (type === 'success') iconClass = 'fa-solid fa-circle-check';
  if (type === 'error') iconClass = 'fa-solid fa-circle-xmark';
  if (type === 'warning') iconClass = 'fa-solid fa-triangle-exclamation';

  toast.innerHTML = `<i class="${iconClass}"></i> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (container.contains(toast)) container.removeChild(toast);
    }, 400);
  }, 3000);
};
