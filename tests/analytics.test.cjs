const test=require('node:test');
const assert=require('node:assert/strict');
const core=require('../analytics-core.js');
const initial=Date.UTC(2026,11,13,12);
function fixture(options={}){
  let time=initial,raw=options.raw||null;
  const calls=[],actions=[];
  const controller=core.create({automated:options.automated,id:options.id||'G-ABC1234567',url:options.url||'https://kavor.se/',title:'Kavor',referrer:'https://example.test/private/path?email=someone@example.test#secret',now:()=>time,read:()=>raw,save:value=>{raw=value},send:(...args)=>calls.push(args),loadTag:()=>actions.push('load'),enableTag:()=>actions.push('enable'),disableTag:()=>actions.push('disable'),clearCookies:()=>actions.push('clear'),reload:()=>actions.push('reload')});
  return{controller,calls,actions,raw:()=>raw,setRaw:value=>{raw=value},advance:delta=>{time+=delta}};
}
const saved=choice=>JSON.stringify({version:1,choice,at:initial});
const tags='utm_source=google&utm_medium=cpc&utm_campaign=kavor_sok_se_202701';

test('kampanjens fem guider får fasta GA4-fält först med samtycke, även i översättningar',()=>{
  const guides={
    'varmen-fungerar-inte-husbil-husvagn':'varme',
    'kylskap-kyler-inte-husbil-husvagn':'kylskap',
    '12v-bodelsbatteri-husbil-husvagn':'bodelsbatteri',
    'vattenpump-husbil-husvagn':'vattenpump',
    'kopguide-husbil-husvagn':'kopguide'
  };
  for(const [path,guide] of Object.entries(guides))for(const lang of ['','en/','es/']){
    const base='https://kavor.se/'+lang+path+'.html';
    const url=base+'?'+tags+'&utm_content=private&utm_term=secret&gclid=private123&email=test%40example.org#token';
    const f=fixture({url});
    f.controller.boot();
    assert.deepEqual(f.calls,[]);
    f.controller.decide('granted');f.controller.sync();
    const configs=f.calls.filter(c=>c[0]==='config');
    assert.equal(configs.length,1);
    const config=configs[0][2];
    assert.equal(config.page_location,base);
    assert.equal(config.campaign_source,'google');
    assert.equal(config.campaign_medium,'cpc');
    assert.equal(config.campaign_name,'kavor_sok_se_202701');
    assert.equal(config.campaign_content,guide);
    assert.equal(f.controller.trackStore('https://apps.apple.com/se/app/kavor/id6796431004','guide'),true);
    assert.doesNotMatch(JSON.stringify(f.calls),/private|secret|token|gclid|utm_|example\.org/);
    assert.doesNotMatch(f.raw(),/campaign|google|kavor_sok/);
  }
});

test('automatisk märkning anger endast Google CPC; okända och dubbla värden läcker inte',()=>{
  function config(query){
    const f=fixture({raw:saved('granted'),url:'https://kavor.se/kopguide-husbil-husvagn.html?'+query});
    f.controller.boot();
    assert.doesNotMatch(JSON.stringify(f.calls),/private|secret|gclid|gbraid|wbraid/);
    return f.calls.find(c=>c[0]==='config')[2];
  }
  for(const key of ['gclid','gbraid','wbraid']){
    const c=config(key+'=private_123');
    assert.equal(c.campaign_source,'google');assert.equal(c.campaign_medium,'cpc');
    assert.equal(c.campaign_name,undefined);
  }
  for(const query of ['','gclid=','utm_source=google','gclid=private_123&utm_source=other',tags+'&utm_medium=private','utm_source=private&utm_medium=cpc']){
    assert.equal(config(query).campaign_source,undefined);
  }
  assert.equal(config(tags+'&utm_campaign=private').campaign_name,undefined);
  assert.equal(config('utm_source=google&utm_medium=cpc&utm_campaign=secret').campaign_name,undefined);
});

