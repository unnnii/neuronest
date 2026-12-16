(function () {
  'use strict';

  function initMenu() {
    var header = document.querySelector('.site-header');
    var toggle = header && header.querySelector('.menu-toggle');
    var panel = document.getElementById('mobile-nav');
    if (!header || !toggle || !panel) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      header.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    panel.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) {
        setOpen(false);
      }
    });

    var desktop = window.matchMedia('(min-width: 60.063rem)');
    var onChange = function (event) { if (event.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach(function (root) {
      var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
      var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
      if (!tabs.length) return;

      function select(tab, moveFocus) {
        tabs.forEach(function (item) {
          var active = item === tab;
          item.setAttribute('aria-selected', String(active));
          item.tabIndex = active ? 0 : -1;
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.id !== tab.getAttribute('aria-controls');
        });
        if (moveFocus) tab.focus();
      }

      tabs.forEach(function (tab, index) {
        tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
        tab.addEventListener('click', function () { select(tab, false); });
        tab.addEventListener('keydown', function (event) {
          var next = null;
          if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = tabs[(index + 1) % tabs.length];
          else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = tabs[(index - 1 + tabs.length) % tabs.length];
          else if (event.key === 'Home') next = tabs[0];
          else if (event.key === 'End') next = tabs[tabs.length - 1];
          if (next) {
            event.preventDefault();
            select(next, true);
          }
        });
      });

      var initial = tabs.find(function (tab) { return tab.getAttribute('aria-selected') === 'true'; }) || tabs[0];
      select(initial, false);
    });
  }

  function initScans() {
    if (typeof window.BrainScan !== 'function') return;
    document.querySelectorAll('[data-scan-stage]').forEach(function (stage) {
      var canvas = stage.querySelector('[data-scan-canvas]');
      if (!canvas) return;
      var week = parseInt(stage.getAttribute('data-week') || '24', 10);
      var scan = new window.BrainScan(canvas, {
        week: isNaN(week) ? 24 : week,
        flagged: stage.getAttribute('data-flagged') === 'true'
      });
      stage._scan = scan;

      var toggle = stage.querySelector('[data-scan-toggle]');
      if (toggle) {
        if (scan.reduced) {
          toggle.hidden = true;
        } else {
          toggle.addEventListener('click', function () {
            scan.setPlaying(!scan.playing);
            toggle.textContent = scan.playing ? 'Pause scan' : 'Resume scan';
          });
        }
      }
    });
  }

  function initYear() {
    var year = String(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach(function (node) { node.textContent = year; });
  }

  initMenu();
  initTabs();
  initScans();
  initYear();
})();
