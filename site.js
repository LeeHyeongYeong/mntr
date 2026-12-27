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
