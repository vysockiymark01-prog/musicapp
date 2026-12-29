// Run with Playwright Core and Chrome. Only local files are served.
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), origin='https://music.test/';
const dirs=['','Нотная грамота','ритмический тренажер','слуховой анализ','музыкальные диктанты','цифровка','тональности','транспозиция','словарик терминов','музыкальные формы','муз-литература','цитаты','джазовая-гармония','инструменты оркестра','метроном','тюнер','сольфеджио','избранное'];
const route=i=>origin+(dirs[i]?dirs[i]+'/':'')+'index.html';
async function setup(browser,theme='dark'){
 const p=await browser.newPage({serviceWorkers:'block',colorScheme:theme,viewport:{width:390,height:844}});
 p.setDefaultTimeout(2500);
 p.on('pageerror',e=>{console.error('JS',decodeURI(p.url()),e.stack.slice(0,230));process.exitCode=1});
 await p.route('**/*',r=>{
 const u=new URL(r.request().url()),f=decodeURIComponent(u.pathname.slice(1)).normalize('NFC');
 if(u.origin+'/'!==origin||f.includes('..')||!fs.existsSync(path.join(root,f)))return r.abort();
 return r.fulfill({path:path.join(root,f),contentType:(f.endsWith('.js')?'text/javascript':'text/html')+'; charset=utf-8'});
 });
 await p.addInitScript(t=>{
 if(!localStorage.musicapp_theme)localStorage.musicapp_theme=t;
 localStorage.musicapp_onboarding_seen='1';
 localStorage.musicapp_lang='ru';
 window.starts=0;
 for(const cls of [OscillatorNode,AudioBufferSourceNode]){
  const start=cls.prototype.start;
  cls.prototype.start=function(...a){window.starts++;return start.apply(this,a)};
 }
 },theme);
 return p;
}
const tabs=['','.tab','.tab','','[id^=mtab-]','[id^=mtab-]','#modeQuiz,#modeExplore','.tab','.tab','#grpSmall,#grpLarge,#grpAll','#tab0,#tab1,#tab2','#quizBtn','#mtExercises,#mtStyles','.tab-btn','.sig-btn','#catBowedBtn,#catPluckedBtn,#catChromBtn','#tabNote,#tabScale,#tabPhrase',''];
tabs[3]='#tabIntervals,#tabChords,#tabChains,#tabResolution,#tabModes,#tabScales';
const tap=(p,s)=>p.locator(s).first().evaluate(b=>b.click());
async function measure(p,i,step){
 const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert(w<=2,'overflow '+[i,step,p.viewportSize().width,w]);
}
async function sweep(p){
 for(let i=0;i<dirs.length;i++){
 await p.goto(route(i));
 const text=await p.locator('#themeText').first().textContent({timeout:200}).catch(()=>null);
 if(text)assert.match(text,/светлая/i,dirs[i]);
 const btn=p.locator('#themeBtn,button:has(#themeText)').first();
 if(await btn.count()){
 await btn.evaluate(b=>b.click());
 assert(await p.evaluate(()=>document.documentElement.dataset.theme!=='dark'),dirs[i]);
 if(text)assert.match(await p.textContent('#themeText'),/тёмная/i,dirs[i]);
 await btn.evaluate(b=>b.click());
 }
 if([5,9,10,12].includes(i)){
 await tap(p,'#langBtn');assert.equal(await p.textContent('#themeText'),'Light');
 await tap(p,'#themeBtn');assert.equal(await p.textContent('#themeText'),'Dark');
 await tap(p,'#langBtn');await tap(p,'#themeBtn');await p.reload();assert.equal(await p.textContent('#themeText'),'Светлая');
 }
 for(const width of [1280,320,390]){
 await p.setViewportSize({width,height:width===320?568:820});
 await measure(p,i,'entry');
 if(!tabs[i]) continue;
 const list=p.locator(tabs[i]);
 const n=await list.count();
 for(let j=0;j<n;j++){
 const b=list.nth(j);
 if(!await b.isVisible())continue;
 await b.evaluate(b=>b.click());
 await measure(p,i,j);
 }
 }
 }
}
async function probe(p){
 const result={};
 await p.goto(route(0));
 result.timer=await p.evaluate(()=>{toggleTimer();const d=getTimerData();d.startedAt-=1100;saveTimerData(d);toggleTimer();localStorage.mvpro3='{"Andante":"known"}';return [getPracticeData().streak.current,!!collectAppData().mvpro3]});
 await p.goto(route(1));await tap(p,'#rhythmTab');
 result.notation=await p.evaluate(()=>[document.querySelectorAll('#durationGrid svg').length,document.querySelector('#durationGrid').textContent.trim().slice(0,15)]);
 await tap(p,'#composerTab');result.composer=await p.locator('#composerDurationGrid svg').count();
 await p.goto(route(2));await tap(p,'#tab1');
 result.beams=await p.evaluate(()=>{exIdx=1;renderExercise();const tag=document.querySelector('.find-tag').innerText;findErrorClick(1);return [tag,document.getElementById('successText').textContent,getExercises().length]});
 await p.goto(route(4));
 result.dict=await p.evaluate(()=>{
 const len=a=>a.reduce((s,n)=>s+n.dur,0);
 let mismatches=0,short=0;
 for(let i=0;i<30;i++){startTwoVoice();if(len(tvEx.treble)!==len(tvEx.bass))mismatches++}
 const g={...GRADE_CFG['3-4'],timeSigs:[4]};
 for(let i=0;i<150;i++){const ex=generateMelody(mEx.key,g,'treble');if(len(ex.notes)!==4*g.bars)short++}
 switchTab('rhythm');rInput=rEx.notes.map(n=>({...n}));checkRhythm();checkRhythm();
 const repeat=rScore.c;
 startRhythm();rInput=rEx.notes.map(n=>({...n}));showRAnswer();checkRhythm();
 startRhythm();rInput=Array.from({length:rEx.timeSig*getG().bars-1},()=>({midi:71,dur:1}));rDur=2;rAddDur();
 return [mismatches,short,repeat,rScore.c-repeat,len(rInput)-rEx.timeSig*getG().bars];
 });
 await p.goto(route(8));
 await p.evaluate(()=>{setSearch('ff');switchMode('quiz');const b=[...document.querySelectorAll('.quiz-opt')].find(b=>b.textContent===def(qDeck[0]));b.click();switchMode('match')});
 await p.waitForTimeout(1050);
 result.race=await p.evaluate(()=>[mode,!!document.querySelector('.quiz-wrap'),!!document.querySelector('.match-wrap')]);
 console.log('probe',JSON.stringify(result));
 assert.deepEqual(result.timer,[0,true]);
 assert.equal(result.notation[0],4);
 assert.equal(result.composer,4);
 assert.deepEqual(result.dict,[0,0,1,0,-1]);
 assert.deepEqual(result.race,['match',false,true]);
}async function races(p){
 const r={};
 await p.goto(route(11));
 r.quotes=await p.evaluate(()=>{
 document.getElementById('randomBtn').click();
 const q=ALL_QUOTES.findIndex(x=>x.ru.includes('Давайте вернёмся'));
 if(q===-1)throw Error('Verdi');
 const rand=Math.random;
 try{Math.random=()=> (q+.1)/ALL_QUOTES.length;toggleQuiz()}finally{Math.random=rand}
 const grid=document.getElementById('cardsGrid');
 return [quizIdx===q,grid.offsetWidth>0,document.getElementById('randomCard').offsetWidth>0,grid.textContent.includes('Джузеппе Верди')];
 });
 await tap(p,'#quizBtn');
 assert(await p.isVisible('#cardsGrid'));
 await p.goto(route(12));await tap(p,'#mtExercises');
 for(const toQuiz of [true,false]){
 const before=await p.evaluate(q=>{
 if(q){buildSel=buildEx.correct.slice(1);checkBuild();switchEx('quiz')}
 else{switchEx('quiz');quizPick(quizShuffled.ans);switchEx('build')}
 return document.getElementById('exContent').textContent;
 },toQuiz);
 await p.waitForTimeout(1700);
 r[toQuiz?'toQuiz':'toBuild']=before===await p.locator('#exContent').textContent();
 }
 await p.goto(route(8));await tap(p,'#tab1');await tap(p,'.bz-btn');await tap(p,'[data-a="go"]');
 r.late=await p.evaluate(()=>{const s=BLITZ._state();s.end=Date.now()-1;BLITZ.hit('glossary',true);return s.ok});
 console.log('races',r);
 return r;
}async function edges(p){
 await p.goto(route(1));
 await tap(p,'#testModeBtn');
 for(const level of [0,1,2]){
 await tap(p,'#levelBtn'+level);
 assert.equal(await p.evaluate(()=>{const {note,octave}=testNote;handleNoteClick(note,octave);return testAnswerLocked}),true);
 }
 await tap(p,'#readingTab');await tap(p,'#readingEditorBtn');
 await tap(p,'#readingEditorRestGrid [data-rest="half"]');
 await tap(p,'#readingEditorUndoBtn');await tap(p,'#readingEditorRestGrid [data-rest="whole"]');
 await p.fill('#readingEditorNameInput','QA-pause');await tap(p,'#readingEditorSaveBtn');
 await p.reload();assert(await p.evaluate(()=>customReadingMelodies.some(m=>m.name==='QA-pause'&&m.notes.length===1&&m.notes[0].isPause)));
 await tap(p,'#constructionTab');
 await p.evaluate(()=>{for(const id of ['postrIntervalsTab','postrChordsTab','postrScalesTab','postrKeysTab']){
 document.getElementById(id).click(); const ex=postrCurrentEx;
 postrUserAnswer=ex.kind==='keys'?ex.ks.key:ex.kind==='interval'?[ex.target]:ex.targets||ex.scaleNotes;
 postrCheckAnswer();if(!postrChecked)throw Error(id);
 }});
 await p.goto(route(2));
 await p.evaluate(()=>{
 setTimeSig('2/4');setDiff(1);exIdx=1;switchTab('group');checkAnswer();
 if(!document.querySelector('#errorBox.show'))throw Error('lost error');
 resetBeams();toggleBeam(1);checkAnswer();
 if(!document.querySelector('#successBox.show'))throw Error('lost success');
 switchTab('find');exIdx=2;renderExercise();});
 await p.waitForTimeout(1010);
 assert.equal(await p.evaluate(()=>exIdx),2);
 assert.equal(await p.locator('#checkBtn').count(),0);
 const gap=p.locator('#noteDisplay .find-choice:not(.beamed) .divider-line').first();
 assert.equal(await gap.evaluate(el=>getComputedStyle(el).borderStyle),'dashed');
 await gap.click();assert(await p.isVisible('#successBox'));
 await p.evaluate(()=>{
 switchTab('clap');const exp=clapOnsetsMs();clapT0=100;clapTimes=exp.map(t=>t+100);clapFinish(exp,200);
 if(!clapResult.ok)throw Error('clap');
 clapTimes=[];clapFinish(exp,200);if(clapResult.ok)throw Error('empty clap');
 });
 await p.goto(route(3));await tap(p,'#tabScales');await tap(p,'#sSubBuild');
 assert(await p.evaluate(()=>{sbNewExercise();sbSelected=new Set(sbCorrectSet);sbCheckBuild();return document.querySelector('#sbStatus').textContent===T[lang].sbCorrect}));
 await p.goto(route(4));
 assert.deepEqual(await p.evaluate(()=>{
 switchTab('rhythm');rInput=[{midi:71,dur:0.5}];checkRhythm();checkRhythm();
 switchTab('twovoice');showTVAnswer();checkTwoVoice();
 switchTab('errors');checkErrors();checkErrors();
 switchTab('meter');checkMeter(-1);checkMeter(-1);
 return [rScore.w,tvScore.w,eScore.w,mtScore.w];
 }),[1,0,1,1]);
 await p.goto(route(8));await tap(p,'#tab1');await tap(p,'.bz-btn');await tap(p,'[data-a="go"]');
 await p.evaluate(()=>BLITZ.hit('glossary',true));await tap(p,'#tab2');
 await p.waitForTimeout(600);assert(await p.isVisible('.match-wrap'));assert(!await p.evaluate(()=>BLITZ.on('glossary')));
 await p.goto(route(11));await p.fill('#searchInp','Верди');
 const visible=await p.locator('#cardsGrid .card:visible').count();assert(visible>0);
 await tap(p,'#quizBtn');assert(await p.isHidden('#cardsGrid'));
 await tap(p,'#quizBtn');assert.equal(await p.locator('#cardsGrid .card:visible').count(),visible);
 assert.equal(await p.inputValue('#searchInp'),'Верди');
 console.log('OK mode switches, saved reading, beams, claps, scale, dictation and quiz boundaries');
}async function scenarios(p){
 const go=i=>p.goto(route(i));
 const hit=s=>tap(p,s);
 await go(0);
 await p.selectOption('#profileGradeSelect','3-4');
 await p.reload();
 assert.equal(await p.inputValue('#profileGradeSelect'),'3-4');
 await p.selectOption('#profileGradeSelect','');
 assert.deepEqual(await p.evaluate(()=>{
 const pauseAfter=seconds=>{toggleTimer();const d=getTimerData(); d.startedAt=Date.now()-seconds*1000;saveTimerData(d);toggleTimer();return getPracticeData().streak.current};
 return [pauseAfter(1),pauseAfter(57),pauseAfter(3),pauseAfter(1)];
 }),[0,0,1,1]);
 await p.reload();
 assert(await p.isDisabled('#practiceMarkBtn'));
 await p.evaluate(()=>{localStorage.mvpro3='{"Andante":"known"}';localStorage.musicapp_glossary_favorites='["Andante"]'});
 const download=p.waitForEvent('download');
 await hit('#exportBtn');
 const backup=fs.readFileSync(await (await download).path());
 assert.equal(JSON.parse(backup).data.mvpro3,'{"Andante":"known"}');
 await p.evaluate(()=>{localStorage.removeItem('mvpro3');localStorage.removeItem('musicapp_glossary_favorites')});
 await p.setInputFiles('#importFile',{name:'sample.json',mimeType:'application/json',buffer:backup});
 await p.waitForFunction(()=>localStorage.mvpro3==='{"Andante":"known"}'&&localStorage.musicapp_glossary_favorites==='["Andante"]');
 console.log('OK practice, backup');
 await go(1);
 await hit('#rhythmTab');
 assert.deepEqual(await p.evaluate(()=>{
 const results=[];
 for(const b of document.querySelectorAll('.time-sig-btn')){
 b.click();for(let n=0;n<30;n++){generateNewRhythm();if(targetRhythm.reduce((s,x)=>s+x.val,0)!==parseInt(rhythmSig))throw Error('bar')}
 }
 targetRhythm=[DURATIONS[2],DURATIONS[1],DURATIONS[2]];
 document.querySelector('#showRhythmTargetBtn').click();
 const input=id=>document.querySelector('#durationGrid [data-duration="'+id+'"]').click();
 input('half');input('quarter');input('quarter');checkRhythm();
 results.push(document.querySelector('#feedbackText').classList.contains('wrong'));
 userRhythm=[];input('quarter');input('half');input('quarter');checkRhythm();
 results.push(document.querySelector('#feedbackText').classList.contains('correct'));
 for(const s of ['#durationGrid','#rhythmDisplay','#userRhythmBox'])results.push([...document.querySelectorAll(s+' svg[data-symbol]')].map(x=>x.dataset.symbol).join());
 return results;
 }),[true,true,'whole,half,quarter,eighth','quarter,half,quarter','quarter,half,quarter']);
 await hit('#rhModeRow button:last-child');
 assert.equal(await p.evaluate(()=>{
 let runs=0;
 for(const v of document.querySelectorAll('#dtVarRow button'))for(const l of document.querySelectorAll('#dtLvlRow [data-lv]')){
 v.click();l.click();dtNew();
 const i=dtQ.opts.findIndex(o=>dtQ.kind==='beats'?o===dtQ.item.beats:o.id===dtQ.item.id);
 const bad=dtScore.bad,ok=dtScore.ok;
 dtAnswer((i+1)%dtQ.opts.length);dtAnswer(i);
 if(dtScore.bad!==bad+1||dtScore.ok!==ok)throw Error('duplicate duration');
 dtNew();dtAnswer(dtQ.opts.findIndex(o=>dtQ.kind==='beats'?o===dtQ.item.beats:o.id===dtQ.item.id));
 if(dtScore.ok!==ok+1)throw Error('duration');runs++;
 }return runs;
 }),12);
 await hit('#composerTab');
 for(const id of ['composerDurationGrid','composerRestGrid'])assert.equal(await p.locator('#'+id+' svg[data-symbol]').count(),4);
 await hit('#composerDurationGrid [data-duration="eighth"]');
 await p.locator('#composerPianoKeys [data-note="C"]').first().dispatchEvent('mousedown');
 assert.equal(await p.evaluate(()=>composerNotes.at(-1)?.type),'eighth');
 await hit('#composerRestGrid [data-rest="quarter"]');
 assert(await p.evaluate(()=>composerNotes.at(-1).isPause));
 await hit('#composerUndoBtn');assert.equal(await p.evaluate(()=>composerNotes.length),1);
 await hit('#readingTab'); await hit('#readingEditorBtn');
 assert.equal(await p.locator('#readingEditorDurationGrid svg[data-symbol]').count(),4);
 for(const id of ['constructionTab','postrChordsTab','postrScalesTab','postrKeysTab','postrIntervalsTab'])await hit('#'+id);
 console.log('OK notation');
 await go(2);
 const beams=await p.evaluate(()=>{
 let total=0,types=new Set();
 switchTab('find');
 for(const ts of ['2/4','3/4','4/4','6/8'])for(const level of [1,2,3]){
 setTimeSig(ts);setDiff(level);
 const pool=getExercises();if(!pool.length)throw Error(ts+' '+level);
 for(let k=0;k<pool.length;k++){
 exIdx=k;renderExercise();const e=currentEx;
 const good=computeCorrectBeams(e.notes,e.ts);
 const diff=good.map((v,i)=>v!==beamState[i]?i:-1).filter(i=>i>=0);
 if(diff.length!==1)throw Error(JSON.stringify(e));
 const i=diff[0],missing=good[i];types.add(missing);
 const tag=document.querySelector('.find-tag').textContent;
 if(!tag.includes(missing?'промежуток':'лишнее'))throw Error(tag);
 const btn=document.querySelector('[data-divider="'+i+'"]');
 const before=scoreOk;btn.click();btn.click();
 if(scoreOk!==before+1||!document.querySelector('#successText').textContent.includes(missing?'не хватает':'лишнее'))throw Error('beam feedback');
 total++;
 }
 }
 setTimeSig('2/4');setDiff(1);exIdx=0;renderExercise();findErrorClick(0);
 if(!document.querySelector('#errorText').textContent.includes('лишнее'))throw Error('extra');
 switchTab('group');exIdx=1;renderExercise();toggleBeam(1);checkAnswer();
 switchTab('rules');switchTab('clap');return [total,types.size];
 });
 console.log('OK find',beams);
 await go(3);
 for(const [id,prefix] of [['Intervals','i'],['Chords','c'],['Resolution','r'],['Modes','m'],['Scales','se']]){
 await hit('#tab'+id);
 await hit('#'+prefix+'ListenBtn');
 const good=await p.evaluate(k=>({i:iCurrent,c:cCurrent,r:rCurrent,m:mCurrent,se:seCurrent})[k].id,prefix);
 const sel='#'+prefix+'AnswerGrid .ans-btn';
 await hit(sel+':not([data-id="'+good+'"])');
 await hit(sel+'[data-id="'+good+'"]');
 assert.equal(await p.textContent('#'+prefix+'Correct'),'1');
 assert.equal(await p.textContent('#'+prefix+'Wrong'),'1');
 await hit('#'+prefix+'NextBtn');
 }
 await hit('#sSubBuild');await hit('#tabChains');await hit('#chListenBtn');
 console.log('OK ear',await p.evaluate(()=>starts));
 await go(4);
 const n=await p.evaluate(()=>{
 let count=0;
 const len=a=>a.reduce((s,n)=>s+n.dur,0);
 for(const [g,cfg] of Object.entries(GRADE_CFG)){
 switchGrade(g);
 if(!cfg.durs.every(d=>DUR_INFO.some(x=>x.dur===d)))throw Error('missing input');
 for(const ts of cfg.timeSigs)for(let i=0;i<40;i++){
 const x=generateMelody(mEx.key,{...cfg,timeSigs:[ts]},'treble');
 if(len(x.notes)!==cfg.bars*ts)throw Error('short bar');count++;
 }
 for(let i=0;i<10;i++){startTwoVoice();if([tvEx.treble,tvEx.bass].some(v=>len(v)!==tvEx.timeSig*cfg.bars))throw Error('voices')}
 }
 switchGrade('1-2');startMelodic();mInput=mEx.notes.slice();checkMelodic();checkMelodic();
 switchTab('twovoice');tvTrebleIn=tvEx.treble.slice();tvBassIn=tvEx.bass.slice();checkTwoVoice();checkTwoVoice();
 switchTab('rhythm');rInput=rEx.notes.slice();checkRhythm();checkRhythm();
 startRhythm();rInput=rEx.notes.slice();showRAnswer();checkRhythm();
 switchTab('errors');eMarked=eEx.notes.flatMap((x,i)=>x.hasError?[i]:[]);checkErrors();checkErrors();
 switchTab('meter');checkMeter(mtEx.timeSig);checkMeter(mtEx.timeSig);
 return [count,mScore.c,tvScore.c,rScore.c,eScore.c,mtScore.c];
 });
 assert.deepEqual(n,[480,1,1,1,1,1]);console.log('OK dict',n);
 await go(5);
 assert.deepEqual(await p.evaluate(()=>{
 for(const g of ['1-2','3-4','5-6','7-8']){
 switchGrade(g); switchTab('identify');startIdentify();checkIdentify(idEx.sym);
 switchTab('build');bdSelected=bdEx.midis.slice();checkBuild();
 switchTab('sequence');setSqMode('build');sqSlotFilled=sqEx.seq.map(d=>degStrs2[d]);checkSeqComplete();
 setSqMode('identify');checkCadType(sqEx.cadType);
 }
 switchTab('build');bdSelected=[];checkBuild();switchTab('theory');
 return [idScore.c,bdScore.c,bdScore.w,sqScore.c];
 }),[4,4,1,8]);console.log('OK figured');
 await go(6);
 assert.deepEqual(await p.evaluate(()=>{
 for(let i=0;i<12;i++){selectKey(i,'maj');selectKey(i,'min')}
 setMode('quiz');
 for(let i=0;i<3;i++){
 setLevel(i);nextQuiz();showHint();
 const opts=[...document.querySelectorAll('#quizChoices .qc')];
 const correct=opts.find(b=>b.getAttribute('onclick').endsWith(",'"+b.textContent+"')"));
 if(!correct)throw Error('No correct choice');
 correct.click();correct.click();nextQuiz();
 const wrong=[...document.querySelectorAll('#quizChoices .qc')].find(b=>!b.getAttribute('onclick').endsWith(",'"+b.textContent+"')"));
 wrong.click();if(quizScore.c!==1||quizScore.w!==1)throw Error('key scoring');
 }
 setMode('explore');return [quizScore.c,quizScore.w]
 }),[1,1]);console.log('OK keys');
 await go(7);
 for(const [tab,id] of [[0,'intervalSel'],[1,'keyTo']]){
 await hit('#tab'+tab);await p.locator('#'+id).selectOption({index:2});
 }
 assert.deepEqual(await p.evaluate(()=>{
 showTab(2);document.querySelector('[data-idx="'+melCorrectIdx+'"]').click();
 showTab(3);document.querySelector('[onclick*="answerInstrument"][data-val="'+instrCorrect+'"]').click();
 showTab(4);document.querySelector('[onclick*="answerQuiz2"][data-val="'+quizCorrect2.val+'"]').click();
 nextQuiz2();[...document.querySelectorAll('[onclick*="answerQuiz2"]')].find(b=>+b.dataset.val!==quizCorrect2.val).click();
 return [melScore.c,instrScore.c,quizScore2.c,quizScore2.w]
 }),[1,1,1,1]);console.log('OK transpose');
 await go(8);
 await p.evaluate(()=>{
 if(MHW.parse('invalid'))throw Error('invalid link');
 const hw=MHW.parse(MHW.encode({v:1,t:'Урок',i:[{m:'glossary',k:'quiz',n:'Тест',g:1,p:{tl:'Andante'}}]}));
 MHW.setActive(hw);
 });
 await p.goto(route(8)+'?hwx=0');
 assert(await p.isHidden('#termSearch'));
 await p.evaluate(()=>{if(qDeck.length!==1||qDeck[0].term!=='Andante')throw Error('scope');
 [...document.querySelectorAll('.quiz-opt')].find(b=>b.textContent===def(qDeck[0])).click()});
 assert.equal(await p.evaluate(()=>MHW.active().prog[0].ok),1);
 await p.reload();assert.equal(await p.evaluate(()=>MHW.active().prog[0].ok),1);
 await p.evaluate(()=>MHW.clearActive());console.log('OK homework');
 await go(9);
 for(const s of ['#grpSmall','#grpLarge','#grpAll']){await hit(s);assert(await p.locator('.btn-more').count()>0)}
 await p.fill('#searchInp','рондо');await hit('.btn-more');assert(await p.evaluate(()=>!!expandedId));await hit('.btn-more');
 await p.fill('#searchInp','zzz123');assert.equal(await p.locator('.btn-more').count(),0);
 console.log('OK forms');
 await go(10);await p.fill('#searchInput','Бах');await hit('.fav-star');await p.fill('#searchInput','');
 await hit('#tab1');await hit('#tab2');
 assert.deepEqual(await p.evaluate(()=>{
 const pick=ok=>[...document.querySelectorAll('#quizChoices .qc')].find(b=>(b.textContent===quizCorrect)===ok).click();
 pick(false);nextQuiz();pick(true);showTab(0);
 return [quizScore.c,quizScore.w];
 }),[1,1]);console.log('OK history');
 await go(11);
 for(const id of ['eraBaroque','origFor','themeMusic','eraAll','origAll','themeAll','randomBtn','randomClose','quizBtn','quizHintBtn'])await hit('#'+id);
 assert.deepEqual(await p.evaluate(()=>{
 const pick=ok=>[...document.querySelectorAll('.qc-btn')].find(b=>(b.dataset.cid===quizCorrectId)===ok).click();
 pick(false);nextQuiz();pick(true);toggleQuiz();return [quizScore.c,quizScore.w];
 }),[1,1]);console.log('OK quotes');
 await go(12);await hit('#mtExercises');
 assert.deepEqual(await p.evaluate(()=>{
 buildSel=buildEx.correct.slice(1);checkBuild();
 for(const id of ['chains','ear','style','notation','quiz'])switchEx(id);
 quizPick(quizShuffled.ans);switchEx('chains');return [quizTotal,quizScore]
 }),[1,1]);
 const jazz=await p.locator('#exContent').textContent();await p.waitForTimeout(1700);
 assert.equal(await p.locator('#exContent').textContent(),jazz);console.log('OK jazz');
 await go(13);
 await p.fill('#instrSearch','скрипка');await hit('.fav-star');await hit('#searchClearBtn');await hit('#favToggleBtn');
 assert(await p.locator('.icard:visible').count()>0);
 await hit('#favToggleBtn');
 assert(await p.evaluate(()=>[...document.querySelectorAll('.music-btns a')].every(a=>a.protocol==='https:')));
 console.log('OK orchestra',await p.locator('.music-btns a').count());
 await go(14);
 assert.deepEqual(await p.evaluate(()=>{setBpm(-1);const min=bpm;setBpm(999);const max=bpm;setBpm(100);changeBpm(1);return [min,max,bpm]}),[30,240,101]);
 for(const s of ['#sndClick','#sndWood','#sndBeep']){
 await hit(s);await hit('#playBtn');await p.waitForTimeout(160);await hit('#playBtn');assert(!await p.evaluate(()=>isPlaying))
 }
 console.log('OK metronome',await p.evaluate(()=>starts));
 await go(15);
 await hit('#modeManual');await hit('#iBtn_balalaika');await hit('.str-btn');await hit('#playBtn');await hit('#modeAuto');
 assert(await p.evaluate(()=>{const n=freqToNote(440);return n.idx===9&&n.oct===4&&n.cents===0&&freqToNote(0)===null}));
 const deny=()=>Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{throw new DOMException('Denied','NotAllowedError')}}});
 await p.evaluate(deny);await hit('#startBtn');await p.waitForTimeout(80);assert(await p.isVisible('#micErrTitle'));
 console.log('OK tuner');
 await go(16);await p.evaluate(deny);
 for(const id of ['tabNote','tabScale','tabPhrase'])for(const r of ['regLow','regMid','regHigh']){
 await hit('#'+id);await hit('#'+r);
 assert(await p.evaluate(()=>{newExercise();revealHint();return targetMidis.length>0&&targetMidis.every(Number.isFinite)}))
 }
 await hit('#tabNote');await hit('.play-btn');await hit('#micToggleBtn');await p.waitForTimeout(100);
 assert(await p.isVisible('#micHint'));console.log('OK solfege',await p.evaluate(()=>starts));
 await go(17);const total=await p.locator('.fcard').count();assert(total>=2);await hit('.fcard-remove');
 await p.reload();assert.equal(await p.locator('.fcard').count(),total-1);
 console.log('OK favorites',total);

}async function notationRegression(p) {
  await p.setViewportSize({ width: 1024, height: 660 });
  await p.goto(route(6));
  await p.evaluate(() => {
    for (const [idx, k] of KEYS.entries())
      for (const type of ["min", "maj"]) {
        selectKey(idx, type);
        const row = [...document.querySelectorAll("#infoNotes .note-chip")];
        const tonic = k[type].short.replace(/m$/, "");
        if (
          row.length !== 7 ||
          row[0].textContent !== tonic ||
          !row[0].classList.contains("root")
        )
          throw Error(tonic);
        const wanted =
          type === "min" ? [5, 6, 0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5, 6];
        if (row.some((n, i) => n.textContent !== k.notes[wanted[i]]))
          throw Error("order " + tonic);
      }
  });
  await p.goto(route(1));
  await tap(p, "#constructionTab");
  assert.deepEqual(
    await p.evaluate(() => {
      const spell = (rootNote, semitones, direction) => {
        const target = addSemitones(
          rootNote,
          4,
          direction === "up" ? semitones : -semitones,
        );
        postrCurrentEx = {
          kind: "interval",
          rootNote,
          rootOctave: 4,
          intervalName: "Малая терция",
          target,
          semitones,
          direction,
        };
        return intervalSpelling(postrCurrentEx);
      };
      const cases = [
        spell("E", 3, "down").name,
        spell("D", 4, "up").name,
        spell("B", 1, "up").name,
        spell("C", 1, "down").name,
      ];
      spell("C", 3, "up");
      postrShowHint();
      const key = document.querySelector('.postr-black[onclick*="D#"]');
      cases.push(
        key.textContent,
        document.querySelector(".postr-hint-box").textContent.includes("Ми♭"),
      );
      key.click();
      cases.push(document.querySelector(".postr-answer-chip").textContent);
      postrCheckAnswer();
      cases.push(!!document.querySelector(".postr-result-box.success"));
      return cases;
    }),
    ["До♯", "Фа♯", "До", "Си", "Ми♭", true, "Ми♭", true],
  );
  await p.goto(route(12));
  await tap(p, "#mtExercises");
  assert.deepEqual(
    await p.evaluate(() => {
      const labels = (rootNote, id) => {
        const chord = JAZZ_CHORDS.find((x) => x.id === id);
        buildEx = {
          rootNote,
          rootOctave: 4,
          chord,
          correct: getChordNotes(rootNote, chord.intervals, 4),
        };
        buildHint = true;
        renderBuild();
        return document.querySelector("#exContent .hint-box b").textContent;
      };
      const result = [
        labels("C", "dim7"),
        labels("D", "maj7"),
        labels("C", "add9"),
        labels("C", "m7"),
      ];
      for (const n of ["D#", "G", "A#"]) {
        const key = [...document.querySelectorAll("#exContent [onclick]")].find(
          (b) => b.getAttribute("onclick").includes("('" + n + "',4)"),
        );
        result.push(key.textContent);
        key.click();
      }
      result.push(
        [...document.querySelectorAll(".answer-chip")]
          .map((c) => c.textContent)
          .join(" "),
      );
      checkBuild();
      result.push(!!document.querySelector(".result-box.ok"));
      return result;
    }),
    [
      "C — E♭ — G♭ — B♭♭",
      "D — F♯ — A — C♯",
      "C — E — G — D",
      "C — E♭ — G — B♭",
      "E♭",
      "G",
      "B♭",
      "E♭4 G4 B♭4",
      true,
    ],
  );
  await p.goto(route(4));
  await p.evaluate(() => {
    for (grade of Object.keys(GRADE_CFG))
      for (const ts of getG().timeSigs) {
        startMelodic();
        mEx.timeSig = ts;
        melodicClear();
        const measure = () => {
          const svg = document.querySelector("#mStaffArea svg");
          return [
            svg.getAttribute("viewBox"),
            svg.getBoundingClientRect().height,
            document.querySelector("#mPiano").getBoundingClientRect().top,
          ].join();
        };
        const before = measure();
        for (const act of [
          () => mPianoClick(60),
          () => mPianoClick(60),
          melodicUndo,
          () => mAddRest(getG().minDur),
          melodicClear,
        ]) {
          act();
          if (measure() !== before) throw Error("unstable " + grade + " " + ts);
        }
      }
  });
  await p.goto(route(0));
  await tap(p, "#tourBtn");
  const count = await p.locator(".tour-dot").count();
  for (let i = 1; i < count; i++) await tap(p, "#tourNextBtn");
  assert(
    await p.evaluate(
      () =>
        tourSteps[tourIndex].el ===
        document.querySelector("#m1").closest(".mcard"),
    ),
  );
  console.log("OK minor scales, intervals, jazz, staff geometry, tour");
}
async function main(){
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{const p=await setup(b);
 await sweep(p);console.log('OK 18 pages');
 await scenarios(p);
 await edges(p);
 const result=await races(p);
 assert.deepEqual(result,{quotes:[true,false,false,true],toQuiz:true,toBuild:true,late:0});
 const fresh=await setup(b);
 await probe(fresh);await notationRegression(await setup(b));}finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
