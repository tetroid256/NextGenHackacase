(function(){
  const qs=new URLSearchParams(location.search); let seed=Number(qs.get('fz')||1); const STEPS=Number(qs.get('n')||1500); const KEY=qs.get('key')||'freshflow-demo-v1';
  const rnd=()=>{seed=(seed*1103515245+12345)%2147483648; return seed/2147483648;};
  window.confirm=()=>true;
  const fails=[]; const trace=[]; let errs=[];
  window.addEventListener('error',e=>errs.push(e.message));
  const vis=el=>el.offsetParent!==null;
  function check(step){
    const bad=[];
    if(errs.length){bad.push('JS error: '+errs.join(' | ')); errs=[];}
    const txt=['#phone','#tablet','#manager','#data','#item-panel','#caption','#tablet-label'].map(s=>{const e=document.querySelector(s);return e&&vis(e)?e.textContent:'';}).join(' ');
    const m=txt.match(/NaN|undefined|Infinity|\[object|\bnull\b/); if(m) bad.push('bad text: '+m[0]+' …'+txt.slice(Math.max(0,m.index-60),m.index+20));
    document.querySelectorAll('.stepper > span').forEach(sp=>{ if(vis(sp) && !/^\d+$/.test(sp.textContent)) bad.push('stepper shows "'+sp.textContent+'"'); });
    const tab=document.querySelector('#tablet');
    if(vis(tab)){
      const t=tab.textContent;
      if(/Plan saved/.test(t) && tab.querySelector('.row.need')) bad.push('plan saved while a row still needs something');
      if(/Plan saved/.test(t) && tab.querySelector('[data-act=planConfirm]').disabled) bad.push('plan saved but confirm disabled');
      const rows=tab.querySelectorAll('.count-row');
      if(rows.length){
        if(rows.length!==8) bad.push('count rows '+rows.length);
        rows.forEach((r,i)=>{ const n=['[data-act=mdApply]','[data-act=mdApprove]','[data-act=mdUndo]'].filter(s=>r.querySelector(s)).length; if(n!==1) bad.push('count row '+i+' has '+n+' state controls'); });
        const unpriced=tab.querySelectorAll('[data-act=mdApply]').length, waiting=tab.querySelectorAll('[data-act=mdApprove]').length;
        if(/All priced/.test(t) && (unpriced||waiting)) bad.push('All priced but '+unpriced+' unpriced, '+waiting+' waiting');
        if(!/All priced/.test(t) && !unpriced && !waiting) bad.push('everything priced but no All priced note');
      }
      if(tab.querySelectorAll('.close-row').length && tab.querySelectorAll('.close-row').length!==8) bad.push('close rows wrong');
    }
    let st; try{ st=JSON.parse(localStorage.getItem(KEY)); }catch(e){ bad.push('state not JSON'); }
    if(st){
      for(const k of ['a1','a2']){ const w=k==='a1'?st.w1:st.w2; for(const id in (w||{})) if(st[k][id]) bad.push(id+' both applied and waiting ('+k+')'); }
      for(const k of ['c1','c2','binned']) if(st[k]) for(const id in st[k]) if(!(st[k][id]>=0)) bad.push(k+'.'+id+'='+st[k][id]);
      for(const id in st.plan) if(!(st.plan[id]>=0)) bad.push('plan '+id+'='+st.plan[id]);
    }
    if(bad.length && fails.length<15) fails.push('step '+step+': '+bad.join(' ; ')+'\n   last: '+trace.slice(-6).join(' > '));
  }
  const keys=(qs.get('keys')||'1,2,3,4,5,6,r,f,m,s').split(',');
  for(let step=0;step<STEPS;step++){
    try{
      if(rnd()<0.12){ const k=keys[Math.floor(rnd()*keys.length)]; trace.push('key '+k); document.dispatchEvent(new KeyboardEvent('keydown',{key:k})); }
      else{
        const els=[...document.querySelectorAll('[data-act]')].filter(e=>vis(e)&&!e.disabled);
        // fewer resets so the monkey gets deep into the story
        const W={cart:0.1,reserve:0.2,reseed:0.2,view:0.3,clock:0.5,reset:0.03,rainNow:0.5,rainTomorrow:0.4,planOpen:0.3,
                 mdPick:4,mdReason:6,mdApprove:6,mdDecline:6,planOk:6,planReason:4,planConfirm:3,closeSave:3,mdChange:2,plan:2};
        const wt=e=>W[e.dataset.act]??1; const tot=els.reduce((a,e)=>a+wt(e),0); let x=rnd()*tot, el=els[0];
        for(const e of els){ x-=wt(e); if(x<=0){el=e;break;} }
        trace.push(el.dataset.act+(el.dataset.id?':'+el.dataset.id:'')+(el.dataset.v?'='+el.dataset.v:'')+'@'+(JSON.parse(localStorage.getItem(KEY)||'{}').clock||'?'));
        el.click();
      }
    }catch(e){ errs.push('EXC '+e.message); }
    check(step);
  }
  const acts={}; trace.forEach(t=>{const a=t.split(/[:=@ ]/)[0]+(t.startsWith('key')?' '+t.split(' ')[1]:''); acts[a]=(acts[a]||0)+1;});
  const pre=document.createElement('pre'); pre.id='testlog';
  pre.textContent=(fails.length?fails.join('\n'):'NO PROBLEMS')+'\nCOVERAGE '+Object.keys(acts).sort().map(k=>k+':'+acts[k]).join(' ');
  document.body.appendChild(pre);
})();
