const scenes = [
  { path: 'others/sample2', name: 'Open air', description: 'An outdoor portrait in a sunlit field.' },
  { path: 'sample1', name: 'In motion', description: 'An expressive pose in a studio setting.' },
  { path: 'sample2', name: 'Studio dance', description: 'A dance pose with coordinated arms and legs.' },
  { path: 'sample3', name: 'City moment', description: 'A full-body pose in an urban setting.' },
  { path: 'sample4', name: 'Playful pose', description: 'A playful portrait with a forward-leaning pose.' },
  { path: 'others/sample1', name: 'Arms up', description: 'An indoor portrait with an overhead arm gesture.' },
  { path: 'others/sample3', name: 'By the sea', description: 'A relaxed portrait framed by greenery.' },
  { path: 'others/sample4', name: 'New angle', description: 'A portrait from an unusual camera angle.' }
];
const methods = [
  { file: '0-input', name: 'Input' },
  { file: '1-gptimage', name: 'GPT Image 1.5' },
  { file: '2-nanobanana', name: 'Nano Banana Pro' },
  { file: '3-aesformer', name: 'AesFormer' },
  { file: '4-photoframer', name: 'PhotoFramer-preview' },
  { file: '5-gpt-6.1-sol-qwen', name: 'GPT-6.1-Sol + Qwen' },
  { file: '6-qwen3.8-max-qwen', name: 'Qwen3.8-Max + Qwen' },
  { file: '7-gemini-3.8-flash-qwen', name: 'Gemini-3.8-Flash + Qwen' },
  { file: '8-posecue', name: 'PoseCue' }
];
const $ = selector => document.querySelector(selector);
const asset = (scene, method) => `assets/main-result/${scene.path}/${method.file}.jpg`;
let sceneIndex = 0;
let baselineIndex = 1;
let benchmarkIndex = 0;
let allMethods = false;
let ablationType = 'prior';

function updateWipe(value) {
  $('#before-clip').style.clipPath = `inset(0 ${100 - value}% 0 0)`;
  $('#wipe-line').style.left = `${value}%`;
  $('#reveal-slider').setAttribute('aria-valuetext', `${value}% input, ${100 - value}% PoseCue`);
}
function selectScene(index) {
  sceneIndex = index;
  const scene = scenes[index];
  const before = asset(scene, methods[0]);
  const after = asset(scene, methods[8]);
  const image = $('#after-image');
  image.onload = () => { $('#image-stage').style.setProperty('--image-ratio', image.naturalWidth / image.naturalHeight); };
  image.src = after;
  image.alt = `${scene.name} — PoseCue refined result`;
  $('#before-image').src = before;
  $('#before-image').alt = `${scene.name} — original input`;
  $('#side-input').src = before;
  $('#side-output').src = after;
  $('#scene-title').textContent = scene.name;
  $('#scene-description').textContent = scene.description;
  $('#scene-count').textContent = `${String(index + 1).padStart(2, '0')} / 08`;
  $('#reveal-slider').value = 50;
  updateWipe(50);
  document.querySelectorAll('.scene-button').forEach((button, i) => {
    button.classList.toggle('active', i === index);
    button.setAttribute('aria-pressed', String(i === index));
  });
}
scenes.forEach((scene, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'scene-button';
  button.setAttribute('aria-label', `Show ${scene.name}`);
  const image = document.createElement('img');
  image.src = asset(scene, methods[8]); image.alt = ''; image.loading = 'lazy';
  const name = document.createElement('span'); name.textContent = scene.name;
  button.append(image, name);
  button.addEventListener('click', () => selectScene(index));
  $('#scene-list').append(button);
  $('#benchmark-scene').add(new Option(scene.name, index));
});
selectScene(0);
$('#reveal-slider').addEventListener('input', event => updateWipe(Number(event.target.value)));
function setView(sideBySide) {
  $('#wipe-view').hidden = sideBySide;
  $('#side-view').hidden = !sideBySide;
  [['#wipe-mode', !sideBySide], ['#side-mode', sideBySide]].forEach(([id, active]) => {
    $(id).classList.toggle('active', active); $(id).setAttribute('aria-pressed', String(active));
  });
}
$('#wipe-mode').addEventListener('click', () => setView(false));
$('#side-mode').addEventListener('click', () => setView(true));
$('#hero-toggle').addEventListener('click', event => {
  const button = event.currentTarget;
  const showInput = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!showInput));
  $('.hero-main-photo').classList.toggle('show-input', showInput);
  button.children[0].classList.toggle('selected', showInput);
  button.children[1].classList.toggle('selected', !showInput);
});


