/* Shared by every case study in work/. Moved here from each page in December 2026; each page used to carry its own copy.
   1. Live preview picker (#ver): opens the chosen version in the frame. Pages with their own picker keep it inline.
   2. Light and dark theme: a saved choice, else the system setting.
   3. Language: menu labels, translated alt text, the page language, and the visitor's saved or system language.
   Hooks a page can set before this file: demoRefresh() and solarRefresh() run after a language change;
   CASE_TITLE gives the document title per language. */

/* ===== 1. Live preview picker ===== */
(function () {
  var sel = document.getElementById('ver');
  /* pages with their own picker set demoRefresh before this file loads */
  if (!sel || window.demoRefresh) return;
  var link = document.getElementById('openLink');
  var box = document.getElementById('previewBox');
  var TXT = {
    en: { open: 'Open ↗', live: 'Live preview · {v}' },
    zh: { open: '打开 ↗', live: '实时预览 · {v}' },
    tw: { open: '開啟 ↗', live: '即時預覽 · {v}' },
    ja: { open: '開く ↗', live: 'ライブプレビュー · {v}' },
    fr: { open: 'Ouvrir ↗', live: 'Aperçu en direct · {v}' },
    de: { open: 'Öffnen ↗', live: 'Live-Vorschau · {v}' }
  };
  function lang() { var l = document.documentElement.getAttribute('lang'); return l === 'zh-Hans' ? 'zh' : l === 'zh-Hant' ? 'tw' : TXT[l] ? l : 'en'; }
  function render(load) {
    var o = sel.options[sel.selectedIndex], t = TXT[lang()];
    link.href = sel.value; link.textContent = t.open;
    box.querySelector('.preview-label').textContent = t.live.replace('{v}', o.textContent);
    if (load) box.querySelector('iframe').src = sel.value;
  }
  sel.addEventListener('change', function () { render(true); });
  window.demoRefresh = function () { render(false); };
})();

/* ===== 2. Theme ===== */
(function(){
  var root=document.documentElement;var btn=document.getElementById('themeToggle');var KEY='siteTheme';
  function apply(t,save){root.setAttribute('data-theme',t);if(btn)btn.textContent=t==='dark'?'\u2600':'\u263E';if(save)try{localStorage.setItem(KEY,t);}catch(_){}}
  var s;try{s=localStorage.getItem(KEY);}catch(_){}
  if(s){apply(s);}else if(window.matchMedia&&window.matchMedia('(prefers-color-scheme:dark)').matches){apply('dark');}
  if(btn)btn.addEventListener('click',function(){apply(root.getAttribute('data-theme')==='dark'?'light':'dark',1);});
  try{window.matchMedia('(prefers-color-scheme:dark)').addEventListener('change',function(e){if(!localStorage.getItem(KEY))apply(e.matches?'dark':'light');});}catch(_){}
})();

