/* Full viewport video -> inset half-height frame. Reverses when scrolling back. */
(function () {
  'use strict';
  var hero = document.querySelector('.hero');
  var stage = document.querySelector('.hero__stage');
  var row = document.querySelector('.hero__row');
  var video = hero && hero.querySelector('video');
  var page = document.querySelector('.page');
  if (!hero || !stage || !row || !page) return;

  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var startHeight, finalHeight, headerHeight, contentGap, sideInset;
  var travel = 0, stageTop = 0, frame = null;
  var clamp = function (n) { return Math.max(0, Math.min(1, n)); };

  function update() {
    frame = null;
    var linear = motion.matches ? 1 : clamp((window.scrollY - stageTop) / travel);
    var progress = linear * linear * (3 - 2 * linear);
    var copy = clamp((progress - .35) / .65);
    // Open the top gutter only after the video's gradient matches the page.
    var topInset = clamp((progress - .7) / .3);
    topInset = topInset * topInset * (3 - 2 * topInset);
    var scrim = .55 + .45 * clamp(progress / .7);
    var mediaTop = headerHeight * topInset;
    var mediaBottom = startHeight + (finalHeight + headerHeight - startHeight) * progress;
    hero.style.setProperty('--hero-progress', progress.toFixed(4));
    hero.style.setProperty('--hero-inset', (sideInset * progress).toFixed(3) + 'px');
    hero.style.setProperty('--hero-top', mediaTop.toFixed(3) + 'px');
    hero.style.setProperty('--hero-media-h', (mediaBottom - mediaTop).toFixed(3) + 'px');
    hero.style.setProperty('--hero-row-top', (mediaBottom + contentGap).toFixed(3) + 'px');
    hero.style.setProperty('--hero-copy-opacity', copy.toFixed(4));
    hero.style.setProperty('--hero-copy-shift', (24 * (1 - copy)).toFixed(3) + 'px');
    hero.style.setProperty('--hero-scrim-opacity', scrim.toFixed(3));
    hero.style.setProperty('--hero-scrim-fade', (startHeight * .24 * (1 - progress)).toFixed(3) + 'px');
    var ink = Math.round(255 + (147 - 255) * progress);
    hero.style.setProperty('--hero-nav-ink', 'rgb(' + ink + ',' + ink + ',' + ink + ')');
    hero.style.setProperty('--hero-action-ink', 'rgb(255,' + Math.round(255 - 135 * progress) + ',' + Math.round(255 - 254 * progress) + ')');
    hero.classList.toggle('is-copy-visible', copy > .01);
    row.setAttribute('aria-hidden', copy > .01 ? 'false' : 'true');
    row.inert = copy <= .01;
  }

  function measure() {
    var nav = hero.querySelector('.nav');
    headerHeight = nav.offsetHeight;
    sideInset = nav.querySelector(".nav__logo").getBoundingClientRect().left - hero.getBoundingClientRect().left;
    contentGap = parseFloat(getComputedStyle(row).columnGap);
    startHeight = window.innerHeight;
    var narrow = hero.clientWidth <= 800;
    finalHeight = narrow ? Math.min(startHeight * .48, page.clientWidth * .72) : Math.min(520, startHeight * .56);
    travel = motion.matches ? 0 : startHeight * (narrow ? .6 : .8);
    stageTop = stage.getBoundingClientRect().top + window.scrollY;
    hero.style.setProperty('--hero-viewport-h', startHeight + 'px');
    hero.style.setProperty('--hero-travel', travel + 'px');
    hero.style.setProperty('--hero-content-h', (headerHeight + finalHeight + contentGap + row.offsetHeight + contentGap) + 'px');
    document.documentElement.classList.toggle('no-motion-hero', motion.matches);
    if (motion.matches && video) video.pause();
    update();
  }

  window.addEventListener('scroll', function () {
    if (frame === null) frame = window.requestAnimationFrame(update);
  }, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('orientationchange', measure);
  window.addEventListener('pageshow', measure);
  window.addEventListener('load', measure);
  motion.addEventListener('change', function () {
    measure();
    if (!motion.matches && video) video.play().catch(function () {});
  });
  if (document.fonts) document.fonts.ready.then(measure);
  document.querySelector('.hero__scroll').addEventListener('click', function (event) {
    event.preventDefault();
    window.scrollTo({ top: stageTop + travel, behavior: motion.matches ? 'instant' : 'smooth' });
  });
  measure();
})();
