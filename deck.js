/* ==========================================================================
   Introduction to Deep Learning — COPS Workshop Deck
   Reveal.js controller + interactive demos + custom SVG charts
   No remote dependencies: reveal.js, KaTeX, fonts, and deck.js are local.
   ========================================================================== */
(() => {
  'use strict';

  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const COLOR = {
    ink: '#111514',
    inkPanel: '#101513',
    inkPanel2: '#1B2521',
    paper: '#F2F3EE',
    paper2: '#FAFAF7',
    plate: '#E6E9E1',
    rule: '#C7CEC5',
    ink2: '#39423E',
    ink3: '#6B756F',
    muted: '#9AA69F',
    blue: '#2438FF',
    blueBright: '#7B8CFF',
    lime: '#D7F53A',
    ember: '#FF4D2E',
    emberBright: '#FF7A5C',
    teal: '#007E6C',
    tealBright: '#34C7AE',
    gold: '#D99A00',
    goldBright: '#F2C14E'
  };

  function svgEl(tag, attrs = {}, parent = null) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  }

  function svgText(parent, x, y, content, attrs = {}) {
    const el = svgEl('text', { x, y, ...attrs }, parent);
    el.textContent = content;
    return el;
  }

  function svgLine(parent, x1, y1, x2, y2, attrs = {}) {
    return svgEl('line', { x1, y1, x2, y2, ...attrs }, parent);
  }

  function svgPath(parent, pts, attrs = {}) {
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ');
    return svgEl('path', { d, ...attrs }, parent);
  }

  function fmt(n, digits = 2) {
    return Number(n).toFixed(digits).replace('-', '−');
  }

  function syncRange(el) {
    if (!el) return;
    const min = Number(el.min || 0);
    const max = Number(el.max || 100);
    const v = Number(el.value);
    const pct = max === min ? 0 : ((v - min) / (max - min)) * 100;
    el.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`);
  }

  /* ------------------------------------------------------------------ Reveal */
  if (window.Reveal) {
    Reveal.initialize({
      width: 1440,
      height: 810,
      margin: 0.02,
      minScale: 0.2,
      maxScale: 2.0,
      center: false,

      controls: true,
      controlsTutorial: false,
      progress: true,
      slideNumber: 'c / t',

      hash: true,
      respondToHashChanges: true,
      history: true,
      keyboard: true,
      overview: true,
      touch: true,
      fragments: false,

      transition: 'fade',
      transitionSpeed: 'default',
      backgroundTransition: 'fade',
      autoSlide: 0
    });
  }

  /* ------------------------------------------------------------------ Math */
  function renderMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    try {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true }
        ],
        throwOnError: false,
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option']
      });
    } catch (err) {
      console.warn('KaTeX render skipped:', err);
    }
  }

  /* ------------------------------------------------------------------ Range inputs */
  $$('input[type="range"].range').forEach((r) => {
    syncRange(r);
    r.addEventListener('input', () => syncRange(r));
  });

  /* ------------------------------------------------------------------ Cat pixel art */
  function initCatPixels() {
    const parent = $('#cat-pixels');
    if (!parent) return;
    const rows = [
      '...XX...XX...',
      '..XPPX.XPPX..',
      '.XXXXXXXXXXX.',
      'XXXXXXXXXXXXX',
      'XXEEXXXXXEEXX',
      'XXEEXXXXXEEXX',
      'XXXXXXXXXXXXX',
      'XXXXX.P.XXXXX',
      '.XXXXX.XXXXX.',
      '..XXXXXXXXX..',
      '...XXXXXXX...'
    ];
    const cellColors = { X: COLOR.ink, E: COLOR.blue, P: COLOR.ember };
    rows.forEach((row, r) => {
      [...row].forEach((ch, c) => {
        if (ch === '.') return;
        svgEl('rect', {
          x: 8 + c * 22,
          y: 22 + r * 22,
          width: 20,
          height: 20,
          rx: 2,
          fill: cellColors[ch]
        }, parent);
      });
    });
  }

  /* ------------------------------------------------------------------ AI / ML / DL rings */
  function initNestedRings() {
    const svg = $('#nested-svg');
    if (!svg) return;
    const defs = $$('.def', svg.closest('section'));
    const rings = $$('.ring', svg);
    let active = null;

    function apply(key) {
      const next = active === key ? null : key;
      active = next;
      svg.classList.toggle('has-focus', !!next);
      rings.forEach((ring) => ring.classList.toggle('is-focus', ring.dataset.ring === next));
      defs.forEach((def) => def.classList.toggle('is-active', def.dataset.ring === next));
    }

    defs.forEach((def) => {
      def.setAttribute('aria-pressed', 'false');
      def.addEventListener('click', () => {
        apply(def.dataset.ring);
        defs.forEach((d) => d.setAttribute('aria-pressed', d.dataset.ring === active ? 'true' : 'false'));
      });
    });
  }

  /* ------------------------------------------------------------------ Neuron activation */
  function initNeuron() {
    const buttons = $$('[data-neuron-fn]');
    const aEl = $('#neuron-a-val');
    const labelEl = $('#neuron-fn-label');
    if (!buttons.length || !aEl) return;
    const z = 1.5;

    function update(fn) {
      let value, label;
      if (fn === 'sigmoid') {
        value = 1 / (1 + Math.exp(-z));
        label = 'Sigmoid(z) = 1 / (1 + e^(−z))';
      } else if (fn === 'tanh') {
        value = Math.tanh(z);
        label = 'Tanh(z) = (e^z − e^−z) / (e^z + e^−z)';
      } else {
        value = Math.max(0, z);
        label = 'ReLU(z) = max(0, z)';
      }
      aEl.textContent = value.toFixed(2);
      if (labelEl) labelEl.textContent = label;
      buttons.forEach((b) => b.classList.toggle('active', b.dataset.neuronFn === fn));
    }

    buttons.forEach((b) => b.addEventListener('click', () => update(b.dataset.neuronFn)));
    update('relu');
  }

  /* ------------------------------------------------------------------ Weights and bias: house price */
  function initHouse() {
    const area = $('#w-area');
    const rooms = $('#w-rooms');
    const loc = $('#w-loc');
    const bias = $('#w-bias');
    if (!area || !rooms || !loc || !bias) return;
    const X_AREA = 1.5;
    const X_ROOMS = 3;
    const X_LOC = 8;

    function setBar(barId, labelId, value, maxAbs) {
      const bar = $(barId);
      const label = $(labelId);
      const width = Math.max(0, Math.min(100, (Math.abs(value) / maxAbs) * 100));
      if (bar) bar.style.width = `${width.toFixed(1)}%`;
      if (label) label.textContent = `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(1)} L`;
    }

    function recalc() {
      [area, rooms, loc, bias].forEach(syncRange);
      const wa = Number(area.value);
      const wr = Number(rooms.value);
      const wl = Number(loc.value);
      const b = Number(bias.value);

      const cArea = wa * X_AREA;
      const cRooms = wr * X_ROOMS;
      const cLoc = wl * X_LOC;
      const total = cArea + cRooms + cLoc + b;
      const maxAbs = Math.max(1, Math.abs(cArea), Math.abs(cRooms), Math.abs(cLoc), Math.abs(b), Math.abs(total));

      $('#w-area-val').textContent = wa.toFixed(1);
      $('#w-rooms-val').textContent = wr.toFixed(1);
      $('#w-loc-val').textContent = wl.toFixed(1);
      $('#w-bias-val').textContent = `${b >= 0 ? '+' : '−'}${Math.abs(b).toFixed(0)}`;
      $('#cr-area-w').textContent = wa.toFixed(1);
      $('#cr-rooms-w').textContent = wr.toFixed(1);
      $('#cr-loc-w').textContent = wl.toFixed(1);
      $('#house-pred-price').textContent = fmt(total, 1);

      setBar('#bar-area', '#val-area', cArea, maxAbs);
      setBar('#bar-rooms', '#val-rooms', cRooms, maxAbs);
      setBar('#bar-loc', '#val-loc', cLoc, maxAbs);
      setBar('#bar-bias', '#val-bias', b, maxAbs);

      const terms = [];
      [cArea, cRooms, cLoc, b].forEach((v, i) => {
        if (i === 0) terms.push(fmt(v, 1));
        else terms.push(`${v >= 0 ? '+' : '−'} ${Math.abs(v).toFixed(1)}`);
      });
      $('#house-sum').textContent = `${terms.join(' ')} = ${fmt(total, 1)}`;
    }

    [area, rooms, loc, bias].forEach((el) => el.addEventListener('input', recalc));
    const reset = $('#house-reset-btn');
    if (reset) {
      reset.addEventListener('click', () => {
        area.value = '16';
        rooms.value = '4';
        loc.value = '2.5';
        bias.value = '4';
        recalc();
      });
    }
    recalc();
  }

  /* ------------------------------------------------------------------ Activation chart */
  const ACT_NOTES = {
    all: 'All three bend the line. ReLU bends once, sharply. Sigmoid and tanh bend smoothly at both ends.',
    relu: 'ReLU: negative inputs become 0, positive inputs pass through. Fast and the default in most hidden layers.',
    sigmoid: 'Sigmoid: squashes every input into (0, 1). Useful for a yes/no probability at the output.',
    tanh: 'Tanh: squashes every input into (−1, 1), centred at zero. Common in older recurrent networks.'
  };

  function drawActChart(mode = 'all') {
    const g = $('#act-curves');
    if (!g) return;
    g.innerHTML = '';

    const specs = {
      all: { yMin: -1.6, yMax: 5.4, ticks: [-1, 0, 1, 2, 3, 4, 5] },
      relu: { yMin: -0.4, yMax: 5.4, ticks: [0, 1, 2, 3, 4, 5] },
      sigmoid: { yMin: -0.15, yMax: 1.15, ticks: [0, 0.25, 0.5, 0.75, 1] },
      tanh: { yMin: -1.15, yMax: 1.15, ticks: [-1, -0.5, 0, 0.5, 1] }
    };
    const spec = specs[mode] || specs.all;
    const L = 58, R = 660, T = 38, B = 286;
    const X = (v) => L + ((v + 5) / 10) * (R - L);
    const Y = (v) => B - ((v - spec.yMin) / (spec.yMax - spec.yMin)) * (B - T);

    // Vertical grid + x labels
    for (let v = -5; v <= 5; v++) {
      svgLine(g, X(v), T, X(v), B, {
        stroke: `rgba(242,243,238,${v === 0 ? 0.24 : 0.075})`,
        'stroke-width': v === 0 ? 1.3 : 1
      });
      if (v % 2 === 0) {
        svgText(g, X(v), B + 19, String(v).replace('-', '−'), {
          'text-anchor': 'middle',
          'font-family': 'JetBrains Mono, monospace',
          'font-size': 10.5,
          fill: COLOR.muted
        });
      }
    }
    // Horizontal grid + y labels
    spec.ticks.forEach((v) => {
      svgLine(g, L, Y(v), R, Y(v), {
        stroke: `rgba(242,243,238,${Math.abs(v) < 0.001 ? 0.24 : 0.075})`,
        'stroke-width': Math.abs(v) < 0.001 ? 1.3 : 1
      });
      const label = mode === 'sigmoid' ? v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '') : String(v).replace('-', '−');
      svgText(g, L - 10, Y(v) + 3.5, label, {
        'text-anchor': 'end',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': 10.5,
        fill: COLOR.muted
      });
    });

    svgText(g, R, B + 36, 'input z', {
      'text-anchor': 'end',
      'font-family': 'JetBrains Mono, monospace',
      'font-size': 10.5,
      fill: COLOR.muted
    });

    const fns = {
      relu: (v) => Math.max(0, v),
      sigmoid: (v) => 1 / (1 + Math.exp(-v)),
      tanh: (v) => Math.tanh(v)
    };
    const colors = { relu: COLOR.blueBright, sigmoid: COLOR.lime, tanh: COLOR.emberBright };
    const labels = { relu: 'ReLU', sigmoid: 'Sigmoid', tanh: 'Tanh' };
    const legendX = { relu: 390, sigmoid: 462, tanh: 546 };

    Object.keys(fns).forEach((key) => {
      const pts = [];
      const steps = 240;
      for (let i = 0; i <= steps; i++) {
        const v = -5 + (i / steps) * 10;
        pts.push([X(v), Y(fns[key](v))]);
      }
      const dimmed = mode !== 'all' && mode !== key;
      svgPath(g, pts, {
        fill: 'none',
        stroke: colors[key],
        'stroke-width': mode === 'all' ? 2.8 : 3.4,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity: dimmed ? 0.13 : 1
      });

      // Legend chip at the top of the chart
      const lx = legendX[key];
      svgLine(g, lx, 17, lx + 16, 17, {
        stroke: colors[key],
        'stroke-width': 2.8,
        'stroke-linecap': 'round',
        opacity: mode === 'all' || mode === key ? 1 : 0.3
      });
      svgText(g, lx + 22, 20.5, labels[key], {
        'font-family': 'Instrument Sans, sans-serif',
        'font-size': 11.5,
        'font-weight': 600,
        fill: COLOR.paper,
        opacity: mode === 'all' || mode === key ? 1 : 0.38
      });
    });

    // Marker at z = 1.5, the neuron example
    svgLine(g, X(1.5), T, X(1.5), B, {
      stroke: 'rgba(242,243,238,.3)',
      'stroke-width': 1,
      'stroke-dasharray': '3 5'
    });
    svgText(g, X(1.5) + 6, B - 7, 'z = 1.5', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': 9.5,
      fill: COLOR.muted
    });
  }

  function initActivationLab() {
    const chart = $('#act-chart');
    if (!chart) return;
    const note = $('#activation-note');
    const buttons = $$('[data-act-mode]');
    drawActChart('all');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.actMode;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        drawActChart(mode);
        if (note) note.textContent = ACT_NOTES[mode] || ACT_NOTES.all;
      });
    });
  }

  /* ------------------------------------------------------------------ Network signal */
  const NN_TIMERS = [];
  function clearNnTimers() {
    while (NN_TIMERS.length) clearTimeout(NN_TIMERS.pop());
    const btn = $('#nn-pulse-btn');
    if (btn) {
      btn.disabled = false;
      if (btn.textContent === 'Sending...') btn.textContent = 'Send image';
    }
  }

  function initNetwork() {
    const svg = $('#nn-structure-svg');
    const btn = $('#nn-pulse-btn');
    const status = $('#nn-pulse-status');
    const count = $('#nn-layer-count');
    if (!svg || !btn) return;

    const layers = ['input', 'hidden1', 'hidden2', 'output'];
    const layerEls = $$('[data-nn-layer]', svg);
    const edgePhases = $$('.nn-edges', svg);
    const statusText = [
      'Layer 0: raw pixel values enter the network.',
      'Layer 1: 4 pixels are combined into 5 new activations.',
      'Layer 2: those activations are combined again into 4 new numbers.',
      'Layer 3: the scores become probabilities. Predicted: Cat 92%, Dog 8%.'
    ];

    function setStage(stage) {
      layerEls.forEach((el) => {
        const index = layers.indexOf(el.dataset.nnLayer);
        el.classList.toggle('is-active', index <= stage);
        el.classList.toggle('is-dim', index > stage);
      });
      edgePhases.forEach((phase, i) => {
        const lit = i < stage;
        phase.classList.toggle('is-dim', !lit);
        $$('.nn-edge', phase).forEach((edge) => edge.classList.toggle('is-lit', lit));
      });
      if (status) status.textContent = statusText[stage];
      if (count) count.textContent = `layer ${stage} of 3`;
    }

    btn.addEventListener('click', () => {
      clearNnTimers();
      btn.disabled = true;
      btn.textContent = 'Sending...';
      setStage(0);
      const delays = { 1: 760, 2: 1520, 3: 2280 };
      [1, 2, 3].forEach((stage) => {
        NN_TIMERS.push(setTimeout(() => {
          setStage(stage);
          if (stage === 3) {
            btn.disabled = false;
            btn.textContent = 'Send again';
          }
        }, delays[stage]));
      });
    });

    // Resting state: every layer visible, input marked as the starting point.
    layerEls.forEach((el) => {
      el.classList.toggle('is-active', el.dataset.nnLayer === 'input');
      el.classList.remove('is-dim');
    });
    edgePhases.forEach((phase) => {
      phase.classList.remove('is-dim');
      $$('.nn-edge', phase).forEach((edge) => edge.classList.remove('is-lit'));
    });
    if (status) status.textContent = 'Press "Send image" to watch the signal move, layer by layer.';
    if (count) count.textContent = 'layer 0 of 3';
  }

  /* ------------------------------------------------------------------ Training loop */
  const CYCLE = [
    {
      title: 'Input data',
      desc: 'A batch of labelled examples enters the network. For a cat classifier, this is a stack of photos with correct labels.'
    },
    {
      title: 'Make a prediction',
      desc: 'The batch flows forward through weights and activations. Each example gets a guess, such as "cat" or "dog".'
    },
    {
      title: 'Compare with the answer',
      desc: 'The guess is checked against the true label. Did the model pick the right class?'
    },
    {
      title: 'Measure loss',
      desc: 'A loss function turns the error into one number. Large miss, large loss; small miss, small loss.'
    },
    {
      title: 'Backpropagation',
      desc: 'The chain rule carries the error gradient backward and measures how much each weight contributed to the loss.'
    },
    {
      title: 'Update weights',
      desc: 'The optimizer nudges every weight and bias a little in the direction that reduces the loss.'
    },
    {
      title: 'Repeat',
      desc: 'Run the loop on the next batch, then the next epoch. After many updates, the guesses become predictions.'
    }
  ];

  let cycleIdx = 0;
  let cyclePlaying = false;
  let cycleTimer = null;

  function renderCycle(index) {
    const section = $('section[data-slide="cycle"]');
    if (!section) return;
    cycleIdx = ((index % 7) + 7) % 7;
    const nodes = $$('.cycle-node', section);
    const dots = $$('#cycle-dots i', section);
    nodes.forEach((node, i) => node.classList.toggle('is-active', i === cycleIdx));
    dots.forEach((dot, i) => dot.classList.toggle('on', i === cycleIdx));
    const progress = $('#cycle-progress', section);
    if (progress) progress.setAttribute('stroke-dashoffset', String(-143.62 * cycleIdx));
    const count = $('#cycle-count', section);
    const title = $('#cycle-title', section);
    const desc = $('#cycle-desc', section);
    if (count) count.textContent = `Step ${cycleIdx + 1} of 7`;
    if (title) title.textContent = CYCLE[cycleIdx].title;
    if (desc) desc.textContent = CYCLE[cycleIdx].desc;
  }

  function pauseCycle() {
    if (cycleTimer) {
      clearInterval(cycleTimer);
      cycleTimer = null;
    }
    cyclePlaying = false;
    const btn = $('#cycle-play-btn');
    if (btn) btn.textContent = 'Play';
  }

  function startCycle() {
    if (cycleTimer) clearInterval(cycleTimer);
    cyclePlaying = true;
    const btn = $('#cycle-play-btn');
    if (btn) btn.textContent = 'Pause';
    cycleTimer = setInterval(() => renderCycle(cycleIdx + 1), 3200);
  }

  function initCycle() {
    const section = $('section[data-slide="cycle"]');
    if (!section) return;
    $$('.cycle-node', section).forEach((node, i) => {
      const pick = () => {
        pauseCycle();
        renderCycle(i);
      };
      node.addEventListener('click', pick);
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          pick();
        }
      });
    });
    const playBtn = $('#cycle-play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (cyclePlaying) pauseCycle();
        else startCycle();
      });
    }
    const prev = $('#cycle-prev');
    const next = $('#cycle-next');
    if (prev) prev.addEventListener('click', () => { pauseCycle(); renderCycle(cycleIdx - 1); });
    if (next) next.addEventListener('click', () => { pauseCycle(); renderCycle(cycleIdx + 1); });
    renderCycle(0);
  }

  /* ------------------------------------------------------------------ Forward pass */
  const FWD_TEXT = [
    'Inputs enter: x₁ = 2.0 and x₂ = 1.0.',
    'Hidden neuron h₁: 2.0(0.5) + 1.0(0.4) + 0.1 = 1.50. ReLU keeps it at 1.50.',
    'Hidden neuron h₂: 2.0(−0.2) + 1.0(0.9) + 0.0 = 0.50. ReLU keeps it at 0.50.',
    'Output: 1.50(0.8) + 0.50(0.6) + 0.1 = 1.60. That is the prediction. Is it close? Next we need a loss.'
  ];

  function initForward() {
    const section = $('section[data-slide="forward"]');
    if (!section) return;
    const stages = $$('[data-fwd-stage]', section);
    const info = $('#fwd-step-info');
    const count = $('#fwd-step-count');
    const nextBtn = $('#fwd-step-btn');
    const prevBtn = $('#fwd-prev-btn');
    const resetBtn = $('#fwd-reset-btn');
    let step = 0;

    function apply() {
      stages.forEach((stage, i) => {
        stage.classList.toggle('is-current', i === step);
        stage.classList.toggle('is-upcoming', i > step);
        stage.classList.toggle('is-done', i < step);
      });
      if (info) info.textContent = FWD_TEXT[step];
      if (count) count.textContent = `Step ${step + 1} of 4`;
      if (nextBtn) nextBtn.textContent = step === 3 ? 'Restart' : 'Next step';
      if (prevBtn) prevBtn.disabled = step === 0;
      if (resetBtn) resetBtn.disabled = step === 0;
    }

    if (nextBtn) nextBtn.addEventListener('click', () => { step = step >= 3 ? 0 : step + 1; apply(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { if (step > 0) step--; apply(); });
    if (resetBtn) resetBtn.addEventListener('click', () => { step = 0; apply(); });
    apply();
  }

  /* ------------------------------------------------------------------ Loss function */
  function drawLoss(pred) {
    const g = $('#loss-plot');
    if (!g) return;
    g.innerHTML = '';
    const L = 56, R = 660, T = 20, B = 220;
    const X_MIN = 15, X_MAX = 80, Y_MAX = 1300;
    const X = (v) => L + ((v - X_MIN) / (X_MAX - X_MIN)) * (R - L);
    const Y = (v) => B - (Math.min(Y_MAX, v) / Y_MAX) * (B - T);
    const actual = 50;
    const err = actual - pred;
    const mse = err * err;

    // Horizontal grid
    [0, 250, 500, 750, 1000, 1250].forEach((v) => {
      svgLine(g, L, Y(v), R, Y(v), {
        stroke: `rgba(242,243,238,${v === 0 ? 0.25 : 0.075})`,
        'stroke-width': v === 0 ? 1.3 : 1
      });
      svgText(g, L - 10, Y(v) + 3.5, String(v), {
        'text-anchor': 'end',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': 10.5,
        fill: COLOR.muted
      });
    });
    // Vertical grid + tick labels
    [20, 30, 40, 50, 60, 70, 80].forEach((v) => {
      svgLine(g, X(v), T, X(v), B, { stroke: 'rgba(242,243,238,.065)', 'stroke-width': 1 });
      svgText(g, X(v), B + 19, String(v), {
        'text-anchor': 'middle',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': 10.5,
        fill: COLOR.muted
      });
    });

    // Curve
    const pts = [];
    for (let v = X_MIN; v <= X_MAX + 0.001; v += 0.25) pts.push([X(v), Y((actual - v) * (actual - v))]);
    svgPath(g, pts, {
      fill: 'none',
      stroke: COLOR.blueBright,
      'stroke-width': 3,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    });

    // True price guide
    svgLine(g, X(actual), T, X(actual), B, {
      stroke: 'rgba(242,243,238,.28)',
      'stroke-width': 1.2,
      'stroke-dasharray': '4 5'
    });
    svgText(g, X(actual) + 7, T + 14, 'true price', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': 10.5,
      fill: COLOR.muted
    });

    // Current point
    const px = X(pred);
    const py = Y(mse);
    svgLine(g, px, py, px, B, {
      stroke: 'rgba(215,245,58,.6)',
      'stroke-width': 1.4,
      'stroke-dasharray': '4 4'
    });
    svgEl('circle', { cx: px, cy: py, r: 13, fill: 'none', stroke: 'rgba(215,245,58,.32)', 'stroke-width': 1.6 }, g);
    svgEl('circle', { cx: px, cy: py, r: 7, fill: COLOR.lime, stroke: COLOR.inkPanel, 'stroke-width': 2 }, g);

    const anchor = px > R - 154 ? 'end' : 'start';
    const dx = anchor === 'end' ? -14 : 14;
    let labelY = py - 24;
    if (labelY < T + 26) labelY = Math.min(B - 10, py + 32);
    svgText(g, px + dx, labelY, `ŷ = ₹${pred} L  →  loss ${mse}`, {
      'text-anchor': anchor,
      'font-family': 'JetBrains Mono, monospace',
      'font-size': 11.5,
      'font-weight': 600,
      fill: COLOR.lime,
      'paint-order': 'stroke',
      stroke: COLOR.inkPanel,
      'stroke-width': 4,
      'stroke-linejoin': 'round'
    });

    svgText(g, R, 262, 'predicted price (₹ lakh)', {
      'text-anchor': 'end',
      'font-family': 'JetBrains Mono, monospace',
      'font-size': 10.5,
      fill: COLOR.muted
    });
    svgText(g, L, 15, 'loss = (50 − ŷ)²', {
      'font-family': 'JetBrains Mono, monospace',
      'font-size': 10.5,
      fill: COLOR.muted
    });

    // Readouts
    const predVal = $('#loss-pred-val');
    const errVal = $('#loss-err-val');
    const mseVal = $('#loss-mse-val');
    const predOut = $('#loss-pred-out');
    if (predVal) predVal.textContent = `₹${pred} L`;
    if (errVal) errVal.textContent = `₹${Math.abs(err)} L`;
    if (mseVal) mseVal.textContent = String(mse);
    if (predOut) predOut.textContent = `₹${pred} L`;
    const svg = $('#loss-chart');
    if (svg) svg.setAttribute('aria-label', `Squared error for predicted price ${pred} lakh against true price 50 lakh: loss ${mse}.`);
  }

  function initLoss() {
    const slider = $('#loss-pred-slider');
    if (!slider) return;
    const update = () => {
      syncRange(slider);
      drawLoss(Number(slider.value));
    };
    slider.addEventListener('input', update);
    update();
  }

  /* ------------------------------------------------------------------ Gradient descent */
  let gdW = 0.2;
  let gdHistory = [0.2];
  let gdSteps = 0;
  let gdTimer = null;

  function gdLoss(w) { return (w - 3) * (w - 3) + 0.6; }
  function gdSlope(w) { return 2 * (w - 3); }

  function drawGD() {
    const g = $('#gd-plot');
    if (!g) return;
    g.innerHTML = '';
    const L = 56, R = 678, T = 22, B = 242;
    const W_MIN = -0.7, W_MAX = 6.4, L_MAX = 13.4;
    const X = (w) => L + ((w - W_MIN) / (W_MAX - W_MIN)) * (R - L);
    const Y = (l) => B - (Math.min(L_MAX, l) / L_MAX) * (B - T);

    [0, 2, 4, 6, 8, 10, 12].forEach((v) => {
      svgLine(g, L, Y(v), R, Y(v), {
        stroke: `rgba(242,243,238,${v === 0 ? 0.25 : 0.075})`,
        'stroke-width': v === 0 ? 1.3 : 1
      });
      svgText(g, L - 10, Y(v) + 3.5, String(v), {
        'text-anchor': 'end',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': 10.5,
        fill: COLOR.muted
      });
    });
    [-0, 1, 2, 3, 4, 5, 6].forEach((v, i) => {
      const val = i === 0 ? 0 : v;
      svgLine(g, X(val), T, X(val), B, { stroke: 'rgba(242,243,238,.06)', 'stroke-width': 1 });
      svgText(g, X(val), B + 19, String(val), {
        'text-anchor': 'middle',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': 10.5,
        fill: COLOR.muted
      });
    });

    // Curve
    const pts = [];
    for (let w = W_MIN; w <= W_MAX + 0.001; w += 0.05) pts.push([X(w), Y(gdLoss(w))]);
    svgPath(g, pts, {
      fill: 'none',
      stroke: COLOR.blueBright,
      'stroke-width': 3,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    });

    // Minimum marker (the label lives in the panel footer)
    const minX = X(3), minY = Y(gdLoss(3));
    svgLine(g, minX, minY, minX, B, { stroke: 'rgba(52,199,174,.45)', 'stroke-width': 1.2, 'stroke-dasharray': '4 5' });
    svgEl('circle', { cx: minX, cy: minY, r: 4.5, fill: COLOR.tealBright }, g);

    // History trail
    for (let i = 0; i < gdHistory.length - 1; i++) {
      const a = gdHistory[i], b = gdHistory[i + 1];
      svgLine(g, X(a), Y(gdLoss(a)), X(b), Y(gdLoss(b)), {
        stroke: 'rgba(255,122,92,.55)',
        'stroke-width': 1.8
      });
      svgEl('circle', { cx: X(a), cy: Y(gdLoss(a)), r: 4, fill: 'rgba(255,122,92,.65)' }, g);
    }

    // Current ball
    const bx = X(gdW), by = Y(gdLoss(gdW));
    svgEl('circle', { cx: bx, cy: by, r: 15, fill: 'none', stroke: 'rgba(215,245,58,.32)', 'stroke-width': 1.6 }, g);
    svgEl('circle', { cx: bx, cy: by, r: 8.5, fill: COLOR.lime, stroke: COLOR.inkPanel, 'stroke-width': 2.2 }, g);
  }

  function updateGdReadout() {
    const readout = $('#gd-readout');
    if (readout) readout.textContent = `w = ${gdW.toFixed(2)} · loss = ${gdLoss(gdW).toFixed(2)}`;
  }

  function stopGdAuto() {
    if (gdTimer) {
      clearInterval(gdTimer);
      gdTimer = null;
    }
    const autoBtn = $('#gd-auto-btn');
    if (autoBtn) autoBtn.textContent = 'Auto descend';
  }

  function resetGD(stopAuto = true) {
    if (stopAuto) stopGdAuto();
    gdW = 0.2;
    gdHistory = [0.2];
    gdSteps = 0;
    drawGD();
    updateGdReadout();
    const math = $('#gd-step-math');
    if (math) math.textContent = 'Start: w = 0.20, slope = −5.60, loss = 8.44';
  }

  function takeGdStep() {
    const slider = $('#gd-lr-slider');
    if (!slider) return;
    const lr = Number(slider.value);
    const grad = gdSlope(gdW);
    const oldW = gdW;
    const proposed = gdW - lr * grad;
    gdW = Math.max(-0.65, Math.min(6.35, proposed));
    gdSteps++;
    gdHistory.push(gdW);
    if (gdHistory.length > 24) gdHistory.shift();
    drawGD();
    updateGdReadout();
    const math = $('#gd-step-math');
    if (math) {
      const tag = Math.abs(gdW - 3) < 0.08 ? ' · near minimum' : (lr > 0.85 ? ' · overshooting' : '');
      math.textContent = `Step ${gdSteps}: w = ${oldW.toFixed(2)} − ${lr.toFixed(2)} × (${fmt(grad)}) = ${gdW.toFixed(2)}${tag}`;
    }
  }

  function initGradient() {
    const slider = $('#gd-lr-slider');
    const section = $('section[data-slide="gradient"]');
    if (!slider || !section) return;
    const label = $('#gd-lr-val');
    const setLr = (value) => {
      slider.value = String(value);
      syncRange(slider);
      if (label) label.textContent = Number(value).toFixed(2);
    };

    slider.addEventListener('input', () => {
      if (label) label.textContent = Number(slider.value).toFixed(2);
      $$('[data-gd-preset]', section).forEach((b) => b.classList.toggle('active', Math.abs(Number(b.dataset.gdPreset) - Number(slider.value)) < 0.0001));
    });

    $$('[data-gd-preset]', section).forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = Number(btn.dataset.gdPreset);
        setLr(preset);
        $$('[data-gd-preset]', section).forEach((b) => b.classList.toggle('active', b === btn));
        resetGD(true);
      });
    });

    const stepBtn = $('#gd-step-btn');
    const autoBtn = $('#gd-auto-btn');
    const resetBtn = $('#gd-reset-btn');
    if (stepBtn) stepBtn.addEventListener('click', () => { stopGdAuto(); takeGdStep(); });
    if (resetBtn) resetBtn.addEventListener('click', () => {
      setLr(0.22);
      $$('[data-gd-preset]', section).forEach((b) => b.classList.toggle('active', Number(b.dataset.gdPreset) === 0.22));
      resetGD(true);
    });
    if (autoBtn) {
      autoBtn.addEventListener('click', () => {
        if (gdTimer) {
          stopGdAuto();
          return;
        }
        // Restart from the beginning if we are already close to the valley
        if (Math.abs(gdW - 3) < 0.05) resetGD(false);
        autoBtn.textContent = 'Stop';
        let count = 0;
        gdTimer = setInterval(() => {
          takeGdStep();
          count++;
          const lr = Number(slider.value);
          const done = count >= 20 || (lr < 0.8 && Math.abs(gdW - 3) < 0.03);
          if (done) stopGdAuto();
        }, 380);
      });
    }

    setLr(0.22);
    resetGD(false);
    $$('[data-gd-preset]', section).forEach((b) => b.classList.toggle('active', Number(b.dataset.gdPreset) === 0.22));
  }

  /* ------------------------------------------------------------------ Backpropagation */
  const BP_NOTES = {
    fwd: 'Forward only: inputs flow left to right and stop at the loss. No gradients are computed yet.',
    back: 'Backprop only: gradients flow right to left using the chain rule. The weights are not changed.',
    both: 'Full loop: forward predicts, loss measures the miss, backprop assigns blame, the optimizer updates the weights.'
  };

  function initBackprop() {
    const section = $('section[data-slide="backprop"]');
    const svg = $('#bp-svg');
    if (!section || !svg) return;
    const buttons = $$('[data-bp-mode]', section);
    const phases = $$('.phase', section);
    const note = $('#bp-status-note');

    function setMode(mode) {
      svg.dataset.mode = mode;
      buttons.forEach((b) => b.classList.toggle('active', b.dataset.bpMode === mode));
      phases.forEach((phase) => {
        const key = phase.dataset.bpPhase;
        const on = mode === 'both' || (mode === 'fwd' && key === 'fwd') || (mode === 'back' && key === 'back');
        phase.classList.toggle('is-active', on);
      });
      if (note) note.textContent = BP_NOTES[mode];
    }

    buttons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.bpMode)));
    setMode('both');
  }

  /* ------------------------------------------------------------------ Epochs, batches, iterations */
  const EPOCH_COUNT = 5;
  const SAMPLE_COUNT = 1000;
  let epochBatchSize = 100;
  let epochBatches = 10;
  let epochTotal = 0;
  let epochRunning = false;
  let epochTimer = null;

  function epochTotals() { return epochBatches * EPOCH_COUNT; }

  function stopEpochTimer() {
    if (epochTimer) {
      clearInterval(epochTimer);
      epochTimer = null;
    }
  }

  function updateEpochUI() {
    const totals = epochTotals();
    const epochEl = $('#stat-epoch');
    const batchEl = $('#stat-batch');
    const iterEl = $('#stat-iter');
    const epochDisplay = epochTotal === 0 ? 1 : Math.min(EPOCH_COUNT, Math.ceil(epochTotal / epochBatches));
    const batchDisplay = epochTotal >= totals ? epochBatches : (epochTotal === 0 ? 0 : epochTotal % epochBatches);
    if (epochEl) epochEl.textContent = `${epochDisplay} / ${EPOCH_COUNT}`;
    if (batchEl) batchEl.textContent = `${batchDisplay} / ${epochBatches}`;
    if (iterEl) iterEl.textContent = `${epochTotal} / ${totals}`;

    $$('#epoch-grid .epoch-cell').forEach((cell, idx) => {
      cell.classList.toggle('done', idx < epochTotal);
      cell.classList.toggle('current', epochTotal < totals && idx === epochTotal);
    });

    const playBtn = $('#epoch-play-btn');
    if (playBtn && !epochRunning) {
      playBtn.textContent = epochTotal > 0 && epochTotal < totals ? 'Resume' : 'Run 5 epochs';
    }
  }

  function buildEpochGrid(size) {
    stopEpochTimer();
    epochRunning = false;
    epochBatchSize = size;
    epochBatches = SAMPLE_COUNT / size;
    epochTotal = 0;
    const grid = $('#epoch-grid');
    if (!grid) return;
    grid.innerHTML = '';
    for (let e = 1; e <= EPOCH_COUNT; e++) {
      const row = document.createElement('div');
      row.className = 'epoch-row';
      row.style.setProperty('--cols', String(epochBatches));
      const label = document.createElement('span');
      label.className = 'epoch-row-label';
      label.textContent = `E${e}`;
      row.appendChild(label);
      for (let b = 1; b <= epochBatches; b++) {
        const cell = document.createElement('span');
        cell.className = 'epoch-cell';
        cell.textContent = `B${b}`;
        row.appendChild(cell);
      }
      grid.appendChild(row);
    }
    const colsLabel = $('#epoch-cols-label');
    const batchMath = $('#batch-math');
    const epochMath = $('#epoch-math');
    if (colsLabel) colsLabel.textContent = `${epochBatches} batches per epoch`;
    if (batchMath) batchMath.textContent = `1,000 samples ÷ ${size} per batch = ${epochBatches} batches per epoch`;
    if (epochMath) epochMath.textContent = `${epochBatches} batches × 5 epochs = ${epochBatches * EPOCH_COUNT} updates`;
    updateEpochUI();
  }

  function pauseEpoch() {
    if (!epochRunning) return;
    stopEpochTimer();
    epochRunning = false;
    const playBtn = $('#epoch-play-btn');
    if (playBtn) playBtn.textContent = 'Resume';
  }

  function playEpoch() {
    if (epochRunning) {
      pauseEpoch();
      return;
    }
    const totals = epochTotals();
    if (epochTotal >= totals) epochTotal = 0;
    epochRunning = true;
    const playBtn = $('#epoch-play-btn');
    if (playBtn) playBtn.textContent = 'Pause';
    updateEpochUI();
    epochTimer = setInterval(() => {
      epochTotal++;
      if (epochTotal >= totals) {
        stopEpochTimer();
        epochRunning = false;
        updateEpochUI();
        if (playBtn) playBtn.textContent = 'Run again';
        return;
      }
      updateEpochUI();
    }, 150);
  }

  function initEpochs() {
    const section = $('section[data-slide="epochs"]');
    if (!section) return;
    const switches = $$('[data-batch-size]', section);
    switches.forEach((btn) => {
      btn.addEventListener('click', () => {
        switches.forEach((b) => b.classList.toggle('active', b === btn));
        buildEpochGrid(Number(btn.dataset.batchSize));
      });
    });
    const playBtn = $('#epoch-play-btn');
    const resetBtn = $('#epoch-reset-btn');
    if (playBtn) playBtn.addEventListener('click', playEpoch);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stopEpochTimer();
        epochRunning = false;
        epochTotal = 0;
        updateEpochUI();
        if (playBtn) playBtn.textContent = 'Run 5 epochs';
      });
    }
    buildEpochGrid(100);
  }

  /* ------------------------------------------------------------------ Overfitting chart */
  const FIT_PROFILES = {
    under: {
      train: [2.0, 1.85, 1.72, 1.62, 1.56, 1.52, 1.49, 1.48, 1.47, 1.47, 1.46, 1.46],
      val: [2.1, 1.96, 1.85, 1.76, 1.71, 1.68, 1.66, 1.65, 1.64, 1.64, 1.63, 1.63],
      note: 'Both losses stay high. The model is too simple to capture the real pattern in the data.'
    },
    good: {
      train: [1.8, 1.35, 1.0, 0.78, 0.62, 0.50, 0.42, 0.36, 0.32, 0.29, 0.27, 0.25],
      val: [1.9, 1.42, 1.08, 0.84, 0.68, 0.56, 0.48, 0.42, 0.39, 0.37, 0.36, 0.36],
      note: 'Both losses fall together and level off. The model captures the pattern and generalises to unseen data.'
    },
    over: {
      train: [1.8, 1.28, 0.88, 0.60, 0.41, 0.27, 0.18, 0.12, 0.08, 0.06, 0.04, 0.03],
      val: [1.88, 1.35, 1.02, 0.78, 0.70, 0.75, 0.90, 1.12, 1.32, 1.54, 1.72, 1.88],
      note: 'Training loss falls toward zero, but validation loss rises after epoch 5. The model is memorising noise.'
    }
  };

  function drawFit(mode) {
    const g = $('#fit-plot');
    if (!g) return;
    g.innerHTML = '';
    const profile = FIT_PROFILES[mode] || FIT_PROFILES.over;
    const L = 52, R = 660, T = 22, B = 226;
    const X = (i) => L + (i / 11) * (R - L);
    const Y = (v) => B - (v / 2.4) * (B - T);

    [0, 0.5, 1, 1.5, 2].forEach((v) => {
      svgLine(g, L, Y(v), R, Y(v), {
        stroke: `rgba(242,243,238,${v === 0 ? 0.25 : 0.075})`,
        'stroke-width': v === 0 ? 1.3 : 1
      });
      svgText(g, L - 10, Y(v) + 3.5, v.toFixed(v === 0 ? 0 : 1).replace('-', '−'), {
        'text-anchor': 'end',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': 10.5,
        fill: COLOR.muted
      });
    });
    for (let i = 0; i < 12; i++) {
      svgLine(g, X(i), T, X(i), B, { stroke: 'rgba(242,243,238,.05)', 'stroke-width': 1 });
      svgText(g, X(i), B + 19, `E${i + 1}`, {
        'text-anchor': 'middle',
        'font-family': 'JetBrains Mono, monospace',
        'font-size': 10,
        fill: COLOR.muted
      });
    }

    // Overfit guide: where validation turns upward
    if (mode === 'over') {
      svgLine(g, X(5), T, X(5), B, {
        stroke: 'rgba(255,122,92,.4)',
        'stroke-width': 1.2,
        'stroke-dasharray': '4 5'
      });
      svgText(g, X(5) + 7, T + 14, 'validation starts rising', {
        'font-family': 'JetBrains Mono, monospace',
        'font-size': 10.5,
        fill: COLOR.emberBright
      });
    }

    const trainPts = profile.train.map((v, i) => [X(i), Y(v)]);
    const valPts = profile.val.map((v, i) => [X(i), Y(v)]);

    svgPath(g, trainPts, {
      fill: 'none',
      stroke: COLOR.blueBright,
      'stroke-width': 2.8,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    });
    svgPath(g, valPts, {
      fill: 'none',
      stroke: COLOR.emberBright,
      'stroke-width': 2.8,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'stroke-dasharray': '7 5'
    });
    trainPts.forEach(([x, y]) => svgEl('circle', { cx: x, cy: y, r: 3.2, fill: COLOR.blueBright }, g));
    valPts.forEach(([x, y]) => svgEl('circle', { cx: x, cy: y, r: 3.2, fill: COLOR.inkPanel, stroke: COLOR.emberBright, 'stroke-width': 1.8 }, g));

    const note = $('#fit-note');
    if (note) note.textContent = profile.note;
  }

  function initFit() {
    const section = $('section[data-slide="overfit"]');
    if (!section) return;
    const buttons = $$('[data-fit-mode]', section);
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.fitMode;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        drawFit(mode);
      });
    });
    drawFit('over');
  }

  /* ------------------------------------------------------------------ CNN pixel scan */
  const CNN_PIXELS = [
    [0, 0, 2, 4, 0, 0],
    [0, 2, 8, 9, 3, 0],
    [0, 6, 9, 9, 8, 2],
    [2, 8, 9, 8, 9, 3],
    [3, 9, 9, 6, 9, 3],
    [0, 4, 7, 5, 2, 0]
  ];
  const CNN_KERNEL = [
    [1, 0, -1],
    [1, 0, -1],
    [1, 0, -1]
  ];
  let cnnIdx = 0;
  let cnnTimer = null;

  function computeCnnOutputs() {
    const out = [];
    for (let r = 0; r < 4; r++) {
      const row = [];
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) sum += CNN_PIXELS[r + i][c + j] * CNN_KERNEL[i][j];
        }
        row.push(sum);
      }
      out.push(row);
    }
    return out;
  }

  function stopCnnAuto() {
    if (cnnTimer) {
      clearInterval(cnnTimer);
      cnnTimer = null;
    }
    const autoBtn = $('#cnn-auto-btn');
    if (autoBtn) autoBtn.textContent = 'Auto scan';
  }

  function renderCnn() {
    const pixWrap = $('#cnn-pixels');
    const outWrap = $('#cnn-output');
    if (!pixWrap || !outWrap) return;
    const outputs = computeCnnOutputs();
    const row = Math.floor(cnnIdx / 4);
    const col = cnnIdx % 4;
    const windowCells = new Set();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) windowCells.add((row + i) * 6 + (col + j));

    $$('.pix-cell', pixWrap).forEach((cell, idx) => cell.classList.toggle('win', windowCells.has(idx)));
    $$('.out-cell', outWrap).forEach((cell, idx) => {
      cell.classList.toggle('current', idx === cnnIdx);
      if (idx === cnnIdx) cell.textContent = String(outputs[row][col]).replace('-', '−');
    });

    const status = $('#cnn-status');
    if (status) status.textContent = `window row ${row + 1}, col ${col + 1}`;
    const sumEl = $('#cnn-sum-val');
    const val = outputs[row][col];
    if (sumEl) {
      sumEl.textContent = fmt(val, 0);
      sumEl.style.color = val > 0 ? COLOR.lime : (val < 0 ? COLOR.emberBright : COLOR.paper);
    }
  }

  function initCnn() {
    const pixWrap = $('#cnn-pixels');
    const outWrap = $('#cnn-output');
    if (!pixWrap || !outWrap) return;
    const outputs = computeCnnOutputs();

    // Build 6x6 input grid
    CNN_PIXELS.forEach((row) => {
      row.forEach((v) => {
        const cell = document.createElement('div');
        cell.className = 'pix-cell';
        const alpha = 0.05 + v * 0.07;
        cell.style.background = `rgba(242,243,238,${alpha.toFixed(2)})`;
        cell.style.color = v >= 5 ? COLOR.inkPanel : '#D3DAD5';
        cell.textContent = String(v);
        pixWrap.appendChild(cell);
      });
    });

    // Build 4x4 output map
    outputs.forEach((row, r) => {
      row.forEach((v, c) => {
        const cell = document.createElement('div');
        cell.className = 'out-cell';
        const mag = Math.abs(v);
        if (v > 0) {
          const a = Math.min(0.78, 0.13 + mag * 0.032);
          cell.style.background = `rgba(123,140,255,${a.toFixed(2)})`;
        } else if (v < 0) {
          const a = Math.min(0.78, 0.11 + mag * 0.03);
          cell.style.background = `rgba(255,122,92,${a.toFixed(2)})`;
        } else {
          cell.style.background = 'rgba(242,243,238,.05)';
        }
        cell.textContent = String(v).replace('-', '−');
        outWrap.appendChild(cell);
      });
    });

    const stepBtn = $('#cnn-step-btn');
    const autoBtn = $('#cnn-auto-btn');
    const resetBtn = $('#cnn-reset-btn');

    if (stepBtn) {
      stepBtn.addEventListener('click', () => {
        stopCnnAuto();
        cnnIdx = (cnnIdx + 1) % 16;
        renderCnn();
      });
    }
    if (autoBtn) {
      autoBtn.addEventListener('click', () => {
        if (cnnTimer) {
          stopCnnAuto();
          return;
        }
        if (cnnIdx >= 15) {
          cnnIdx = 0;
          renderCnn();
        }
        autoBtn.textContent = 'Stop scan';
        cnnTimer = setInterval(() => {
          if (cnnIdx >= 15) {
            stopCnnAuto();
            return;
          }
          cnnIdx++;
          renderCnn();
          if (cnnIdx >= 15) stopCnnAuto();
        }, 300);
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stopCnnAuto();
        cnnIdx = 0;
        renderCnn();
      });
    }
    renderCnn();
  }

  /* ------------------------------------------------------------------ Self-attention */
  const ATTN_WORDS = ['The', 'cat', 'sat', 'on', 'the', 'mat', 'because', 'it', 'was', 'soft'];
  const ATTN_MAP = {
    0: { 1: 0.55, 2: 0.30 },
    1: { 2: 0.85, 0: 0.42, 7: 0.22 },
    2: { 1: 0.88, 5: 0.54 },
    3: { 5: 0.60, 2: 0.42 },
    4: { 5: 0.72, 1: 0.36 },
    5: { 9: 0.86, 7: 0.68, 2: 0.40 },
    6: { 7: 0.55, 5: 0.44 },
    7: { 5: 0.92, 9: 0.74, 6: 0.30, 1: 0.25 },
    8: { 9: 0.62, 7: 0.52 },
    9: { 5: 0.90, 7: 0.72, 8: 0.45 }
  };

  function initAttention() {
    const svg = $('#attn-svg');
    const desc = $('#attn-desc');
    if (!svg) return;
    const X0 = 16;
    const BOX_W = 76;
    const GAP = 12;
    const STEP = BOX_W + GAP;
    const BOX_Y = 188;
    const BOX_H = 42;
    const center = (i) => X0 + i * STEP + BOX_W / 2;
    let selected = 7;

    function render(idx) {
      selected = idx;
      svg.innerHTML = '';
      const weights = ATTN_MAP[idx] || {};
      const entries = Object.entries(weights)
        .map(([k, v]) => [Number(k), v])
        .sort((a, b) => a[1] - b[1]);
      const targets = new Set(entries.map(([k]) => k));
      const x1 = center(idx);
      const y1 = BOX_Y;

      // Arcs, low weight first so strong arcs sit on top
      entries.forEach(([target, w]) => {
        const x2 = center(target);
        const diff = Math.abs(x2 - x1);
        const arc = Math.min(148, 30 + diff * 0.20);
        const cx = (x1 + x2) / 2;
        const cy = 174 - arc;
        svgEl('path', {
          d: `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y1}`,
          fill: 'none',
          stroke: COLOR.blueBright,
          'stroke-width': (1.5 + w * 4.6).toFixed(2),
          'stroke-linecap': 'round',
          opacity: Math.max(0.28, Math.min(1, w + 0.08)).toFixed(2)
        }, svg);

        if (w >= 0.35) {
          const lx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
          const ly = 0.5 * y1 + 0.5 * cy - 5;
          svgText(svg, lx, ly, w.toFixed(2), {
            'text-anchor': 'middle',
            'font-family': 'JetBrains Mono, monospace',
            'font-size': 11.5,
            'font-weight': 600,
            fill: COLOR.paper,
            'paint-order': 'stroke',
            stroke: COLOR.inkPanel,
            'stroke-width': 5,
            'stroke-linejoin': 'round'
          });
        }
      });

      // Token pills
      ATTN_WORDS.forEach((word, i) => {
        const x = X0 + i * STEP;
        const group = svgEl('g', {
          class: 'attn-token',
          'data-idx': i,
          role: 'button',
          tabindex: '0',
          'aria-label': `Show attention for "${word}"`,
          'aria-pressed': i === idx ? 'true' : 'false'
        }, svg);
        const isSelected = i === idx;
        const isTarget = targets.has(i);
        const rect = svgEl('rect', {
          x,
          y: BOX_Y,
          width: BOX_W,
          height: BOX_H,
          rx: 8,
          fill: isSelected ? COLOR.lime : COLOR.inkPanel2,
          stroke: isSelected ? COLOR.lime : (isTarget ? COLOR.blueBright : '#45554D'),
          'stroke-width': isSelected ? 2 : (isTarget ? 1.8 : 1.3)
        }, group);
        rect.style.transition = 'fill .16s ease, stroke .16s ease';
        const text = svgText(group, x + BOX_W / 2, BOX_Y + 26, word, {
          'text-anchor': 'middle',
          'font-family': 'Instrument Sans, sans-serif',
          'font-size': 15,
          'font-weight': 600,
          fill: isSelected ? COLOR.ink : COLOR.paper
        });

        const choose = () => render(i);
        group.addEventListener('click', choose);
        group.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            choose();
          }
        });
      });

      // Description
      if (desc) {
        const sorted = Object.entries(ATTN_MAP[idx] || {})
          .map(([k, v]) => [Number(k), v])
          .sort((a, b) => b[1] - a[1]);
        if (idx === 7) {
          desc.innerHTML = '<b>"it"</b> leans hardest on <b>"mat" (0.92)</b>, then <b>"soft" (0.74)</b>, with smaller links to "because" (0.30) and "cat" (0.25). Those links are how the model resolves what "it" refers to.';
        } else if (sorted.length) {
          const [firstIdx, firstW] = sorted[0];
          const second = sorted[1] ? `, then <b>"${ATTN_WORDS[sorted[1][0]]}" (${sorted[1][1].toFixed(2)})</b>` : '';
          desc.innerHTML = `<b>"${ATTN_WORDS[idx]}"</b> leans hardest on <b>"${ATTN_WORDS[firstIdx]}" (${firstW.toFixed(2)})</b>${second}. Click another word to compare.`;
        }
      }
    }

    render(7);
  }

  /* ------------------------------------------------------------------ Lifecycle */
  function handleSlide(slide) {
    if (!slide) return;
    const kind = slide.dataset.slide;

    if (kind === 'cycle') {
      if (!RM) startCycle();
      else pauseCycle();
    } else {
      pauseCycle();
    }

    if (kind !== 'gradient') stopGdAuto();
    if (kind !== 'epochs') pauseEpoch();
    if (kind !== 'cnn') stopCnnAuto();
    if (kind !== 'network') {
      clearNnTimers();
      const btn = $('#nn-pulse-btn');
      if (btn && btn.disabled) {
        btn.disabled = false;
        btn.textContent = 'Send image';
      }
    }
  }

  /* ------------------------------------------------------------------ Slide jump menu */
  function initJumpMenu() {
    const slideNumEl = document.querySelector('.reveal .slide-number');
    if (!slideNumEl || !window.Reveal) return;
    slideNumEl.title = 'Click to switch slides';

    const menu = document.createElement('div');
    menu.id = 'slideJumpMenu';
    menu.className = 'slide-jump-menu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-label', 'Switch to any slide');

    const allSlides = Reveal.getHorizontalSlides();
    const head = document.createElement('div');
    head.className = 'sjm-head';
    const headText = document.createElement('span');
    headText.textContent = `Jump to slide (${allSlides.length})`;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sjm-close';
    closeBtn.textContent = 'Esc';
    head.appendChild(headText);
    head.appendChild(closeBtn);
    menu.appendChild(head);

    const grid = document.createElement('div');
    grid.className = 'sjm-grid';
    const itemBtns = allSlides.map((sec, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sjm-item';
      b.dataset.slideIdx = String(idx);
      const num = document.createElement('span');
      num.className = 'sjm-num';
      num.textContent = String(idx + 1).padStart(2, '0');
      const title = document.createElement('span');
      title.className = 'sjm-title';
      title.textContent = sec.dataset.title || `Slide ${idx + 1}`;
      b.appendChild(num);
      b.appendChild(title);
      b.addEventListener('click', () => {
        Reveal.slide(idx);
        menu.classList.remove('open');
      });
      grid.appendChild(b);
      return b;
    });
    menu.appendChild(grid);
    document.body.appendChild(menu);

    const syncActive = () => {
      const cur = Reveal.getIndices().h;
      itemBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.slideIdx) === cur));
    };

    const toggleMenu = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      syncActive();
      menu.classList.toggle('open');
    };

    slideNumEl.addEventListener('click', toggleMenu, true);
    closeBtn.addEventListener('click', () => menu.classList.remove('open'));
    Reveal.on('slidechanged', syncActive);

    document.addEventListener('click', (ev) => {
      if (menu.classList.contains('open') && !menu.contains(ev.target) && !slideNumEl.contains(ev.target)) {
        menu.classList.remove('open');
      }
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && menu.classList.contains('open')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        menu.classList.remove('open');
      }
    }, true);
  }

  /* ------------------------------------------------------------------ Keyboard guard for controls */
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== ' ') return;
    const target = ev.target;
    if (target && target.closest && target.closest('button, input, [role="button"], a, select, textarea')) {
      ev.stopPropagation();
    }
  }, true);

  /* ------------------------------------------------------------------ Boot */
  renderMath();
  initCatPixels();
  initNestedRings();
  initNeuron();
  initHouse();
  initActivationLab();
  initNetwork();
  initCycle();
  initForward();
  initLoss();
  initGradient();
  initBackprop();
  initEpochs();
  initFit();
  initCnn();
  initAttention();

  if (window.Reveal) {
    Reveal.on('ready', (event) => {
      initJumpMenu();
      handleSlide(event.currentSlide || Reveal.getCurrentSlide());
    });
    Reveal.on('slidechanged', (event) => handleSlide(event.currentSlide));
  }
})();
