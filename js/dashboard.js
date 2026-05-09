// Dashboard Chart & Interactivity
document.addEventListener('DOMContentLoaded', () => {
  // ───── Chart ─────
  const chartCanvas = document.getElementById('stockChart');
  if (chartCanvas) {
    const ctx = chartCanvas.getContext('2d');
    const isLight = document.body.classList.contains('light-mode');

    const gridColor = isLight ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.1)';
    const tickColor = isLight ? '#1e293b' : '#94a3b8';
    const legendColor = isLight ? '#1e293b' : '#94a3b8';
    const borderColor = isLight ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.1)';
    
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        datasets: [
          {
            label: 'Total QR Scans',
            data: [65, 59, 80, 81, 56, 55, 90],
            borderColor: '#0284c7',
            backgroundColor: isLight ? 'rgba(2, 132, 199, 0.12)' : 'rgba(2, 132, 199, 0.15)',
            borderWidth: 3, tension: 0.4, fill: true,
            pointBackgroundColor: '#0d9488',
            pointBorderColor: isLight ? '#f1f5f9' : '#fff',
            pointBorderWidth: 2, pointRadius: 5
          },
          {
            label: 'New QR Codes Generated',
            data: [28, 48, 40, 19, 86, 27, 90],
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

      // Add history data if available
      const history = JSON.parse(localStorage.getItem('smartqr_history')) || [];
      history.forEach(item => {
        csvRows.push([item.category || 'Campaign', item.data || '', item.date || '', 'Saved']);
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
          alert.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          alert.style.opacity = '0';
          alert.style.transform = 'translateX(20px)';
          setTimeout(() => { alert.style.display = 'none'; }, 400);
        }, i * 200);
      });

      // Update badge
      setTimeout(() => {
        const badge = btnDismiss.parentElement.querySelector('.panel-header span');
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
