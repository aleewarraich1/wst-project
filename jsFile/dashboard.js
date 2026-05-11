// Dashboard — chart, analytics, alerts, live stats
document.addEventListener('DOMContentLoaded', () => {

  // ───── Live stats from localStorage ─────
  const history = JSON.parse(localStorage.getItem('smartqr_history')) || [];
  const totalGenerated = document.getElementById('stat-total-qr');
  const totalScans     = document.getElementById('stat-total-scans');
  const activeCampaigns = document.getElementById('stat-campaigns');

  if (totalGenerated) {
    const count = history.length > 0 ? (1245 + history.length) : 1245;
    totalGenerated.textContent = count.toLocaleString() + ' Generated';
  }
  if (totalScans) {
    const scans = history.reduce((sum, item) => sum + (item.scans || 0), 34200);
    totalScans.textContent = (scans / 1000).toFixed(1) + 'K All-Time Scans';
  }
  if (activeCampaigns) {
    activeCampaigns.textContent = (14 + Math.floor(history.length / 3)) + ' Currently Active';
  }

  // ───── Chart.js Line Chart ─────
  const chartCanvas = document.getElementById('stockChart');
  if (chartCanvas && typeof Chart !== 'undefined') {
    const ctx = chartCanvas.getContext('2d');
    const isLight = document.body.classList.contains('light-mode');

    const gridColor   = isLight ? 'rgba(0,0,0,0.1)'   : 'rgba(255,255,255,0.08)';
    const tickColor   = isLight ? '#1e293b'            : '#94a3b8';
    const borderColor = isLight ? 'rgba(0,0,0,0.12)'  : 'rgba(255,255,255,0.1)';

    // Merge history scan data into chart (last 7 entries)
    const baseScans = [65, 59, 80, 81, 56, 55, 90];
    const baseCodes = [28, 48, 40, 19, 86, 27, 90];
    history.slice(-7).forEach((item, i) => {
      if (i < 7) baseCodes[i] += 1;
    });

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        datasets: [
          {
            label: 'Total QR Scans',
            data: baseScans,
            borderColor: '#0284c7',
            backgroundColor: isLight ? 'rgba(2,132,199,0.12)' : 'rgba(2,132,199,0.15)',
            borderWidth: 3, tension: 0.4, fill: true,
            pointBackgroundColor: '#0d9488',
            pointBorderColor: isLight ? '#f1f5f9' : '#fff',
            pointBorderWidth: 2, pointRadius: 5
          },
          {
            label: 'New QR Codes Generated',
            data: baseCodes,
            borderColor: '#0d9488',
            backgroundColor: isLight ? 'rgba(13,148,136,0.12)' : 'rgba(13,148,136,0.15)',
            borderWidth: 3, tension: 0.4, fill: true,
            pointBackgroundColor: '#0284c7',
            pointBorderColor: isLight ? '#f1f5f9' : '#fff',
            pointBorderWidth: 2, pointRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: tickColor,
              font: { family: 'Outfit', size: 13, weight: '500' },
              usePointStyle: true, pointStyle: 'circle'
            }
          },
          tooltip: {
            backgroundColor: isLight ? 'rgba(255,255,255,0.95)' : 'rgba(15,23,42,0.95)',
            titleColor: isLight ? '#0f172a' : '#f8fafc',
            bodyColor: isLight ? '#475569' : '#94a3b8',
            borderColor: borderColor,
            borderWidth: 1,
            padding: 10
          }
        },
        scales: {
          x: {
            border: { color: borderColor },
            ticks: { color: tickColor, font: { family: 'Outfit', weight: '500' } },
            grid: { color: gridColor }
          },
          y: {
            border: { color: borderColor },
            ticks: { color: tickColor, font: { family: 'Outfit', weight: '500' } },
            grid: { color: gridColor }
          }
        }
      }
    });
  }

  // ───── Populate Recent Activity from localStorage ─────
  const activityTbody = document.getElementById('activity-tbody');
  if (activityTbody) {
    const staticRows = [
      { name: 'Summer Promo 2026', action: '<span class="action-scan"><i class="fa-solid fa-mobile-screen"></i> Scanned (iOS)</span>', time: '2 mins ago', status: 'Success' },
      { name: 'Tech Expo Booth 4',  action: '<span class="action-update"><i class="fa-solid fa-pen-to-square"></i> Link Updated</span>', time: '15 mins ago', status: 'Live' },
      { name: 'Flash Sale Friday',  action: '<span class="action-pause"><i class="fa-solid fa-pause"></i> Paused</span>', time: '1 hour ago', status: 'Offline' },
      { name: 'Welcome Poster',     action: '<span class="action-gen"><i class="fa-solid fa-qrcode"></i> QR Generated</span>', time: '3 hours ago', status: 'Success' }
    ];

    // Prepend recent history entries
    const recentHistory = history.slice(0, 3);
    const allRows = [
      ...recentHistory.map(item => ({
        name: item.category || 'Campaign',
        action: '<span class="action-gen"><i class="fa-solid fa-qrcode"></i> QR Generated</span>',
        time: item.date || 'Recently',
        status: 'Saved'
      })),
      ...staticRows
    ].slice(0, 6);

    activityTbody.innerHTML = allRows.map(row => `
      <tr>
        <td>${row.name}</td>
        <td>${row.action}</td>
        <td>${row.time}</td>
        <td>${row.status}</td>
      </tr>
    `).join('');
  }

  // ───── Export Analytics → CSV ─────
  const btnExport = document.getElementById('btn-export');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const csvRows = [
        ['Campaign Name', 'Action', 'Time', 'Status'],
        ['Summer Promo 2026', 'Scanned (iOS)', '2 mins ago', 'Success'],
        ['Tech Expo Booth 4', 'Link Updated', '15 mins ago', 'Live'],
        ['Flash Sale Friday', 'Paused', '1 hour ago', 'Offline'],
        ['Welcome Poster', 'QR Generated', '3 hours ago', 'Success']
      ];

      history.forEach(item => {
        csvRows.push([item.category || 'Campaign', item.data || '', item.date || '', 'Saved']);
      });

      const csvContent = csvRows.map(row => row.map(c => '"' + c + '"').join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'ai-qr-analytics-' + new Date().toISOString().slice(0, 10) + '.csv';
      link.click();
      URL.revokeObjectURL(link.href);
      showToast('Analytics exported as CSV!', 'success');
    });
  }

  // ───── Dismiss Alerts ─────
  const btnDismiss = document.getElementById('btn-dismiss-alerts');
  if (btnDismiss) {
    btnDismiss.addEventListener('click', () => {
      const alerts = document.querySelectorAll('.alert-item');
      alerts.forEach((alert, i) => {
        setTimeout(() => {
          alert.classList.add('dismissed');
          setTimeout(() => { alert.style.display = 'none'; }, 400);
        }, i * 200);
      });

      setTimeout(() => {
        const badge = document.querySelector('.alert-badge');
        if (badge) {
          badge.textContent = '0 Pending';
          badge.style.background = 'var(--risk-low)';
        }
        btnDismiss.textContent = 'All Clear ✓';
        btnDismiss.disabled = true;
        btnDismiss.style.opacity = '0.6';
        showToast('All notifications dismissed!', 'success');
      }, alerts.length * 200 + 400);
    });
  }
});
