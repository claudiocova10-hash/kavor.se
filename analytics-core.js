(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.KavorAnalyticsCore=factory();
})(typeof window==='undefined'?globalThis:window,function(){
  'use strict';
  const consentKey='kavor_analytics_consent_v1',consentAge=180*86400000;
  const pages=new Set([
    '/','/index.html','/support.html','/privacy.html','/handhavandefel-husbil.html',
    '/varmen-fungerar-inte-husbil-husvagn.html',
    '/12v-bodelsbatteri-husbil-husvagn.html',
    '/batteriguide-husbil-husvagn.html',
    '/solceller-husbil-husvagn.html',
    '/vattenpump-husbil-husvagn.html',
    '/kylskap-kyler-inte-husbil-husvagn.html',
    '/kopguide-husbil-husvagn.html',
  ]);
  for (const page of [...pages]) {
    pages.add('/en'+page);
    pages.add('/es'+page);
  }
  const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  // Keep the same opt-out format for cached pages and already open tabs.
  // Leaving test mode never restores a previous grant.
  function testChoice(enabled,now=Date.now()){
    return JSON.stringify({version:1,choice:'denied',at:now,testMode:enabled});
  }
  function readChoice(raw,now=Date.now()){
    try{
      const value=typeof raw==='string'?JSON.parse(raw):raw;
      if(value?.version!==1||!['granted','denied'].includes(value.choice)||!Number.isFinite(value.at)||value.at>now||now-value.at>=consentAge)return null;
      if(value.testMode===true)return {...value,choice:'denied'};
      return value;
    }catch{return null}
  }
  function cleanUrl(value,originOnly=false){
    try{const url=new URL(value);return /^https?:$/.test(url.protocol)?url.origin+(originOnly?'/':url.pathname):''}catch{return ''}
  }
  // Only send known campaign labels to GA4. Never forward raw queries, click IDs or search terms.
  const searchGuides=new Map([
    ['/varmen-fungerar-inte-husbil-husvagn.html','varme'],
    ['/kylskap-kyler-inte-husbil-husvagn.html','kylskap'],
    ['/12v-bodelsbatteri-husbil-husvagn.html','bodelsbatteri'],
    ['/vattenpump-husbil-husvagn.html','vattenpump'],
    ['/kopguide-husbil-husvagn.html','kopguide'],
  ]);
  function campaignFields(value){
    const {pathname,searchParams:params}=new URL(value);
    const single=(key,expected)=>params.getAll(key).length===1&&params.get(key)===expected;
    const guide=searchGuides.get(pathname.replace(/^\/(en|es)\//,'/'));
    const campaign='kavor_sok_se_202701';
    const paid={campaign_source:'google',campaign_medium:'cpc'};
    if(single('utm_source','google')&&single('utm_medium','cpc')){
      if(guide&&single('utm_campaign',campaign)){
        return {...paid,campaign_name:campaign,campaign_content:guide};
      }
      return paid;
    }
    // Auto-tagging alone does not identify which campaign was clicked.
    if(!params.has('utm_source')&&!params.has('utm_medium')&&
       ['gclid','gbraid','wbraid'].some(key=>params.getAll(key).length===1&&/^[A-Za-z0-9_-]{6,512}$/.test(params.get(key)))){
      return paid;
    }
    return {};
  }
  function storeLink(value){
    try{
      const url=new URL(value);
      if(url.protocol!=='https:')return null;
      if(url.hostname==='apps.apple.com'&&/\/id6796431004\/?$/.test(url.pathname))return{store:'app_store',event:'app_store_click',url:'https://apps.apple.com/se/app/kavor/id6796431004'};
      if(url.hostname==='play.google.com'&&url.pathname==='/store/apps/details'&&url.searchParams.get('id')==='se.kavor.app')return{store:'google_play',event:'play_store_click',url:'https://play.google.com/store/apps/details?id=se.kavor.app'};
    }catch{}
    return null;
  }
  function create(options){
    const {id,url,title='',referrer='',send,loadTag,enableTag,disableTag,clearCookies,reload,read,save,now=Date.now}=options;
    let choice=readChoice(read(),now()),loaded=false,active=false;
    let measurable=false;
    try{
      const page=new URL(url);
      measurable=!options.automated&&page.origin==='https://kavor.se'&&/^G-[A-Z0-9]{6,}$/.test(id)&&pages.has(page.pathname);
    }catch{}
    function activate(){
      if(active||!measurable||readChoice(choice,now())?.choice!=='granted')return;
      active=true;enableTag();
      const page={page_location:cleanUrl(url),page_referrer:cleanUrl(referrer,true),page_title:title,...campaignFields(url)};
      send('consent','default',{...denied});
      send('consent','update',{...denied,analytics_storage:'granted'});
      send('set','ads_data_redaction',true);
      send('js',new Date(now()));
      // Let the Google tag send its normal page view; do not send a second manual one.
      send('config',id,{...page,send_page_view:true,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:90*86400,cookie_update:false,linker:{accept_incoming:false}});
      if(!loaded){loaded=true;loadTag()}
    }
    function stop(){
      active=false;disableTag();clearCookies();
      // Reload removes the already loaded Google library and its engagement timers.
      if(loaded)reload();
    }
    return{
      boot(){if(choice?.choice==='granted')activate();else{disableTag();clearCookies()}},
      decide(next){
        if(!['granted','denied'].includes(next)||readChoice(choice,now())?.testMode)return;
        if(readChoice(read(),now())?.testMode){stop();return}
        choice={version:1,choice:next,at:now()};save(JSON.stringify(choice));
        if(next==='granted')activate();else stop();
      },
      sync(){choice=readChoice(read(),now());if(choice?.choice==='granted')activate();else stop()},
      choice(){return readChoice(choice,now())},
      trackStore(href,placement='other'){
        if(!active)return false;
        if(readChoice(choice,now())?.choice!=='granted'){stop();return false}
        const target=storeLink(href);if(!target)return false;
        const position=['hero','download','guide'].includes(placement)?placement:'other';
        send('event',target.event,{send_to:id,store:target.store,link_url:target.url,placement:position,transport_type:'beacon'});
        return true;
      }
    };
  }
  return{consentKey,consentAge,testChoice,readChoice,cleanUrl,storeLink,create};
});
