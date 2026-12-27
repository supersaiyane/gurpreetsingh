'use strict';

const el = id => document.getElementById(id);
const menu = el('menu');
const nav = el('navigation');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});

// The two buttons follow the subjects' outlines. Touch and keyboard activation pin a name.
const portrait = document.querySelector('.duo');
const people = Array.from(portrait.querySelectorAll('.person'));
function selectPerson(person) {
  for (const button of people) button.setAttribute('aria-pressed', String(button === person));
  portrait.toggleAttribute('data-selected', Boolean(person));
}
for (const person of people) {
  person.addEventListener('click', () => {
    selectPerson(person.getAttribute('aria-pressed') === 'true' ? null : person);
  });
  person.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') selectPerson(null);
  });
}
portrait.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse') selectPerson(null);
});
document.addEventListener('pointerdown', event => {
  if (!portrait.contains(event.target)) selectPerson(null);
});
document.addEventListener('focusin', event => {
  if (!portrait.contains(event.target)) selectPerson(null);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
  selectPerson(null);
});

const cases = {
  rollout: {
    reason: 'Scaling the faulty revision would create more unready pods. Restore the last working image first.',
    status: 'Rollout stalled', latency: '840 ms', trace: [63,61,59,44,30,25,18,16,15,17,13],
    evidence: 'Two new pods failed their readiness checks after a release. One older replica is handling all traffic.',
    plan: 'Restore the last healthy revision, then check that all three replicas are ready.',
    result: 'The previous revision is serving traffic. All three pods passed their readiness checks.'
  },
  slow: {
    reason: 'Restarting checkout would disrupt healthy requests. The optional dependency is the part that is slow.',
    status: 'High latency', latency: '1,420 ms', trace: [62,35,57,13,42,9,18,33,8,21,6],
    evidence: 'Traces show repeated requests to a slow recommendations service. The checkout database is healthy.',
    plan: 'Temporarily skip optional recommendations and check checkout latency.',
    result: 'Checkout is healthy with recommendations bypassed. The downstream service still needs investigation.'
  },
  region: {
    reason: 'Failover is safe in this example because the standby is current. With replication lag, stop and assess the risk of lost writes.',
    status: 'Region offline', latency: '2,100 ms', trace: [62,60,8,6,7,9,7,10,8,6,7],
    evidence: 'The primary region stopped responding. The standby has enough capacity and is up to date.',
    plan: 'Route requests to the standby region and verify that it can serve traffic.',
    result: 'Requests are succeeding in the standby region. Keep the primary out of rotation until it is healthy.'
  }
};
const caseButtons = Array.from(document.querySelectorAll('[data-case]'));
const lab = document.querySelector('.lab');
const baseline = el('trace').getAttribute('points');
const defaultMessage = el('evidence').textContent;
let active = null;
function renderLab(key, recovered = false) {
  active = key;
  const item = cases[key];
  const alarm = Boolean(item && !recovered);
  lab.dataset.state = alarm ? 'alert' : 'healthy';
  for (const button of caseButtons) button.setAttribute('aria-pressed', String(button.dataset.case === key));
  el('status').textContent = alarm ? item.status : recovered ? 'Service restored' : 'Healthy';
  el('metric').textContent = alarm ? item.latency : '120 ms';
  el('evidence').textContent = alarm ? item.evidence : recovered ? item.result : defaultMessage;
  el('proposal').textContent = alarm ? 'Proposed action - ' + item.plan : '';
  el('proposal').hidden = !alarm;
  el('reason').hidden = !item;
  el('reason').textContent = !item ? '' : recovered
    ? 'Simulated latency fell from ' + item.latency + ' to 120 ms.'
    : item.reason;
  el('approve').disabled = !alarm;
  el('approve').textContent = recovered ? 'Recovery approved' : 'Approve recovery';
  const points = baseline.split(' ');
  if (item) {
    const start = recovered ? 5 : 12;
    item.trace.forEach((y, i) => { points[start+i] = (start+i)*20 + ',' + y; });
  }
  el('trace').setAttribute('points', points.join(' '));
}
for (const button of caseButtons) button.addEventListener('click', () => renderLab(button.dataset.case));
el('approve').addEventListener('click', () => { if (active) renderLab(active, true); });
el('reset').addEventListener('click', () => renderLab(null));

const dialog = document.querySelector('dialog');
const question = dialog.querySelector('textarea');
function syncPrompt() {
  const encoded = encodeURIComponent(question.value);
  el('chatgpt').href = 'https://chatgpt.com/?q=' + encoded;
  el('claude').href = 'https://claude.ai/new?q=' + encoded;
  el('feedback').textContent = '';
}
el('ask').addEventListener('click', () => {
  syncPrompt();
  dialog.showModal();
});
question.addEventListener('input', syncPrompt);
el('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(question.value);
    el('feedback').textContent = 'Prompt copied.';
  } catch {
    question.focus();
    question.select();
    el('feedback').textContent = 'Prompt selected. Use your device’s Copy command.';
  }
});