test('kampanjlänkar åsidosätter aldrig avslag, testläge eller privata sidor',()=>{
  for(const opts of [{raw:saved('denied')},{raw:core.testChoice(true,initial)},{raw:saved('granted'),automated:true},{raw:saved('granted'),private:true}]){
    const f=fixture({...opts,url:'https://kavor.se/'+(opts.private?'account':'kopguide-husbil-husvagn')+'.html?'+tags});
    f.controller.boot();
    assert.deepEqual(f.calls,[]);
    assert.equal(f.actions.includes('load'),false);
  }
});

test('testläget spärrar mätning på alla språk och sparas som avslag även för äldre sidor',()=>{
  const raw=core.testChoice(true,initial);
  assert.equal(JSON.parse(raw).choice,'denied');
  for(const path of ['/','/en/','/es/','/en/privacy.html','/es/vattenpump-husbil-husvagn.html']){
    const f=fixture({raw,url:'https://kavor.se'+path});
    f.controller.boot();
    f.controller.decide('granted');
    assert.equal(f.controller.trackStore('https://apps.apple.com/se/app/kavor/id6796431004'),false);
    assert.equal(f.controller.trackStore('https://play.google.com/store/apps/details?id=se.kavor.app'),false);
    assert.equal(f.raw(),raw);
    assert.deepEqual(f.calls,[]);
    assert.deepEqual(f.actions,['disable','clear']);
    f.advance(core.consentAge);
    f.controller.sync();
    assert.equal(f.controller.choice(),null);
    assert.deepEqual(f.calls,[]);
  }
});

test('testläge i annan flik återkallar godkännande, avslut kräver nytt samtycke för mätning',()=>{
  const f=fixture({raw:saved('granted')});
  f.controller.boot();
  f.setRaw(core.testChoice(true,initial));f.controller.sync();
  assert.deepEqual(f.actions.slice(-3),['disable','clear','reload']);
  const next=fixture({raw:core.testChoice(false,initial)});
  next.controller.boot();
  assert.deepEqual(next.calls,[]);
  next.controller.decide('granted');
  assert.equal(next.calls.filter(c=>c[0]==='config').length,1);
});

test('testverktyg, lokala kopior och själva testlägessidan mäts aldrig',()=>{
  for(const opts of [{automated:true},{url:'http://localhost:3000/'},{url:'https://preview.example/en/'},{url:'https://kavor.se/testlage.html'}]){
    const f=fixture({...opts,raw:saved('granted')});
    f.controller.boot();f.controller.decide('granted');
    assert.deepEqual(f.calls,[]);
    assert.equal(f.actions.includes('load'),false);
  }
});

