// Research map: a rotating constellation of research lines, methods, tools, machines and papers.
// Used by index.html (#map) and research-map.html. No dependencies. Edit NODES, EDGES and INTERESTS below.
(function () {
  'use strict';
  var stage = document.getElementById('map-stage');
  if (!stage) return;
  var panel = document.getElementById('map-panel'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // colour and shape both encode the type
  var TYPES = {
    person: { name: 'Person', plural: 'Person', c: '#f3ebdc', r: 11 },
    line:   { name: 'Research line', plural: 'Research lines', c: '#8cb8e6', r: 9 },
    output: { name: 'Output', plural: 'Papers and outputs', c: '#f0bd68', r: 7.5 },
    method: { name: 'Method', plural: 'Methods', c: '#7cc4a4', r: 6 },
    infra:  { name: 'Machine', plural: 'Machines', c: '#c9a9e6', r: 7 },
    tool:   { name: 'Tool', plural: 'Tools', c: '#b4bcc6', r: 5 },
    org:    { name: 'Institution', plural: 'Institutions', c: '#eb9f97', r: 7 }
  };
  var NODES = [
    ['me', 'person', 'Ricard S. Raigada-García', 'PhD candidate at UPC, working in the AccelCom group of the Barcelona Supercomputing Center on hybrid HPC–quantum systems.', 'index.html#profile'],
    ['L1', 'line', 'Quantum work under HPC scheduling', 'Runtimes that turn quantum work into units a supercomputing centre’s resource manager can queue, route and recover, across local QPUs, remote QPUs and simulators.', 'index.html#research'],
    ['L2', 'line', 'Adaptive resources', 'How large quantum simulations and long hybrid campaigns can adapt to the resources a shared machine offers while they run, and survive interruptions. Ongoing.', 'index.html#research'],
    ['L3', 'line', 'Data movement in distributed simulation', 'Which decisions taken before a run determine the communication cost of a quantum state spread across many nodes. Ongoing.', 'index.html#research'],
    ['L4', 'line', 'Integration layer (thesis)', 'Where coordination between classical and quantum resources should live in a quantum-centric supercomputer, and what it should cost. Doctoral thesis, in progress.', 'index.html#research'],
    ['sqdp', 'output', 'Closed-loop SQD preprint', 'A Minimal Closed-Loop SQD Workflow for Electronic Structure on HPC-QC System. arXiv:2612.37018, 2026.', 'papers/2612.37018.html'],
    ['scal', 'output', 'Dynamic scaling preprint', 'Enabling Dynamic Resource Scaling in Quantum Circuit Simulations. arXiv:2610.39824, 2026.', 'papers/2610.39824.html'],
    ['plac', 'output', 'Qubit placement preprint', 'Communication-Aware Qubit Placement and Automatic Node-Count Allocation for Distributed State-Vector Simulation. arXiv:2610.09659, 2026.', 'papers/2610.09659.html'],
    ['dqr', 'output', 'DQR article', 'Wave-Based Dispatch for Circuit Cutting in Hybrid HPC–Quantum Systems. Future Generation Computer Systems 189 (2027).', 'papers/2604.15279.html'],
    ['poster', 'output', 'ACM ICS 2026 poster', 'Poster of the DQR runtime at the ACM International Conference on Supercomputing, Belfast, 2026.', 'assets/posters/raigada-garcia-ics2026-poster.pdf'],
    ['explain', 'output', 'DQR interactive explainer', 'Change fragments, wave size and failure rate, and watch the dispatcher respond in the browser.', 'dqr-explainer.html'],
    ['msc', 'output', 'MSc thesis', 'Wave-Based Resource Management for Circuit Cutting in HPC–Quantum Convergence. Computer Engineering, UOC.', 'index.html#education'],
    ['qdb', 'output', 'Quantum database thesis', 'Quantum Database Architecture for the Quantum Data Scientist. Master’s thesis, UOC, 2025.', 'https://doi.org/10.5281/zenodo.14810946'],
    ['cuccaro', 'output', 'Cuccaro adder report', 'Optimizing Quantum Circuits for Efficient Execution on Superconducting Hardware: A Case Study of the Cuccaro Adder. UOC, 2024.', 'https://doi.org/10.13140/RG.2.2.24291.77608'],
    ['cut', 'method', 'Circuit cutting', 'Splitting a large quantum circuit into smaller fragments that run independently and are recombined classically.'],
    ['wave', 'method', 'Wave-based dispatch', 'Sending ready fragments to backends in waves, so execution overlaps with polling and post-processing.'],
    ['ft', 'method', 'Fault tolerance', 'Recovering from failed tasks or backends without restarting the whole workflow.'],
    ['rm', 'method', 'Resource management', 'Policies and mechanisms that decide which job gets which nodes, accelerators or QPUs, and when.'],
    ['dsim', 'method', 'Distributed state-vector simulation', 'Simulating a quantum state too large for one node by partitioning it across many.'],
    ['sqd', 'method', 'Sample-based quantum diagonalization', 'A QPU samples electronic configurations and a supercomputer diagonalizes the Hamiltonian in the sampled subspace.'],
    ['qcsc', 'method', 'Quantum-centric supercomputing', 'System designs where QPUs are first-class resources of a supercomputer.'],
    ['qmio', 'infra', 'Qmio (CESGA)', 'Supercomputer with an on-premises superconducting QPU at the Galician Supercomputing Center.'],
    ['torino', 'infra', 'IBM Torino', 'Remote IBM Quantum backend used together with Qmio in the DQR article.'],
    ['marr', 'infra', 'IBM Marrakesh', 'IBM Heron r2 processor, reached through the cloud in the closed-loop SQD work.'],
    ['mn5', 'infra', 'MareNostrum 5', 'Pre-exascale supercomputer hosted at the Barcelona Supercomputing Center.'],
    ['slurm', 'tool', 'Slurm', 'Workload manager used in most supercomputing centres.'],
    ['qiskit', 'tool', 'Qiskit', 'Open-source quantum SDK. I am an IBM Qiskit Advocate.'],
    ['qulacs', 'tool', 'Qulacs', 'Fast quantum circuit simulator, used as the classical fallback backend in DQR.'],
    ['quest', 'tool', 'QuEST', 'Distributed state-vector simulator, extended in two of the 2026 preprints.'],
    ['mpi', 'tool', 'MPI', 'Message-passing standard for distributed-memory programs.'],
    ['cpp', 'tool', 'C/C++', 'Language of the DQR runtime.'],
    ['python', 'tool', 'Python', 'Scientific computing, quantum SDKs and machine learning.'],
    ['upc', 'org', 'UPC', 'Universitat Politècnica de Catalunya. Doctoral programme in Computer Architecture.', 'https://www.upc.edu/'],
    ['bsc', 'org', 'BSC · AccelCom', 'Accelerators and Communications for HPC group, Barcelona Supercomputing Center.', 'https://www.bsc.es/'],
    ['uoc', 'org', 'UOC', 'Universitat Oberta de Catalunya. MSc studies and co-authored research.', 'https://www.uoc.edu/'],
    ['cesga', 'org', 'CESGA', 'Galician Supercomputing Center, home of Qmio.', 'https://www.cesga.es/'],
    ['ibmq', 'org', 'IBM Quantum', 'Provider of cloud quantum backends.']
  ].map(function (a) { return { id: a[0], type: a[1], label: a[2], text: a[3], href: a[4], nb: [], a: 0, on: 1 }; });

  var EDGES = ('me-L1 me-L2 me-L3 me-L4 me-upc me-bsc me-uoc L1-cut L1-wave L1-ft L1-slurm L1-dqr L1-poster L1-msc ' +
    'dqr-poster dqr-explain dqr-qmio dqr-torino dqr-qulacs dqr-cpp dqr-uoc dqr-bsc wave-rm ft-L2 qmio-cesga torino-ibmq marr-ibmq ' +
    'L2-rm L2-mpi L2-bsc L2-scal scal-quest scal-mn5 scal-bsc scal-dsim L3-dsim L3-mpi L3-bsc L3-plac plac-quest plac-dsim plac-bsc ' +
    'L4-qcsc L4-upc L4-bsc L4-L1 L4-L2 L4-L3 qcsc-sqdp sqdp-sqd sqdp-qmio sqdp-marr sqdp-mpi sqdp-bsc ' +
    'bsc-mn5 cut-qiskit cut-msc msc-uoc cuccaro-qiskit cuccaro-ibmq cuccaro-uoc qdb-uoc qdb-python qiskit-python').split(' ').map(function (e) { return e.split('-'); });

  var INTERESTS = {
    hybrid:  ['L1', 'L4', 'dqr', 'sqdp', 'qmio', 'torino', 'marr', 'poster', 'explain'],
    qcsc:    ['L4', 'qcsc', 'sqdp', 'sqd', 'qmio', 'marr', 'bsc'],
    cutting: ['L1', 'cut', 'wave', 'dqr', 'poster', 'explain', 'msc', 'qulacs'],
    sched:   ['L1', 'L2', 'rm', 'wave', 'ft', 'slurm', 'dqr', 'scal'],
    dsim:    ['L3', 'L2', 'dsim', 'plac', 'scal', 'quest', 'mpi', 'mn5'],
    stacks:  ['qiskit', 'qulacs', 'quest', 'slurm', 'mpi', 'cpp', 'python', 'dqr', 'cuccaro']
  };

  var byId = {};
  NODES.forEach(function (n) { byId[n.id] = n; });
  EDGES = EDGES.map(function (e) { var a = byId[e[0]], b = byId[e[1]]; a.nb.push(b); b.nb.push(a); return [a, b]; });

  /* ---------- layout: deterministic 3D force simulation ---------- */
  var seed = 11;
  function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  (function () {
    var fixed = { me: [0, 0, 0], L1: [-1.05, .3, .35], L2: [.85, .55, -.5], L3: [1, -.45, .45], L4: [-.35, -.65, -.85] };
    NODES.forEach(function (n) {
      var f = fixed[n.id];
      if (f) { n.p = f; n.f = 1; return; }
      var t = rnd() * 6.283, y = rnd() * 1.6 - .8, r = 1.6;
      n.p = [Math.cos(t) * r, y, Math.sin(t) * r];
    });
    for (var it = 0; it < 420; it++) {
      var k = .05 * (1 - it / 460);
      NODES.forEach(function (n) {
        if (n.f) return;
        var d = [0, 0, 0];
        NODES.forEach(function (m) {
          if (m === n) return;
          var x = n.p[0] - m.p[0], y = n.p[1] - m.p[1], z = n.p[2] - m.p[2], q = x * x + y * y + z * z + .02, f = .42 / q;
          d[0] += x * f; d[1] += y * f * 1.1; d[2] += z * f;
        });
        n.nb.forEach(function (m) { for (var c = 0; c < 3; c++) d[c] += (m.p[c] - n.p[c]) * 1.5; });
        var R = Math.hypot(n.p[0], n.p[1] * 1.25, n.p[2]), pull = (1.75 - R) * 3.2;
        for (var c = 0; c < 3; c++) d[c] += n.p[c] / (R || 1) * pull;
        var l = Math.hypot(d[0], d[1], d[2]), s = Math.min(l * k, .12) / (l || 1);
        for (c = 0; c < 3; c++) n.p[c] += d[c] * s;
      });
    }
  })();
  // widest projected reach over a full turn, at the resting tilt
  var RX = 0, RY = 0;
  NODES.forEach(function (n) {
    for (var a = 0; a < 6.28; a += .2) {
      var x = n.p[0] * Math.cos(a) + n.p[2] * Math.sin(a), z = n.p[2] * Math.cos(a) - n.p[0] * Math.sin(a), y = n.p[1] * .971 + z * .238; z = z * .971 - n.p[1] * .238;
      var k = 5.4 / (5.4 - z); RX = Math.max(RX, Math.abs(x * k)); RY = Math.max(RY, Math.abs(y * k));
    }
  });
  var STARS = []; for (var i = 0; i < 260; i++) { var t = rnd() * 6.283, v = rnd() * 2 - 1, q = Math.sqrt(1 - v * v); STARS.push([Math.cos(t) * q, v, Math.sin(t) * q, .3 + rnd() * .7]); }

  /* ---------- DOM ---------- */
  var cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.setAttribute('aria-hidden', 'true'); stage.appendChild(cv);
  var order = Object.keys(TYPES);
  NODES.slice().sort(function (a, b) { return order.indexOf(a.type) - order.indexOf(b.type); }).forEach(function (n) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'map-node';
    b.setAttribute('aria-label', n.label + ', ' + TYPES[n.type].name.toLowerCase() + ', ' + n.nb.length + ' connections');
    b.addEventListener('click', function () { if (!moved) select(n); });
    b.addEventListener('focus', function () { if (b.matches(':focus-visible')) { focus = n; aim(n); wake(); } });
    b.addEventListener('blur', function () { focus = null; wake(); });
    b.addEventListener('pointerenter', function () { hover = n; wake(); });
    b.addEventListener('pointerleave', function () { hover = null; wake(); });
    n.el = b; stage.appendChild(b);
  });

  /* ---------- state ---------- */
  var yaw = .5, pitch = .24, ty = null, tp = null, sel = null, hover = null, focus = null, interest = null, moved = false, drag = null;
  var W = 0, H = 0, dpr = 1, zoom = calm ? 1 : .35, raf = 0, vis = false, last = 0;
  function el(tag, text, cls) { var x = document.createElement(tag); if (text) x.textContent = text; if (cls) x.className = cls; return x; }
  function lit() {
    var s = sel || hover;
    if (s) return s.nb.concat(s);
    return interest ? INTERESTS[interest].map(function (k) { return byId[k]; }) : null;
  }
  function aim(n) {
    if (!n.p[0] && !n.p[2]) return;
    var t = Math.atan2(-n.p[0], n.p[2]); // brings the node to the front
    ty = yaw + Math.atan2(Math.sin(t - yaw), Math.cos(t - yaw)); tp = Math.max(-.5, Math.min(.5, n.p[1] * .25));
    if (calm) { yaw = ty; pitch = tp; }
  }
  function nodeButtons(list) {
    var ul = el('ul', '', 'map-links');
    list.forEach(function (m) {
      var li = el('li'), b = el('button', m.label); b.type = 'button'; b.style.setProperty('--c', TYPES[m.type].c);
      b.addEventListener('click', function () { select(m); }); li.appendChild(b); ul.appendChild(li);
    });
    return ul;
  }
  var chips = [].slice.call(document.querySelectorAll('[data-interest]')), idle = panel.innerHTML;
  function press() { chips.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.interest === interest)); }); }
  function select(n) {
    sel = n; interest = null; press(); aim(n); panel.textContent = '';
    panel.appendChild(el('h3', n.label));
    var k = el('p', TYPES[n.type].name, 'map-kind'); k.style.color = TYPES[n.type].c; panel.appendChild(k);
    panel.appendChild(el('p', n.text));
    if (n.href) {
      var a = el('a', n.type === 'line' ? 'Read about this line' : n.type === 'person' ? 'Go to the profile' : n.type === 'org' ? 'Visit the website' : 'Open it', 'map-open');
      a.href = n.href; var p = el('p'); p.appendChild(a); panel.appendChild(p);
    }
    panel.appendChild(el('p', 'Connected to', 'map-sub')); panel.appendChild(nodeButtons(n.nb)); back(); wake();
  }
  function pick(key, label) {
    sel = null; interest = interest === key ? null : key; press();
    if (!interest) return clear();
    panel.textContent = ''; panel.appendChild(el('h3', label));
    panel.appendChild(el('p', 'These parts of the map belong to this interest.'));
    panel.appendChild(nodeButtons(INTERESTS[key].map(function (k) { return byId[k]; }))); aim(byId[INTERESTS[key][0]]); back(); wake();
  }
  function back() { var b = el('button', 'Show the whole map', 'map-all'); b.type = 'button'; b.addEventListener('click', clear); panel.appendChild(b); panel.scrollTop = 0; }
  function clear() { sel = interest = null; ty = tp = null; press(); panel.innerHTML = idle; wake(); }
  chips.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.interest, b.textContent); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (sel || interest) && vis) clear(); });

  stage.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, a: yaw, b: pitch }; moved = false; });
  addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
    if (moved) { ty = tp = null; yaw = drag.a + dx * .006; if (e.pointerType !== 'touch') pitch = Math.max(-1, Math.min(1, drag.b + dy * .005)); wake(); }
  });
  function drop() { if (drag && moved) setTimeout(function () { moved = false; }, 0); drag = null; }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  stage.addEventListener('click', function (e) { if (!moved && !e.target.closest('button') && (sel || interest)) clear(); });

  /* ---------- drawing ---------- */
  function shape(n, x, y, r) {
    var t = n.type, c = TYPES[t].c, i, a;
    g.beginPath();
    if (t === 'person' || t === 'line' || t === 'method') g.arc(x, y, r, 0, 6.2832);
    else if (t === 'tool') g.rect(x - r, y - r, 2 * r, 2 * r);
    else if (t === 'output') { g.moveTo(x, y - r * 1.25); g.lineTo(x + r * 1.25, y); g.lineTo(x, y + r * 1.25); g.lineTo(x - r * 1.25, y); g.closePath(); }
    else if (t === 'org') { g.moveTo(x, y - r * 1.2); g.lineTo(x + r * 1.15, y + r * .85); g.lineTo(x - r * 1.15, y + r * .85); g.closePath(); }
    else { for (i = 0; i < 6; i++) { a = Math.PI / 3 * i + .5236; g[i ? 'lineTo' : 'moveTo'](x + r * 1.15 * Math.cos(a), y + r * 1.15 * Math.sin(a)); } g.closePath(); }
    if (t === 'person' || t === 'method') { g.fillStyle = '#0b0d14'; g.fill(); g.lineWidth = t === 'person' ? 3 : 2; g.strokeStyle = c; g.stroke(); }
    else { g.fillStyle = c; g.fill(); }
  }
  function wrap(s) { // two lines at most
    if (s.length < 21) return [s];
    var w = s.split(' '), best = null, i;
    for (i = 1; i < w.length; i++) { var a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (!best || m < best.m) best = { m: m, l: [a, b] }; }
    return best ? best.l : [s];
  }
  NODES.forEach(function (n) { n.lines = wrap(n.label); });
  function draw(now) {
    raf = 0;
    var dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    var ease = calm ? 1 : 1 - Math.exp(-dt * 5), L = lit(), busy = false;
    if (ty !== null) { yaw += (ty - yaw) * ease; pitch += (tp - pitch) * ease; if (Math.abs(ty - yaw) > .002) busy = true; }
    else if (!calm && !drag && !hover && !focus && !interest) { yaw += dt * .07; busy = true; }
    zoom += (1 - zoom) * (calm ? 1 : 1 - Math.exp(-dt * 2.2)); if (zoom < .998) busy = true;
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), narrow = W < 560;
    // fit the whole cloud, leaving room for labels; the two axes may stretch a little to use the space
    var X = (W / 2 - (narrow ? 26 : 74)) / RX, Y = (H / 2 - 44) / RY;
    X = Math.min(X, Y * 1.5) * zoom; Y = Math.min(Y, X / zoom * 1.5) * zoom;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    STARS.forEach(function (s) { var x = s[0] * cy + s[2] * sy, z = s[2] * cy - s[0] * sy, y = s[1] * cp - z * sp; z = z * cp + s[1] * sp; if (z > -.1) return; g.globalAlpha = s[3] * .5; g.fillStyle = '#cfd9ea'; g.fillRect(W / 2 - x / z * W * .7, H / 2 - y / z * W * .7, 1.3, 1.3); });
    NODES.forEach(function (n) {
      var x = n.p[0] * cy + n.p[2] * sy, z = n.p[2] * cy - n.p[0] * sy, y = n.p[1] * cp + z * sp; z = z * cp - n.p[1] * sp;
      var k = 5.4 / (5.4 - z); n.x = W / 2 + x * X * k; n.y = H / 2 - 12 - y * Y * k; n.z = z; n.k = k;
      var on = !L || L.indexOf(n) >= 0 ? 1 : .13; n.on += (on - n.on) * (calm ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(on - n.on) > .01) busy = true;
      n.d = .45 + .55 * Math.max(0, Math.min(1, (z + 1.9) / 2.6));
    });
    var s0 = sel || hover;
    EDGES.forEach(function (e) {
      var hot = L && (s0 ? e[0] === s0 || e[1] === s0 : L.indexOf(e[0]) >= 0 && L.indexOf(e[1]) >= 0);
      g.globalAlpha = hot ? .9 : (L ? .07 : .3 * Math.min(e[0].d, e[1].d)); g.strokeStyle = hot ? '#f0bd68' : '#9fb2cc'; g.lineWidth = hot ? 1.6 : 1;
      g.beginPath(); g.moveTo(e[0].x, e[0].y); g.lineTo(e[1].x, e[1].y); g.stroke();
    });
    var sorted = NODES.slice().sort(function (a, b) { return a.z - b.z; });
    sorted.forEach(function (n) {
      var r = TYPES[n.type].r * n.k * (narrow ? .85 : 1);
      g.globalAlpha = n.on * n.d; shape(n, n.x, n.y, r);
      if (n === sel || n === focus || n === hover) { g.globalAlpha = 1; g.beginPath(); g.arc(n.x, n.y, r + 7, 0, 6.2832); g.lineWidth = 2; g.strokeStyle = '#f3ebdc'; g.stroke(); }
      n.r = r; n.el.style.transform = 'translate(' + (n.x - 22).toFixed(1) + 'px,' + (n.y - 22).toFixed(1) + 'px)'; n.el.style.zIndex = Math.round(n.z * 20) + 60;
    });
    // labels: most relevant first, and hide the ones that would collide
    var boxes = [], fs = narrow ? 12 : 13.5;
    function rank(n) { return (n === sel || n === hover || n === focus ? 100 : 0) + (L && L.indexOf(n) >= 0 ? 40 : 0) + (n.type === 'person' ? 12 : n.type === 'line' ? 10 : n.type === 'output' ? 1 : 0) + n.z + (n.a > .5 ? .6 : 0); }
    g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round';
    NODES.slice().sort(function (a, b) { return rank(b) - rank(a); }).forEach(function (n) {
      var big = n.type === 'person' || n.type === 'line', f = big ? fs + 1.5 : fs;
      g.font = (big ? '600 ' : '500 ') + f + 'px "Inter Variable",Inter,system-ui,sans-serif';
      if (n.wf !== f) { n.wf = f; n.w = Math.max.apply(null, n.lines.map(function (s) { return g.measureText(s).width; })); }
      var h = n.lines.length * f * 1.18, x = Math.max(n.w / 2 + 6, Math.min(W - n.w / 2 - 6, n.x)), y = n.y + n.r + 6, b = [x - n.w / 2 - 4, y - 2, x + n.w / 2 + 4, y + h + 2];
      var ok = (!L || L.indexOf(n) >= 0 || n === focus) && b[3] < H && !boxes.some(function (o) { return b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]; }) &&
        (big || !NODES.some(function (m) { return m !== n && m.on > .5 && m.x + m.r > b[0] && m.x - m.r < b[2] && m.y + m.r > b[1] && m.y - m.r < b[3] && m.z > n.z - .6; }));
      if (ok) boxes.push(b);
      var t = ok ? 1 : 0; n.a += (t - n.a) * (calm ? 1 : 1 - Math.exp(-dt * 8)); if (Math.abs(t - n.a) > .02) busy = true;
      if (n.a < .03) return;
      g.globalAlpha = n.a * (L ? 1 : .35 + .65 * n.d); g.strokeStyle = '#0b0d14'; g.lineWidth = 4; g.fillStyle = '#f3ebdc';
      n.lines.forEach(function (s, i) { g.strokeText(s, x, y + i * f * 1.18); g.fillText(s, x, y + i * f * 1.18); });
    });
    g.globalAlpha = 1;
    if (busy && vis) wake();
  }
  function wake() { if (!raf && vis) raf = requestAnimationFrame(draw); }
  function size() { W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; NODES.forEach(function (n) { n.wf = 0; }); wake(); }
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; if (vis) { last = performance.now(); wake(); } }).observe(stage);
  if (document.fonts) document.fonts.ready.then(size);

  // legend
  var leg = document.getElementById('map-legend');
  if (leg) order.slice(1).forEach(function (t) {
    var li = el('li'), c = document.createElement('canvas'), k = g; c.width = c.height = 36; c.setAttribute('aria-hidden', 'true');
    g = c.getContext('2d'); g.scale(2, 2); shape({ type: t }, 9, 9, 5.5); g = k; li.appendChild(c); li.appendChild(document.createTextNode(TYPES[t].plural)); leg.appendChild(li);
  });
  // text version
  var tv = document.getElementById('textview-body');
  if (tv) {
    tv.textContent = '';
    order.forEach(function (t) {
      tv.appendChild(el('h3', TYPES[t].plural)); var dl = el('dl');
      NODES.filter(function (n) { return n.type === t; }).forEach(function (n) {
        var dt = el('dt'); if (n.href) { var a = el('a', n.label); a.href = n.href; dt.appendChild(a); } else dt.textContent = n.label;
        dl.appendChild(dt); dl.appendChild(el('dd', n.text + ' Connected to: ' + n.nb.map(function (m) { return m.label; }).join(', ') + '.'));
      });
      tv.appendChild(dl);
    });
  }
})();