const introFigure = $('#intro-figure');
const introDescription = introFigure.querySelector('figcaption');
const overviewCaptions = {
  full: introDescription.textContent,
  existing: 'Direct and VLM-guided edits move the hands away from their original position. Photo edit planning turns the jump into a standing pose.',
  ours: 'The green path traces the jump toward its peak. PoseCue uses motion priors learned from videos to refine a single frame without changing the gesture.'
};
const overviewButtons = document.querySelectorAll('[data-overview]');
overviewButtons.forEach(control => control.addEventListener('click', () => {
  const view = control.dataset.overview;
  const demo = view === 'demo';
  overviewButtons.forEach(item => {
    item.classList.toggle('active', item === control);
    item.setAttribute('aria-pressed', String(item === control));
  });
  introFigure.hidden = demo;
  $('#expand-intro').hidden = demo;
  $('#photo-demo').hidden = !demo;
  if (!demo) {
    introFigure.dataset.view = view;
    introDescription.textContent = overviewCaptions[view];
  }
}));
$('#expand-intro').addEventListener('click', () => introFigure.querySelector('button').click());

const lightbox = $('#lightbox');
function openImage(src, caption) {
  $('#lightbox-image').src = src;
  $('#lightbox-image').alt = caption;
  $('#lightbox-caption').textContent = caption;
  $('#lightbox-download').href = src;
  $('.lightbox-image-wrap').classList.remove('zoomed');
  lightbox.showModal();
}
$('#close-lightbox').addEventListener('click', () => lightbox.close());
$('#lightbox-image').addEventListener('click', () => $('.lightbox-image-wrap').classList.toggle('zoomed'));
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
document.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click', () => openImage(button.dataset.zoom, button.dataset.caption)));
$('#open-result').addEventListener('click', () => openImage(asset(scenes[sceneIndex], methods[8]), `${scenes[sceneIndex].name} · PoseCue`));

function resultCard(src, name, { ours = false, input = false, caption = '' } = {}) {
  const figure = document.createElement('figure');
  figure.className = `result-card${ours ? ' ours' : ''}`;
  const button = document.createElement('button');
  button.className = 'result-image'; button.type = 'button'; button.setAttribute('aria-label', `Enlarge ${name}`);
  const image = document.createElement('img'); image.src = src; image.alt = caption || name; image.loading = 'lazy';
  button.append(image); button.addEventListener('click', () => openImage(src, caption || name));
  const label = document.createElement('figcaption'); label.className = 'result-caption'; label.append(document.createTextNode(name));
  if (ours || input) { const tag = document.createElement('span'); tag.textContent = ours ? 'OURS' : 'ORIGINAL'; label.append(tag); }
  figure.append(button, label); return figure;
}
methods.slice(1, 8).forEach((method, i) => $('#baseline-select').add(new Option(method.name, i + 1)));
function renderBenchmark() {
  const indices = allMethods ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [0, baselineIndex, 8];
  const grid = $('#benchmark-grid');
  grid.classList.toggle('all-methods', allMethods);
  grid.replaceChildren(...indices.map(index => resultCard(asset(scenes[benchmarkIndex], methods[index]), methods[index].name, {
    ours: index === 8, input: index === 0, caption: `${scenes[benchmarkIndex].name} · ${methods[index].name}`
  })));
}
$('#baseline-select').addEventListener('change', event => { baselineIndex = Number(event.target.value); renderBenchmark(); });
$('#benchmark-scene').addEventListener('change', event => { benchmarkIndex = Number(event.target.value); renderBenchmark(); });
$('#show-all').addEventListener('click', event => {
  allMethods = !allMethods;
  event.currentTarget.textContent = allMethods ? 'Focus comparison' : 'Show all methods';
  event.currentTarget.setAttribute('aria-pressed', String(allMethods));
  event.currentTarget.classList.toggle('active', allMethods);
  $('#baseline-select').disabled = allMethods;
  renderBenchmark();
});
renderBenchmark();

