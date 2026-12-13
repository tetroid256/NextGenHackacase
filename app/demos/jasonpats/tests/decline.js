(function(){const log=[];const ok=(c,m)=>log.push((c?'PASS ':'FAIL ')+m);const q=s=>document.querySelector(s);
try{
 document.querySelector('[data-act=clock][data-v="20:00"]').click();
 // an item whose suggestion is No discount
 const row=[...document.querySelectorAll('.count-row')].find(r=>/No discount/.test(r.querySelector('.sugg').textContent));
 const id=row.querySelector('[data-act=mdApply]').dataset.id;
 q(`[data-act=mdChange][data-id=${id}]`).click(); q(`[data-act=mdPick][data-id=${id}][data-v="0.5"]`).click(); q(`[data-act=mdReason][data-id=${id}]`).click();
 ok(!!q(`[data-act=mdDecline][data-id=${id}]`),'20:00 '+id+': 0% → 50% waits for the chief');
 q(`[data-act=mdDecline][data-id=${id}]`).click();
 ok(/chief said no/.test(q('#tablet').textContent),'decline keeps the suggestion and says so');
 q(`[data-act=mdUndo][data-id=${id}]`).click();
 ok(!!q(`[data-act=mdApply][data-id=${id}]`) && !q(`[data-act=mdApprove][data-id=${id}]`),'undo returns to a clean row (no old request comes back)');
 q(`[data-act=mdChange][data-id=${id}]`).click(); q(`[data-act=mdPick][data-id=${id}][data-v="0.2"]`).click(); q(`[data-act=mdReason][data-id=${id}]`).click();
 ok(!q(`[data-act=mdApprove][data-id=${id}]`) && /changed/.test(q('#tablet').textContent),'small change (0% → 20%) needs no second OK');
}catch(e){log.push('EXC '+e.message);}
const pre=document.createElement('pre');pre.id='testlog';pre.textContent=log.join('\n');document.body.appendChild(pre);})();
