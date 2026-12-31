(() => {
  const one = (selector, root=document) => root.querySelector(selector);
  const all = (selector, root=document) => [...root.querySelectorAll(selector)];
  const modulo = (n,m) => (n+m)%m;
  const pad = n => String(n).padStart(2,'0');
  const toggleSwipe = (zone,fn) => {
    let origin;
    zone.addEventListener('touchstart', e => {
      origin = e.touches.length === 1 && e.target.tagName !== 'VIDEO' ? e.touches[0] : null;
    },{passive:true});
    zone.addEventListener('touchcancel', () => {origin=null;}, {passive:true});
    zone.addEventListener('touchend', e => {
      if(!origin) return;
      const x = e.changedTouches[0].pageX-origin.pageX;
      const y = e.changedTouches[0].pageY-origin.pageY;
      if (Math.abs(x)>55 && Math.abs(y)<Math.abs(x)*.55) fn(x<0?1:-1);
      origin=null;
    },{passive:true});
  };
  const box=one('[data-prints]');
  if(box){
    let current=0;
    const frames=all('.print-pair',box);
    const turn = delta =>{
      current=modulo(current+delta,frames.length);
      frames.forEach((el,i)=>{el.hidden=i!==current;});
      one('.cover-nav b',box).textContent=frames[current].dataset.date;
      one('.cover-nav em',box).textContent=frames[current].dataset.caption;
      one('.slide-arrows strong',box).textContent=pad(current+1);
    };
    one('.slide-arrows',box).hidden=false;
    one('[data-back]',box).onclick=()=>turn(-1);
    one('[data-fwd]',box).onclick=()=>turn(1);
    box.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft' || e.key==='ArrowRight') {
        turn(e.key==='ArrowLeft'?-1:1);
        if(e.target.classList.contains('print-pair')) frames[current].focus();
      }
    });
    toggleSwipe(box,turn);
  }
  const reader=one('.chapter-index details');
  if(reader) {
    const narrow=matchMedia('(max-width:1030px)');
    const resize=()=>{reader.open=!narrow.matches;};
    resize();
    narrow.addEventListener('change',resize);
    const links=all('nav a',reader);
    const sections=links.map(a=>document.getElementById(a.hash.slice(1)));
    const update=()=>{
      const index=Math.max(0,sections.filter(s=>s.getBoundingClientRect().top<Math.min(310,innerHeight*.42)).length-1);
      links.forEach((link,i)=>{if(index===i)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
      one('#where').textContent=index===sections.length-1?'▶':pad(index+1)+' / '+pad(sections.length-1);
    };
    links.forEach(link=>link.addEventListener('click',()=>{if(narrow.matches)reader.open=false;}));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&narrow.matches)reader.open=false;});
    document.addEventListener('click',e=>{if(narrow.matches&&!reader.contains(e.target))reader.open=false;});
    let ticking=false;
    addEventListener('scroll',()=>{
      if(ticking) return;
      ticking=true;
      requestAnimationFrame(()=>{update();ticking=false;});
    },{passive:true});
    addEventListener('resize', update, {passive:true});
    update();
  }

  const dialog=one('#viewer');
  if(!dialog?.showModal)return;
  const stage=one('.e-stage',dialog);
  const label=one('#viewer-label');
  const text=one('#viewer-caption');
  const close=one('[data-dismiss]',dialog);
  const prev=one('[data-prev]',dialog);
  const next=one('[data-next]',dialog);
  let shots=[],cursor=0,trigger,stopPlayback;
  function release(){
    stopPlayback?.();
    stopPlayback=null;
    stage.replaceChildren();
  }
  function playVideo(video, link) {
    const {lite,at}=link.dataset;
    let position=Number(at)||0;
    let source=link.href.split('#')[0];
    let timer, recovery, attempt=0;
    const active=()=>dialog.open && stage.contains(video);
    const clear=()=>clearTimeout(timer);
    const watch=()=>{
      clear();
      timer=setTimeout(recover,8000);
    };
    function recover(){
      clear();
      if(!active() || recovery || video.ended)return;
      if(lite && source!==lite){
        source=lite;
        start();
        return;
      }
      // Leave the native controls usable if a slow connection catches up.
      recovery=document.createElement('div');
      recovery.className='playback-recovery';
      const retry=document.createElement('button');
      retry.type='button';
      retry.textContent=stage.dataset.retry;
      retry.onclick=start;
      const direct=document.createElement('a');
      direct.href=source+(position?'#t='+position:'');
      direct.textContent=stage.dataset.openVideo+' ↗';
      direct.target='_blank';
      direct.rel='noopener';
      recovery.append(retry,direct);
      stage.append(recovery);
    }
    function start(){
      const request=++attempt;
      recovery?.remove();
      recovery=null;
      video.src=source;
      // Seek only once the new source has a timeline. Start playback in the tap handler.
      video.onloadedmetadata=()=>{
        if(position>0)video.currentTime=position;
      };
      watch();
      video.play().catch(error=>{
        if(request!==attempt || !active() || error.name==='AbortError')return;
        if(error.name==='NotAllowedError')clear(); // Use the native play button.
        else if(!video.error)recover();
      });
    }
    video.onerror=recover;
    video.onplay=watch;
    video.onpause=()=>{if(video.paused)clear();};
    video.onended=clear;
    video.onseeking=()=>{position=video.currentTime;};
    video.ontimeupdate=()=>{
      if(video.readyState<2 || video.seeking || video.paused || video.currentTime===position)return;
      position=video.currentTime;
      recovery?.remove();
      recovery=null;
      watch();
    };
    stopPlayback=()=>{
      clear();
      video.onerror=video.onloadedmetadata=video.ontimeupdate=video.onplay=video.onseeking=null;
      video.pause();
      video.removeAttribute('src');
      video.replaceChildren();
      video.load();
    };
    start();
  }
  function show(){
    const a=shots[cursor];
    const {film,poster,date,title,motion}=a.dataset;
    const isVideo=!!film||motion==='true';
    release();
    const el=document.createElement(isVideo?'video':'img');
    el.setAttribute('aria-label',film?title:one('img',a).alt);
    dialog.classList.toggle('cinema',!!film);
    prev.hidden=next.hidden=shots.length<2;
    if (film) {
      label.textContent=dialog.dataset.films+'   /   '+title;
      text.textContent='RE:Story   ·   2026';
    } else {
      label.textContent=date+'   /   '+pad(cursor+1)+' – '+pad(shots.length);
      text.textContent=one('img',a).alt;
    }
    if(isVideo) {
      el.playsInline=true;
      el.controls=true;
      el.preload='auto';
      el.poster=film?poster:one('img',a).src;
      if (film){
        for(const [lang,name] of [['zh-CN','中文'],['en','English'],['id','Bahasa Indonesia']]){
          const track=document.createElement('track');
          track.kind='captions';track.srclang=lang;track.label=name;
          track.src=`/annual/2026/${film}-${lang}.vtt`;
          track.default=lang===document.documentElement.lang&&lang!=='zh-CN';
          el.append(track);
        }
      }else{
        el.muted=true;
        el.loop=true;
      }
      stage.append(el);
      playVideo(el,a);
      return;
    }
    el.alt=one('img',a).alt;
    el.src=a.href;
    stage.append(el);
    el.addEventListener('error',()=>{
      if(!el.isConnected)return;
      const direct=document.createElement('a');
      direct.href=a.href;direct.textContent='↗ '+el.alt;
      stage.replaceChildren(direct);
    },{once:true});
  }
  const move=delta=>{if(shots.length<2)return;cursor=modulo(cursor+delta,shots.length);show();};
  all('a[data-film], a[data-shot]').forEach(a=>{
    a.addEventListener('click',e=>{
      if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button>0)return;
      e.preventDefault();
      trigger=a;
      shots=a.dataset.film?[a]:all('a[data-shot]',a.closest('.scene-album'));
      cursor=shots.indexOf(a);
      dialog.setAttribute('aria-label',a.dataset.film?dialog.dataset.films:dialog.dataset.gallery);
      dialog.showModal();document.documentElement.classList.add('observing');
      show();close.focus({preventScroll:true});
    });
  });
  close.onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===stage)dialog.close();});
  dialog.addEventListener('close',()=>{
    release();
    document.documentElement.classList.remove('observing');
    trigger?.focus({preventScroll:true});shots=[];
  });
  prev.onclick=()=>move(-1);next.onclick=()=>move(1);
  dialog.addEventListener('keydown',e=>{
    if(shots.length<2||e.target.tagName==='VIDEO')return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();move(e.key==='ArrowRight'?1:-1);
    }
  });
  toggleSwipe(stage,move);
})();
