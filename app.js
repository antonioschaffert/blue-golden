// ===== DOM References =====
const els = {
  // Inputs
  authorName: document.getElementById('author-name'),
  authorHandle: document.getElementById('author-handle'),
  tweetText: document.getElementById('tweet-text'),
  likesCount: document.getElementById('likes-count'),
  retweetsCount: document.getElementById('retweets-count'),
  repliesCount: document.getElementById('replies-count'),
  tweetDate: document.getElementById('tweet-date'),
  avatarUpload: document.getElementById('avatar-upload'),
  avatarUploadArea: document.getElementById('avatar-upload-area'),

  // Customization
  aspectRatio: document.getElementById('aspect-ratio'),
  fontSize: document.getElementById('font-size'),
  fontSizeValue: document.getElementById('font-size-value'),
  textColor: document.getElementById('text-color'),
  textColorHex: document.getElementById('text-color-hex'),
  bgColor: document.getElementById('bg-color'),
  bgColorHex: document.getElementById('bg-color-hex'),
  wrapperBgColor: document.getElementById('wrapper-bg-color'),
  wrapperBgColorHex: document.getElementById('wrapper-bg-color-hex'),
  borderRadius: document.getElementById('border-radius'),
  borderRadiusValue: document.getElementById('border-radius-value'),
  showMetrics: document.getElementById('show-metrics'),
  showDate: document.getElementById('show-date'),
  showSource: document.getElementById('show-source'),
  darkMode: document.getElementById('dark-mode'),

  // Preview display
  displayAuthorName: document.getElementById('display-author-name'),
  displayAuthorHandle: document.getElementById('display-author-handle'),
  displayTweetText: document.getElementById('display-tweet-text'),
  displayLikes: document.getElementById('display-likes'),
  displayRetweets: document.getElementById('display-retweets'),
  displayReplies: document.getElementById('display-replies'),
  displayTweetDate: document.getElementById('display-tweet-date'),
  tweetAvatar: document.getElementById('tweet-avatar'),
  tweetMetrics: document.getElementById('tweet-metrics'),
  tweetSource: document.getElementById('tweet-source'),
  tweetCard: document.getElementById('tweet-card'),
  tweetWrapper: document.getElementById('tweet-wrapper'),

  // Buttons
  downloadBtn: document.getElementById('download-btn'),
  copyBtn: document.getElementById('copy-btn'),
};

// ===== State =====
let currentTemplate = 'default';
let avatarDataUrl = null;

// ===== Live Preview Updates =====
function updatePreview() {
  // Text content
  els.displayAuthorName.textContent = els.authorName.value || 'Name';
  els.displayAuthorHandle.textContent = els.authorHandle.value || '@handle';
  els.displayTweetText.textContent = els.tweetText.value || 'Your post text here...';
  els.displayLikes.textContent = els.likesCount.value || '0';
  els.displayRetweets.textContent = els.retweetsCount.value || '0';
  els.displayReplies.textContent = els.repliesCount.value || '0';
  els.displayTweetDate.textContent = els.tweetDate.value || '';

  // Font size
  const fontSize = els.fontSize.value;
  els.fontSizeValue.textContent = fontSize + 'px';
  els.displayTweetText.style.fontSize = fontSize + 'px';

  // Colors (only apply custom colors when not overridden by dark mode)
  const isDark = els.darkMode.checked;

  // Text color
  const textColor = els.textColor.value;
  if (!isDark) {
    els.tweetCard.style.color = textColor;
  } else {
    els.tweetCard.style.color = '';
  }

  // Background color
  const bgColor = els.bgColor.value;
  if (!isDark) {
    els.tweetCard.style.backgroundColor = bgColor;
  } else {
    els.tweetCard.style.backgroundColor = '';
  }

  // Wrapper background (unless template overrides it)
  const wrapperBg = els.wrapperBgColor.value;
  if (currentTemplate === 'default' || currentTemplate === 'card') {
    els.tweetWrapper.style.background = wrapperBg;
  }

  // Border radius
  const borderRadius = els.borderRadius.value;
  els.borderRadiusValue.textContent = borderRadius + 'px';
  els.tweetCard.style.borderRadius = borderRadius + 'px';

  // Toggles
  els.tweetMetrics.classList.toggle('hidden', !els.showMetrics.checked);
  els.displayTweetDate.classList.toggle('hidden', !els.showDate.checked);
  els.tweetSource.classList.toggle('hidden', !els.showSource.checked);

  // Dark mode
  els.tweetCard.classList.toggle('dark', isDark);

  // Aspect ratio
  els.tweetWrapper.setAttribute('data-ratio', els.aspectRatio.value);
}

// ===== Template Selection =====
function setTemplate(templateName) {
  currentTemplate = templateName;

  // Remove all template classes
  els.tweetWrapper.classList.remove(
    'template-default', 'template-card', 'template-minimal',
    'template-story', 'template-gradient'
  );

  // Add new template class
  els.tweetWrapper.classList.add('template-' + templateName);

  // Clear inline wrapper background when using themed templates
  if (templateName === 'story' || templateName === 'gradient' || templateName === 'minimal') {
    els.tweetWrapper.style.background = '';
  } else {
    els.tweetWrapper.style.background = els.wrapperBgColor.value;
  }

  // Update active button
  document.querySelectorAll('.template-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.template === templateName);
  });

  updatePreview();
}