function renderAblation() {
  const sample = $('#ablation-scene').value;
  const prefix = `assets/${ablationType}/sample${sample}`;
  const sharedScene = ablationType === 'planner' && sample === '1' ? scenes.find(scene => scene.path === 'others/sample2') : null;
  const component = ablationType === 'prior' ? 'Prior' : 'Planner';
  $('#ablation-grid').replaceChildren(
    resultCard(sharedScene ? asset(sharedScene, methods[0]) : `${prefix}/input.jpg`, 'Input', { input: true, caption: `${component} ablation · Example ${sample} · Input` }),
    resultCard(`${prefix}/wo${component}.jpg`, `Without ${component.toLowerCase()}`, { caption: `${component} ablation · Example ${sample} · Without ${component.toLowerCase()}` }),
    resultCard(sharedScene ? asset(sharedScene, methods[8]) : `${prefix}/PoseCue.jpg`, 'PoseCue', { ours: true, caption: `${component} ablation · Example ${sample} · PoseCue` })
  );
  $('#ablation-insight').innerHTML = ablationType === 'prior'
    ? '<div><span>OVERALL NME ↓</span><strong>5.1671% <i>to</i> 3.1176%</strong></div><p>Single-image predicted priors reduce keypoint error relative to the no-prior baseline, approaching the multi-frame prior result of 3.0603%. Lower is better.</p>'
    : '<div><span>SEMANTIC PRESERVATION ↑</span><strong>3.984 <i>to</i> 4.471</strong></div><p>Explicit pose planning improves preservation of the intended action compared with the model trained without the planner. Five-point scale; higher is better.</p>';
}
function chooseAblation(type) {
  ablationType = type;
  $('#ablation-scene').replaceChildren(...Array.from({ length: type === 'prior' ? 6 : 5 }, (_, i) => new Option(`Example ${i + 1}`, i + 1)));
  document.querySelectorAll('[data-ablation]').forEach(button => {
    const active = button.dataset.ablation === type;
    button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
  });
  renderAblation();
}
document.querySelectorAll('[data-ablation]').forEach(button => button.addEventListener('click', () => chooseAblation(button.dataset.ablation)));
$('#ablation-scene').addEventListener('change', renderAblation);
chooseAblation('prior');

