// Authentication handlers — login & register
document.addEventListener('DOMContentLoaded', function () {

  // ── LOGIN ──
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const email    = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      if (!email || password.length < 4) {
        showToast('Please enter a valid email and password (min 4 chars)', 'error');
        return;
      }

      localStorage.setItem('aiqr_user', JSON.stringify({ email, loggedIn: true }));
      showToast('Login successful! Redirecting...', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500);
    });

    const forgotPw = document.getElementById('forgot-pw');
    if (forgotPw) {
      forgotPw.addEventListener('click', function (e) {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        if (email) {
          showToast('Password reset link sent to ' + email, 'success');
        } else {
          showToast('Please enter your email first', 'error');
        }
      });
    }
  }

  // ── REGISTER ──
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const name     = document.getElementById('name').value.trim();
      const email    = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      if (!name || !email) {
        showToast('Please fill in all fields', 'error');
        return;
      }
      if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
      }

      localStorage.setItem('aiqr_user', JSON.stringify({ name, email, loggedIn: true }));
      showToast('Account created! Welcome, ' + name + '!', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500);
    });
  }
});
