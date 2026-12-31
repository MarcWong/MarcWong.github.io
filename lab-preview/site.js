// Language switch, shared by every page. Pages with their own text listen for "lang".
{
const root=document.documentElement, button=document.getElementById('lang');
function setLang(l){
  root.lang=l;button.textContent=l==='zh'?'EN':'中文';button.setAttribute('aria-label',l==='zh'?'Switch to English':'切换到中文');
  document.dispatchEvent(new Event('lang'));
  try{localStorage.setItem('aal-lang',l)}catch(e){}
}
button.onclick=()=>setLang(root.lang==='zh'?'en':'zh');
let saved='en';try{saved=localStorage.getItem('aal-lang')||'en'}catch(e){}
setLang(saved);
}
