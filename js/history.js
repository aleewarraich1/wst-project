document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('history-table-body');
  const emptyState = document.getElementById('history-empty');
  const btnClear = document.getElementById('btn-clear-history');

  function renderHistory() {
    const history = JSON.parse(localStorage.getItem('smartqr_history')) || [];
    
    tbody.innerHTML = '';

    if (history.length === 0) {
      emptyState.style.display = 'block';
    } else {
      emptyState.style.display = 'none';
      
      history.forEach((item, index) => {
        const tr = document.createElement('tr');
        
        const shortData = item.data && item.data.length > 50 ? item.data.substring(0, 47) + '...' : (item.data || 'https://example.com');
        const campaign = item.category || 'General Campaign';
        const scans = item.scans || Math.floor(Math.random() * 500); // Simulated scans

        tr.innerHTML = `
          <td style="padding: 1rem; border-bottom: 1px solid var(--border-color);">${history.length - index}</td>
          <td style="padding: 1rem; border-bottom: 1px solid var(--border-color);"><strong>${campaign}</strong></td>
          <td style="padding: 1rem; border-bottom: 1px solid var(--border-color); font-family: monospace; color: var(--secondary-color);">${shortData}</td>
          <td style="padding: 1rem; border-bottom: 1px solid var(--border-color);"><span class="badge badge-med">${scans} Scans</span></td>
          <td style="padding: 1rem; border-bottom: 1px solid var(--border-color); text-align: right; color: var(--text-muted); font-size: 0.9rem;">${item.date}</td>
        `;
        tbody.appendChild(tr);
      });
      
      // Animate rows
      gsap.from(tbody.children, {
        y: 10,
        opacity: 0,
        duration: 0.4,
        stagger: 0.05,
        ease: "power2.out"
      });
    }
  }

  renderHistory();

  if (btnClear) {
    let confirmPending = false;
    btnClear.addEventListener('click', () => {
      if (!confirmPending) {
        confirmPending = true;
        btnClear.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Click Again to Confirm';
        btnClear.style.background = 'rgba(239, 68, 68, 0.15)';
        showToast('Click the button again to confirm deletion', 'warning');
        setTimeout(() => {
          confirmPending = false;
          btnClear.innerHTML = '<i class="fa-solid fa-trash"></i> Clear History';
          btnClear.style.background = '';
        }, 3000);
      } else {
        localStorage.removeItem('smartqr_history');
        renderHistory();
        confirmPending = false;
        btnClear.innerHTML = '<i class="fa-solid fa-trash"></i> Clear History';
        btnClear.style.background = '';
        showToast('History cleared successfully!', 'success');
      }
    });
  }
});
