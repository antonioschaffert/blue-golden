// ===== Shared Utilities =====

/** Show a toast notification */
function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

/** Download a DOM element as a PNG using html2canvas */
async function downloadAsPNG(element, filename) {
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: null,
      logging: false,
    });
    const link = document.createElement('a');
    link.download = filename || 'image.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Image downloaded!');
  } catch (err) {
    console.error('Export failed:', err);
    showToast('Export failed. Please try again.');
  }
}

/** Copy a DOM element as PNG to clipboard */
async function copyAsPNG(element) {
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: null,
      logging: false,
    });
    canvas.toBlob(async (blob) => {
      if (!blob) { showToast('Copy failed.'); return; }
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        showToast('Image copied to clipboard!');
      } catch (e) {
        showToast('Copy failed. Your browser may not support this.');
      }
    }, 'image/png');
  } catch (err) {
    console.error('Copy failed:', err);
    showToast('Copy failed. Please try again.');
  }
}

/** Sync a color picker + hex text input */
function syncColorInputs(colorInput, hexInput, onChange) {
  colorInput.addEventListener('input', () => {
    hexInput.value = colorInput.value;
    if (onChange) onChange(colorInput.value);
  });
  hexInput.addEventListener('input', () => {
    if (/^#[0-9a-fA-F]{6}$/.test(hexInput.value)) {
      colorInput.value = hexInput.value;
      if (onChange) onChange(hexInput.value);
    }
  });
  hexInput.addEventListener('change', () => {
    if (/^#[0-9a-fA-F]{6}$/.test(hexInput.value)) {
      colorInput.value = hexInput.value;
      if (onChange) onChange(hexInput.value);
    }
  });
}
