document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('history-table-body');
  const emptyState = document.getElementById('history-empty');
  const btnClear = document.getElementById('btn-clear-history');

  function renderHistory() {
    const history = JSON.parse(localStorage.getItem('smartqr_history')) || [];
    
    tbody.innerHTML = '';

    if (history.length === 0) {
      emptyState.classList.add('display-block');
      emptyState.classList.remove('display-none');
    } else {
      emptyState.classList.add('display-none');
      emptyState.classList.remove('display-block');
      
      history.forEach((item, index) => {
        const tr = document.createElement('tr');
        
        const shortData = item.data && item.data.length > 50 ? item.data.substring(0, 47) + '...' : (item.data || 'https://example.com');
        const campaign = item.category || 'General Campaign';
        const scans = item.scans || Math.floor(Math.random() * 500); // Simulated scans

        tr.innerHTML = `
          <td class="p-16 border-b">${history.length - index}</td>
          <td class="p-16 border-b"><strong>${campaign}</strong></td>
          <td class="p-16 border-b font-mono secondary-text">${shortData}</td>
          <td class="p-16 border-b"><span class="badge badge-med">${scans} Scans</span></td>
          <td class="p-16 border-b text-right muted-text text-sm">${item.date}</td>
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
        btnClear.classList.add('bg-muted-alpha');
        showToast('Click the button again to confirm deletion', 'warning');
        setTimeout(() => {
          confirmPending = false;
          btnClear.innerHTML = '<i class="fa-solid fa-trash"></i> Clear History';
          btnClear.classList.remove('bg-muted-alpha');
        }, 3000);
      } else {
        localStorage.removeItem('smartqr_history');
        renderHistory();
        confirmPending = false;
        btnClear.innerHTML = '<i class="fa-solid fa-trash"></i> Clear History';
        btnClear.classList.remove('bg-muted-alpha');
        showToast('History cleared successfully!', 'success');
      }
    });
  }
});
