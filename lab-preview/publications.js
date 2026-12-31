// Lists papers.js by year, in the format of the publication list on marcwong.github.io.
{
const $=i=>document.getElementById(i), zh=()=>document.documentElement.lang==='zh';
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const two=(en,cn)=>`<span data-l="en">${en}</span><span data-l="zh">${cn}</span>`;
const colour=s=>esc(s)
  .replace(/^(@\w+)\{([^,]+),/,'<span class="bib-type">$1</span>{<span class="bib-key">$2</span>,')
  .replace(/^(\s+)([\w-]+)(\s*=\s*)(.+?)(,?)$/gm,'$1<span class="bib-field">$2</span>$3<span class="bib-value">$4</span>$5');
const scholar='https://scholar.google.com/citations?user=X8je0QsAAAAJ';

const item=(p,i)=>`<article class="pub">
  <div class="pub-side">
    <span class="pub-venue">${esc(p.venue)}</span>
    <button type="button" class="pub-pic" data-i="${i}"><img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy"></button>
  </div>
  <div>
    <h3><a href="${esc(p.link)}">${esc(p.title)}</a></h3>
    <p class="pub-by">${esc(p.authors).replace(/(^|, )(Y\. Wang§?\*?)(?=,|$)/,'$1<b>$2</b>')}</p>
    <div class="pub-do">
      <button type="button" class="chip" aria-expanded="false" aria-controls="bib-${i}">Bib <svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>
      <a class="chip" href="${esc(p.pdf)}">PDF</a>
      <a class="chip" href="${esc(p.link)}">${two('Website','主页')}</a>
      ${p.citations>10?`<a class="pub-cites" href="${scholar}">${two('Cited by '+p.citations,'被引 '+p.citations)}</a>`:''}
    </div>
    <div class="bib" id="bib-${i}" hidden>
      <div class="bib-tools"><span role="status"></span><button type="button" class="chip copy">${two('Copy','复制')}</button></div>
      <pre><code>${colour(p.bibtex)}</code></pre>
    </div>
  </div>
</article>`;
const years=[...new Set(papers.map(p=>p.year))].sort((a,b)=>b-a);
$('list').innerHTML=years.map(y=>`<section class="year" id="y${y}"><h2>${y}</h2><div>${papers.map((p,i)=>p.year===y?item(p,i):'').join('')}</div></section>`).join('');

// BibTeX panels
document.querySelectorAll('.pub').forEach(el=>{
  const toggle=el.querySelector('[aria-controls]'), panel=el.querySelector('.bib'), copy=el.querySelector('.copy'), status=el.querySelector('[role=status]');
  const text=panel.querySelector('code').textContent;let timer;
  toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',!panel.hidden)};
  const report=ok=>{clearTimeout(timer);status.textContent=ok?(zh()?'已复制':'Copied'):(zh()?'复制失败，请手动选择':'Copy failed, select the text instead');timer=setTimeout(()=>{status.textContent=''},2500)};
  copy.onclick=()=>Promise.resolve().then(()=>navigator.clipboard.writeText(text)).then(()=>report(true),()=>report(false));
});

// Larger images, with previous and next
const box=$('viewer'), order=[...document.querySelectorAll('.pub-pic')];let at=0;
function show(n){at=(n+order.length)%order.length;const p=papers[order[at].dataset.i];$('large').src=p.image;$('large').alt=p.title;$('caption').textContent=p.title;if(!box.open)box.showModal()}
order.forEach((b,n)=>{b.onclick=()=>show(n)});
$('prev').onclick=()=>show(at-1);$('next').onclick=()=>show(at+1);$('close').onclick=()=>box.close();
box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)});
if(!('closedBy' in HTMLDialogElement.prototype))box.addEventListener('click',e=>{if(e.target===box)box.close()});

document.addEventListener('lang',()=>{
  order.forEach(b=>b.setAttribute('aria-label',(zh()?'查看大图：':'View larger image: ')+papers[b.dataset.i].title));
  $('close').setAttribute('aria-label',zh()?'关闭':'Close');$('prev').setAttribute('aria-label',zh()?'上一张':'Previous image');$('next').setAttribute('aria-label',zh()?'下一张':'Next image');
});
}
