// v2: steps instead of the clock, food-name data panel, inline weather switches.
(function(){
  const log=[]; const ok=(c,m)=>log.push((c?'PASS ':'FAIL ')+m);
  window.addEventListener('error',e=>log.push('ERROR '+e.message));
  const q=s=>document.querySelector(s);
  const click=s=>{const el=q(s); if(!el){log.push('MISSING '+s);return false;} el.click(); return true;};
  const bad=t=>/NaN|undefined|Infinity|\[object/.test(t);
  const key=k=>document.dispatchEvent(new KeyboardEvent('keydown',{key:k}));
  const panel=()=>q('#item-panel');
  try{
    const nav=q('#clock').textContent;
    ok(!/\d\d:\d\d/.test(nav),'no clock times in the top bar ('+nav.trim()+')');
    ok(document.querySelectorAll('#clock [data-act=step]').length===5,'5 named steps');
    ok(!q('#toggles').textContent.trim(),'no weather switches in the top bar');
    ok(document.body.classList.contains('simple'),'simple view by default (explanations hidden)');
    key('i'); ok(!document.body.classList.contains('simple') && /Details on/.test(q('#views').textContent),'key I → Details on');
    click('[data-act=details]'); ok(document.body.classList.contains('simple'),'Details button → back to simple');
    ok(/Pre-orders for tomorrow/.test(q('#tablet').textContent),'step 1 = pre-orders');
    click('[data-act=clock][data-v="14:00"]');
    ok(/closed at 14:00/.test(q('#tablet').textContent) && /Wednesday/.test(q('#phone').textContent),'close-orders button works inside step 1');
    ok(q('#clock .on').textContent.includes('Pre-orders'),'still on step 1 after closing orders');
    click('.next-step [data-act=step]');
    ok(/Tomorrow's cooking plan/.test(q('#tablet').textContent),'Next → step 2 plan');
    const sugg=id=>{const row=[...document.querySelectorAll('.plan-row')].find(r=>r.innerHTML.includes('data-id="'+id+'"')); return Number(row.querySelector('.big').textContent);};
    const k0=sugg('karaage'); click('.lead [data-act=rainTomorrow]'); const k1=sugg('karaage');
    ok(k1>k0,'weather switch inside the plan: rain→sunny raises karaage '+k0+'→'+k1); click('.lead [data-act=rainTomorrow]');
    // food panel
    ok(document.querySelectorAll('#tablet [data-act=itemOpen]').length===8,'8 food names are tappable');
    click('#tablet [data-act=itemOpen][data-id=karaage]');
    let t=panel().textContent;
    ok(!panel().hidden && /Karaage bento/.test(t),'tap karaage → its data panel');
    ok(/step by step/.test(t) && /data we use/.test(t) && /Last 8 weeks/.test(t) && /12 months/.test(t),'panel has the 4 sections');
    ok(!bad(t),'panel has no NaN/undefined');
    ok([...panel().querySelectorAll('.ip-data tr')].length===11,'10 data sources listed');
    const endVal=Number(panel().querySelector('tr.end td.v').textContent);
    ok(endVal===sugg('karaage'),'panel total = plan suggestion ('+endVal+')');
    ok(panel().querySelector('svg.chart'),'panel chart');
    click('#item-panel [data-act=itemOpen][aria-label="next item"]');
    ok(/Makunouchi/.test(panel().textContent),'› goes to the next item');
    key('Escape'); ok(panel().hidden,'Esc closes the panel');
    click('#tablet [data-act=itemOpen][data-id=sushi]'); click('.ip-backdrop'); ok(panel().hidden,'clicking outside closes the panel');
    // every item renders
    let allOk=true; for(const it of FF.ITEMS){ click('#tablet [data-act=itemOpen][data-id='+it.id+']'); if(bad(panel().textContent)||!panel().querySelector('tr.end')) allOk=false; click('[data-act=itemClose]'); }
    ok(allOk,'all 8 panels render cleanly');
    // ---- Scene S1, cooking (docs/day2/agent-brief.md §3) ----
    ok(sugg('karaage')===43,'S1: karaage suggestion is 43 with rain forecast (got '+sugg('karaage')+')');
    const why=[...document.querySelectorAll('.plan-row')].find(r=>r.innerHTML.includes('data-id="karaage"')).querySelector('.why').textContent;
    ok(/last 4 Tuesdays 50\.0/.test(why) && /rain ×0\.85/.test(why),'S1: why line = last 4 Tuesdays 50.0 · rain ×0.85');
    for(let i=0;i<5;i++) click('[data-act=plan][data-id=karaage][data-v="1"]');
    ok(!q('[data-act=planReason][data-id=karaage]') && !!q('[data-act=reasonOpen][data-id=karaage]'),'small change (48): no chips, just "add a reason"');
    click('[data-act=reasonOpen][data-id=karaage]');
    ok(/optional/.test(q('#tablet').textContent) && !!q('[data-act=planReason][data-id=karaage]'),'S1: tap "add a reason" → chips (optional below 15%)');
    ok(!q('[data-act=planConfirm]').disabled,'S1: 48 can be confirmed without a reason');
    click('[data-act=planReason][data-id=karaage][data-v=event]');
    click('[data-act=planConfirm]');
    ok(/Karaage bento 43 → 48 \(Local event\)/.test(q('#tablet').textContent),'S1: plan saved "43 → 48 (Local event)"');
    click('#tablet [data-act=itemOpen][data-id=karaage]');
    ok(/The chief chose/.test(panel().textContent) && /Local event/.test(panel().textContent) && /×0\.85/.test(panel().textContent),'panel shows the rule, the chief\'s 48 and the reason');
    key('Escape');
    // step 3
    click('.next-step [data-act=step]');
    ok(/Count what's left/.test(q('#tablet').textContent),'Next → step 3 prices');
    // ---- Scene S1/S2, 18:30 ----
    const krow=()=>[...document.querySelectorAll('.count-row')].find(r=>r.innerHTML.includes('data-id="karaage"'));
    ok(krow().querySelector('.stepper span').textContent==='10','S1: 10 karaage left at 18:30');
    ok(/Today's forecast: 🌧️ rain/.test(q('.wx-bar').textContent),'today\'s forecast shown: rain');
    ok(/No discount/.test(krow().querySelector('.sugg').textContent),'S2: rain as forecast → no discount');
    click('[data-act=mdOpen][data-id=karaage]'); let vt=krow().textContent;
    ok(/¥3,980/.test(vt) && /¥2,985/.test(vt),'S2: values 0% ¥3,980 · 20% ¥2,985 (team spec)'); click('[data-act=mdOpen][data-id=karaage]');
    click('[data-act=wxNow][data-v=heavier]');
    ok(/20% off → ¥318/.test(krow().querySelector('.sugg').textContent),'S1: heavier rain than forecast → 20% off (¥318)');
    click('[data-act=mdOpen][data-id=karaage]'); vt=krow().textContent;
    ok(/¥2,914/.test(vt) && /¥3,035/.test(vt) && /¥2,562/.test(vt),'S1: values 0% ¥2,914 · 20% ¥3,035 · 30% ¥2,562 (team spec)'); click('[data-act=mdOpen][data-id=karaage]');
    click('[data-act=wxNow][data-v=dry]'); ok(/No discount/.test(krow().querySelector('.sugg').textContent),'dry evening → no discount');
    key('r'); ok(JSON.parse(localStorage.getItem('freshflow-demo-v2')).wxNow!=='dry','key R cycles the weather');
    click('[data-act=wxNow][data-v=heavier]');
    click('#tablet [data-act=itemOpen][data-id=karaage]'); ok(/10 left tonight/.test(panel().textContent),'panel shows tonight\'s 18:30 count'); key('Escape');
    click('[data-act=mdApplyAll]');
    key('4'); ok(/Last hour/.test(q('#tablet').textContent),'key 4 → last hour'); click('[data-act=mdApplyAll]');
    key('5'); ok(/Closing/.test(q('#tablet').textContent),'key 5 → closing'); click('[data-act=closeSave]');
    ok(/fitted again/.test(q('#tablet').textContent),'weigh-in re-fits the model');
    key('2'); ok(sugg('karaage')===43,'S1 survives the weigh-in: karaage still 43 after re-fit (got '+sugg('karaage')+')'); key('5');
    click('#tablet [data-act=itemOpen][data-id=karaage]'); ok(/binned tonight/.test(panel().textContent),'panel shows tonight\'s weigh-in'); key('Escape');
    click('.next-step [data-act=view]'); ok(!q('#manager').hidden && !q('#clock .on'),'last Next → Manager, no step highlighted');
    key('d'); ok(!q('#data').hidden,'key D → Data & AI');
    key('1'); ok(!q('#store').hidden && /Pre-orders/.test(q('#clock .on').textContent),'key 1 → back to step 1');
    ok(!/\d\d:\d\d/.test(q('#caption .t').textContent),'caption shows the step, not a time');
    ok(localStorage.getItem('freshflow-demo-v2') && JSON.parse(localStorage.getItem('freshflow-demo-v1')||'{}').itemOpen===undefined,'v2 saves its own state (old demo untouched)');
  }catch(e){ log.push('EXCEPTION '+e.message+' '+e.stack); }
  const pre=document.createElement('pre'); pre.id='testlog'; pre.textContent=log.join('\n'); document.body.appendChild(pre);
})();
