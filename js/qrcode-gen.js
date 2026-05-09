document.addEventListener('DOMContentLoaded', () => {
  // ───── Tab Switching ─────
  const tabBtns = document.querySelectorAll('.tab-btn[data-tab]');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById('tab-' + btn.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  // ───── TAB 1: Single QR ─────
  const btnGenerate = document.getElementById('btn-generate');
  const btnDownload = document.getElementById('btn-download');
  const btnSave = document.getElementById('btn-save');
  const inputData = document.getElementById('qr-data');
  const inputColor = document.getElementById('qr-color');
  const inputSize = document.getElementById('qr-size');
  const sizeLabel = document.getElementById('qr-size-label');
  const displayArea = document.getElementById('qrcode-display');

  if (inputSize) {
    inputSize.addEventListener('input', () => {
      sizeLabel.textContent = inputSize.value + 'px';
    });
  }

  if (btnGenerate) {
    // Generate initial QR
    generateSingleQR();

    btnGenerate.addEventListener('click', () => {
      generateSingleQR();
      gsap.from(displayArea, { scale: 0.9, opacity: 0.5, duration: 0.5, ease: "back.out(1.7)" });
    });
  }

  function generateSingleQR() {
    const text = inputData.value.trim();
    const colorDark = inputColor.value;
    const size = parseInt(inputSize ? inputSize.value : 250);
    if (!text) { showToast("Please enter text or URL", "error"); return; }

    displayArea.innerHTML = '';
    QRCode.toCanvas(text, {
      width: size, margin: 2,
      color: { dark: colorDark, light: "#ffffff" }
    }, function (err, canvas) {
      if (err) { showToast("Error generating QR", "error"); return; }
      displayArea.appendChild(canvas);
      btnDownload.disabled = false;
      btnSave.disabled = false;

      btnDownload.onclick = () => {
        const link = document.createElement('a');
        link.download = 'ai-qrcode.png';
        link.href = canvas.toDataURL();
        link.click();
        showToast("QR Code downloaded!", "success");
      };

      btnSave.onclick = () => {
        saveToHistory(text);
        showToast("Saved to history!", "success");
      };
    });
  }

  // ───── TAB 2: QR with Logo ─────
  const btnGenLogo = document.getElementById('btn-generate-logo');
  const btnDlLogo = document.getElementById('btn-download-logo');
  const logoDisplay = document.getElementById('logo-qr-display');
  const logoDataInput = document.getElementById('logo-data');
  const logoColorInput = document.getElementById('logo-color');
  const logoFileInput = document.getElementById('logo-file');

  if (btnGenLogo) {
    btnGenLogo.addEventListener('click', () => {
      const text = logoDataInput.value.trim();
      const color = logoColorInput.value;
      if (!text) { showToast("Enter a URL or text", "error"); return; }

      logoDisplay.innerHTML = '';
      showToast("Generating QR with logo...", "info");

      QRCode.toCanvas(text, {
        width: 280, margin: 2,
        errorCorrectionLevel: 'H', // High error correction for logo
        color: { dark: color, light: "#ffffff" }
      }, function (err, qrCanvas) {
        if (err) { showToast("Error generating QR", "error"); return; }

        // Create a combined canvas
        const finalCanvas = document.createElement('canvas');
        const ctx = finalCanvas.getContext('2d');
        finalCanvas.width = qrCanvas.width;
        finalCanvas.height = qrCanvas.height;
        ctx.drawImage(qrCanvas, 0, 0);

        const logoFile = logoFileInput.files[0];
        if (logoFile) {
          const reader = new FileReader();
          reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
              // Draw logo in center (20% of QR size)
              const logoSize = qrCanvas.width * 0.2;
              const x = (qrCanvas.width - logoSize) / 2;
              const y = (qrCanvas.height - logoSize) / 2;
              
              // White background behind logo
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(x - 4, y - 4, logoSize + 8, logoSize + 8);
              ctx.drawImage(img, x, y, logoSize, logoSize);

              logoDisplay.appendChild(finalCanvas);
              btnDlLogo.disabled = false;
              showToast("QR with logo generated!", "success");
            };
            img.src = e.target.result;
          };
          reader.readAsDataURL(logoFile);
        } else {
          // No logo uploaded, just show QR
          logoDisplay.appendChild(finalCanvas);
          btnDlLogo.disabled = false;
          showToast("Generated! Upload a logo for branded QR.", "info");
        }

        btnDlLogo.onclick = () => {
          // Wait a tick so logo is drawn
          setTimeout(() => {
            const link = document.createElement('a');
            link.download = 'qr-with-logo.png';
            link.href = finalCanvas.toDataURL();
            link.click();
            showToast("Downloaded!", "success");
          }, 100);
        };
      });
    });
  }

  // ───── TAB 3: Bulk Generator ─────
  const btnBulk = document.getElementById('btn-bulk-generate');
  const btnBulkDl = document.getElementById('btn-bulk-download');
  const bulkDataInput = document.getElementById('bulk-data');
  const bulkColorInput = document.getElementById('bulk-color');
  const bulkResults = document.getElementById('bulk-results');
  let bulkCanvases = [];

  if (btnBulk) {
    btnBulk.addEventListener('click', () => {
      const rawText = bulkDataInput.value.trim();
      if (!rawText) { showToast("Enter at least one URL or text", "error"); return; }

      const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length === 0) { showToast("No valid lines found", "error"); return; }
      if (lines.length > 50) { showToast("Maximum 50 QR codes at once", "warning"); return; }

      bulkResults.innerHTML = '';
      bulkCanvases = [];
      const color = bulkColorInput.value;
      showToast(`Generating ${lines.length} QR codes...`, "info");

      lines.forEach((line, i) => {
        QRCode.toCanvas(line, {
          width: 120, margin: 1,
          color: { dark: color, light: "#ffffff" }
        }, function (err, canvas) {
          if (err) return;

          const item = document.createElement('div');
          item.className = 'bulk-item';
          item.appendChild(canvas);
          
          const label = document.createElement('p');
          label.textContent = line.length > 30 ? line.substring(0, 27) + '...' : line;
          item.appendChild(label);
          
          bulkResults.appendChild(item);
          bulkCanvases.push({ canvas, name: `qr-${i + 1}.png` });

          // Animate in
          gsap.from(item, { scale: 0, opacity: 0, duration: 0.3, delay: i * 0.05, ease: "back.out(1.7)" });

          if (bulkCanvases.length === lines.length) {
            btnBulkDl.disabled = false;
            showToast(`${lines.length} QR codes generated!`, "success");
          }
        });
      });
    });

    if (btnBulkDl) {
      btnBulkDl.addEventListener('click', () => {
        bulkCanvases.forEach(item => {
          const link = document.createElement('a');
          link.download = item.name;
          link.href = item.canvas.toDataURL();
          link.click();
        });
        showToast("All QR codes downloaded!", "success");
      });
    }
  }

  // ───── Save to history helper ─────
  function saveToHistory(data) {
    let history = JSON.parse(localStorage.getItem('smartqr_history')) || [];
    history.unshift({
      id: Date.now(),
      category: 'Campaign ' + (history.length + 1),
      data: data,
      scans: 0,
      date: new Date().toLocaleString()
    });
    localStorage.setItem('smartqr_history', JSON.stringify(history));
  }
});
