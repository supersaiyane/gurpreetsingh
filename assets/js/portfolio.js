'use strict';

(() => {
  const tabs = document.querySelectorAll('[data-map]');
  function chooseMap(key) {
    for (const tab of tabs) {
      const selected = tab.dataset.map === key;
      tab.setAttribute('aria-pressed', String(selected));
      document.getElementById(tab.dataset.map).hidden = !selected;
    }
  }
  for (const tab of tabs) {
    tab.addEventListener('click', () => chooseMap(tab.dataset.map));
  }
  document.querySelectorAll('[data-jump]').forEach(link => {
    link.addEventListener('click', () => chooseMap(link.dataset.jump));
  });
  function followHash() {
    const key = location.hash.slice(1);
    if (Array.from(tabs).some(tab => tab.dataset.map === key)) {
      chooseMap(key);
      document.getElementById('systems').scrollIntoView();
    }
  }
  chooseMap('delivery');
  document.querySelector('#systems .filters').hidden = false;
  followHash();
  window.addEventListener('hashchange', followHash);

  const copy = document.getElementById('copy-email');
  const email = document.querySelector('#contact a[href^="mailto:"]');
  const feedback = document.getElementById('copy-status');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.href.slice(7));
      feedback.textContent = 'Email copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email.firstChild);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = 'Email selected. Use Copy on your device.';
    }
  });
})();
