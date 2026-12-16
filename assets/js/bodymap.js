(function () {
  'use strict';

  var root = document.querySelector('[data-bodymap]');
  if (!root) return;

  var figure = root.querySelector('[data-bm-figure]');
  var rail = root.querySelector('.bm-rail');
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-bm-go]'));
  var steps = Array.prototype.slice.call(root.querySelectorAll('[data-bm-step]'));
  var stageLabel = root.querySelector('[data-bm-stage-label]');
  var playButton = root.querySelector('[data-bm-play]');
  var playLabel = root.querySelector('[data-bm-play-label]');
  var names = {
    survey: 'Survey',
    deploy: 'Deploy',
    cross: 'Cross',
    repair: 'Repair',
    confirm: 'Confirm',
    dissolve: 'Dissolve'
  };
  var order = tabs.map(function (tab) {
    return tab.getAttribute('data-bm-go');
  });
  var active = 0;
  var timer = null;

  function stopPlay() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
    if (!playButton) return;
    playButton.setAttribute('aria-pressed', 'false');
    if (playLabel) playLabel.textContent = 'Play the sequence';
  }

  function setActive(index, options) {
    options = options || {};
    active = ((index % order.length) + order.length) % order.length;

    tabs.forEach(function (tab, i) {
      var on = i === active;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
    });

    steps.forEach(function (step, i) {
      if (i === active) step.removeAttribute('hidden');
      else step.setAttribute('hidden', '');
    });

    figure.setAttribute('data-active', order[active]);
    if (stageLabel) stageLabel.textContent = names[order[active]] || '';

    if (options.focus) tabs[active].focus();

    if (!options.silentHash && window.history.replaceState) {
      window.history.replaceState(null, '', '#' + order[active]);
    }

    syncBots();
  }

  function startPlay() {
    stopPlay();
    if (active === order.length - 1) setActive(0);
    playButton.setAttribute('aria-pressed', 'true');
    if (playLabel) playLabel.textContent = 'Pause';
    timer = window.setInterval(function () {
      if (active >= order.length - 1) {
        stopPlay();
        return;
      }
      setActive(active + 1);
    }, 6000);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      stopPlay();
      setActive(i);
    });
  });

  if (playButton) {
    playButton.addEventListener('click', function () {
      if (timer) stopPlay();
      else startPlay();
    });
  }

  if (rail) {
    rail.addEventListener('keydown', function (event) {
      var current = tabs.indexOf(document.activeElement);
      if (current < 0) return;
      var next = null;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = (current + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = (current - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        next = 0;
      } else if (event.key === 'End') {
        next = tabs.length - 1;
      }

      if (next === null) return;
      event.preventDefault();
      stopPlay();
      setActive(next, { focus: true });
    });
  }

  /* nanobots along the guidance path */
  var guide = root.querySelector('[data-bm-path]');
  var botsGroup = root.querySelector('[data-bm-bots]');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var flowing = ['deploy', 'cross', 'repair'];
  var spans = { deploy: 0.3, cross: 0.8, repair: 1 };
  var bots = [];
  var raf = null;
  var elapsed = 0;
  var last = 0;
  var onScreen = true;

  function placeBots(time) {
    if (!guide) return;
    var total = guide.getTotalLength();
    var span = spans[figure.getAttribute('data-active')] || 1;
    bots.forEach(function (bot) {
      var progress = (bot.offset * span + time * 0.045) % span;
      var point = guide.getPointAtLength(progress * total);
      bot.dot.setAttribute('cx', point.x);
      bot.dot.setAttribute('cy', point.y);
      bot.halo.setAttribute('cx', point.x);
      bot.halo.setAttribute('cy', point.y);
    });
  }

  function shouldRun() {
    return !reduceMotion.matches &&
      onScreen &&
      !document.hidden &&
      flowing.indexOf(figure.getAttribute('data-active')) > -1;
  }

  function loop(now) {
    raf = null;
    if (!shouldRun()) return;
    if (!last) last = now;
    elapsed += (now - last) / 1000;
    last = now;
    placeBots(elapsed);
    raf = window.requestAnimationFrame(loop);
  }

  function syncBots() {
    if (!guide || !bots.length) return;
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = null;
    }
    last = 0;
    if (shouldRun()) {
      raf = window.requestAnimationFrame(loop);
    } else if (reduceMotion.matches) {
      placeBots(0);
    }
  }

  function buildBots() {
    if (!guide || !botsGroup) return;
    var ns = 'http://www.w3.org/2000/svg';
    var count = 10;

    for (var i = 0; i < count; i++) {
      var halo = document.createElementNS(ns, 'circle');
      halo.setAttribute('class', 'bm-bot-halo');
      halo.setAttribute('r', '5');

      var dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('class', 'bm-bot');
      dot.setAttribute('r', '2.2');

      botsGroup.appendChild(halo);
      botsGroup.appendChild(dot);
      bots.push({ halo: halo, dot: dot, offset: i / count });
    }

    placeBots(0);
  }

  buildBots();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      syncBots();
    }, { threshold: 0.05 }).observe(figure);
  }

  document.addEventListener('visibilitychange', syncBots);

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', syncBots);
  }

  var initial = order.indexOf(window.location.hash.slice(1));
  setActive(initial > 0 ? initial : 0, { silentHash: true });

  window.addEventListener('hashchange', function () {
    var found = order.indexOf(window.location.hash.slice(1));
    if (found > -1 && found !== active) {
      stopPlay();
      setActive(found, { silentHash: true });
    }
  });
})();
