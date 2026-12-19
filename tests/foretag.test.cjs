const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {validate, caseData, emailText, request} = require('../foretag.js');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const fields = {company:'Demo & Co', contact:'Test', email:'test+quote@example.com',
  phone:'', months:'12', quantity:'25', notes:'QR + länkar', consent:'on'};
const config = {supabaseUrl:'https://example.invalid', publishableKey:'local'};
const caseId = 'c0d0e5f6-3305-47cd-8f31-ce32b343744a';

test('Alla tre språk erbjuder samma villkor och skyddar offertuppgifter', () => {
  for (const prefix of ['', 'en/', 'es/']) {
    const page = read(prefix+'foretag.html');
    assert.match(page, /href="foretag.html" aria-current="page"/);
    assert.match(page, /name="quantity"[^>]+min="10"/);
    assert.match(page, /name="months" value="6".*180/);
    assert.match(page, /name="months" value="12".*365/);
    assert.match(page, /name="consent" type="checkbox" required/);
    assert.doesNotMatch(page, /analytics|[0-9] (?:kr|SEK)|\.docx/);
    assert.equal((page.match(/<form/g)||[]).length, 1);
    assert.match(page, /<form [^>]+method="post" hidden>/);
  }
  assert.doesNotMatch(read('foretag.js'), /localStorage|sessionStorage|console\./);
});

test('Validerar hela licenser från 10, period, e-post och samtycke', () => {
  for (const [k,v] of Object.entries({quantity:['0','9','1e2','10.5','-11'], email:['bad@bad'], contact:[''], company:[''], months:['1','24'],consent:[undefined,'off']})) {
    for (const item of v) assert.equal(validate({...fields,[k]:item}), k);
  }
  for(const quantity of ['10','24','25','100','250','500','9999']) {
    for(const months of ['6','12']) assert.equal(validate({...fields,months,quantity}),undefined);
  }
});

test('Offerten går till befintlig ärendehantering och innehåller varken beställning eller chattuppdrag', () => {
  for (const [lang,label] of [['sv','Företag'],['en','Company'],['es','Empresa']]) {
    const body = caseData(fields,lang,caseId);
    assert.equal(body.action,'handoff');
    assert.equal(body.language,lang);
    assert.equal(body.consent,true);
    assert.equal(body.subject, 'Offertförfrågan · Demo & Co · 25 st · 12 mån');
    assert.ok(body.messages.every(m=>m.role==='user' && m.content.length<=1200));
    assert.equal(body.messages.at(-1).content,'Önskemål: QR + länkar');
    assert.ok(emailText(fields,lang).startsWith(label+': Demo & Co'));
    assert.ok(emailText(fields,lang).includes(fields.email));
  }
  assert.match(read('admin.js'),/startsWith\('Offertförfrågan · '\)/);
  assert.match(read('admin.html'),/data-case-filter="quotes"/);
});

test('Inga uppgifter vid tillgänglighetskontroll, enbart bekräftade ärenden räknas', async t => {
  const outgoing = caseData(fields,'sv',caseId);
  let reply = new Response(null, {status:204});
  const stub = t.mock.method(globalThis,'fetch',async () => reply);
  assert.equal(await request(config),true);
  const [url,opts] = stub.mock.calls[0].arguments;
  assert.equal(url,config.supabaseUrl+'/functions/v1/kavora-chat');
  assert.equal(opts.method,'OPTIONS');
  assert.equal(opts.body,undefined);
  for (const [status,obj,ok] of [[503,{},false],[201,{ok:true},false],[201,{ok:true,caseId},true]]) {
    reply = Response.json(obj,{status});
    assert.equal(await request(config,outgoing),ok);
  }
  assert.equal(stub.mock.callCount(),4);
});