/* ===== 3. Language ===== */
var T={en:{'work.back':'\u2190 All work','nav.work':'Work','nav.music':'Beyond design','nav.about':'About','nav.contact':'Contact','nav.resume':'Resume'},'zh-CN':{'work.back':'\u2190 \u5168\u90e8\u4f5c\u54c1','nav.work':'\u4f5c\u54c1','nav.music':'\u8bbe\u8ba1\u4e4b\u5916','nav.about':'\u5173\u4e8e','nav.contact':'\u8054\u7cfb','nav.resume':'\u7b80\u5386'},'zh-TW':{'work.back':'\u2190 \u5168\u90e8\u4f5c\u54c1','nav.work':'\u4f5c\u54c1','nav.music':'\u8a2d\u8a08\u4e4b\u5916','nav.about':'\u95dc\u65bc','nav.contact':'\u806f\u7d61','nav.resume':'\u5c65\u6b77'},ja:{'work.back':'\u2190 \u3059\u3079\u3066\u306e\u4f5c\u54c1','nav.work':'\u4f5c\u54c1','nav.music':'\u30c7\u30b6\u30a4\u30f3\u306e\u5916','nav.about':'\u7d39\u4ecb','nav.contact':'\u9023\u7d61','nav.resume':'\u5c65\u6b74\u66f8'},fr:{'work.back':'\u2190 Tous les travaux','nav.work':'Travaux','nav.music':'Hors design','nav.about':'\u00c0 propos','nav.contact':'Contact','nav.resume':'CV'},de:{'work.back':'← Alle Arbeiten','nav.work':'Arbeiten','nav.music':'Jenseits des Designs','nav.about':'Über mich','nav.contact':'Kontakt','nav.resume':'Lebenslauf'}};
/* the skip link speaks the page language too, with the homepage's words (site.js COMMON 'skip'), December 2026 */
T.en.skip='Skip to content';T['zh-CN'].skip='\u8df3\u5230\u6b63\u6587';T['zh-TW'].skip='\u8df3\u5230\u6b63\u6587';T.ja.skip='\u672c\u6587\u3078\u79fb\u52d5';T.fr.skip='Aller au contenu';T.de.skip='Zum Inhalt springen';
function applyLang(l){
  var d=T[l]||T.en;
  document.querySelectorAll('[data-i18n]').forEach(function(el){var k=el.getAttribute('data-i18n');if(d[k]!=null)el.textContent=d[k];else if(T.en[k]!=null)el.textContent=T.en[k];});
  /* in assets/lang.js since December 2026:
  document.querySelectorAll('.lang-sel').forEach(function(s){s.value=l;});
  /* long-form copy follows the root lang: each language has its own blocks * /
  document.documentElement.setAttribute('lang',l==='zh-CN'?'zh-Hans':l==='zh-TW'?'zh-Hant':l); */
  if(window.CASE_TITLE)document.title=CASE_TITLE[l]||CASE_TITLE.en;
  var ak={'zh-CN':'zh','zh-TW':'tw',ja:'ja',fr:'fr',de:'de'}[l];
  document.querySelectorAll('[data-alt-zh]').forEach(function(el){var a=el.tagName==='IMG'?'alt':'aria-label';if(!el.hasAttribute('data-alt-en'))el.setAttribute('data-alt-en',el.getAttribute(a));el.setAttribute(a,(ak&&el.getAttribute('data-alt-'+ak))||el.getAttribute('data-alt-en'));});
  document.querySelectorAll('[data-t-zh]').forEach(function(el){if(!el.hasAttribute('data-t-en'))el.setAttribute('data-t-en',el.textContent);el.textContent=(ak&&el.getAttribute('data-t-'+ak))||el.getAttribute('data-t-en');});
  if(window.demoRefresh)window.demoRefresh();
  /* if(window.solarRefresh)window.solarRefresh();  until December 2026 the charts were redrawn in the same task, so the new language waited for them */
  /* the charts redraw after the next paint: the new language shows first. solarQueued keeps the page's own fallback from drawing twice */
  if(window.solarRefresh&&!window.solarQueued){window.solarQueued=true;requestAnimationFrame(function(){requestAnimationFrame(function(){window.solarQueued=false;window.solarRefresh();});});}
  /* in assets/lang.js since December 2026:
  try{localStorage.setItem('siteLang',l);}catch(_){} */
}
/* until December 2026 this file kept its own menu, saved choice and first guess:
document.querySelectorAll('.lang-sel').forEach(function(s){s.addEventListener('change',function(){applyLang(s.value);});});
/* no saved choice yet: follow the visitor's system language * /
try{var _sl=localStorage.getItem('siteLang')||(function(){var L=navigator.languages||[navigator.language||''];for(var i=0;i<L.length;i++){var l=(L[i]||'').toLowerCase();if(/^zh-(tw|hk|mo|hant)/.test(l))return'zh-TW';if(l.indexOf('zh')===0)return'zh-CN';var b=l.slice(0,2);if(b==='en'||b==='ja'||b==='fr'||b==='de')return b;}return'en';})();if(_sl&&T[_sl])applyLang(_sl);}catch(_){} */
/* assets/lang.js keeps the menu, the saved choice and <html lang>; applyLang translates this page */
SiteLang.on(applyLang);
