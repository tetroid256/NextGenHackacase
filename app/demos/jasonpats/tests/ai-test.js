// AI path: note box → model inputs → plan changes; Data & AI screen; learning after the weigh-in.
(async function(){
  const log=[]; const ok=(c,m)=>log.push((c?'PASS ':'FAIL ')+m);
  window.addEventListener('error',e=>log.push('ERROR '+e.message));
  const q=s=>document.querySelector(s);
  const click=s=>{const el=q(s); if(!el){log.push('MISSING '+s);return false;} el.click(); return true;};
  const until=async (f,ms=8000)=>{const t=Date.now(); while(Date.now()-t<ms){ if(f()) return true; await new Promise(r=>setTimeout(r,50)); } return false;};
  const sugg=id=>{const row=[...document.querySelectorAll('.plan-row')].find(r=>r.innerHTML.includes('data-id="'+id+'"')); return row?Number(row.querySelector('.big').textContent):NaN;};
  try{
    ok(!!window.FFAI && window.FFAI.ready,'ai.js loaded');
    ok(window.FFAI.D.N===73000,'dataset has 73,000 rows');
    click('[data-act=clock][data-v="18:00"]');
    ok(!!q('#note-text') && !!q('[data-act=noteAsk]'),'note box on the plan screen');
    ok(/regression/.test(q('#tablet').textContent),'suggestions say they come from the regression');
    const k0=sugg('karaage'), s0=sugg('sushi');
    click('[data-act=noteExample][data-v="0"]');
    ok(await until(()=>/Use in plan/.test(q('#tablet').textContent)),'sports-day note read (no key → offline backup)');
    ok(/offline backup/.test(q('#tablet').textContent),'offline backup is labelled as not AI');
    ok(sugg('karaage')===k0,'nothing changes before the chief taps');
    click('[data-act=noteUse]');
    const k1=sugg('karaage');
    ok(k1>k0 && k1<=Math.round(k0*1.35),'event raises karaage '+k0+' → '+k1);
    ok(sugg('sushi')===s0,'sushi not in the event list: unchanged ('+s0+')');
    ok(/event \+2\d%/.test(q('#tablet').textContent),'why line shows the learned event effect');
    click('[data-act=noteIgnore]');
    ok(sugg('karaage')===k0,'undo puts karaage back to '+k0);
    // competitor sale → AI-guess extra effect
    click('[data-act=noteExample][data-v="1"]');
    ok(await until(()=>/AI guess/.test(q('#tablet').textContent)),'competitor sale shows as an AI guess');
    click('[data-act=noteUse]');
    ok(sugg('karaage')<k0,'competitor sale lowers karaage '+k0+' → '+sugg('karaage'));
    // typing in the note does not trigger shortcuts
    const ta=q('#note-text'); ta.focus(); ta.dispatchEvent(new KeyboardEvent('keydown',{key:'m',bubbles:true}));
    ok(!q('#store').hidden,'typing "m" in the note does not jump to Manager');
    // HTML in a note is shown as text
    const S=JSON.parse(localStorage.getItem('freshflow-demo-v1'));
    q('#note-text').value='<img src=x onerror="window.__xss=1"> school'; click('[data-act=noteAsk]');
    await until(()=>/Use in plan/.test(q('#tablet').textContent));
    ok(!window.__xss && !q('#tablet img'),'note text is escaped');
    // Data & AI screen
    click('[data-act=view][data-v=data]');
    const t=q('#data').textContent;
    ok(!q('#data').hidden && q('#store').hidden && q('#manager').hidden,'Data & AI view shows alone');
    ok(/73,000/.test(t) && /12 months/.test(t) && !/NaN|undefined|Infinity/.test(t),'data screen renders numbers');
    ok(document.querySelectorAll('#data svg.chart').length===2,'two charts');
    ok(/Simulated data/.test(t),'says simulated');
    click('[data-act=aiTruth]'); ok(/hidden: /.test(q('#data').textContent),'hidden true values can be shown');
    // learning after the weigh-in
    click('[data-act=view][data-v=store]');
    click('[data-act=clock][data-v="18:30"]'); click('[data-act=mdApplyAll]');
    click('[data-act=clock][data-v="20:00"]'); click('[data-act=mdApplyAll]');
    click('[data-act=clock][data-v=Close]'); click('[data-act=closeSave]');
    const c=q('#tablet').textContent;
    ok(/fitted again/.test(c) && /73,00\d/.test(c) && !/NaN/.test(c),'weigh-in re-fits the regression: '+(c.match(/\d+ new rows \(now [\d,]+\)/)||[''])[0]);
    click('[data-act=bin][data-id=gyoza][data-v="1"]'); click('[data-act=closeSave]');
    ok(JSON.parse(localStorage.getItem('freshflow-demo-v1')).extra.length<=8,'saving twice does not add the night twice');
    click('[data-act=view][data-v=data]'); ok(/Tonight's learning/.test(q('#data').textContent),'data screen shows tonight\'s learning');
  }catch(e){ log.push('EXCEPTION '+e.message+' '+e.stack); }
  const pre=document.createElement('pre'); pre.id='testlog'; pre.textContent=log.join('\n'); document.body.appendChild(pre);
})();
