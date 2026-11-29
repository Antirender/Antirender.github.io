/* Chu-Ling's notes: language, sound, dreams, counting to five, choices and progress. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var root=document.documentElement,body=document.body;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}

  /* language: this page's own choice, then the portfolio's, then the browser's */
  var L='zh';
  function pick(){
    var h=location.hash.slice(1);if(h==='en'||h==='zh'){put('neNotesLang',h);return h}
    var s=get('neNotesLang');if(s)return s;
    s=get('siteLang');if(s)return s.indexOf('zh')===0||s==='tw'?'zh':'en';
    return (navigator.language||'').toLowerCase().indexOf('zh')===0?'zh':'en';
  }
  function setLang(l){
    L=l;root.lang=l==='en'?'en':'zh-CN';
    var tt=root.getAttribute('data-title-'+l);if(tt)document.title=tt;
    $$('[data-lang-btn]').forEach(function(b){b.textContent=l==='en'?'中文':'EN'});
    renderSound();
  }
  $$('[data-lang-btn]').forEach(function(b){b.addEventListener('click',function(){var n=L==='en'?'zh':'en';put('neNotesLang',n);setLang(n)})});

  /* progress */
  var day=+body.getAttribute('data-day')||0;
  if(day){var mx=+get('neNotesDay')||0;if(day>mx)put('neNotesDay',day)}
  var seen=+get('neNotesDay')||0;
  $$('.toc li[data-d]').forEach(function(li){if(+li.getAttribute('data-d')<=seen)li.classList.add('read')});
  var cont=$('#continue');if(cont&&seen>0&&seen<8){cont.hidden=false;cont.href='day'+(seen+1)+'.html'}

  /* choice carried from Monday's note */
  var ch=get('neNotesNote');if(ch)body.classList.add('ch-'+ch);
  $$('[data-choose]').forEach(function(b){b.addEventListener('click',function(){var v=b.getAttribute('data-choose');put('neNotesNote',v);body.classList.remove('ch-a','ch-b');body.classList.add('ch-'+v);reveal()})});

  /* sound: rain and far thunder, made in the browser */
  var ac=null,master,rainG,lp,wantSound=get('neNotesSound')==='1';
  var sb=$('[data-sound-btn]');
  function renderSound(){if(!sb)return;var on=ac&&ac.state==='running';sb.setAttribute('aria-pressed',on?'true':'false');sb.textContent=L==='en'?(on?'Sound on':'Sound off'):(on?'声音 开':'声音 关')}
  function startAudio(){
    try{
      if(!ac){
        ac=new (window.AudioContext||window.webkitAudioContext)();
        master=ac.createGain();master.gain.value=.6;master.connect(ac.destination);
        var len=ac.sampleRate*3,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
        for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
        var src=ac.createBufferSource();src.buffer=buf;src.loop=true;
        lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1100;
        rainG=ac.createGain();rainG.gain.value=0;src.connect(lp).connect(rainG).connect(master);src.start();
      }
      return ac.resume().then(function(){setRain(rainLevel);renderSound()});
    }catch(e){return Promise.resolve()}
  }
  var rainLevel=+(body.getAttribute('data-rain')||0);
  function setRain(v){rainLevel=v;if(ac&&rainG)rainG.gain.setTargetAtTime(.02+v*.11,ac.currentTime,1.2)}
  function thunder(delay,strength){
    if(!ac||ac.state!=='running')return;
    var t0=ac.currentTime+(delay||0),len=ac.sampleRate*4,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0),last=0;
    for(var i=0;i<len;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.2}
    var s=ac.createBufferSource();s.buffer=buf;var f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=150;var g=ac.createGain();
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.38*(strength||1),t0+1.1);g.gain.exponentialRampToValueAtTime(.001,t0+3.8);
    s.connect(f).connect(g).connect(master);s.start(t0);s.stop(t0+4);
  }
  if(sb)sb.addEventListener('click',function(){
    if(ac&&ac.state==='running'){ac.suspend().then(renderSound);put('neNotesSound','0');return}
    put('neNotesSound','1');startAudio();
  });
  if(wantSound){var once=function(){startAudio();removeEventListener('pointerdown',once);removeEventListener('keydown',once)};addEventListener('pointerdown',once);addEventListener('keydown',once)}

  /* reveal paragraphs as they arrive */
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'}):null;
  function reveal(){$$('.rv:not(.in)').forEach(function(el){if(io&&!RM)io.observe(el);else el.classList.add('in')})}
  reveal();

  /* desk carving: look again */
  $$('[data-look]').forEach(function(b){b.addEventListener('click',function(){document.getElementById(b.getAttribute('data-look')).classList.toggle('look2')})});

  /* easel cloth */
  $$('[data-cloth]').forEach(function(b){b.addEventListener('click',function(){document.getElementById(b.getAttribute('data-cloth')).classList.add('open');b.hidden=true;var after=document.getElementById(b.getAttribute('data-after'));if(after){after.hidden=false;reveal()}})});

  /* tin items */
  $$('.tin button').forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-expanded','true');if($$('.tin button[aria-expanded=true]').length===3){var n=$('#afterTin');if(n){n.hidden=false;reveal()}}})});

  /* the note folded five times */
  $$('.fold').forEach(function(f){
    var n=0,btn=$('button',f),ft=$('.ft',f);
    btn.addEventListener('click',function(){
      n++;
      if(n<5){$('z',ft).textContent='还有 '+(5-n)+' 道折痕';$('e',ft).textContent=(5-n)+(5-n===1?' fold':' folds')+' left';f.style.padding=(18+n*6)+'px';return}
      f.classList.add('open');btn.hidden=true;flashScreen();thunder(1.6,1.1);
      var a=document.getElementById(f.getAttribute('data-after'));if(a){a.hidden=false;reveal()}
    });
  });

  /* a screen-wide flash for thunder outside the dreams */
  var fl=document.createElement('div');fl.style.cssText='position:fixed;inset:0;background:#c9d6ee;opacity:0;pointer-events:none;z-index:50;transition:opacity 1.4s ease-out';body.appendChild(fl);
  function flashScreen(){if(RM)return;fl.style.transition='opacity .1s';fl.style.opacity=.28;setTimeout(function(){fl.style.transition='opacity 1.4s ease-out';fl.style.opacity=0},140)}

  /* thunder with no counting */
  $$('.boom').forEach(function(el){if(!('IntersectionObserver' in window))return;var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){flashScreen();thunder(1.4,.8);o.disconnect()}},{rootMargin:'0px 0px -35% 0px'});o.observe(el)});

  /* count to five */
  $$('.count').forEach(function(c){
    var nums=$$('.nums span',c),btn=$('button',c),done=$('.cdone',c),k=0,armed=false;
    var o=('IntersectionObserver' in window)?new IntersectionObserver(function(es){if(es[0].isIntersecting&&!armed){armed=true;flashScreen();thunder(.8,1);o.disconnect()}},{threshold:.6}):null;
    if(o)o.observe(c);
    btn.addEventListener('click',function(){
      if(k>=5)return;nums[k].classList.add('on');k++;
      if(k===5){btn.hidden=true;done.hidden=false;setRain(Math.max(0,rainLevel-.4))}
    });
  });

  /* visual novel scenes: click or press Enter to advance */
  $$('.vn').forEach(function(vn){
    var box=$('.vn-in',vn),fig=$('.vn-fig',vn),bg=$('.vn-bg',vn),nm=$('.vn-name',vn),ln=$('.vn-line',vn),hint=$('.vn-hint',vn),lines=$$('.vn-src > div',vn),i=-1,cur=fig.getAttribute('src');
    lines.forEach(function(l){var f=l.getAttribute('data-fig');if(f&&f!=='none'){var im=new Image();im.src='img/fig/'+f+'.webp'}});
    function show(k){
      var l=lines[k];i=k;
      var n=(l.getAttribute('data-n')||'').split('|');
      nm.innerHTML=n[0]?'<z>'+n[0]+'</z><e>'+(n[1]||n[0])+'</e>':'';
      ln.innerHTML=l.innerHTML;ln.classList.toggle('nar',!n[0]);
      var f=l.getAttribute('data-fig'),b=l.getAttribute('data-bg');
      if(b)bg.src='img/'+b+'.webp';
      fig.classList.toggle('side',l.hasAttribute('data-side'));
      if(f==='none'){fig.classList.add('out');cur=null}
      else if(f){var src='img/fig/'+f+'.webp';if(src!==cur){cur=src;if(RM){fig.src=src;fig.classList.remove('out')}else{fig.classList.add('out');setTimeout(function(){fig.src=src;fig.classList.remove('out')},160)}}else fig.classList.remove('out')}
      if(l.hasAttribute('data-thunder')&&k>0){flashScreen();thunder(1,1)}
      hint.innerHTML=k<lines.length-1?'<z>点击继续 ▼</z><e>Tap to continue ▼</e>':'<z>（完）</z><e>(end)</e>';
    }
    function next(){if(i<lines.length-1)show(i+1)}
    box.addEventListener('click',next);
    box.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}});
    var rs=$('.vn-cap button',vn);if(rs)rs.addEventListener('click',function(){show(0)});
    show(0);
  });

  /* dreams */
  $$('.dream').forEach(function(sec){
    var st=$('.dstage',sec),lines=$$('.dlines p',sec),water=$('.water',st),fl2=$('.flash',st);
    var from=+sec.getAttribute('data-from'),to=+sec.getAttribute('data-to');
    sec.style.height=(lines.length*70+100)+'vh';
    var cv=$('canvas',st),cx=cv.getContext('2d'),drops=[],w=0,h=0,on=false,cur=-1;
    function size(){var r=cv.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);w=r.width;h=r.height;cv.width=w*dpr;cv.height=h*dpr;cx.setTransform(dpr,0,0,dpr,0,0);drops=[];for(var i=0;i<Math.round(w*h/2400);i++)drops.push({x:Math.random()*w,y:Math.random()*h,l:10+Math.random()*16,v:10+Math.random()*7})}
    function loop(){
      if(!on)return;
      cx.clearRect(0,0,w,h);cx.strokeStyle='rgba(160,178,208,.3)';cx.lineWidth=1;cx.beginPath();
      for(var i=0;i<drops.length;i++){var d=drops[i];cx.moveTo(d.x,d.y);cx.lineTo(d.x-d.l*.16,d.y+d.l);if(!RM){d.y+=d.v;d.x-=d.v*.16;if(d.y>h){d.y=-20;d.x=Math.random()*(w+60)}}}
      cx.stroke();if(!RM)requestAnimationFrame(loop);
    }
    function strike(i){
      if(RM)return;
      fl2.classList.add('on');if(lines[i].hasAttribute('data-girl'))st.classList.add('lit');
      setTimeout(function(){fl2.classList.remove('on');st.classList.remove('lit')},lines[i].hasAttribute('data-girl')?900:160);
      thunder(lines[i].hasAttribute('data-late')?2.6:1.2,1);
    }
    function upd(){
      var r=sec.getBoundingClientRect(),q=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-innerHeight)));
      var i=Math.min(lines.length-1,Math.floor(q*lines.length*1.02));
      water.style.setProperty('--w',(from+(to-from)*q).toFixed(1)+'%');
      if(i!==cur){
        lines.forEach(function(p,j){p.classList.toggle('on',j===i)});
        if(i>cur&&lines[i].hasAttribute('data-flash'))strike(i);
        if(lines[i].hasAttribute('data-girl-stay'))st.classList.add('lit');else if(!lines[i].hasAttribute('data-girl'))st.classList.remove('lit');
        cur=i;
      }
    }
    var tick=0;addEventListener('scroll',function(){if(!tick){tick=requestAnimationFrame(function(){tick=0;upd()})}},{passive:true});
    addEventListener('resize',function(){if(on)size();upd()});
    var o=('IntersectionObserver' in window)?new IntersectionObserver(function(es){var v=es[0].isIntersecting;body.classList.toggle('dark',v);if(v){setRain(1);if(!on){on=true;size();requestAnimationFrame(loop)}}else{on=false;setRain(+(body.getAttribute('data-rain')||0))}}):null;
    if(o)o.observe(st);
    upd();
  });

  setLang(pick());
  /* sprite idle (breathing and blinking) lives in idle.js */
  var idle=document.createElement('script');idle.src='idle.js';document.body.appendChild(idle);
})();