// ===== Avatar Upload =====
function handleAvatarUpload(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    avatarDataUrl = e.target.result;
    // Update preview avatar
    els.tweetAvatar.innerHTML = '<img src="' + avatarDataUrl + '" alt="Avatar">';
    // Update upload area
    els.avatarUploadArea.classList.add('has-image');
    els.avatarUploadArea.innerHTML = '<input type="file" id="avatar-upload" accept="image/*" hidden><img src="' + avatarDataUrl + '" alt="Avatar">';
    // Re-bind input
    const newInput = els.avatarUploadArea.querySelector('input[type="file"]');
    newInput.addEventListener('change', function(ev) {
      handleAvatarUpload(ev.target.files[0]);
    });
  };
  reader.readAsDataURL(file);
}

// ===== Color Sync =====
function syncColorInputs(colorInput, hexInput) {
  colorInput.addEventListener('input', () => {
    hexInput.value = colorInput.value;
    updatePreview();
  });
  hexInput.addEventListener('input', () => {
    if (/^#[0-9a-fA-F]{6}$/.test(hexInput.value)) {
      colorInput.value = hexInput.value;
      updatePreview();
    }
  });
  hexInput.addEventListener('change', () => {
    if (/^#[0-9a-fA-F]{6}$/.test(hexInput.value)) {
      colorInput.value = hexInput.value;
      updatePreview();
    }
  });
}

// ===== Export: Download PNG =====
async function downloadPNG() {
  const wrapper = els.tweetWrapper;
  try {
    const canvas = await html2canvas(wrapper, {
      scale: 2,
      useCORS: true,
      backgroundColor: null,
      logging: false,
    });
    const link = document.createElement('a');
    link.download = 'x-post-instagram.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (err) {
    console.error('Export failed:', err);
    showToast('Export failed. Please try again.');
  }
}

// ===== Export: Copy to Clipboard =====
async function copyToClipboard() {
  const wrapper = els.tweetWrapper;
  try {
    const canvas = await html2canvas(wrapper, {
      scale: 2,
      useCORS: true,
      backgroundColor: null,
      logging: false,
    });
    canvas.toBlob(async (blob) => {
      if (!blob) {
        showToast('Copy failed.');
        return;
      }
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

// ===== Toast =====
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

// ===== Event Listeners =====
function init() {
  // Content inputs -> live preview
  const contentInputs = [
    els.authorName, els.authorHandle, els.tweetText,
    els.likesCount, els.retweetsCount, els.repliesCount, els.tweetDate,
  ];
  contentInputs.forEach(input => {
    input.addEventListener('input', updatePreview);
  });

  // Customization inputs
  els.fontSize.addEventListener('input', updatePreview);
  els.borderRadius.addEventListener('input', updatePreview);
  els.aspectRatio.addEventListener('change', updatePreview);
  els.showMetrics.addEventListener('change', updatePreview);
  els.showDate.addEventListener('change', updatePreview);
  els.showSource.addEventListener('change', updatePreview);
  els.darkMode.addEventListener('change', updatePreview);

  // Color syncing
  syncColorInputs(els.textColor, els.textColorHex);
  syncColorInputs(els.bgColor, els.bgColorHex);
  syncColorInputs(els.wrapperBgColor, els.wrapperBgColorHex);

  // Template buttons
  document.querySelectorAll('.template-btn').forEach(btn => {
    btn.addEventListener('click', () => setTemplate(btn.dataset.template));
  });

  // Avatar upload
  els.avatarUploadArea.addEventListener('click', () => {
    const fileInput = els.avatarUploadArea.querySelector('input[type="file"]');
    if (fileInput) fileInput.click();
  });
  els.avatarUpload.addEventListener('change', (e) => {
    handleAvatarUpload(e.target.files[0]);
  });

  // Export
  els.downloadBtn.addEventListener('click', downloadPNG);
  els.copyBtn.addEventListener('click', copyToClipboard);

  // Dark mode: toggle default colors for convenience
  els.darkMode.addEventListener('change', () => {
    if (els.darkMode.checked) {
      els.textColor.value = '#e7e9ea';
      els.textColorHex.value = '#e7e9ea';
      els.bgColor.value = '#15202b';
      els.bgColorHex.value = '#15202b';
      if (currentTemplate === 'default' || currentTemplate === 'card') {
        els.wrapperBgColor.value = '#1a1a2e';
        els.wrapperBgColorHex.value = '#1a1a2e';
      }
    } else {
      els.textColor.value = '#0f1419';
      els.textColorHex.value = '#0f1419';
      els.bgColor.value = '#ffffff';
      els.bgColorHex.value = '#ffffff';
      if (currentTemplate === 'default' || currentTemplate === 'card') {
        els.wrapperBgColor.value = '#f0f2f5';
        els.wrapperBgColorHex.value = '#f0f2f5';
      }
    }
    updatePreview();
  });

  // Initialize
  setTemplate('default');
  updatePreview();
}

// Run on DOM ready
document.addEventListener('DOMContentLoaded', init);
