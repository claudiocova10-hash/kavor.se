(function(){
  'use strict';
  const core=window.KavorAnalyticsCore,id=window.KAVOR_ANALYTICS_CONFIG?.measurementId||'';
  if(!core||!/^G-[A-Z0-9]{6,}$/.test(id)||document.querySelector('.kavor-cookie-banner'))return;
  const copy={
    sv:{title:'Kakor för statistik',text:'Med ditt godkännande använder vi Google Analytics för att räkna besök och klick till App Store och Google Play. Vi använder inte statistiken för annonser. Du kan ändra ditt val när som helst.',accept:'Godkänn statistik',reject:'Avvisa statistik',settings:'Cookieinställningar',privacy:'Läs om webbstatistik',anchor:'webbstatistik'},
    en:{title:'Analytics cookies',text:'With your permission, we use Google Analytics to count visits and clicks to the App Store and Google Play. We do not use these statistics for advertising. You can change your choice at any time.',accept:'Accept analytics',reject:'Reject analytics',settings:'Cookie settings',privacy:'Read about website analytics',anchor:'web-statistics'},
    es:{title:'Cookies de estadísticas',text:'Con tu permiso, utilizamos Google Analytics para contar visitas y clics en los enlaces al App Store y a Google Play. No utilizamos estas estadísticas para publicidad. Puedes cambiar tu elección en cualquier momento.',accept:'Aceptar estadísticas',reject:'Rechazar estadísticas',settings:'Ajustes de cookies',privacy:'Información sobre estadísticas web',anchor:'estadisticas-web'}
  };
  function read(){try{return localStorage.getItem(core.consentKey)}catch{return null}}
  function save(value){try{localStorage.setItem(core.consentKey,value)}catch{}}
  function send(){window.dataLayer=window.dataLayer||[];window.dataLayer.push(arguments)}
  function clearCookies(){
    const names=document.cookie.split(';').map(item=>item.split('=')[0].trim()).filter(name=>/^_ga(?:_.*)?$|^_gid$|^_gat(?:_.*)?$/.test(name));
    const domains=[null,location.hostname,'.'+location.hostname];
    if(location.hostname.endsWith('.kavor.se'))domains.push('kavor.se','.kavor.se');
    names.forEach(name=>domains.forEach(domain=>{document.cookie=`${name}=; Max-Age=0; Path=/; SameSite=Lax${domain?`; Domain=${domain}`:''}`}));
  }
  if(location.pathname==='/testlage.html'){
    const toggle=document.getElementById('toggle-test'),status=document.getElementById('test-status');
    let active=false;
    function render(){
      const current=core.readChoice(read());
      active=current?.testMode===true;
      status.textContent=active
        ? 'Testläge på. Dina besök och butiksklick räknas inte i den här webbläsaren.'
        : 'Testläge av. Dina vanliga cookieinställningar gäller.';
      toggle.textContent=active?'Stäng av testläget':'Aktivera testläge';
      toggle.className='button '+(active?'secondary':'primary');
      toggle.disabled=false;
    }
    toggle.addEventListener('click',()=>{
      const next=core.testChoice(!active);
      save(next);
      if(read()!==next){
        status.textContent='Valet kunde inte sparas. Kontrollera att webbläsaren tillåter lokal lagring och försök igen.';
        return;
      }
      clearCookies();
      render();
    });
    window.addEventListener('storage',render);
    window.addEventListener('pageshow',render);
    render();
    return;
  }
  const controller=core.create({id,url:location.href,automated:navigator.webdriver===true,title:document.title,referrer:document.referrer,read,save,send,
    enableTag(){window['ga-disable-'+id]=false},disableTag(){window['ga-disable-'+id]=true},clearCookies,reload(){location.reload()},
    loadTag(){window.gtag=send;const script=document.createElement('script');script.async=true;script.referrerPolicy='origin';script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.appendChild(script)}
  });
  const banner=document.createElement('aside');banner.className='kavor-cookie-banner';banner.setAttribute('role','region');
  const heading=document.createElement('h2'),description=document.createElement('p'),privacy=document.createElement('a'),actions=document.createElement('div');actions.className='kavor-cookie-actions';
  const reject=document.createElement('button'),accept=document.createElement('button');reject.type=accept.type='button';actions.append(reject,accept);banner.append(heading,description,privacy,actions);document.body.appendChild(banner);
  const preferences=document.createElement('div');preferences.className='kavor-cookie-preferences';
  const settings=document.createElement('button');settings.type='button';settings.setAttribute('aria-expanded','false');preferences.appendChild(settings);document.body.appendChild(preferences);
  const testLabels={sv:'Testläge – statistik av',en:'Test mode – analytics off',es:'Modo de prueba – estadísticas desactivadas'};
  function localize(){
    const language=String(document.documentElement.lang||'sv').split('-')[0],t=copy[language]||copy.sv;
    heading.textContent=t.title;description.textContent=t.text;privacy.textContent=t.privacy;privacy.href='privacy.html#'+t.anchor;
    reject.textContent=t.reject;accept.textContent=t.accept;banner.setAttribute('aria-label',t.title);
    settings.textContent=controller.choice()?.testMode?(testLabels[language]||testLabels.sv):t.settings;
  }
  function hide(){banner.hidden=true;settings.setAttribute('aria-expanded','false')}
  function show(){banner.hidden=false;settings.setAttribute('aria-expanded','true')}
  reject.addEventListener('click',()=>{controller.decide('denied');hide()});
  accept.addEventListener('click',()=>{controller.decide('granted');hide()});
  settings.addEventListener('click',()=>{
    if(controller.choice()?.testMode){location.assign('/testlage.html');return}
    show();reject.focus();
  });
  function trackLink(event){
    if(event.type==='auxclick'&&event.button!==1)return;
    const anchor=event.target.closest?.('a[href]');
    if(anchor)controller.trackStore(anchor.href,anchor.dataset.analyticsPosition);
  }
  document.addEventListener('click',trackLink);document.addEventListener('auxclick',trackLink);
  function refresh(){controller.sync();localize();if(controller.choice())hide();else show()}
  window.addEventListener('storage',event=>{if(event.key===core.consentKey||event.key===null)refresh()});
  window.addEventListener('pageshow',event=>{if(event.persisted)refresh()});
  localize();if(controller.choice())hide();else show();controller.boot();
  if(window.MutationObserver)new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
