/* MNTR site interactions — 2026-12-27 */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  // Header background once scrolled
  var head = document.querySelector('.site-head');
  function onScroll() { if (head) head.classList.toggle('scrolled', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Reveal on scroll
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Link hub filter
  var filters = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var rows = Array.prototype.slice.call(document.querySelectorAll('.hub-row'));
  var find=document.getElementById('find');
  function search(){var q=find.value.trim().toLowerCase(),cat=document.querySelector('.filter.is-active').dataset.filter,n=0;
    rows.forEach(function(row){var hit=(cat==='all'||row.dataset.p===cat)&&row.textContent.toLowerCase().includes(q);row.classList.toggle('is-hidden',!hit);if(hit)n++});document.getElementById('empty').hidden=!!n;}
  find.addEventListener('input',search);
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      search();
    });
  });

  // Footer year
  var yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());
})();

(()=>{const by=id=>document.getElementById(id), form=by('partner'), status=by('result'), val=id=>by(id).value.trim();
function draft(){return `[MNTR 제휴] ${val('kind')} · ${val('company')||val('person')}\n담당자: ${val('person')}\n회신: ${val('reply')}\n\n${val('idea')}`}
by('idea').oninput=()=>by('idea').setCustomValidity(val('idea')?'':'제안 내용을 입력해 주세요.');
form.addEventListener('submit',e=>{e.preventDefault();const [title,...lines]=draft().split('\n');const url='mailto:ddd2448@gmail.com?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(lines.join('\r\n'));if(url.length>1900){status.textContent='긴 제안은 메일 앱에서 잘릴 수 있습니다. 제안 내용을 복사해 직접 보내주세요.';return}status.textContent='메일 앱에서 보내기를 눌러 주세요. 앱이 열리지 않으면 제안 내용을 복사해 주세요.';location.href=url});
by('copy').onclick=async()=>{if(!form.reportValidity())return;try{await navigator.clipboard.writeText(draft());status.textContent='복사했습니다. 이메일에 붙여넣고 보내주세요.'}catch{status.textContent='아래 내용을 선택해 복사해 주세요.';const box=document.createElement('textarea');box.readOnly=true;box.value=draft();status.append(box);box.select()}}})();

/* SayTone app screen carousel — 2026-12-28 */
(function () {
  var roots = Array.prototype.slice.call(document.querySelectorAll('[data-tone-carousel]'));
  if (!roots.length) return;
  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  roots.forEach(function (root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-tone-slide]'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('.tone-dot'));
    var prev = root.querySelector('.tone-prev');
    var next = root.querySelector('.tone-next');
    var pauseBtn = root.querySelector('.tone-pause');
    var stage = root.querySelector('.tone-stage');
    var numEl = root.querySelector('.tone-num');
    var labelEl = root.querySelector('.tone-label');
    if (slides.length < 2 || !stage) return;

    var index = 0, timer = null, userPaused = false, hovering = false, focused = false, inView = true, pageVisible = !document.hidden;
    var DELAY = 4500;

    function isReduced() { return !!(reduceQuery && reduceQuery.matches); }
    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function render() {
      var n = slides.length;
      slides.forEach(function (slide, i) {
        var d = i - index;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        var abs = Math.abs(d);
        var x = d === 0 ? 0 : (d === 1 ? 56 : d === -1 ? -56 : d === 2 ? 98 : -98);
        var rot = d === 0 ? -2 : d === 1 ? 5 : d === -1 ? -7 : d === 2 ? 9 : -10;
        var sc = d === 0 ? 1 : abs === 1 ? 0.8 : 0.64;
        slide.style.transform = 'translate(-50%,-50%) translateX(' + x + '%) rotate(' + rot + 'deg) scale(' + sc + ')';
        slide.style.opacity = abs === 0 ? 1 : abs === 1 ? 0.5 : 0.16;
        slide.style.zIndex = String(10 - abs);
        slide.style.pointerEvents = abs === 0 ? 'auto' : 'none';
        var active = i === index;
        slide.classList.toggle('is-active', active);
        if (active) slide.removeAttribute('aria-hidden'); else slide.setAttribute('aria-hidden', 'true');
      });
      dots.forEach(function (dot, i) {
        var active = i === index;
        dot.classList.toggle('is-active', active);
        if (active) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current');
      });
      var label = slides[index].getAttribute('data-tone-label') || '';
      if (numEl) numEl.textContent = pad(index + 1) + ' / ' + pad(n);
      if (labelEl) labelEl.textContent = label;
    }

    function canRun() {
      return !isReduced() && !userPaused && !hovering && !focused && inView && pageVisible;
    }
    function clear() { if (timer) { clearTimeout(timer); timer = null; } }
    function schedule() {
      clear();
      if (canRun()) {
        timer = setTimeout(function () { timer = null; index = (index + 1) % slides.length; render(); schedule(); }, DELAY);
      }
    }
    function go(n, manual) {
      index = (n % slides.length + slides.length) % slides.length;
      render();
      if (manual) schedule();
    }

    if (prev) prev.addEventListener('click', function () { go(index - 1, true); });
    if (next) next.addEventListener('click', function () { go(index + 1, true); });
    dots.forEach(function (dot, i) { dot.addEventListener('click', function () { go(i, true); }); });

    if (pauseBtn) {
      pauseBtn.addEventListener('click', function () {
        userPaused = !userPaused;
        pauseBtn.classList.toggle('is-paused', userPaused);
        pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
        pauseBtn.setAttribute('aria-label', userPaused ? '자동 넘김 다시 시작' : '자동 넘김 일시정지');
        schedule();
      });
    }

    var lastPointerTime = 0;
    root.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
    root.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hovering = false; schedule(); } });
    root.addEventListener('pointerdown', function () { lastPointerTime = Date.now(); }, true);
    root.addEventListener('focusin', function () {
      if (Date.now() - lastPointerTime < 800) return;
      focused = true; schedule();
    });
    root.addEventListener('focusout', function (e) {
      if (!e.relatedTarget || !root.contains(e.relatedTarget)) { focused = false; schedule(); }
    });

    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1, true); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1, true); }
    });

    var startX = 0, startY = 0, dragging = false;
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest('.tone-nav')) return;
      startX = e.clientX; startY = e.clientY; dragging = true;
      if (stage.setPointerCapture) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    stage.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1), true);
    });
    stage.addEventListener('pointercancel', function () { dragging = false; });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { inView = entry.isIntersecting; schedule(); });
      }, { threshold: 0.1 });
      io.observe(root);
    }
    document.addEventListener('visibilitychange', function () { pageVisible = !document.hidden; schedule(); });

    function onReduceChange() {
      if (pauseBtn) pauseBtn.hidden = isReduced();
      schedule();
    }
    if (reduceQuery) {
      if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', onReduceChange);
      else if (reduceQuery.addListener) reduceQuery.addListener(onReduceChange);
    }
    if (pauseBtn) pauseBtn.hidden = isReduced();

    render();
    schedule();
  });
})();

