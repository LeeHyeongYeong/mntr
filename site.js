(function(){
  var filters = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var rows = Array.prototype.slice.call(document.querySelectorAll('.hub-row'));
  var find=document.getElementById('find');
  function search(){document.querySelector(".hub").scrollTop=0;var q=find.value.trim().toLowerCase(),cat=document.querySelector('.filter.is-active').dataset.filter,n=0;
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
function draft(){return `[MNTR 문의] ${val('kind')} · ${val('company')||val('person')}\n담당자: ${val('person')}\n회신: ${val('reply')}\n\n${val('idea')}`}
by('idea').oninput=()=>by('idea').setCustomValidity(val('idea')?'':'제안 내용을 입력해 주세요.');
form.addEventListener('submit',e=>{e.preventDefault();const [title,...lines]=draft().split('\n');const url='mailto:ddd2448@gmail.com?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(lines.join('\r\n'));if(url.length>1900){status.textContent='긴 제안은 메일 앱에서 잘릴 수 있습니다. 제안 내용을 복사해 직접 보내주세요.';return}status.textContent='메일 앱에서 보내기를 눌러 주세요. 앱이 열리지 않으면 제안 내용을 복사해 주세요.';location.href=url});
by('copy').onclick=async()=>{if(!form.reportValidity())return;try{await navigator.clipboard.writeText(draft());status.textContent='복사했습니다. 이메일에 붙여넣고 보내주세요.'}catch{status.textContent='아래 내용을 선택해 복사해 주세요.';const box=document.createElement('textarea');box.readOnly=true;box.value=draft();status.append(box);box.select()}}})();

(()=>{
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],stage=$('.stage'),obj=$('#object'),pref=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
let frame=0;function reset(){cancelAnimationFrame(frame);obj.style.transform=''}
stage.addEventListener('pointermove',e=>{if(pref.matches||!fine.matches||e.pointerType==='touch')return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;obj.style.transform=`rotateY(${x*32}deg) rotateX(${-y*26}deg) rotateZ(${x*7}deg) translate3d(${x*12}px,${y*10}px,0)`})});stage.addEventListener('pointerleave',reset);pref.addEventListener('change',reset);
const tones=all('.tones button');tones.forEach((b,i)=>b.onclick=()=>{tones.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));stage.dataset.finish=i;$('#material').textContent=['01 / CHROME','02 / GRAPHITE','03 / AURORA'][i]});
const rail=$('.rail');all('.railnav button').forEach((b,i)=>b.onclick=()=>{const step=rail.firstElementChild.offsetWidth+16;const max=rail.scrollWidth-rail.clientWidth;rail.scrollTo({left:i?(rail.scrollLeft>=max-3?0:rail.scrollLeft+step):(rail.scrollLeft<3?max:rail.scrollLeft-step),behavior:pref.matches?'instant':'smooth'})});
all('[data-service],[data-project]').forEach(a=>a.onclick=()=>{const idea=$('#idea');$('#kind').selectedIndex=Number(a.dataset.service??1);if(!idea.value||idea.value===idea.dataset.auto){idea.value=a.dataset.project?`${a.dataset.project}와 비슷한 게임 제작을 문의합니다. `:'';idea.dataset.auto=idea.value;idea.setCustomValidity('')}});
$('#copyMail').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText($('.email').textContent);b.textContent='복사 완료'}catch{const r=document.createRange();r.selectNodeContents($('.email'));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='선택한 주소를 복사하세요'}};
})();