// Dashboard Chart & Interactivity
document.addEventListener('DOMContentLoaded', () => {
  // ───── Dynamic Data Initialization ─────
  const history = JSON.parse(localStorage.getItem('smartqr_history')) || [];
  
  const updateStats = () => {
    const totalQr = history.length;
    const statTotalQr = document.getElementById('stat-total-qr');
    if (statTotalQr) statTotalQr.textContent = `${totalQr.toLocaleString()} Generated`;

    const statActive = document.getElementById('stat-active-campaigns');
    if (statActive) {
      // Simulate active campaigns as 10% of total
      const activeCount = Math.ceil(totalQr * 0.1);
      statActive.textContent = `${activeCount} Currently Active`;
    }

    const statScans = document.getElementById('stat-total-scans');
    if (statScans) {
      // Simulate scans (each QR has 5-20 scans on average)
      const scanCount = history.reduce((acc, item) => acc + (Math.floor(Math.random() * 15) + 5), 0);
      statScans.textContent = `${scanCount.toLocaleString()} All-Time Scans`;
    }
  };

  const populateActivityTable = () => {
    const tableBody = document.querySelector('#recent-activity-table tbody');
    if (!tableBody) return;

    if (history.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="4" class="text-center muted-text">No recent activity found.</td></tr>';
      return;
    }

    // Show last 5 items
    const recent = history.slice(-5).reverse();
    tableBody.innerHTML = '';

    recent.forEach(item => {
      const row = document.createElement('tr');
      const time = item.date ? formatTimeAgo(new Date(item.date)) : 'Recently';
      
      row.innerHTML = `
        <td>${item.category || 'Default Campaign'}</td>
        <td><span class="success-text"><i class="fa-solid fa-qrcode"></i> Generated</span></td>
        <td>${time}</td>
        <td>Success</td>
      `;
      tableBody.appendChild(row);
    });
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  updateStats();
  populateActivityTable();

  // ───── Chart ─────
  const chartCanvas = document.getElementById('stockChart');
  if (chartCanvas) {
    const ctx = chartCanvas.getContext('2d');
    const isLight = document.body.classList.contains('light-mode');

    const gridColor = isLight ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.1)';
    const tickColor = isLight ? '#1e293b' : '#94a3b8';
    const legendColor = isLight ? '#1e293b' : '#94a3b8';
    const borderColor = isLight ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.1)';
    
    // Generate data based on history
    const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
    const scanData = [65, 59, 80, 81, 56, 55, 90];
    const genData = [28, 48, 40, 19, 86, 27, 90];

    // If we have history, maybe tweak the last point
    if (history.length > 0) {
      genData[genData.length - 1] = history.length;
    }

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Total QR Scans',
            data: scanData,
            borderColor: '#0284c7',
            backgroundColor: isLight ? 'rgba(2, 132, 199, 0.12)' : 'rgba(2, 132, 199, 0.15)',
            borderWidth: 3, tension: 0.4, fill: true,
            pointBackgroundColor: '#0d9488',
            pointBorderColor: isLight ? '#f1f5f9' : '#fff',
            pointBorderWidth: 2, pointRadius: 5
          },
          {
            label: 'New QR Codes Generated',
            data: genData,
            borderColor: '#0d9488',
            backgroundColor: isLight ? 'rgba(13, 148, 136, 0.12)' : 'rgba(13, 148, 136, 0.15)',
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
              color: legendColor,
              font: { family: 'Outfit', size: 13, weight: '500' },
              usePointStyle: true, pointStyle: 'circle'
            }
          }
        },
        scales: {
          x: {
            border: { color: borderColor },
            ticks: { color: tickColor, font: { family: 'Outfit', weight: '500' } },
            grid: { color: gridColor, lineWidth: 1 }
          },
          y: {
            border: { color: borderColor },
            ticks: { color: tickColor, font: { family: 'Outfit', weight: '500' } },
            grid: { color: gridColor, lineWidth: 1 }
          }
        }
      }
    });
  }

  // ───── Export Analytics → CSV Download ─────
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

      // Add actual history data
      history.forEach(item => {
        csvRows.push([item.category || 'Campaign', 'Generated', item.date || '', 'Saved']);
      });

      const csvContent = csvRows.map(row => row.map(cell => '"' + cell + '"').join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'ai-qr-analytics-' + new Date().toISOString().slice(0, 10) + '.csv';
      link.click();
      URL.revokeObjectURL(link.href);
      showToast('Analytics exported as CSV!', 'success');
    });
  }

  // ───── Dismiss / View All Notifications ─────
  const btnDismiss = document.getElementById('btn-dismiss-alerts');
  if (btnDismiss) {
    btnDismiss.addEventListener('click', () => {
      const alerts = document.querySelectorAll('.alert-item');
      alerts.forEach((alert, i) => {
        setTimeout(() => {
          alert.classList.add('fade-out');
          setTimeout(() => { alert.classList.add('display-none'); }, 400);
        }, i * 200);
      });

      // Update badge
      setTimeout(() => {
        const badge = document.getElementById('alert-badge');
        if (badge) {
          badge.textContent = '0 Pending';
          badge.className = 'badge badge-low';
        }
        btnDismiss.textContent = 'All Clear ✓';
        btnDismiss.disabled = true;
        btnDismiss.classList.add('opacity-60');
        showToast('All notifications dismissed!', 'success');
      }, alerts.length * 200 + 400);
    });
  }
});