/* Hero game video — 2026-12-28 */
(function () {
  var root = document.querySelector('[data-hero-game]');
  if (!root) return;
  var video = root.querySelector('[data-hero-video]');
  var toggle = root.querySelector('[data-hero-toggle]');
  if (!video) return;
  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var userPaused = false, inView = true, pageVisible = !document.hidden;

  function isReduced() { return !!(reduceQuery && reduceQuery.matches); }
  function setPaused(paused) {
    root.classList.toggle('is-paused', paused);
    if (toggle) toggle.setAttribute('aria-label', paused ? '영상 재생' : '영상 일시정지');
  }
  function canAutoPlay() { return !isReduced() && !userPaused && inView && pageVisible; }
  function playVideo() {
    if (!video.paused) return;
    var promise = video.play();
    if (promise && typeof promise.catch === 'function') promise.catch(function () { setPaused(true); });
  }
  function pauseVideo() {
    if (!video.paused) video.pause();
    setPaused(true);
  }
  function syncPlayback() {
    if (canAutoPlay()) playVideo();
    else pauseVideo();
  }

  video.muted = true;
  video.addEventListener('play', function () { setPaused(false); });
  video.addEventListener('playing', function () { setPaused(false); });
  video.addEventListener('pause', function () { setPaused(true); });
  video.addEventListener('ended', function () { setPaused(true); });

  if (toggle) toggle.addEventListener('click', function () {
    if (video.paused) {
      userPaused = false;
      playVideo();
    } else {
      userPaused = true;
      pauseVideo();
    }
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { inView = entry.isIntersecting; syncPlayback(); });
    }, { threshold: 0.15 }).observe(root);
  }
  document.addEventListener('visibilitychange', function () { pageVisible = !document.hidden; syncPlayback(); });

  function onMotionChange() {
    if (isReduced()) {
      video.autoplay = false;
      video.removeAttribute('autoplay');
      pauseVideo();
    } else {
      syncPlayback();
    }
  }
  if (reduceQuery) {
    if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', onMotionChange);
    else if (reduceQuery.addListener) reduceQuery.addListener(onMotionChange);
  }

  if (isReduced()) onMotionChange();
  else syncPlayback();
})();
