// ===== X Post to Instagram - App Logic =====
// Depends on shared.js (showToast, downloadAsPNG, copyAsPNG, syncColorInputs)

const els = {
  authorName: document.getElementById('author-name'),
  authorHandle: document.getElementById('author-handle'),
  tweetText: document.getElementById('tweet-text'),
  likesCount: document.getElementById('likes-count'),
  retweetsCount: document.getElementById('retweets-count'),
  repliesCount: document.getElementById('replies-count'),
  tweetDate: document.getElementById('tweet-date'),
  avatarUpload: document.getElementById('avatar-upload'),
  avatarUploadArea: document.getElementById('avatar-upload-area'),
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
  downloadBtn: document.getElementById('download-btn'),
  copyBtn: document.getElementById('copy-btn'),
};

let currentTemplate = 'default';

function updatePreview() {
  els.displayAuthorName.textContent = els.authorName.value || 'Name';
  els.displayAuthorHandle.textContent = els.authorHandle.value || '@handle';
  els.displayTweetText.textContent = els.tweetText.value || 'Your post text here...';
  els.displayLikes.textContent = els.likesCount.value || '0';
  els.displayRetweets.textContent = els.retweetsCount.value || '0';
  els.displayReplies.textContent = els.repliesCount.value || '0';
  els.displayTweetDate.textContent = els.tweetDate.value || '';

  const fontSize = els.fontSize.value;
  els.fontSizeValue.textContent = fontSize + 'px';
  els.displayTweetText.style.fontSize = fontSize + 'px';

  const isDark = els.darkMode.checked;
  if (!isDark) {
    els.tweetCard.style.color = els.textColor.value;
    els.tweetCard.style.backgroundColor = els.bgColor.value;
  } else {
    els.tweetCard.style.color = '';
    els.tweetCard.style.backgroundColor = '';
  }

  if (currentTemplate === 'default' || currentTemplate === 'card') {
    els.tweetWrapper.style.background = els.wrapperBgColor.value;
  }

  const borderRadius = els.borderRadius.value;
  els.borderRadiusValue.textContent = borderRadius + 'px';
  els.tweetCard.style.borderRadius = borderRadius + 'px';

  els.tweetMetrics.classList.toggle('hidden', !els.showMetrics.checked);
  els.displayTweetDate.classList.toggle('hidden', !els.showDate.checked);
  els.tweetSource.classList.toggle('hidden', !els.showSource.checked);
  els.tweetCard.classList.toggle('dark', isDark);
  els.tweetWrapper.setAttribute('data-ratio', els.aspectRatio.value);
}

function setTemplate(templateName) {
  currentTemplate = templateName;
  els.tweetWrapper.classList.remove(
    'template-default', 'template-card', 'template-minimal',
    'template-story', 'template-gradient'
  );
  els.tweetWrapper.classList.add('template-' + templateName);

  if (templateName === 'story' || templateName === 'gradient' || templateName === 'minimal') {
    els.tweetWrapper.style.background = '';
  } else {
    els.tweetWrapper.style.background = els.wrapperBgColor.value;
  }

  document.querySelectorAll('.template-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.template === templateName);
  });
  updatePreview();
}

function handleAvatarUpload(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    els.tweetAvatar.innerHTML = '<img src="' + dataUrl + '" alt="Avatar">';
    els.avatarUploadArea.classList.add('has-image');
    els.avatarUploadArea.innerHTML = '<input type="file" id="avatar-upload" accept="image/*" hidden><img src="' + dataUrl + '" alt="Avatar">';
    const newInput = els.avatarUploadArea.querySelector('input[type="file"]');
    newInput.addEventListener('change', function(ev) {
      handleAvatarUpload(ev.target.files[0]);
    });
  };
  reader.readAsDataURL(file);
}

function init() {
  [els.authorName, els.authorHandle, els.tweetText,
   els.likesCount, els.retweetsCount, els.repliesCount, els.tweetDate
  ].forEach(input => input.addEventListener('input', updatePreview));

  els.fontSize.addEventListener('input', updatePreview);
  els.borderRadius.addEventListener('input', updatePreview);
  els.aspectRatio.addEventListener('change', updatePreview);
  els.showMetrics.addEventListener('change', updatePreview);
  els.showDate.addEventListener('change', updatePreview);
  els.showSource.addEventListener('change', updatePreview);
  els.darkMode.addEventListener('change', updatePreview);

  syncColorInputs(els.textColor, els.textColorHex, updatePreview);
  syncColorInputs(els.bgColor, els.bgColorHex, updatePreview);
  syncColorInputs(els.wrapperBgColor, els.wrapperBgColorHex, updatePreview);

  document.querySelectorAll('.template-btn').forEach(btn => {
    btn.addEventListener('click', () => setTemplate(btn.dataset.template));
  });

  els.avatarUploadArea.addEventListener('click', () => {
    const fileInput = els.avatarUploadArea.querySelector('input[type="file"]');
    if (fileInput) fileInput.click();
  });
  els.avatarUpload.addEventListener('change', (e) => handleAvatarUpload(e.target.files[0]));

  els.downloadBtn.addEventListener('click', () => downloadAsPNG(els.tweetWrapper, 'x-post-instagram.png'));
  els.copyBtn.addEventListener('click', () => copyAsPNG(els.tweetWrapper));

  els.darkMode.addEventListener('change', () => {
    if (els.darkMode.checked) {
      els.textColor.value = '#e7e9ea'; els.textColorHex.value = '#e7e9ea';
      els.bgColor.value = '#15202b'; els.bgColorHex.value = '#15202b';
      if (currentTemplate === 'default' || currentTemplate === 'card') {
        els.wrapperBgColor.value = '#1a1a2e'; els.wrapperBgColorHex.value = '#1a1a2e';
      }
    } else {
      els.textColor.value = '#0f1419'; els.textColorHex.value = '#0f1419';
      els.bgColor.value = '#ffffff'; els.bgColorHex.value = '#ffffff';
      if (currentTemplate === 'default' || currentTemplate === 'card') {
        els.wrapperBgColor.value = '#f0f2f5'; els.wrapperBgColorHex.value = '#f0f2f5';
      }
    }
    updatePreview();
  });

  setTemplate('default');
  updatePreview();
}

document.addEventListener('DOMContentLoaded', init);
