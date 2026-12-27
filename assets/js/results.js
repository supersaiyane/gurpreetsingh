'use strict';

(() => {
  const get = id => document.getElementById(id);
  const records = JSON.parse(get('records').textContent);
  const runs = get('run');
  const source = get('record-link');
  const reportURL = source.href;
  let project = 'auto';

  function tag(name, text) {
    const node = document.createElement(name);
    node.textContent = text;
    return node;
  }

  function showProject(key) {
    project = key;
    for (const button of document.querySelectorAll('[data-project]')) {
      button.setAttribute('aria-pressed', String(button.dataset.project === key));
      get(button.getAttribute('aria-controls')).hidden = button.dataset.project !== key;
    }
    source.href = key === 'auto' ? reportURL :
      'https://github.com/supersaiyane/gurpreetsingh/blob/design/portfolio-v2-results/evidence/gateway.json';
  }

  function showRun() {
    const run = records.auto.runs[runs.selectedIndex];
    const numbers = get('numbers');
    numbers.replaceChildren();
    for (const [value, label] of run.metrics) {
      const cell = document.createElement('div');
      cell.append(tag('dt', label), tag('dd', value));
      numbers.append(cell);
    }
    get('run-note').textContent = run.note;
  }

  for (const run of records.auto.runs) runs.add(new Option(run.id + ' · ' + run.name, run.id));
  runs.addEventListener('change', showRun);
  for (const button of document.querySelectorAll('[data-project],[data-show]')) {
    button.addEventListener('click', () => showProject(button.dataset.project || button.dataset.show));
  }
  for (const item of records.gateway.stages) {
    const row = document.createElement('div');
    const node = item.A > item.B ? 'A' : 'B';
    row.dataset.node = node;
    row.append(tag('span', item.stage), tag('strong', 'Node ' + node + ' · ' + item[node] + '/' + (item.A + item.B)));
    get('rank-chart').append(row);
  }
  get('download').addEventListener('click', () => {
    const report = {source: source.href, ...records[project]};
    const file = new Blob([JSON.stringify(report, null, 2)], {type: 'application/json'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = project + '-' + report.date + '.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  });
  showRun();
  showProject('auto');

  // Teaching examples only. These percentages are deliberately separate from the report.
  const examples = {
    ready: [[70, 30, 0], 'Both replicas are ready. Adaptive routing favors the faster node.'],
    slow: [[10, 90, 0], 'Node A is slow. Most requests move to B while A stays in rotation.'],
    down: [[0, 100, 0], 'The breaker has opened for A. B handles all primary requests.'],
    fallback: [[0, 0, 100], 'Both primary replicas are offline. Traffic moves to the fallback model.']
  };
  let scenario = 'ready';
  const actions = document.querySelectorAll('[data-route]');
  const strategy = get('strategy');
  function render(key) {
    scenario = key;
    const [weights, explanation] = examples[key];
    const even = strategy.selectedIndex === 1 && (key === 'ready' || key === 'slow');
    const shares = even ? [50, 50, 0] : weights;
    const chart = get('distribution');
    chart.replaceChildren();
    ['Node A', 'Node B', 'Fallback'].forEach((name, i) => {
      const row = document.createElement('div');
      const track = document.createElement('div');
      const bar = document.createElement('i');
      bar.style.width = shares[i] + '%';
      track.append(bar);
      row.append(tag('span', name), track, tag('span', shares[i] + '%'));
      chart.append(row);
    });
    for (const button of actions) button.setAttribute('aria-pressed', String(button.dataset.route === key));
    get('route-note').textContent = even
      ? 'Round robin splits requests evenly between eligible nodes.' + (key === 'slow' ? ' A still gets half the traffic despite the delay.' : '')
      : explanation;
    get('recover').disabled = key === 'ready';
  }
  for (const button of actions) button.addEventListener('click', () => render(button.dataset.route));
  strategy.addEventListener('change', () => render(scenario));
  get('restore').addEventListener('click', () => { strategy.selectedIndex = 0; render('ready'); });
  get('recover').addEventListener('click', () => render('ready'));
  render('ready');
})();

(() => {
  const filters = document.querySelector('#projects .filters');
  const controls = filters.querySelectorAll('[data-topic]');
  const entries = document.querySelectorAll('#catalog [data-area]');
  for (const control of controls) {
    control.addEventListener('click', () => {
      const topic = control.dataset.topic;
      for (const button of controls) button.setAttribute('aria-pressed', String(button === control));
      for (const entry of entries) entry.hidden = topic !== 'all' && entry.dataset.area !== topic;
    });
  }
  filters.hidden = false;
})();

(() => {
  const carousel = document.querySelector('.recommendations');
  const track = carousel.querySelector('#quotes');
  const slides = Array.from(track.children);
  const count = carousel.querySelector('#quote-number');
  const format = value => String(value).padStart(2, '0');
  const picker = carousel.querySelector('#choose-quote');
  slides.forEach((slide, i) => {
    const author = slide.querySelector('strong').textContent;
    const date = slide.querySelector('time').textContent;
    picker.add(new Option(author + ' · ' + date, String(i)));
  });
  let index = 0;

  function move(step) {
    index = (index + step + slides.length) % slides.length;
    picker.selectedIndex = index;
    if (step) track.dataset.direction = step > 0 ? 'next' : 'prev';
    slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== index)));
    count.textContent = format(index + 1) + ' / ' + format(slides.length);
  }

  carousel.querySelector('#prev-quote').addEventListener('click', () => move(-1));
  carousel.querySelector('#next-quote').addEventListener('click', () => move(1));
  picker.addEventListener('change', () => move(picker.selectedIndex - index));
  carousel.addEventListener('keydown', event => {
    if (event.target === picker) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });

  let start = null;
  track.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  track.addEventListener('touchcancel', () => { start = null; });
  track.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
  }, {passive:true});

  move(0);
  picker.hidden = false;
  carousel.querySelector('.rec-controls').hidden = false;
})();