// Paper comparison scores in the same order as methods[1..8].
const scores = [
  [2.372, 3.576, 4.236, 3.395], [2.790, 3.832, 4.269, 3.630],
  [1.980, 3.063, 4.243, 3.095], [2.400, 3.565, 4.206, 3.390],
  [2.994, 4.085, 4.285, 3.788], [2.337, 3.687, 4.265, 3.430],
  [2.265, 3.506, 4.234, 3.335], [3.372, 4.471, 4.252, 4.032]
];
const metricTitles = ['Pose Improvement', 'Semantic Preservation', 'Action Naturalness', 'Average score'];
const metricDescriptions = [
  'How much the edit improves pose completeness and expressiveness. Higher is better.',
  'How well the edit preserves the intended action. Higher is better.',
  'Anatomical plausibility and naturalness of the edited action. Higher is better.',
  'Mean of Pose Improvement, Semantic Preservation, and Action Naturalness.'
];
let activeScoreMetric = 3;
let zoomScores = true;
function renderScores(metric) {
  activeScoreMetric = metric;
  const axisMin = zoomScores ? 2 : 0;
  const axisMax = 5;
  const rangeLabel = zoomScores ? 'Zoomed axis · 2–5' : 'Full axis · 0–5';
  $('#chart-range-label').textContent = rangeLabel;
  $('#toggle-score-range').textContent = zoomScores ? 'Show full range (0–5)' : 'Zoom in (2–5)';
  $('#toggle-score-range').setAttribute('aria-pressed', String(zoomScores));
  $('#score-axis').replaceChildren(...Array.from({ length: axisMax - axisMin + 1 }, (_, i) => {
    const tick = document.createElement('span'); tick.textContent = axisMin + i; return tick;
  }));
  const belowRange = scores.flatMap((row, i) => row[metric] < axisMin ? [`${methods[i + 1].name}: ${row[metric].toFixed(3)}`] : []);
  $('#chart-range-note').hidden = belowRange.length === 0;
  $('#chart-range-note').textContent = belowRange.length ? `◀ Below the displayed range: ${belowRange.join('; ')}. The boundary marker indicates an off-scale value; exact scores are shown at right.` : '';
  $('#chart-title').textContent = metricTitles[metric];
  $('#metric-explanation').textContent = metricDescriptions[metric];
  $('#score-bars').setAttribute('aria-label', `${metricTitles[metric]}, scores out of five. ${rangeLabel}. ${scores.map((row, i) => `${methods[i + 1].name}: ${row[metric].toFixed(3)}${row[metric] < axisMin ? ', below displayed range' : ''}`).join('; ')}`);
  $('#score-bars').replaceChildren(...scores.map((values, index) => {
    const row = document.createElement('div'); row.className = `score-row${index === 7 ? ' ours' : ''}`;
    const label = document.createElement('span'); label.className = 'score-label'; label.textContent = methods[index + 1].name;
    const track = document.createElement('div'); track.className = 'score-track';
    track.style.setProperty('--tick-size', `${100 / (axisMax - axisMin)}%`);
    const bar = document.createElement('div');
    const below = values[metric] < axisMin;
    bar.className = 'score-bar';
    bar.style.width = `${Math.max(0, Math.min(100, (values[metric] - axisMin) / (axisMax - axisMin) * 100))}%`;
    track.title = `${methods[index + 1].name}: ${values[metric].toFixed(3)}${below ? ' (below displayed range)' : ''}`;
    track.append(bar);
    if (below) { const marker = document.createElement('span'); marker.className = 'off-scale'; track.append(marker); }
    const value = document.createElement('strong'); value.textContent = values[metric].toFixed(3);
    row.append(label, track, value); return row;
  }));
  document.querySelectorAll('[data-metric]').forEach(button => {
    const active = Number(button.dataset.metric) === metric;
    button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
  });
}
document.querySelectorAll('[data-metric]').forEach(button => button.addEventListener('click', () => renderScores(Number(button.dataset.metric))));
$('#toggle-score-range').addEventListener('click', () => { zoomScores = !zoomScores; renderScores(activeScoreMetric); });
const best = [0, 1, 2, 3].map(metric => Math.max(...scores.map(row => row[metric])));
$('#scores-table').replaceChildren(...scores.map((row, index) => {
  const tr = document.createElement('tr');
  if (index === 7) tr.className = 'ours';
  const th = document.createElement('th'); th.scope = 'row'; th.textContent = methods[index + 1].name; tr.append(th);
  row.forEach((value, metric) => { const td = document.createElement('td'); td.textContent = value.toFixed(3); if (value === best[metric]) td.className = 'best'; tr.append(td); });
  return tr;
}));
renderScores(3);
$('#copy-citation').addEventListener('click', async () => {
  $('#copy-status').textContent = 'Copying citation…';
  try { await navigator.clipboard.writeText($('#bibtex').textContent); $('#copy-status').textContent = 'Citation copied.'; }
  catch { const range = document.createRange(); range.selectNodeContents($('#bibtex')); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); $('#copy-status').textContent = 'Citation selected. Press Ctrl+C (or Command+C) to copy.'; }
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-motion');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.07 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}
let scrollQueued = false;
function updateProgress() {
  const total = document.documentElement.scrollHeight - innerHeight;
  $('.scroll-progress').style.width = `${total > 0 ? scrollY / total * 100 : 0}%`;
  scrollQueued = false;
}
addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateProgress); } }, { passive: true });
updateProgress();
