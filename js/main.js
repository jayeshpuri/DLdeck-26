/* ==========================================================================
   Introduction to Deep Learning — Scroll-Telling Interactive Engine
   Smooth Vertical Scrolling + IntersectionObserver + KaTeX + Chart.js
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
     1. KaTeX Math Rendering
     -------------------------------------------------------------------------- */
  function renderAllMath() {
    if (typeof window.renderMathInElement === 'function') {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true }
        ],
        throwOnError: false
      });
    }
  }
  window.addEventListener('load', () => {
    renderAllMath();
    initActivationChart();
    initLossDemo();
    initFitChart();
  });

  /* --------------------------------------------------------------------------
     2. Scroll Progress Bar, Navbar Elevation & Hero Canvas Dimming
     -------------------------------------------------------------------------- */
  function initScrollChrome() {
    const progressBar = document.getElementById('nav-progress-bar');
    const nav = document.getElementById('site-nav');
    const hero = document.getElementById('slide-1');
    const qa = document.getElementById('slide-28');

    function updateScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, scrollTop / docHeight));

      if (progressBar) {
        progressBar.style.transform = `scaleX(${pct.toFixed(4)})`;
      }
      if (nav) {
        nav.classList.toggle('elevated', scrollTop > 40);
      }

      const heroBottom = hero ? hero.offsetTop + hero.offsetHeight * 0.65 : 500;
      const qaTop = qa ? qa.offsetTop - window.innerHeight * 0.65 : Infinity;
      const inFocusHero = scrollTop < heroBottom || scrollTop > qaTop;
      document.body.classList.toggle('scrolled-past-hero', !inFocusHero);

      // Ensure last nav/rail dot activates cleanly at the very bottom
      if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 120) {
        document.querySelectorAll('.nav-links a').forEach((a) => a.classList.toggle('active', a.dataset.navTarget === 'start'));
        document.querySelectorAll('.rail-dot').forEach((d) => d.classList.toggle('active', d.dataset.railTarget === 'start'));
      }
    }

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    updateScroll();
  }
  initScrollChrome();

  /* --------------------------------------------------------------------------
     3. IntersectionObserver — Scroll Reveals & Active Nav / Side Rail Spy
     -------------------------------------------------------------------------- */
  function initScrollObservers() {
    const chapters = Array.from(document.querySelectorAll('.chapter'));
    const revealEls = Array.from(document.querySelectorAll('.reveal-up'));
    const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
    const railDots = Array.from(document.querySelectorAll('.rail-dot'));

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      chapters.forEach((ch) => ch.classList.add('in-view'));
      return;
    }

    // Reveal elements smoothly as they enter viewport
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));

    // Trigger chapter-level animations (e.g. AI/ML/DL nested rings)
    const chapterObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.22 }
    );
    chapters.forEach((ch) => chapterObs.observe(ch));

    // Active section spy for top navbar & right side rail
    const spyObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const group = entry.target.dataset.navGroup;
          if (group) {
            navLinks.forEach((a) => a.classList.toggle('active', a.dataset.navTarget === group));
            railDots.forEach((d) => d.classList.toggle('active', d.dataset.railTarget === group));
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    chapters.forEach((ch) => spyObs.observe(ch));
  }
  initScrollObservers();

  /* --------------------------------------------------------------------------
     4. Ambient Neural Network Particle Canvas
     -------------------------------------------------------------------------- */
  function initNeuralBgCanvas() {
    const canvas = document.getElementById('neural-bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0;
    let pointer = { x: -9999, y: -9999 };
    const NODE_COUNT = prefersReducedMotion ? 32 : 68;
    const MAX_DIST = 148;
    const nodes = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      nodes.length = 0;
      const palette = ['#22d3ee', '#38bdf8', '#8b5cf6', '#6366f1'];
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.38,
          vy: (Math.random() - 0.5) * 0.38,
          r: 1.6 + Math.random() * 2.3,
          color: palette[i % palette.length],
          pulse: Math.random() * Math.PI * 2
        });
      }
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });

    resize();
    seed();

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!prefersReducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          a.pulse += 0.022;
          if (a.x < 0 || a.x > width) a.vx *= -1;
          if (a.y < 0 || a.y > height) a.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < MAX_DIST) {
            const alpha = (1 - dist / MAX_DIST) * 0.24;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (pd < 180) {
          const pa = (1 - pd / 180) * 0.42;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(167, 139, 250, ${pa.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        const glowR = a.r + Math.sin(a.pulse) * 0.5;
        ctx.beginPath();
        ctx.arc(a.x, a.y, Math.max(1.2, glowR), 0, Math.PI * 2);
        ctx.fillStyle = a.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = a.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (!prefersReducedMotion) {
        requestAnimationFrame(draw);
      }
    }
    draw();
  }
  initNeuralBgCanvas();

  /* --------------------------------------------------------------------------
     5. Chapter 8 — Artificial Neuron Interactive Activation Toggle
     -------------------------------------------------------------------------- */
  function initNeuronDemo() {
    const x1 = 2, x2 = 1, x3 = 0.5;
    const w1 = 0.6, w2 = -0.3, w3 = 0.8, b = 0.2;
    const z = +(w1 * x1 + w2 * x2 + w3 * x3 + b).toFixed(2);
    const zEl = document.getElementById('neuron-z-val');
    const aEl = document.getElementById('neuron-a-val');
    const fnLabelEl = document.getElementById('neuron-fn-label');
    const buttons = document.querySelectorAll('[data-neuron-fn]');

    function updateFn(fn) {
      let a = z;
      let label = 'ReLU(z) = max(0, z)';
      if (fn === 'sigmoid') {
        a = +(1 / (1 + Math.exp(-z))).toFixed(2);
        label = 'Sigmoid(z) = 1 / (1 + e⁻ᶻ)';
      } else if (fn === 'tanh') {
        a = +Math.tanh(z).toFixed(2);
        label = 'Tanh(z)';
      } else {
        a = Math.max(0, z);
      }
      if (zEl) zEl.textContent = z.toFixed(2);
      if (aEl) aEl.textContent = a.toFixed(2);
      if (fnLabelEl) fnLabelEl.textContent = label;
      buttons.forEach((btn) => btn.classList.toggle('active', btn.dataset.neuronFn === fn));
    }

    buttons.forEach((btn) => btn.addEventListener('click', () => updateFn(btn.dataset.neuronFn)));
    updateFn('relu');
  }
  initNeuronDemo();

  /* --------------------------------------------------------------------------
     6. Chapter 9 — Weights & Biases House Price Playground
     -------------------------------------------------------------------------- */
  function initHousePricePlayground() {
    const areaInput = document.getElementById('w-area');
    const roomsInput = document.getElementById('w-rooms');
    const locInput = document.getElementById('w-loc');
    const biasInput = document.getElementById('w-bias');
    if (!areaInput || !roomsInput || !locInput || !biasInput) return;

    const xArea = 1.5, xRooms = 3, xLoc = 8;

    function recalc() {
      const wa = parseFloat(areaInput.value);
      const wr = parseFloat(roomsInput.value);
      const wl = parseFloat(locInput.value);
      const b = parseFloat(biasInput.value);

      const cArea = wa * xArea;
      const cRooms = wr * xRooms;
      const cLoc = wl * xLoc;
      const total = Math.max(5, cArea + cRooms + cLoc + b);

      document.getElementById('w-area-val').textContent = wa.toFixed(1);
      document.getElementById('w-rooms-val').textContent = wr.toFixed(1);
      document.getElementById('w-loc-val').textContent = wl.toFixed(1);
      document.getElementById('w-bias-val').textContent = (b >= 0 ? '+' : '') + b.toFixed(0);
      document.getElementById('house-pred-price').textContent = `₹${total.toFixed(1)} L`;

      const maxContrib = Math.max(10, Math.abs(cArea), Math.abs(cRooms), Math.abs(cLoc), Math.abs(b));
      const setBar = (id, labelId, val) => {
        const bar = document.getElementById(id);
        const lbl = document.getElementById(labelId);
        if (bar) bar.style.width = `${Math.min(100, (Math.abs(val) / maxContrib) * 100)}%`;
        if (lbl) lbl.textContent = `${val >= 0 ? '+' : ''}${val.toFixed(1)}L`;
      };
      setBar('bar-area', 'val-area', cArea);
      setBar('bar-rooms', 'val-rooms', cRooms);
      setBar('bar-loc', 'val-loc', cLoc);
      setBar('bar-bias', 'val-bias', b);
    }

    [areaInput, roomsInput, locInput, biasInput].forEach((el) => el.addEventListener('input', recalc));
    document.getElementById('house-reset-btn')?.addEventListener('click', () => {
      areaInput.value = '16';
      roomsInput.value = '4';
      locInput.value = '2.5';
      biasInput.value = '4';
      recalc();
    });
    recalc();
  }
  initHousePricePlayground();

  /* --------------------------------------------------------------------------
     7. Chapter 10 — Activation Functions Chart (Chart.js Native Responsive)
     -------------------------------------------------------------------------- */
  let activationChart = null;
  function initActivationChart() {
    const canvas = document.getElementById('activation-chart');
    if (!canvas || typeof Chart === 'undefined' || activationChart) return;

    const xs = [];
    for (let x = -5; x <= 5.01; x += 0.25) xs.push(+x.toFixed(2));

    const noteEl = document.getElementById('activation-note');
    activationChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: xs,
        datasets: [
          {
            label: 'ReLU',
            data: xs.map((x) => Math.max(0, x)),
            borderColor: '#22d3ee',
            backgroundColor: 'rgba(34,211,238,0.12)',
            borderWidth: 3,
            pointRadius: 0,
            tension: 0.1
          },
          {
            label: 'Sigmoid',
            data: xs.map((x) => +(1 / (1 + Math.exp(-x))).toFixed(3)),
            borderColor: '#a78bfa',
            backgroundColor: 'rgba(167,139,250,0.12)',
            borderWidth: 3,
            pointRadius: 0,
            tension: 0.35
          },
          {
            label: 'Tanh',
            data: xs.map((x) => +Math.tanh(x).toFixed(3)),
            borderColor: '#34d399',
            backgroundColor: 'rgba(52,211,153,0.12)',
            borderWidth: 3,
            pointRadius: 0,
            tension: 0.35
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: prefersReducedMotion ? 0 : 600 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: '#cbd5e1', font: { family: 'Inter', size: 13 }, usePointStyle: true } },
          tooltip: { backgroundColor: '#0a1228', borderColor: '#38bdf8', borderWidth: 1 }
        },
        scales: {
          x: {
            title: { display: true, text: 'Input (z)', color: '#94a3b8' },
            ticks: { color: '#7f91ac', maxTicksLimit: 11 },
            grid: { color: 'rgba(148,163,184,0.1)' }
          },
          y: {
            title: { display: true, text: 'Output f(z)', color: '#94a3b8' },
            ticks: { color: '#7f91ac' },
            grid: { color: 'rgba(148,163,184,0.1)' },
            min: -1.5,
            max: 5.2
          }
        }
      }
    });

    const notes = {
      all: 'Comparing all three: notice how none of them is a single straight line — that curve is non-linearity.',
      relu: 'ReLU: Returns 0 for negative inputs and x for positive inputs. Fast and default choice in hidden layers.',
      sigmoid: 'Sigmoid: Squashes every number smoothly between 0 and 1. Great for binary probabilities.',
      tanh: 'Tanh: Squashes values between -1 and 1, centered cleanly around zero.'
    };

    document.querySelectorAll('[data-act-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.actMode;
        document.querySelectorAll('[data-act-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        activationChart.data.datasets.forEach((ds) => {
          ds.hidden = mode !== 'all' && ds.label.toLowerCase() !== mode;
        });
        activationChart.options.scales.y.min = mode === 'sigmoid' ? -0.2 : mode === 'tanh' ? -1.25 : -1.5;
        activationChart.options.scales.y.max = mode === 'sigmoid' ? 1.2 : mode === 'tanh' ? 1.25 : 5.2;
        activationChart.update();
        if (noteEl) noteEl.textContent = notes[mode];
      });
    });
  }

  /* --------------------------------------------------------------------------
     8. Chapter 11 — Neural Network Layer-by-Layer Signal Trigger
     -------------------------------------------------------------------------- */
  function initNetworkPulseDemo() {
    const btn = document.getElementById('nn-pulse-btn');
    const status = document.getElementById('nn-pulse-status');
    const svg = document.getElementById('nn-structure-svg');
    if (!btn || !svg) return;

    let timer = null;
    btn.addEventListener('click', () => {
      if (timer) clearInterval(timer);
      const layers = ['input', 'hidden1', 'hidden2', 'output'];
      const labels = [
        'Layer 0: Raw pixels enter the Input Layer',
        'Layer 1: Hidden Layer 1 spots simple edges & contrast',
        'Layer 2: Hidden Layer 2 combines shapes (ears, whiskers)',
        'Layer 3: Output predicts → 92% Cat  |  8% Dog'
      ];
      let idx = 0;

      const highlight = () => {
        svg.querySelectorAll('[data-nn-layer]').forEach((el) => {
          const isMatch = el.dataset.nnLayer === layers[idx];
          el.style.opacity = isMatch ? '1' : '0.42';
          el.style.filter = isMatch ? 'drop-shadow(0 0 12px rgba(34,211,238,0.95))' : 'none';
        });
        if (status) status.textContent = labels[idx];
        idx++;
        if (idx >= layers.length) {
          clearInterval(timer);
          setTimeout(() => {
            svg.querySelectorAll('[data-nn-layer]').forEach((el) => {
              el.style.opacity = '1';
              el.style.filter = '';
            });
          }, 1500);
        }
      };

      highlight();
      timer = setInterval(highlight, 950);
    });
  }
  initNetworkPulseDemo();

  /* --------------------------------------------------------------------------
     9. Chapter 13 — Circular Learning Cycle Auto-Step
     -------------------------------------------------------------------------- */
  function initLearningCycle() {
    const items = Array.from(document.querySelectorAll('[data-cycle-step]'));
    const titleEl = document.getElementById('cycle-detail-title');
    const descEl = document.getElementById('cycle-detail-desc');
    const toggleBtn = document.getElementById('cycle-play-btn');
    if (!items.length) return;

    const details = [
      ['1. Input Data', 'A batch of labeled examples (like cat photos) enters the network.'],
      ['2. Make Prediction', 'Data flows forward through weights & activations to produce a guess.'],
      ['3. Compare With Answer', 'The guess is checked against the true label (e.g., Cat vs Dog).'],
      ['4. Measure Loss', 'A loss function computes a single score describing how wrong the guess was.'],
      ['5. Backpropagation', 'Gradients flow backward to measure each weight’s share of the error.'],
      ['6. Optimizer Updates', 'Gradient descent nudges weights slightly to lower future error.'],
      ['7. Repeat!', 'After thousands of cycles, random guesses evolve into smart predictions.']
    ];

    let cur = 0, playing = true, cycleTimer = null;

    function renderStep(i) {
      cur = i % 7;
      items.forEach((el) => el.classList.toggle('active-step', parseInt(el.dataset.cycleStep, 10) === cur + 1));
      if (titleEl) titleEl.textContent = details[cur][0];
      if (descEl) descEl.textContent = details[cur][1];
    }

    items.forEach((el) => el.addEventListener('click', () => renderStep(parseInt(el.dataset.cycleStep, 10) - 1)));

    function startTimer() {
      if (cycleTimer) clearInterval(cycleTimer);
      if (prefersReducedMotion) return;
      cycleTimer = setInterval(() => renderStep(cur + 1), 2200);
    }

    toggleBtn?.addEventListener('click', () => {
      playing = !playing;
      toggleBtn.textContent = playing ? 'Pause Cycle' : 'Play Cycle';
      if (playing) startTimer();
      else if (cycleTimer) { clearInterval(cycleTimer); cycleTimer = null; }
    });

    renderStep(0);
    startTimer();
  }
  initLearningCycle();

  /* --------------------------------------------------------------------------
     10. Chapter 14 — Forward Propagation Numerical Stepper
     -------------------------------------------------------------------------- */
  function initForwardPropStepper() {
    const btn = document.getElementById('fwd-step-btn');
    const resetBtn = document.getElementById('fwd-reset-btn');
    const info = document.getElementById('fwd-step-info');
    if (!btn) return;

    const stages = [
      { id: 'fwd-s1', text: 'Step 1: Inputs enter → x₁ = 2.0,  x₂ = 1.0' },
      { id: 'fwd-s2', text: 'Step 2: Hidden neuron h₁ = ReLU(2.0×0.5 + 1.0×0.4 + 0.1) = 1.50' },
      { id: 'fwd-s3', text: 'Step 3: Hidden neuron h₂ = ReLU(2.0×-0.2 + 1.0×0.9 + 0.0) = 0.50' },
      { id: 'fwd-s4', text: 'Step 4: Output ŷ = 1.50×0.8 + 0.50×0.6 + 0.1 = 1.60  (Prediction!)' }
    ];
    let step = 0;

    function applyStep() {
      stages.forEach((st, i) => {
        const el = document.getElementById(st.id);
        if (el) el.style.opacity = i < step ? '1' : '0.35';
        if (el) el.style.transform = i === step - 1 ? 'scale(1.03)' : 'scale(1)';
      });
      if (info) {
        info.textContent = step === 0 ? 'Click "Next Step →" to watch numbers flow forward.' : stages[step - 1].text;
      }
      btn.textContent = step >= stages.length ? 'Restart Flow' : 'Next Step →';
    }

    btn.addEventListener('click', () => { step = step >= stages.length ? 1 : step + 1; applyStep(); });
    resetBtn?.addEventListener('click', () => { step = 0; applyStep(); });
    applyStep();
  }
  initForwardPropStepper();

  /* --------------------------------------------------------------------------
     11. Chapter 15 — Loss Function Interactive Slider + Chart
     -------------------------------------------------------------------------- */
  let lossChart = null;
  function initLossDemo() {
    const slider = document.getElementById('loss-pred-slider');
    const predEl = document.getElementById('loss-pred-val');
    const errEl = document.getElementById('loss-err-val');
    const mseEl = document.getElementById('loss-mse-val');
    const canvas = document.getElementById('loss-compare-chart');
    if (!slider || !canvas || typeof Chart === 'undefined' || lossChart) return;

    const actual = 50;
    lossChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['Actual Price (₹L)', 'Your Prediction (₹L)', 'Absolute Error (₹L)'],
        datasets: [{
          data: [50, 40, 10],
          backgroundColor: ['rgba(52,211,153,0.8)', 'rgba(56,189,248,0.82)', 'rgba(251,113,133,0.84)'],
          borderColor: ['#34d399', '#38bdf8', '#fb7185'],
          borderWidth: 2,
          borderRadius: 10
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#cbd5e1', font: { size: 13 } }, grid: { display: false } },
          y: { beginAtZero: true, max: 85, ticks: { color: '#7f91ac' }, grid: { color: 'rgba(148,163,184,0.12)' } }
        }
      }
    });

    function updateLoss() {
      const pred = parseFloat(slider.value);
      const err = actual - pred;
      const absErr = Math.abs(err);
      predEl.textContent = `₹${pred} L`;
      errEl.textContent = `₹${absErr} L`;
      mseEl.textContent = (err * err).toFixed(0);
      lossChart.data.datasets[0].data = [actual, pred, absErr];
      lossChart.data.datasets[0].backgroundColor[2] =
        absErr <= 5 ? 'rgba(52,211,153,0.82)' : absErr <= 15 ? 'rgba(251,191,36,0.85)' : 'rgba(251,113,133,0.88)';
      lossChart.update('none');
    }

    slider.addEventListener('input', updateLoss);
    updateLoss();
  }

  /* --------------------------------------------------------------------------
     12. Chapter 16 — Gradient Descent Interactive Ball on Loss Curve
     -------------------------------------------------------------------------- */
  function initGradientDescent() {
    const canvas = document.getElementById('gd-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const lrSelect = document.getElementById('gd-lr-slider');
    const lrLabel = document.getElementById('gd-lr-val');
    const stepBtn = document.getElementById('gd-step-btn');
    const autoBtn = document.getElementById('gd-auto-btn');
    const resetBtn = document.getElementById('gd-reset-btn');
    const statusEl = document.getElementById('gd-readout');

    const wMin = -0.6, wMax = 6.6, lMax = 14.2;
    const L = (w) => (w - 3) * (w - 3) + 0.6;
    const dL = (w) => 2 * (w - 3);

    let w = 0.2, history = [w], stepCount = 0, timer = null;

    const toX = (wv) => 46 + ((wv - wMin) / (wMax - wMin)) * (canvas.width - 76);
    const toY = (lv) => canvas.height - 38 - (lv / lMax) * (canvas.height - 62);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(148,163,184,0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(46, 20);
      ctx.lineTo(46, canvas.height - 38);
      ctx.lineTo(canvas.width - 20, canvas.height - 38);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px JetBrains Mono, monospace';
      ctx.fillText('Loss L(w)', 54, 28);
      ctx.fillText('Weight (w)', canvas.width - 96, canvas.height - 14);
      ctx.fillStyle = '#34d399';
      ctx.fillText('Minimum (w = 3.0)', toX(3) - 56, toY(0.6) + 22);

      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const wv = wMin + (i / 140) * (wMax - wMin);
        const px = toX(wv), py = toY(Math.min(lMax, L(wv)));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
      grad.addColorStop(0, '#fb7185');
      grad.addColorStop(0.5, '#34d399');
      grad.addColorStop(1, '#38bdf8');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(52,211,153,0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(toX(3), toY(0.6));
      ctx.lineTo(toX(3), canvas.height - 38);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < history.length - 1; i++) {
        const hw = history[i], nw = history[i + 1];
        ctx.strokeStyle = 'rgba(251,191,36,0.52)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(toX(hw), toY(Math.min(lMax, L(hw))));
        ctx.lineTo(toX(nw), toY(Math.min(lMax, L(nw))));
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(toX(hw), toY(Math.min(lMax, L(hw))), 4.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251,191,36,0.58)';
        ctx.fill();
      }

      const bx = toX(Math.max(wMin, Math.min(wMax, w)));
      const by = toY(Math.min(lMax, L(w)));
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#22d3ee';
      ctx.shadowBlur = 18;
      ctx.shadowColor = '#22d3ee';
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }

    function takeStep() {
      const lr = parseFloat(lrSelect.value);
      const gradVal = dL(w);
      const oldW = w;
      w = Math.max(wMin, Math.min(wMax, w - lr * gradVal));
      stepCount++;
      history.push(w);
      if (history.length > 26) history.shift();
      draw();
      if (statusEl) {
        const tag = lr > 0.85 ? ' (Overshooting!)' : lr < 0.08 ? ' (Very slow)' : Math.abs(w - 3) < 0.08 ? ' (Converged!)' : '';
        statusEl.textContent = `Step ${stepCount}: w = ${oldW.toFixed(2)} − ${lr.toFixed(2)}×(${gradVal.toFixed(2)}) = ${w.toFixed(2)} | Loss = ${L(w).toFixed(2)}${tag}`;
      }
    }

    function reset() {
      if (timer) { clearInterval(timer); timer = null; autoBtn.textContent = 'Auto Descend'; }
      w = 0.2; history = [w]; stepCount = 0; draw();
      if (statusEl) statusEl.textContent = `Start: w = 0.20 | Loss = ${L(w).toFixed(2)} | Gradient = ${dL(w).toFixed(2)}`;
    }

    lrSelect.addEventListener('input', () => { lrLabel.textContent = parseFloat(lrSelect.value).toFixed(2); });
    document.querySelectorAll('[data-gd-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lrSelect.value = btn.dataset.gdPreset;
        lrLabel.textContent = parseFloat(btn.dataset.gdPreset).toFixed(2);
        reset();
      });
    });
    stepBtn?.addEventListener('click', takeStep);
    resetBtn?.addEventListener('click', reset);
    autoBtn?.addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = null; autoBtn.textContent = 'Auto Descend'; }
      else {
        autoBtn.textContent = 'Stop';
        let n = 0;
        timer = setInterval(() => {
          takeStep(); n++;
          if (n >= 16 || Math.abs(w - 3) < 0.02) {
            clearInterval(timer); timer = null; autoBtn.textContent = 'Auto Descend';
          }
        }, 420);
      }
    });
    reset();
  }
  initGradientDescent();

  /* --------------------------------------------------------------------------
     13. Chapter 17 — Backpropagation Direction Toggle
     -------------------------------------------------------------------------- */
  function initBackpropDemo() {
    const btns = document.querySelectorAll('[data-bp-mode]');
    const fwdEdges = document.querySelectorAll('#bp-svg .bp-fwd-edge');
    const bwdEdges = document.querySelectorAll('#bp-svg .bp-bwd-edge');
    const note = document.getElementById('bp-status-note');
    if (!btns.length) return;

    function setMode(mode) {
      btns.forEach((b) => b.classList.toggle('active', b.dataset.bpMode === mode));
      fwdEdges.forEach((e) => { e.style.opacity = mode === 'back' ? '0.18' : '0.95'; });
      bwdEdges.forEach((e) => { e.style.opacity = mode === 'fwd' ? '0.08' : '0.98'; });
      if (note) {
        note.textContent =
          mode === 'fwd'
            ? 'Forward Propagation (→): Input moves left-to-right to produce a prediction.'
            : mode === 'back'
            ? 'Backpropagation (←): Error gradients flow right-to-left using the chain rule.'
            : 'Full Loop: Forward predicts → Loss checks error → Backprop finds gradients → Optimizer updates weights.';
      }
    }

    btns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.bpMode)));
    setMode('both');
  }
  initBackpropDemo();

  /* --------------------------------------------------------------------------
     14. Chapter 18 — Epochs, Batches & Iterations Animator
     -------------------------------------------------------------------------- */
  function initEpochBatchDemo() {
    const grid = document.getElementById('batch-grid');
    const playBtn = document.getElementById('epoch-play-btn');
    const resetBtn = document.getElementById('epoch-reset-btn');
    const epochEl = document.getElementById('stat-epoch');
    const batchEl = document.getElementById('stat-batch');
    const iterEl = document.getElementById('stat-iter');
    if (!grid) return;

    const blocks = [];
    for (let i = 1; i <= 10; i++) {
      const div = document.createElement('div');
      div.className = 'batch-block';
      div.textContent = `B${i}`;
      grid.appendChild(div);
      blocks.push(div);
    }

    let epoch = 1, batch = 0, totalIter = 0, timer = null;

    function updateUI() {
      epochEl.textContent = `${epoch} / 5`;
      batchEl.textContent = `${batch} / 10`;
      iterEl.textContent = `${totalIter} / 50`;
      blocks.forEach((b, i) => {
        b.classList.toggle('active', i === batch - 1);
        b.classList.toggle('done', i < batch - 1);
      });
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      if (playBtn) playBtn.textContent = 'Run Training (5 Epochs)';
    }

    playBtn?.addEventListener('click', () => {
      if (timer) { stop(); return; }
      if (totalIter >= 50) { epoch = 1; batch = 0; totalIter = 0; }
      playBtn.textContent = 'Pause';
      timer = setInterval(() => {
        batch++; totalIter++;
        if (batch > 10) {
          if (epoch >= 5) { batch = 10; updateUI(); stop(); return; }
          epoch++; batch = 1;
        }
        updateUI();
      }, 210);
    });

    resetBtn?.addEventListener('click', () => { stop(); epoch = 1; batch = 0; totalIter = 0; updateUI(); });
    updateUI();
  }
  initEpochBatchDemo();

  /* --------------------------------------------------------------------------
     15. Chapter 19 — Overfitting / Underfitting / Good Fit Chart
     -------------------------------------------------------------------------- */
  let fitChart = null;
  function initFitChart() {
    const canvas = document.getElementById('fit-chart');
    if (!canvas || typeof Chart === 'undefined' || fitChart) return;
    const epochs = Array.from({ length: 12 }, (_, i) => `E${i + 1}`);
    const profiles = {
      good: {
        train: [1.8, 1.35, 1.0, 0.78, 0.62, 0.50, 0.42, 0.36, 0.32, 0.29, 0.27, 0.25],
        val:   [1.9, 1.42, 1.08, 0.84, 0.68, 0.56, 0.48, 0.42, 0.39, 0.37, 0.36, 0.36],
        note: 'Good Fit: Both Training and Validation loss drop together and stay low — the model generalizes well!'
      },
      under: {
        train: [2.0, 1.85, 1.72, 1.62, 1.56, 1.52, 1.49, 1.48, 1.47, 1.47, 1.46, 1.46],
        val:   [2.1, 1.96, 1.85, 1.76, 1.71, 1.68, 1.66, 1.65, 1.64, 1.64, 1.63, 1.63],
        note: 'Underfitting: Both errors stay high — the model is too simple to capture the real pattern.'
      },
      over: {
        train: [1.8, 1.28, 0.88, 0.60, 0.41, 0.27, 0.18, 0.12, 0.08, 0.06, 0.04, 0.03],
        val:   [1.88, 1.35, 1.02, 0.78, 0.70, 0.75, 0.90, 1.12, 1.32, 1.54, 1.72, 1.88],
        note: 'Overfitting: Training loss drops near 0, but Validation loss rises — it memorized noise instead of generalizing!'
      }
    };

    fitChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: epochs,
        datasets: [
          {
            label: 'Training Loss',
            data: profiles.over.train,
            borderColor: '#22d3ee',
            backgroundColor: 'rgba(34,211,238,0.1)',
            borderWidth: 3,
            tension: 0.36,
            pointRadius: 3
          },
          {
            label: 'Validation Loss (Unseen)',
            data: profiles.over.val,
            borderColor: '#fb7185',
            backgroundColor: 'rgba(251,113,133,0.1)',
            borderWidth: 3,
            borderDash: [6, 4],
            tension: 0.36,
            pointRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: prefersReducedMotion ? 0 : 600 },
        plugins: { legend: { labels: { color: '#cbd5e1', font: { size: 13 } } } },
        scales: {
          x: { ticks: { color: '#7f91ac' }, grid: { color: 'rgba(148,163,184,0.08)' } },
          y: { beginAtZero: true, max: 2.3, ticks: { color: '#7f91ac' }, grid: { color: 'rgba(148,163,184,0.12)' } }
        }
      }
    });

    const noteEl = document.getElementById('fit-note');
    if (noteEl) noteEl.textContent = profiles.over.note;

    document.querySelectorAll('[data-fit-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = profiles[btn.dataset.fitMode];
        if (!p) return;
        document.querySelectorAll('[data-fit-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        fitChart.data.datasets[0].data = p.train;
        fitChart.data.datasets[1].data = p.val;
        fitChart.update();
        if (noteEl) noteEl.textContent = p.note;
      });
    });
  }

  /* --------------------------------------------------------------------------
     16. Chapter 21 — CNN Pixel Intensity Grid
     -------------------------------------------------------------------------- */
  function initCnnPixelGrid() {
    const grid = document.getElementById('cnn-pixel-grid');
    if (!grid) return;
    const pixels = [
      20, 35, 220, 210, 30, 18,
      25, 190, 245, 238, 180, 22,
      40, 225, 120, 115, 230, 38,
      36, 218, 200, 195, 222, 42,
      28, 150, 240, 236, 160, 26,
      15, 32, 95, 88, 28, 12
    ];
    pixels.forEach((v) => {
      const cell = document.createElement('div');
      cell.className = 'pixel-cell';
      const intensity = v / 255;
      cell.style.background = `rgba(34, 211, 238, ${(0.08 + intensity * 0.78).toFixed(2)})`;
      cell.style.color = intensity > 0.62 ? '#030712' : '#e2e8f0';
      cell.textContent = v;
      grid.appendChild(cell);
    });
  }
  initCnnPixelGrid();

  /* --------------------------------------------------------------------------
     17. Chapter 22 — Interactive Transformer Self-Attention Visualizer
     -------------------------------------------------------------------------- */
  function initAttentionViz() {
    const tokensWrap = document.getElementById('attn-tokens');
    const svg = document.getElementById('attn-arcs-svg');
    const desc = document.getElementById('attn-desc');
    if (!tokensWrap || !svg) return;

    const words = ['The', 'cat', 'sat', 'on', 'the', 'mat', 'because', 'it', 'was', 'soft'];
    const attnMap = {
      7: { 5: 0.92, 9: 0.74, 1: 0.25, 6: 0.30 },
      1: { 2: 0.85, 0: 0.42, 7: 0.22 },
      2: { 1: 0.88, 5: 0.54 },
      5: { 9: 0.86, 7: 0.68, 2: 0.40 },
      9: { 5: 0.90, 7: 0.72, 8: 0.45 }
    };

    const pillEls = words.map((w, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'token-pill';
      btn.textContent = w;
      btn.dataset.idx = String(i);
      btn.addEventListener('click', () => selectToken(i));
      tokensWrap.appendChild(btn);
      return btn;
    });

    function selectToken(idx) {
      pillEls.forEach((p, i) => p.classList.toggle('selected', i === idx));
      svg.innerHTML = '';
      const weights = attnMap[idx] || { [Math.max(0, idx - 1)]: 0.62, [Math.min(words.length - 1, idx + 1)]: 0.55 };
      const svgW = 1040, stepX = svgW / words.length;
      const xOf = (i) => stepX * i + stepX / 2;

      Object.entries(weights).forEach(([targetStr, w]) => {
        const t = parseInt(targetStr, 10);
        const x1 = xOf(idx), x2 = xOf(t), midX = (x1 + x2) / 2;
        const arcH = Math.min(92, 24 + Math.abs(t - idx) * 16);

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M ${x1} 102 Q ${midX} ${102 - arcH * 1.45} ${x2} 102`);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', w > 0.75 ? '#22d3ee' : w > 0.45 ? '#a78bfa' : '#38bdf8');
        path.setAttribute('stroke-width', (1.5 + w * 4.5).toFixed(1));
        path.setAttribute('stroke-opacity', Math.max(0.28, w).toFixed(2));
        path.setAttribute('stroke-linecap', 'round');
        svg.appendChild(path);

        const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        txt.setAttribute('x', String(midX));
        txt.setAttribute('y', String(100 - arcH * 0.78));
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('fill', '#e2e8f0');
        txt.setAttribute('font-size', '12');
        txt.setAttribute('font-family', 'JetBrains Mono, monospace');
        txt.textContent = w.toFixed(2);
        svg.appendChild(txt);
      });

      if (desc) {
        if (idx === 7) {
          desc.innerHTML = 'Clicking <strong class="text-cyan">"it"</strong> shows high attention to <strong class="text-cyan">"mat" (0.92)</strong> and <strong class="text-violet">"soft" (0.74)</strong> — that’s how context resolves meaning!';
        } else {
          const top = Object.entries(weights).sort((a, b) => b[1] - a[1])[0];
          desc.innerHTML = `Token <strong class="text-cyan">"${words[idx]}"</strong> pays the strongest attention to <strong class="text-violet">"${words[top[0]]}" (${top[1].toFixed(2)})</strong>. Click any other word!`;
        }
      }
    }

    selectToken(7);
  }
  initAttentionViz();
})();
