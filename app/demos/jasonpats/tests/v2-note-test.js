// v2 note box: the AI's read never becomes a number (team rule); only learned factors change the plan.
(async function(){
  const log=[]; const ok=(c,m)=>log.push((c?'PASS ':'FAIL ')+m);
  window.addEventListener('error',e=>log.push('ERROR '+e.message));
  const q=s=>document.querySelector(s);
  const click=s=>{const el=q(s); if(!el){log.push('MISSING '+s);return false;} el.click(); return true;};
  const until=async (f,ms=8000)=>{const t=Date.now(); while(Date.now()-t<ms){ if(f()) return true; await new Promise(r=>setTimeout(r,50)); } return false;};
  const sugg=id=>{const row=[...document.querySelectorAll('.plan-row')].find(r=>r.innerHTML.includes('data-id="'+id+'"')); return Number(row.querySelector('.big').textContent);};
  try{
    click('[data-act=step][data-v="1"]');
    ok(sugg('karaage')===43,'start: karaage 43');
    const chips=q('.note-examples').textContent;
    ok(/Japanese: "Shrine festival tomorrow, busy from evening"/.test(chips),'Japanese example is labelled in English');
    // rival store's sale: a hint, not a number
    click('[data-act=noteExample][data-v="1"]');
    ok(await until(()=>/Use in plan/.test(q('#tablet').textContent)),'rival-sale note read');
    ok(/may sell less/.test(q('#tablet').textContent) && /hint only/.test(q('#tablet').textContent),'shown as a hint (direction, no %)');
    click('[data-act=noteUse]');
    ok(sugg('karaage')===43,'hint does not change the number: karaage still 43 (got '+sugg('karaage')+')');
    ok(/your call/.test(q('#tablet').textContent),'why line says it is the chief\'s call');
    click('[data-act=noteIgnore]');
    // sports day: the learned event factor does change it
    click('[data-act=noteExample][data-v="0"]');
    ok(await until(()=>/Use in plan/.test(q('#tablet').textContent)),'sports-day note read');
    click('[data-act=noteUse]');
    const k=sugg('karaage');
    ok(k>43 && /event ×1\.\d\d/.test(q('#tablet').textContent),'event uses the learned factor: 43 → '+k);
    click('#tablet [data-act=itemOpen][data-id=karaage]');
    ok(/Local event/.test(q('#item-panel').textContent) && /event rows/.test(q('#item-panel').textContent),'panel shows the learned event step');
  }catch(e){ log.push('EXCEPTION '+e.message+' '+e.stack); }
  const pre=document.createElement('pre'); pre.id='testlog'; pre.textContent=log.join('\n'); document.body.appendChild(pre);
})();
