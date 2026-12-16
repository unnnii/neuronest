(function () {
  'use strict';

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function initDeck() {
    var deck = document.querySelector('[data-deck]');
    if (!deck) return;

    var viewport = deck.querySelector('[data-deck-viewport]');
    var slides = Array.prototype.slice.call(deck.querySelectorAll('[data-slide]'));
    if (!viewport || !slides.length) return;

    var prevButton = deck.querySelector('[data-deck-prev]');
    var nextButton = deck.querySelector('[data-deck-next]');
    var counter = deck.querySelector('[data-deck-counter]');
    var total = deck.querySelector('[data-deck-total]');
    var progress = deck.querySelector('[data-deck-progress]');
    var dotsWrap = deck.querySelector('[data-deck-dots]');
    var wide = window.matchMedia('(min-width: 60.001rem)');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    var index = 0;
    var dots = [];

    if (total) total.textContent = pad(slides.length);

    if (dotsWrap) {
      slides.forEach(function (slide, i) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'deck__dot';
        dot.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + (slide.getAttribute('data-title') || ''));
        dot.addEventListener('click', function () { go(i); });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function sync() {
      if (counter) counter.textContent = pad(index + 1);
      if (progress) progress.style.width = ((index + 1) / slides.length) * 100 + '%';
      dots.forEach(function (dot, i) {
        dot.setAttribute('aria-current', i === index ? 'true' : 'false');
      });
      if (prevButton) prevButton.disabled = index === 0;
      if (nextButton) nextButton.disabled = index === slides.length - 1;
    }

    function go(next, instant) {
      index = Math.max(0, Math.min(slides.length - 1, next));
      var behavior = instant || still.matches ? 'auto' : 'smooth';
      if (wide.matches) {
        viewport.scrollTo({ left: index * viewport.clientWidth, behavior: behavior });
      } else {
        slides[index].scrollIntoView({ behavior: behavior, block: 'start' });
      }
      sync();
    }

    if (prevButton) prevButton.addEventListener('click', function () { go(index - 1); });
    if (nextButton) nextButton.addEventListener('click', function () { go(index + 1); });

    deck.addEventListener('click', function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (!link) return;
      var target = document.getElementById(link.getAttribute('href').slice(1));
      var found = slides.indexOf(target);
      if (found < 0) return;
      event.preventDefault();
      go(found);
    });

    document.addEventListener('keydown', function (event) {
      if (!wide.matches || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      var target = event.target;
      var tag = (target && target.tagName ? target.tagName : '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (target && target.isContentEditable) return;

      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        go(index + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        go(index - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        go(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        go(slides.length - 1);
      }
    });

    var frame = 0;
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting || entry.intersectionRatio === 0) return;
          var found = slides.indexOf(entry.target);
          if (found >= 0 && found !== index) {
            index = found;
            sync();
          }
        });
      }, { rootMargin: '-45% 0px -45% 0px', threshold: 0.01 });
      slides.forEach(function (slide) { observer.observe(slide); });
    } else {
      viewport.addEventListener('scroll', function () {
        if (frame) return;
        frame = window.requestAnimationFrame(function () {
          frame = 0;
          var current = wide.matches
            ? Math.round(viewport.scrollLeft / Math.max(1, viewport.clientWidth))
            : Math.round((window.scrollY + window.innerHeight * 0.5) / Math.max(1, window.innerHeight));
          if (current !== index) {
            index = Math.max(0, Math.min(slides.length - 1, current));
            sync();
          }
        });
      }, { passive: true });
    }

    function jumped(event) {
      if (event.matches) go(index, true);
      else sync();
    }
    if (wide.addEventListener) wide.addEventListener('change', jumped);
    else if (wide.addListener) wide.addListener(jumped);

    var hashIndex = slides.findIndex(function (slide) {
      return slide.id && '#' + slide.id === window.location.hash;
    });
    go(hashIndex > 0 ? hashIndex : 0, true);
  }

  initDeck();
})();
