function setVH(){ document.documentElement.style.setProperty('--vh', (window.innerHeight*0.01)+'px'); }
  setVH();
  window.addEventListener('resize', setVH);
  window.addEventListener('orientationchange', setVH);

  const buttons = document.querySelectorAll('nav.dots button, .cta-btn');
  const sections = document.querySelectorAll('section');
  const scroller = document.getElementById('scroller');

  buttons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.getElementById(btn.dataset.target).scrollIntoView({behavior:'smooth', block:'start', inline:'start'});
    });
  });

  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        buttons.forEach(b=>b.classList.toggle('active', b.dataset.target === entry.target.id));
        if(history.replaceState){
          history.replaceState(null, '', '#' + entry.target.id);
        }
      }
    });
  }, {root:scroller, threshold:0.6});

  sections.forEach(s=>io.observe(s));

  // Jump directly to the section named in the URL hash on load
  if(location.hash){
    const target = document.getElementById(location.hash.slice(1));
    if(target){
      target.scrollIntoView({behavior:'auto', block:'start', inline:'start'});
    }
  }
