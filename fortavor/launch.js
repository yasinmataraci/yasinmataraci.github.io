'use strict';
// Static HTML stays readable without JS. Enhance the galleries in place.
for (const group of document.querySelectorAll('[data-pick]')) {
  const list = group.querySelector('.choices');
  const tabs = [...list.querySelectorAll('a')];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  list.role = 'tablist';
  function choose(index) {
    tabs.forEach((tab,i)=>{
      tab.tabIndex = index===i ? 0 : -1;
      tab.setAttribute('aria-selected',String(index===i));
      panels[i].hidden = i!==index;
    });
  }
  tabs.forEach((tab,i)=>{
    tab.role = 'tab';
    tab.setAttribute('aria-controls',panels[i].id);
    panels[i].role='tabpanel';
    panels[i].tabIndex=0;
    panels[i].setAttribute('aria-labelledby',tab.id);
    tab.addEventListener('click',event=>{event.preventDefault();choose(i);});
    tab.addEventListener('keydown',event=>{
      const column = tabs.filter(t=>t.offsetTop===tabs[0].offsetTop).length;
      const total = tabs.length;
      const key={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+column,ArrowUp:i-column,Home:0,End:total-1}[event.key];
      if(key===undefined) return;
      event.preventDefault();
      const next=(key+total)%total;
      choose(next);
      tabs[next].focus();
    });
  });
  group.classList.add('active');
  choose(Math.max(0,tabs.findIndex(tab=>tab.hash===location.hash)));
}
const box=document.querySelector('#lightbox');
if(box && typeof box.showModal==='function'){
  const screen=box.querySelector('.screen');
  box.querySelector('button').addEventListener('click',()=>box.close());
  box.addEventListener('click',e=>{if(e.target===box)box.close();});
  box.addEventListener('close',()=>{
    const player=screen.querySelector('video');
    if(player){player.pause();player.removeAttribute('src');player.load();}
    screen.replaceChildren();
  });
  for(const link of document.querySelectorAll('[data-film],[data-image]')){
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      const film=link.dataset.film;
      const el=document.createElement(film?'video':'img');
      box.querySelector('#now').textContent=link.dataset.label;
      if(film){
        el.controls=true;
        el.playsInline=true;
        el.setAttribute('aria-label',link.dataset.label);
        el.src=film;
        el.addEventListener('error',()=>{
          if(!box.open)return;
          const full=document.createElement('a');
          full.href=link.href; full.className='gold';
          full.textContent='Fortavor · MP4';
          screen.replaceChildren(full);
        });
      } else {
        el.alt=link.querySelector('img').alt;
        el.src=link.href;
      }
      screen.replaceChildren(el);
      box.showModal();
      if(film) el.play().catch(()=>{});
    });
  }
}
