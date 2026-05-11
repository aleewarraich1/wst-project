// History table — renders QR code generation history from localStorage
document.addEventListener('DOMContentLoaded', () => {
  const tbody   = document.getElementById('history-table-body');
  const empty   = document.getElementById('history-empty');
  const btnClear = document.getElementById('btn-clear-history');

  function renderHistory() {
    const history = JSON.parse(localStorage.getItem('smartqr_history')) || [];
    tbody.innerHTML = '';

    if (history.length === 0) {
      if (empty) empty.style.display = 'block';
    } else {
      if (empty) empty.style.display = 'none';

      history.forEach((item, index) => {
        const tr       = document.createElement('tr');
        const shortUrl = item.data && item.data.length > 50
          ? item.data.substring(0, 47) + '...'
          : (item.data || 'https://example.com');
        const campaign = item.category || 'General Campaign';
        const scans    = item.scans || Math.floor(Math.random() * 500);

        // No inline styles — CSS handles td appearance via #history-table-body td selectors
        tr.innerHTML = `
          <td>${history.length - index}</td>
          <td><strong>${campaign}</strong></td>
          <td>${shortUrl}</td>
          <td><span class="badge badge-med">${scans} Scans</span></td>
          <td>${item.date || 'N/A'}</td>
        `;
        tbody.appendChild(tr);
      });

      if (typeof gsap !== 'undefined') {
        gsap.from(tbody.children, {
          y: 10, opacity: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out'
        });
      }
    }
  }

  renderHistory();

  if (btnClear) {
    let confirmPending = false;

    btnClear.addEventListener('click', () => {
      if (!confirmPending) {
        confirmPending = true;
        btnClear.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Click Again to Confirm';
        btnClear.classList.add('btn-danger-active');
        showToast('Click the button again to confirm deletion', 'warning');

        setTimeout(() => {
          confirmPending = false;
          btnClear.innerHTML = '<i class="fa-solid fa-trash"></i> Clear History';
          btnClear.classList.remove('btn-danger-active');
        }, 3000);
      } else {
        localStorage.removeItem('smartqr_history');
        renderHistory();
        confirmPending = false;
        btnClear.innerHTML = '<i class="fa-solid fa-trash"></i> Clear History';
        btnClear.classList.remove('btn-danger-active');
        showToast('History cleared successfully!', 'success');
      }
    });
  }
});
