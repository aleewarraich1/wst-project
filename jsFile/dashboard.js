// Dashboard — chart, analytics, alerts, live stats
document.addEventListener('DOMContentLoaded', () => {

  // ───── Data Retrieval & Mocking ─────
  let history = JSON.parse(localStorage.getItem('smartqr_history')) || [];
  
  // If no history, generate some realistic mock data for visualization
  const mockData = [
    { category: 'Summer Campaign', scans: 450, date: '2026-05-10 14:20', status: 'Success' },
    { category: 'Tech Expo QR', scans: 280, date: '2026-05-09 09:15', status: 'Live' },
    { category: 'Product Launch', scans: 890, date: '2026-05-08 18:45', status: 'Success' },
    { category: 'Social Media Bio', scans: 120, date: '2026-05-07 11:30', status: 'Offline' }
  ];

  // Combined data for calculations (History + Mock if history is small)
  const displayData = history.length > 0 ? history : mockData;

  const totalGeneratedEl = document.getElementById('stat-total-qr');
  const totalScansEl     = document.getElementById('stat-total-scans');
  const activeCampaignsEl = document.getElementById('stat-campaigns');

  function updateStats() {
    if (totalGeneratedEl) {
      // Show actual history count + mock base if needed
      const count = history.length > 0 ? (history.length + 1200) : 1245;
      totalGeneratedEl.textContent = count.toLocaleString() + ' Generated';
    }
    if (totalScansEl) {
      const scans = displayData.reduce((sum, item) => sum + (item.scans || 0), 34000);
      totalScansEl.textContent = (scans / 1000).toFixed(1) + 'K All-Time Scans';
    }
    if (activeCampaignsEl) {
      const active = history.length > 0 ? (14 + Math.floor(history.length / 2)) : 14;
      activeCampaignsEl.textContent = active + ' Currently Active';
    }
  }

  updateStats();

  // ───── Stat Card Click Handlers ─────
  const statCards = document.querySelectorAll('.stat-card');
  statCards.forEach(card => {
    const h3 = card.querySelector('h3');
    if (!h3) return;
    const title = h3.textContent.trim();
    
    card.addEventListener('click', () => {
      if (title.includes('Total QR Codes')) {
        showToast('Redirecting to your QR History...', 'info');
        setTimeout(() => window.location.href = 'history.html', 800);
      } else if (title.includes('Create New QR')) {
        showToast('Opening QR Generator...', 'info');
        setTimeout(() => window.location.href = 'generate.html', 800);
      } else if (title.includes('Active Campaigns')) {
        showToast(`Scrolling to Recent Activity...`, 'info');
        const activityPanel = document.querySelector('.panel'); // The Recent Activity panel
        if (activityPanel) {
          activityPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
          activityPanel.style.outline = '2px solid var(--accent-primary)';
          setTimeout(() => activityPanel.style.outline = 'none', 2000);
        }
      } else if (title.includes('Total Scans')) {
        showToast('Scrolling to Scan Analytics...', 'info');
        const chart = document.querySelector('.chart-container');
        if (chart) chart.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  // ───── Chart.js Line Chart ─────
  const chartCanvas = document.getElementById('stockChart');
  let scanChart = null;

  function initChart() {
    if (!chartCanvas || typeof Chart === 'undefined') return;
    
    if (scanChart) {
      scanChart.destroy();
    }

    const ctx = chartCanvas.getContext('2d');
    const isLight = document.body.classList.contains('light-mode');

    const gridColor   = isLight ? 'rgba(0,0,0,0.1)'   : 'rgba(255,255,255,0.08)';
    const tickColor   = isLight ? '#1e293b'            : '#94a3b8';
    const borderColor = isLight ? 'rgba(0,0,0,0.12)'  : 'rgba(255,255,255,0.1)';

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    const scanData = [1200, 1900, 1500, 2100, 2400, 2200, 2800];
    const codeData = [45, 52, 48, 61, 55, 68, 72];

    // Inject history/mock data into the current month
    const currentMonthIdx = 6; // July for this demo
    displayData.forEach(item => {
      scanData[currentMonthIdx] += (item.scans || 10);
      codeData[currentMonthIdx] += 1;
    });

    scanChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Total QR Scans',
            data: scanData,
            borderColor: '#0284c7',
            backgroundColor: isLight ? 'rgba(2,132,199,0.12)' : 'rgba(2,132,199,0.15)',
            borderWidth: 3, tension: 0.4, fill: true,
            pointBackgroundColor: '#0284c7',
            pointBorderColor: isLight ? '#f1f5f9' : '#fff',
            pointBorderWidth: 2, pointRadius: 4
          },
          {
            label: 'New Codes',
            data: codeData.map(v => v * 20), // Scale for visibility
            borderColor: '#0d9488',
            backgroundColor: isLight ? 'rgba(13,148,136,0.12)' : 'rgba(13,148,136,0.15)',
            borderWidth: 3, tension: 0.4, fill: true,
            pointBackgroundColor: '#0d9488',
            pointBorderColor: isLight ? '#f1f5f9' : '#fff',
            pointBorderWidth: 2, pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: tickColor, font: { family: 'Outfit', weight: '500' }, usePointStyle: true }
          },
          tooltip: {
            backgroundColor: isLight ? 'rgba(255,255,255,0.95)' : 'rgba(15,23,42,0.95)',
            titleColor: isLight ? '#0f172a' : '#f8fafc',
            bodyColor: isLight ? '#475569' : '#94a3b8',
            borderColor: borderColor, borderWidth: 1
          }
        },
        scales: {
          x: { ticks: { color: tickColor }, grid: { color: gridColor } },
          y: { ticks: { color: tickColor }, grid: { color: gridColor } }
        }
      }
    });
  }

  initChart();
  document.addEventListener('themeChanged', initChart);

  // ───── Recent Activity Table ─────
  const activityTbody = document.getElementById('activity-tbody');
  if (activityTbody) {
    const tableRows = displayData.slice(0, 6).map(item => {
      const actionClass = item.status === 'Offline' ? 'action-pause' : 'action-scan';
      const actionIcon  = item.status === 'Offline' ? 'fa-pause' : 'fa-mobile-screen';
      const actionText  = item.status === 'Offline' ? 'Paused' : 'Scanned';

      return `
        <tr>
          <td><strong>${item.category || 'Untitled'}</strong></td>
          <td><span class="${actionClass}"><i class="fa-solid ${actionIcon}"></i> ${actionText}</span></td>
          <td>${item.date || 'Recent'}</td>
          <td>${item.status || 'Success'}</td>
        </tr>
      `;
    }).join('');

    activityTbody.innerHTML = tableRows;
  }

  // ───── Export & Alerts ─────
  const btnExport = document.getElementById('btn-export');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const csvRows = [['Campaign', 'Action', 'Time', 'Status']];
      displayData.forEach(item => csvRows.push([item.category, 'Scan', item.date, item.status]));
      const csvContent = csvRows.map(r => r.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      showToast('Analytics CSV downloaded!', 'success');
    });
  }

  const btnDismiss = document.getElementById('btn-dismiss-alerts');
  if (btnDismiss) {
    btnDismiss.addEventListener('click', () => {
      document.querySelectorAll('.alert-item').forEach((el, i) => {
        setTimeout(() => {
          el.style.transform = 'translateX(20px)';
          el.style.opacity = '0';
          setTimeout(() => el.style.display = 'none', 300);
        }, i * 100);
      });
      setTimeout(() => {
        const badge = document.querySelector('.alert-badge');
        if (badge) badge.textContent = '0 Pending';
        btnDismiss.disabled = true;
        btnDismiss.innerHTML = '<i class="fa-solid fa-check"></i> Cleared';
        showToast('All alerts dismissed', 'success');
      }, 500);
    });
  }
});