test('Köpguiden följer samma statistikval som övriga publika guider',()=>{
  const f=fixture({url:'https://kavor.se/kopguide-husbil-husvagn.html#checklista'});
  f.controller.boot();
  assert.equal(f.calls.length,0);
  f.controller.decide('granted');
  assert.equal(f.calls.filter(call=>call[0]==='config').length,1);
  assert.doesNotMatch(JSON.stringify(f.calls),/#checklista/);
});

test('ingen Google-tagg eller mätning före samtycke, efter avslag eller vid ogiltigt samtycke',()=>{
  for(const raw of [null,'{trasig',saved('denied'),JSON.stringify({version:0,choice:'granted',at:initial})]){
    const f=fixture({raw});f.controller.boot();
    f.controller.trackStore('https://apps.apple.com/se/app/kavor/id6796431004','hero');
    assert.equal(f.calls.length,0);assert.equal(f.actions.includes('load'),false);
  }
});

test('utgångna och framtidsdaterade val kan inte aktivera statistik',()=>{
  assert.equal(core.readChoice({version:1,choice:'granted',at:initial-core.consentAge},initial),null);
  assert.equal(core.readChoice({version:1,choice:'granted',at:initial+1},initial),null);
  assert.equal(core.readChoice({version:1,choice:'granted',at:'idag'},initial),null);
});

test('godkännande ger en sidvisning utan frågeparametrar, fragment eller personuppgifter',()=>{
  const f=fixture({url:'https://kavor.se/?email=someone@example.test&token=private#access_token=secret'});
  f.controller.boot();f.controller.decide('granted');f.controller.decide('granted');
  assert.equal(f.actions.filter(x=>x==='load').length,1);
  const configs=f.calls.filter(x=>x[0]==='config');assert.equal(configs.length,1);
  assert.equal(configs[0][2].page_location,'https://kavor.se/');assert.equal(configs[0][2].page_referrer,'https://example.test/');
  assert.equal(f.calls.filter(x=>x[0]==='event'&&x[1]==='page_view').length,0,'Ingen extra manuell sidvisning ska skickas.');
  assert.doesNotMatch(JSON.stringify(f.calls),/someone|private|access_token|secret/);
  const config=f.calls.find(x=>x[0]==='config')[2];assert.equal(config.send_page_view,true);assert.equal(config.allow_google_signals,false);assert.equal(config.allow_ad_personalization_signals,false);
  const update=f.calls.find(x=>x[0]==='consent'&&x[1]==='update')[2];assert.equal(update.analytics_storage,'granted');assert.equal(update.ad_storage,'denied');assert.equal(update.ad_user_data,'denied');assert.equal(update.ad_personalization,'denied');
  assert.equal(JSON.parse(f.raw()).choice,'granted');
});

test('App Store och Google Play får separata klickhändelser med säkra måladresser',()=>{
  const f=fixture({raw:saved('granted')});f.controller.boot();
  assert.equal(f.controller.trackStore('https://apps.apple.com/se/app/kavor/id6796431004?email=someone@example.test','hero'),true);
  assert.equal(f.controller.trackStore('https://play.google.com/store/apps/details?id=se.kavor.app&token=private','guide'),true);
  for(const url of ['mailto:info@kavor.se','https://apps.apple.com/se/app/other/id1234','https://play.google.com/store/apps/details?id=other.app','https://play.google.com.evil.test/store/apps/details?id=se.kavor.app','javascript:alert(1)'])assert.equal(f.controller.trackStore(url),false);
  const clicks=f.calls.filter(x=>x[0]==='event'&&/click$/.test(x[1]));
  assert.deepEqual(clicks.map(x=>x[1]),['app_store_click','play_store_click']);
  assert.ok(clicks.every(x=>!/^google_|^firebase_|^ga_/.test(x[1])),'Händelser får inte använda reserverade prefix.');
  assert.deepEqual(clicks.map(x=>x[2].placement),['hero','guide']);
  assert.doesNotMatch(JSON.stringify(clicks),/someone|private/);
});

test('återkallat samtycke stoppar mätning innan Google-biblioteket tas bort genom omladdning',()=>{
  const f=fixture({raw:saved('granted')});f.controller.boot();const before=f.calls.length;
  f.controller.decide('denied');
  assert.deepEqual(f.actions.slice(-3),['disable','clear','reload']);assert.equal(f.calls.length,before);
  assert.equal(f.controller.trackStore('https://apps.apple.com/se/app/kavor/id6796431004'),false);
  const next=fixture({raw:f.raw()});next.controller.boot();assert.equal(next.calls.length,0);assert.equal(next.actions.includes('load'),false);
});

test('återkallande i en annan flik och utgånget samtycke stoppar också mätning',()=>{
  const f=fixture({raw:saved('granted')});f.controller.boot();f.setRaw(saved('denied'));f.controller.sync();
  assert.equal(f.controller.trackStore('https://apps.apple.com/se/app/kavor/id6796431004'),false);assert.equal(f.actions.at(-1),'reload');
  const expired=fixture({raw:saved('granted')});expired.controller.boot();expired.advance(core.consentAge);
  const count=expired.calls.length;assert.equal(expired.controller.trackStore('https://apps.apple.com/se/app/kavor/id6796431004'),false);assert.equal(expired.calls.length,count);assert.equal(expired.controller.choice(),null);
});

test('inloggning, aktivering och privata adminsidor mäts aldrig även med godkännande',()=>{
  for(const path of ['/account.html?token=private#access_token=secret','/activate.html?code=private','/admin.html']){
    const f=fixture({url:'https://kavor.se'+path,raw:saved('granted')});f.controller.boot();f.controller.decide('granted');
    assert.equal(f.calls.length,0);assert.equal(f.actions.includes('load'),false);
  }
  const invalid=fixture({id:'invalid',raw:saved('granted')});invalid.controller.boot();assert.equal(invalid.calls.length,0);
});
