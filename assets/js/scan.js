/*
 * NeuroNest scan bay
 * A stylised lateral brain rendered on canvas, swept by a scanner beam.
 * Everything here is illustrative: no patient data, no clinical measurement.
 */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var CYCLE = 9000;

  /* Catmull-Rom points to a smooth cubic Bezier path. */
  function smooth(points, closed) {
    var p = points.slice();
    if (closed) p = [p[p.length - 1]].concat(p, [p[0], p[1]]);
    else p = [p[0]].concat(p, [p[p.length - 1]]);
    var d = 'M ' + p[1][0] + ' ' + p[1][1];
    for (var i = 1; i < p.length - 2; i++) {
      var p0 = p[i - 1], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C ' + c1x.toFixed(2) + ' ' + c1y.toFixed(2) + ', ' +
        c2x.toFixed(2) + ' ' + c2y.toFixed(2) + ', ' + p2[0] + ' ' + p2[1];
    }
    if (closed) d += ' Z';
    return new Path2D(d);
  }

  /* Anatomical silhouettes, drawn in a 1000 x 1000 design space. */
  var STEM = new Path2D(
    'M 528 556 C 504 596 490 640 498 684 C 504 716 518 746 512 786 ' +
    'C 507 822 514 854 532 882 L 588 882 C 574 842 574 806 584 768 ' +
    'C 594 726 602 678 604 612 L 604 556 Z'
  );

  var CEREBELLUM = new Path2D(
    'M 588 690 C 592 630 642 596 708 594 C 782 592 846 636 850 696 ' +
    'C 854 756 798 798 724 800 C 650 802 588 756 588 690 Z'
  );

  var CEREBRUM = new Path2D(
    'M 186 424 C 172 344 204 262 270 206 C 324 160 400 138 482 142 ' +
    'C 566 146 652 168 720 218 C 786 268 836 344 842 430 ' +
    'C 846 492 820 546 772 578 C 740 596 704 594 672 610 ' +
    'C 642 624 612 628 584 612 C 552 626 504 648 448 660 ' +
    'C 380 674 306 650 254 604 C 208 564 182 504 186 424 Z'
  );

  var BRAIN_CLIP = new Path2D();
  BRAIN_CLIP.addPath(STEM);
  BRAIN_CLIP.addPath(CEREBELLUM);
  BRAIN_CLIP.addPath(CEREBRUM);

  /* Gyri and sulci of the cerebrum. */
  var GYRI = [
    /* central sulcus and precentral fold */
    [[498, 150], [514, 202], [500, 248], [526, 298], [518, 350], [540, 400], [526, 450], [542, 490]],
    [[462, 162], [476, 212], [452, 260], [474, 310], [458, 362], [480, 414], [468, 460]],
    /* frontal folds */
    [[248, 350], [286, 312], [322, 330], [356, 286], [404, 292], [438, 252], [466, 266]],
    [[222, 412], [268, 372], [304, 392], [346, 348], [392, 356], [430, 318], [452, 334]],
    [[258, 468], [294, 432], [340, 448], [378, 410], [420, 412], [448, 394]],
    [[300, 244], [330, 222], [362, 240], [398, 212], [436, 218], [462, 198]],
    [[238, 306], [270, 270], [306, 286], [336, 254], [380, 258], [410, 234]],
    [[334, 520], [366, 486], [406, 496], [438, 456], [478, 452]],
    [[214, 370], [244, 372], [266, 398], [296, 380]],
    [[292, 322], [316, 300], [348, 312], [376, 282]],
    /* sylvian fissure */
    [[218, 494], [270, 510], [322, 496], [378, 476], [432, 480], [486, 502], [534, 510]],
    /* temporal folds */
    [[256, 550], [302, 534], [348, 550], [396, 526], [444, 538], [488, 522], [520, 534]],
    [[300, 596], [346, 574], [394, 590], [442, 564], [492, 576], [530, 560]],
    [[350, 636], [396, 614], [442, 628], [486, 608], [526, 614]],
    [[202, 454], [228, 472], [220, 510], [252, 530], [280, 516]],
    /* parietal folds */
    [[566, 172], [584, 214], [566, 258], [594, 298], [588, 346], [610, 384], [602, 420]],
    [[614, 180], [642, 218], [624, 262], [654, 300], [646, 348], [672, 388]],
    [[666, 196], [698, 230], [684, 272], [716, 310], [710, 356], [738, 396]],
    [[720, 228], [752, 264], [742, 306], [772, 346], [762, 392], [786, 422]],
    [[776, 302], [800, 342], [790, 382], [812, 420], [804, 452]],
    [[560, 414], [594, 430], [626, 414], [656, 442], [694, 438], [724, 456]],
    [[558, 458], [592, 474], [626, 458], [660, 482], [690, 474]],
    /* occipital folds */
    [[706, 464], [744, 450], [772, 472], [804, 458], [824, 476]],
    [[676, 504], [716, 488], [752, 508], [790, 492], [824, 504]],
    [[672, 544], [710, 526], [748, 546], [786, 530], [816, 546]],
    [[648, 574], [686, 562], [718, 576], [750, 566]],
    [[794, 380], [820, 406], [814, 446]],
    [[718, 486], [734, 512], [726, 540]],
    /* shorter connecting folds for a denser, looping surface like a real lateral brain */
    [[282, 376], [304, 346], [334, 362], [350, 334], [374, 320]],
    [[392, 360], [408, 332], [432, 344], [446, 312], [466, 300]],
    [[312, 414], [334, 392], [360, 400], [378, 372], [402, 368]],
    [[378, 238], [402, 252], [410, 274]],
    [[556, 232], [540, 252], [552, 286]],
    [[628, 236], [612, 254], [622, 286]],
    [[742, 272], [728, 292], [740, 322]],
    [[692, 420], [708, 390], [732, 378]],
    [[552, 520], [566, 540], [558, 566]],
    [[430, 604], [448, 588], [470, 598]],
    [[292, 494], [316, 470], [340, 480], [362, 458]],
    [[790, 504], [774, 520], [780, 546]],
    [[238, 440], [258, 452], [270, 474]]
  ].map(function (pts) { return smooth(pts, false); });

  /* Folia of the cerebellum. */
  var FOLIA = [
    [[618, 672], [668, 648], [726, 644], [784, 660], [832, 686]],
    [[606, 706], [664, 682], [730, 678], [794, 696], [840, 726]],
    [[614, 740], [672, 716], [734, 712], [794, 730], [826, 760]],
    [[642, 772], [694, 750], [746, 750], [796, 768], [768, 790]],
    [[668, 626], [712, 616], [758, 624]],
    [[790, 646], [820, 662], [840, 688]],
    [[596, 688], [640, 668], [696, 658], [752, 668], [804, 694], [842, 720]],
    [[594, 722], [640, 700], [700, 692], [760, 704], [810, 726], [834, 746]],
    [[606, 756], [656, 734], [712, 728], [764, 740], [804, 766]],
    [[630, 786], [680, 766], [732, 762], [778, 778]],
    [[664, 644], [706, 634], [750, 642], [784, 660]],
    [[624, 658], [676, 634], [734, 630], [792, 646]]
  ].map(function (pts) { return smooth(pts, false); });

  /* Brainstem detail lines. */
  var STEM_LINES = [
    smooth([[548, 604], [534, 648], [536, 700], [548, 748], [546, 808], [552, 862]], false),
    smooth([[586, 700], [594, 752], [584, 802], [580, 860]], false)
  ];

  /* A soft dot matrix sampled inside the brain shape. */
  var DOTS = (function () {
    var hit = document.createElement('canvas').getContext('2d');
    var dots = [];
    var seed = 23;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var y = 148; y < 884; y += 17) {
      for (var x = 180; x < 860; x += 17) {
        var px = x + (rnd() - 0.5) * 7;
        var py = y + (rnd() - 0.5) * 7;
        if (!hit.isPointInPath(BRAIN_CLIP, px, py)) continue;
        dots.push({ x: px, y: py, o: rnd(), r: 0.9 + rnd() * 0.9 });
      }
    }
    return dots;
  })();

  function tokens() {
    var s = getComputedStyle(document.documentElement);
    function t(name) { return s.getPropertyValue(name).trim(); }
    return {
      grid: t('--scan-grid'),
      ring: t('--scan-ring'),
      ringStrong: t('--scan-ring-strong'),
      line: t('--scan-line'),
      lineSoft: t('--scan-line-soft'),
      cell: t('--scan-cell'),
      acid: t('--scan-acid'),
      acidSoft: t('--scan-acid-soft'),
      acidFaint: t('--scan-acid-faint'),
      acidFill: t('--scan-acid-fill'),
      beamCore: t('--scan-beam-core'),
      warm: t('--scan-warm'),
      warmSoft: t('--scan-warm-soft'),
      warmFill: t('--scan-warm-fill')
    };
  }

  function BrainScan(canvas, options) {
    options = options || {};
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.week = options.week || 24;
    this.flagged = !!options.flagged;
    this.treated = false;
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.playing = !this.reduced;
    /* start with the beam already partway down so the first paint reads as a scan in progress */
    this.t = CYCLE * 0.34;
    this.last = 0;
    this.raf = 0;
    this.visible = true;
    this.W = 0;
    this.H = 0;
    this.scale = 1;
    this.ox = 0;
    this.oy = 0;
    this.c = tokens();
    var self = this;

    this.resize();
    if ('ResizeObserver' in window) {
      this.ro = new ResizeObserver(function () { self.resize(); self.render(); });
      this.ro.observe(canvas);
    } else {
      window.addEventListener('resize', function () { self.resize(); self.render(); });
    }

    if ('IntersectionObserver' in window) {
      this.io = new IntersectionObserver(function (entries) {
        self.visible = entries[0].isIntersecting;
        if (self.visible && self.playing) self.start(); else self.stop();
      }, { threshold: 0.02 });
      this.io.observe(canvas);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) self.stop();
      else if (self.visible && self.playing) self.start();
    });

    if (this.playing) this.start();
    else this.render();
  }

  BrainScan.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = this.canvas.clientWidth || 600;
    var h = this.canvas.clientHeight || 600;
    this.W = w;
    this.H = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.scale = Math.min(w, h) / 1000;
    this.ox = (w - 1000 * this.scale) / 2;
    this.oy = (h - 1000 * this.scale) / 2;
  };

  BrainScan.prototype.setWeek = function (week) {
    this.week = Math.max(20, Math.min(40, week));
    if (!this.playing) this.render();
  };

  BrainScan.prototype.setFlagged = function (flagged) {
    this.flagged = !!flagged;
    if (!this.playing) this.render();
  };

  BrainScan.prototype.setTreated = function (treated) {
    this.treated = !!treated;
    if (!this.playing) this.render();
  };

  BrainScan.prototype.setPlaying = function (playing) {
    if (this.reduced) return;
    this.playing = !!playing;
    if (this.playing) this.start();
    else { this.stop(); this.render(); }
  };

  BrainScan.prototype.start = function () {
    if (this.raf || !this.playing) return;
    var self = this;
    this.last = 0;
    /* paint one frame synchronously so the brain is there before the first animation tick */
    this.render();
    function frame(now) {
      if (!self.playing) { self.raf = 0; return; }
      if (!self.last) self.last = now;
      var dt = Math.min(now - self.last, 64);
      self.last = now;
      self.t += dt;
      self.render(now);
      self.raf = requestAnimationFrame(frame);
    }
    this.raf = requestAnimationFrame(frame);
  };

  BrainScan.prototype.stop = function () {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.last = 0;
  };

  BrainScan.prototype.render = function (now) {
    var ctx = this.ctx, c = this.c, W = this.W, H = this.H;
    if (!W || !H) return;
    var t = this.t;
    var progress = (t % CYCLE) / CYCLE;
    var scanY = 902;
    if (!this.reduced) {
      var eased = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      scanY = 118 + eased * 784;
    }
    var complete = this.reduced;
    var idle = complete ? 0 : t;
    var mx = 500, my = 486;

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(this.ox, this.oy);
    ctx.scale(this.scale, this.scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    this.drawField(ctx, c, idle);
    this.drawReticle(ctx, c, idle, scanY, complete);

    var breath = 1 + Math.sin(idle * 0.0011) * 0.005;
    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(breath, breath);
    ctx.translate(-mx, -my);

    /* unscanned brain: quiet bone lines */
    this.drawBrain(ctx, c, 'quiet');

    if (!complete) {
      /* light falling ahead of the beam */
      this.drawScanLight(ctx, c, scanY);
      /* scanned brain: signal lime, clipped to the region already swept */
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, 1000, scanY);
      ctx.clip();
      this.drawBrain(ctx, c, 'lit');
      ctx.restore();
      this.drawBeam(ctx, c, scanY);
    } else {
      this.drawBrain(ctx, c, 'lit');
    }

    if (this.flagged) this.drawFlag(ctx, c, idle);
    else if (this.treated) this.drawTreated(ctx, c, idle);

    ctx.restore();
    ctx.restore();
  };

  BrainScan.prototype.drawField = function (ctx, c) {
    /* dot lattice inside the gantry */
    ctx.fillStyle = c.grid;
    for (var y = 60; y <= 940; y += 44) {
      for (var x = 60; x <= 940; x += 44) {
        var dx = x - 500, dy = y - 492;
        if (dx * dx + dy * dy > 452 * 452) continue;
        ctx.beginPath();
        ctx.arc(x, y, 1.25, 0, TAU);
        ctx.fill();
      }
    }
  };

  BrainScan.prototype.drawReticle = function (ctx, c, t, scanY, complete) {
    var cx = 500, cy = 492;

    /* outer tick ring */
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = c.ringStrong;
    ctx.lineWidth = 1.6;
    for (var i = 0; i < 120; i++) {
      var a = (i / 120) * TAU - Math.PI / 2;
      var major = i % 10 === 0;
      var r1 = major ? 468 : 472;
      var r2 = 483;
      ctx.globalAlpha = major ? 1 : 0.55;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    /* fixed gantry rings */
    ctx.strokeStyle = c.ring;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 452, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 436, 0, TAU); ctx.stroke();

    /* cardinal marks */
    ctx.fillStyle = c.acid;
    [0, 90, 180, 270].forEach(function (deg) {
      var a = (deg * Math.PI) / 180 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 452, Math.sin(a) * 452, 3.4, 0, TAU);
      ctx.fill();
    });

    /* slow rotating dashed ring */
    var rot = complete ? 0 : t * 0.000045;
    ctx.rotate(rot);
    ctx.strokeStyle = c.ringStrong;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([3, 15]);
    ctx.beginPath(); ctx.arc(0, 0, 414, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);

    /* scan-head marker riding the ring as the beam falls */
    ctx.rotate(-rot);
    if (!complete) {
      var idx = Math.round(((scanY - 118) / 784) * 58);
      var ang = (idx / 60) * TAU - Math.PI / 2;
      ctx.strokeStyle = c.acidSoft;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 440, Math.sin(ang) * 440);
      ctx.lineTo(Math.cos(ang) * 462, Math.sin(ang) * 462);
      ctx.stroke();
    }
    ctx.restore();

    /* left ruler */
    ctx.strokeStyle = c.ring;
    ctx.lineWidth = 1.4;
    for (var y = 140; y <= 880; y += 20) {
      var long = (y - 140) % 100 === 0;
      var near = !complete && Math.abs(y - scanY) < 26;
      ctx.strokeStyle = near ? c.acid : c.ring;
      ctx.beginPath();
      ctx.moveTo(62, y);
      ctx.lineTo(long ? 88 : 76, y);
      ctx.stroke();
    }
    if (!complete) {
      ctx.fillStyle = c.acid;
      ctx.beginPath();
      ctx.moveTo(56, scanY);
      ctx.lineTo(43, scanY - 5.5);
      ctx.lineTo(43, scanY + 5.5);
      ctx.closePath();
      ctx.fill();
    }
  };

  BrainScan.prototype.drawBrain = function (ctx, c, mode) {
    var lit = mode === 'lit';
    var outline = lit ? c.acid : c.line;
    var fold = lit ? c.acidSoft : c.lineSoft;
    var fill = lit ? c.acidFill : c.cell;

    /* stem */
    ctx.fillStyle = fill;
    ctx.strokeStyle = outline;
    ctx.lineWidth = lit ? 2.6 : 2;
    ctx.fill(STEM);
    ctx.stroke(STEM);
    ctx.strokeStyle = fold;
    ctx.lineWidth = lit ? 3.2 : 3;
    STEM_LINES.forEach(function (p) { ctx.stroke(p); });

    /* cerebellum */
    ctx.fillStyle = fill;
    ctx.strokeStyle = outline;
    ctx.lineWidth = lit ? 2.6 : 2;
    ctx.fill(CEREBELLUM);
    ctx.stroke(CEREBELLUM);
    ctx.strokeStyle = fold;
    ctx.lineWidth = lit ? 3.4 : 3.2;
    FOLIA.forEach(function (p) { ctx.stroke(p); });

    /* cerebrum */
    ctx.fillStyle = fill;
    ctx.strokeStyle = fold;
    ctx.lineWidth = lit ? 6.2 : 5.6;
    GYRI.forEach(function (p) { ctx.stroke(p); });

    if (lit) {
      ctx.fillStyle = c.acidSoft;
      var density = 0.56 + ((this.week - 20) / 20) * 0.44;
      for (var i = 0; i < DOTS.length; i++) {
        var d = DOTS[i];
        if (d.o > density) continue;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, TAU);
        ctx.fill();
      }
    }

    ctx.strokeStyle = outline;
    ctx.lineWidth = lit ? 2.8 : 2;
    ctx.stroke(CEREBRUM);
  };

  BrainScan.prototype.drawScanLight = function (ctx, c, scanY) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(500, 492, 452, 0, TAU);
    ctx.clip();

    var g = ctx.createLinearGradient(0, scanY - 150, 0, scanY + 8);
    g.addColorStop(0, 'transparent');
    g.addColorStop(0.62, c.acidFaint);
    g.addColorStop(1, c.acidFill);
    ctx.fillStyle = g;
    ctx.fillRect(40, scanY - 150, 920, 158);
    ctx.restore();
  };

  BrainScan.prototype.drawBeam = function (ctx, c, scanY) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(500, 492, 452, 0, TAU);
    ctx.clip();

    var g = ctx.createLinearGradient(60, 0, 940, 0);
    g.addColorStop(0, 'transparent');
    g.addColorStop(0.1, c.acidSoft);
    g.addColorStop(0.5, c.acid);
    g.addColorStop(0.9, c.acidSoft);
    g.addColorStop(1, 'transparent');
    ctx.strokeStyle = g;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(50, scanY);
    ctx.lineTo(950, scanY);
    ctx.stroke();

    var core = ctx.createLinearGradient(250, 0, 750, 0);
    core.addColorStop(0, 'transparent');
    core.addColorStop(0.5, c.beamCore);
    core.addColorStop(1, 'transparent');
    ctx.strokeStyle = core;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(220, scanY);
    ctx.lineTo(780, scanY);
    ctx.stroke();
    ctx.restore();

    /* sweep handles sitting just outside the gantry */
    ctx.fillStyle = c.acid;
    [-1, 1].forEach(function (side) {
      var x = 500 + side * 464;
      ctx.beginPath();
      ctx.moveTo(x, scanY);
      ctx.lineTo(x + side * 11, scanY - 5.5);
      ctx.lineTo(x + side * 11, scanY + 5.5);
      ctx.closePath();
      ctx.fill();
    });
  };

  BrainScan.prototype.drawFlag = function (ctx, c, t) {
    var x = 618, y = 372;
    var pulse = 0.5 + Math.sin(t * 0.0042) * 0.5;
    var r = 42 + pulse * 10;

    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = c.warmFill;
    ctx.fillStyle = c.warmFill;
    ctx.beginPath();
    ctx.arc(0, 0, 84, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = c.warmSoft;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = c.warm;
    ctx.lineWidth = 2.6;
    var s = 50, arm = 17;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (corner) {
      var cx = corner[0] * s, cy = corner[1] * s;
      ctx.beginPath();
      ctx.moveTo(cx - corner[0] * arm, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy - corner[1] * arm);
      ctx.stroke();
    });

    ctx.fillStyle = c.warm;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  /* The flagged region after simulated treatment: amber is replaced by a calm lime check. */
  BrainScan.prototype.drawTreated = function (ctx, c, t) {
    var x = 618, y = 372;
    var pulse = this.reduced ? 0.45 : (t * 0.0018) % 1;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = c.acidFill;
    ctx.beginPath();
    ctx.arc(0, 0, 72, 0, TAU);
    ctx.fill();

    /* slow outward ring to show the region settling down */
    ctx.strokeStyle = c.acidSoft;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.8 * (1 - pulse);
    ctx.beginPath();
    ctx.arc(0, 0, 44 + pulse * 44, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = c.acid;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, TAU);
    ctx.stroke();

    /* check mark */
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-12, 1);
    ctx.lineTo(-3, 10);
    ctx.lineTo(13, -9);
    ctx.stroke();

    ctx.restore();
  };

  window.BrainScan = BrainScan;
})();
