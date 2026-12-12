function setVH(){ document.documentElement.style.setProperty('--vh', (window.innerHeight*0.01)+'px'); }
  setVH();
  window.addEventListener('resize', setVH);
  window.addEventListener('orientationchange', setVH);

  const buttons = document.querySelectorAll('nav.dots button, .cta-btn');
  const sections = document.querySelectorAll('section');
  const scroller = document.getElementById('scroller');
  const languageSwitcher = document.querySelector('.language-switcher');
  const languageToggle = document.querySelector('.language-toggle');
  const currentLanguageLabel = document.querySelector('.current-language');
  const languageLinks = document.querySelectorAll('.language-switcher a');
  const siteScript = document.currentScript || document.querySelector('script[src$="js/site.js"]');
  const siteRoot = new URL('../', siteScript.src);
  const languagePages = {
    de: 'index.html',
    fr: 'fr/index.html',
    it: 'it/index.html'
  };
  const sectionIdsByLanguage = {
    it: {
      start: 'inizio',
      ausgangslage: 'situazione',
      vorteile: 'vantaggi',
      verschreibung: 'prescrizione'
    },
    fr: {
      start: 'debut',
      ausgangslage: 'situation',
      vorteile: 'avantages',
      verschreibung: 'prescription'
    }
  };
  const canonicalSectionIds = Object.fromEntries(
    Object.values(sectionIdsByLanguage).flatMap(sectionIds =>
      Object.entries(sectionIds).map(([canonicalId, localizedId]) => [localizedId, canonicalId])
    )
  );

  function setActiveLanguage(){
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    const pathLanguage = ['fr', 'it'].find(language => pathParts.includes(language));
    const documentLanguage = document.documentElement.lang.toLowerCase().split('-')[0];
    const activeLanguage = pathLanguage || documentLanguage || 'de';

    currentLanguageLabel.textContent = activeLanguage.toUpperCase();

    languageLinks.forEach(link=>{
      if(link.hreflang === activeLanguage){
        link.setAttribute('aria-current', 'page');
      }else{
        link.removeAttribute('aria-current');
      }
    });
  }

  languageToggle.addEventListener('click', ()=>{
    const isOpen = languageSwitcher.classList.toggle('open');
    languageToggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('click', event=>{
    if(!languageSwitcher.contains(event.target)){
      languageSwitcher.classList.remove('open');
      languageToggle.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', event=>{
    if(event.key === 'Escape'){
      languageSwitcher.classList.remove('open');
      languageToggle.setAttribute('aria-expanded', 'false');
      languageToggle.focus();
    }
  });

  function syncLanguageLinks(sectionId){
    languageLinks.forEach(link=>{
      const url = new URL(languagePages[link.hreflang], siteRoot);
      const canonicalId = canonicalSectionIds[sectionId] || sectionId;
      url.hash = sectionIdsByLanguage[link.hreflang]?.[canonicalId] || canonicalId;
      link.href = url.toString();
    });
  }

  buttons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      document.getElementById(btn.dataset.target).scrollIntoView({behavior:'smooth', block:'start', inline:'start'});
    });
  });

  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        document.body.dataset.activeSection = entry.target.id;
        buttons.forEach(b=>b.classList.toggle('active', b.dataset.target === entry.target.id));
        if(history.replaceState){
          const sectionUrl = new URL(window.location.href);
          sectionUrl.hash = entry.target.id;
          history.replaceState(null, '', sectionUrl.href);
        }
        syncLanguageLinks(entry.target.id);
      }
    });
  }, {root:scroller, threshold:0.6});

  sections.forEach(s=>io.observe(s));

  // Jump directly to the section named in the URL hash on load
  if(location.hash){
    const pathLanguage = ['fr', 'it'].find(language => window.location.pathname.split('/').includes(language));
    const currentLanguage = pathLanguage || document.documentElement.lang.toLowerCase().split('-')[0] || 'de';
    const requestedSectionId = location.hash.slice(1);
    const canonicalId = canonicalSectionIds[requestedSectionId] || requestedSectionId;
    const sectionId = sectionIdsByLanguage[currentLanguage]?.[canonicalId] || canonicalId;
    const target = document.getElementById(sectionId);
    if(target){
      document.body.dataset.activeSection = target.id;
      target.scrollIntoView({behavior:'auto', block:'start', inline:'start'});
    }
  }
  setActiveLanguage();
  syncLanguageLinks(location.hash.slice(1) || 'start');
