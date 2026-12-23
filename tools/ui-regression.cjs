// npm install --no-save playwright-core && node tools/ui-regression.cjs
// Isolated headless Chrome. No server, external resources, analytics or personal profile.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const origin = 'https://musicapp.test/';
const glossary = 'словарик терминов/index.html';
const allowed = new Set(['index.html', glossary, 'hw.js', 'blitz.js', 'qrcode.min.js']);
async function contrast(page, selector) {
  const ratio = await page.locator(selector).first().evaluate(el => {
    function lum(rgb) {
      const [r,g,b] = rgb.match(/\d+/g).map(x => x/255).map(x =>
        x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
      return .2126*r+.7152*g+.0722*b;
    }
    const text = lum(getComputedStyle(el).color);
    while(getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)') el=el.parentElement;
    const bg = lum(getComputedStyle(el).backgroundColor);
    return (Math.max(text,bg)+.05)/(Math.min(text,bg)+.05);
  });
  assert(ratio >= 4.5, selector+' contrast '+ratio);
  console.log(selector,ratio.toFixed(2));
}
async function controls(page) {
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  for(const id of ['#tourNextBtn','#tourSkipBtn']) {
    assert(await page.locator(id).evaluate(el=>{
      const r=el.getBoundingClientRect();
      return r.width>0 && r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth &&
        document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===el;
    }),id+' not accessible');
  }
}
async function test(browser) {
  const page = await browser.newPage({serviceWorkers:'block',viewport:{width:1240,height:740},colorScheme:'dark'});
  page.setDefaultTimeout(4000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    const file=decodeURIComponent(url.pathname.slice(1));
    return url.origin+'/'===origin && allowed.has(file)
      ? route.fulfill({path:path.join(root,file),contentType:(file.endsWith('.js')?'text/javascript':'text/html')+'; charset=utf-8'}) : route.abort();
  });
  await page.goto(origin+'index.html');
  await page.waitForSelector('#tourNextBtn');
  await controls(page);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'tourSkipBtn');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'tourNextBtn');
  const y=await page.evaluate(()=>scrollY);
  await page.mouse.move(20,20);
  await page.mouse.wheel(0,2400);
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>scrollY),y);
  await controls(page);
  await page.click('#tourNextBtn');
  await page.click('#tourPrevBtn');
  await page.setViewportSize({width:320,height:260});
  await controls(page);
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  await page.waitForTimeout(100);
  await controls(page);
  await page.keyboard.press('Escape');
  assert(await page.isHidden('#tourTip'));
  assert.equal(await page.evaluate(()=>localStorage.musicapp_onboarding_seen),'1');
  await page.setViewportSize({width:390,height:680});
  await page.click('#tourBtn');
  await page.click('#tourSkipBtn');
  await page.click('#tourBtn');
  const count=await page.locator('.tour-dot').count();
  assert(count>1);
  for(let i=0;i<count;i++){await controls(page);await page.click('#tourNextBtn')}
  assert(await page.isHidden('#tourBackdrop'));
  assert.notEqual(await page.evaluate(()=>getComputedStyle(document.documentElement).overflowY),'hidden');
  await page.reload();
  await page.waitForTimeout(800);
  assert(await page.isHidden('#tourTip'));
  await contrast(page,'.mcard-desc');
  const saved = {mvpro3:'{"Andante":"known"}',musicapp_glossary_favorites:'["Andante"]',
    musicapp_glossary_srs:'{"Andante":{"box":3,"due":"2025-01-01"}}'};
  await page.evaluate(data=>Object.assign(localStorage,data),saved);
  await page.goto(origin+glossary);
  await contrast(page,'.fbtn:not(.active)');
  await contrast(page,'.card-example');
  await contrast(page,'.card-hint');
  await page.fill('#termSearch','форте');
  await page.click('#themeBtn');
  await page.waitForTimeout(350);
  await contrast(page,'.fbtn:not(.active)');
  await page.click('#themeBtn');
  await page.waitForTimeout(350);
  await contrast(page,'.fbtn.active');
  const n=await page.evaluate(()=>filtered().length);
  assert(n>1 && n<350);
  for(const mode of ['#tab1','#tab2']){
    await page.click(mode);
    assert(await page.isVisible('#termSearch'));
    assert.equal(await page.inputValue('#termSearch'),'форте');
    assert.equal(await page.evaluate(()=>mode==='quiz'?qDeck.length:mPairs.length),Math.min(n,mode==='#tab1'?350:6));
    await page.click('#filterToggle');
    assert(await page.isVisible('#searchClearBtn'));
    await page.click('#searchClearBtn');
    assert.equal(await page.inputValue('#termSearch'),'');
    assert.equal(await page.evaluate(()=>filtered().length),350);
    await page.fill('#termSearch','форте');
  }
  await page.click('#tab0');
  await page.click('#searchClearBtn');
  await page.click('[data-topic="темп"]');
  await page.fill('#termSearch','zzzzzz');
  await page.click('#tab1');
  assert(await page.isVisible('.empty-state'));
  await page.click('#searchClearBtn');
  assert(await page.evaluate(()=>qDeck.length>0 && qDeck.every(x=>x.topic==='темп')));
  for(const [key,value] of Object.entries(saved))
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),value);
  await page.fill('#termSearch','andante');
  await page.evaluate(()=>{
    const b=[...document.querySelectorAll('.quiz-opt')].find(el=>el.textContent===def(qDeck[0]));
    b.click();
  });
  await page.click('#searchClearBtn');
  await page.waitForTimeout(1050);
  assert.equal(await page.evaluate(()=>qIdx),0);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.mvpro3).Andante),'known');
  await page.click('#tab0');
  await page.click('[data-topic="all"]');
  await page.fill('#termSearch','форте');
  await page.click('#tab2');
  await page.evaluate(()=>{
    for(const term of document.querySelectorAll('[data-side="term"]')){
      term.click();
      document.querySelector('[data-side="def"][data-id="'+term.dataset.id+'"]').click();
    }
    document.querySelector('#searchClearBtn').click();
  });
  await page.waitForTimeout(450);
  assert.equal(await page.locator('[data-side="term"]').count(),6);
  assert.deepEqual(errors,[]);
  console.log('OK',count,'tour steps,',n,'search results');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try { await test(browser); } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
