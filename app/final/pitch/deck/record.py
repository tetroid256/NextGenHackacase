"""Record the store-app walkthroughs with a visible cursor, click ripples and captions,
and dump the numbers the deck needs from the running pages.
Usage: python record.py <base_url> <out_dir>"""
import json, sys, time, pathlib, subprocess, shutil
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

BASE, OUT = sys.argv[1].rstrip('/'), pathlib.Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1280, 800

# Cursor, click ripple and caption bar drawn inside the page so they are recorded
OVERLAY = r"""
(() => {
  const css = `
    #ffx-cursor{position:fixed;left:0;top:0;width:26px;height:26px;margin:-4px 0 0 -4px;z-index:2147483647;pointer-events:none;
      background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26'><path d='M3 2 L3 22 L8.5 16.5 L12.5 25 L16 23.5 L12 15 L20 15 Z' fill='white' stroke='black' stroke-width='1.6'/></svg>") no-repeat;transition:transform .05s}
    .ffx-ripple{position:fixed;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:4px solid #ff3b30;z-index:2147483646;pointer-events:none;
      animation:ffxr .7s ease-out forwards}
    @keyframes ffxr{0%{transform:scale(.4);opacity:1}100%{transform:scale(4.2);opacity:0}}
    .ffx-dot{position:fixed;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#ff3b30aa;z-index:2147483646;pointer-events:none;animation:ffxd .5s ease-out forwards}
    @keyframes ffxd{0%{opacity:1}100%{opacity:0}}
    #ffx-cap{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);max-width:86%;background:#1f1d1aee;color:#fff;font:600 22px/1.35 system-ui,'Segoe UI',sans-serif;
      padding:12px 22px;border-radius:12px;z-index:2147483645;pointer-events:none;box-shadow:0 6px 20px #0005;text-align:center}
    #ffx-cap:empty{display:none}
    .ffx-box{position:fixed;border:4px solid #ffd23f;border-radius:10px;z-index:2147483644;pointer-events:none;box-shadow:0 0 0 9999px #00000038;transition:all .25s}`;
  function boot(){
    if (document.getElementById('ffx-cursor')) return;
    const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
    const c=document.createElement('div'); c.id='ffx-cursor'; document.body.appendChild(c);
    const cap=document.createElement('div'); cap.id='ffx-cap'; document.body.appendChild(cap);
    addEventListener('mousemove',e=>{c.style.left=e.clientX+'px';c.style.top=e.clientY+'px';},true);
    addEventListener('mousedown',e=>{
      const r=document.createElement('div'); r.className='ffx-ripple'; r.style.left=e.clientX+'px'; r.style.top=e.clientY+'px'; document.body.appendChild(r); setTimeout(()=>r.remove(),800);
      const d=document.createElement('div'); d.className='ffx-dot'; d.style.left=e.clientX+'px'; d.style.top=e.clientY+'px'; document.body.appendChild(d); setTimeout(()=>d.remove(),600);
    },true);
  }
  window.__cap = t => { boot(); document.getElementById('ffx-cap').textContent = t || ''; };
  window.__box = sel => { boot(); document.querySelectorAll('.ffx-box').forEach(b=>b.remove()); if(!sel) return;
    const el=document.querySelector(sel); if(!el) return; const r=el.getBoundingClientRect();
    const b=document.createElement('div'); b.className='ffx-box'; Object.assign(b.style,{left:(r.left-6)+'px',top:(r.top-6)+'px',width:(r.width+12)+'px',height:(r.height+12)+'px'}); document.body.appendChild(b); };
  if (document.readyState!=='loading') boot(); else addEventListener('DOMContentLoaded',boot);
  // keep overlay elements across the app's innerHTML re-renders (they live on <body>, the app on #app)
})();
"""

def to_mp4(webm, mp4):
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run([ff, '-y', '-loglevel', 'error', '-i', str(webm), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '22', '-movflags', '+faststart', '-an', str(mp4)], check=True)

def poster(page, path):
    page.screenshot(path=str(path))

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True)

    # ---- numbers for the deck (pitch page has every module loaded) ----
    ctx = browser.new_context(viewport={'width': W, 'height': H})
    pg = ctx.new_page(); pg.goto(BASE + '/pitch/index.html?lang=en'); pg.wait_for_timeout(800)
    data = pg.evaluate("""() => {
      const E = FF.engine, M = FF.mock, L = FF.learn();
      const r = FFR.mock.runReplay(FFR.mock.buildWorld(FFR.params.seed), FFR.params);
      const v = E.valueCalc();
      const est = M.lastFour('karaage');
      const sc = M.scorecard().map(b => ({ reason: b.reason, n: b.n, closer: b.chiefCloser, lift: b.avgLift, rule: b.becomesRule }));
      const cats = FFModel.CAT_IDS.map(c => ({ cat: c, rain: 1 + L.byCat[c].rain.pct, event: 1 + L.byCat[c].event.pct }));
      return { replay: { today: r.today, ff: r.freshflow, weeks: r.weeks, netYen: r.netYen, annual85: r.annual85, floor: FFR.engine.deckValue(FFR.params) },
        value: v, perStore: v.chainYear / 85, learn: { rows: L.rows, rainDays: L.rainDays, acc: { today: L.accuracy.today.miss, last4: L.accuracy.last4.miss, model: L.accuracy.model.miss,
          evToday: L.accuracy.today.eventMiss, evModel: L.accuracy.model.eventMiss }, cats }, scorecard: sc };
    }""")
    (OUT / 'data.json').write_text(json.dumps(data, indent=1, default=str), encoding='utf-8')
    ctx.close()

    def recorder(name):
        tmp = OUT / ('_' + name); shutil.rmtree(tmp, ignore_errors=True)
        c = browser.new_context(viewport={'width': W, 'height': H}, record_video_dir=str(tmp), record_video_size={'width': W, 'height': H})
        c.add_init_script("try{localStorage.setItem('freshflow-lang','en')}catch(e){}" + OVERLAY)
        return c, tmp

    def finish(c, tmp, name):
        page = c.pages[0]; vid = page.video.path(); c.close()
        to_mp4(vid, OUT / (name + '.mp4')); shutil.rmtree(tmp, ignore_errors=True)

    def move_click(page, sel, pause=900, nth=0):
        el = page.locator(sel).nth(nth); el.scroll_into_view_if_needed(); bb = el.bounding_box()
        x, y = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
        page.mouse.move(x, y, steps=28); page.wait_for_timeout(250)
        page.mouse.down(); page.wait_for_timeout(90); page.mouse.up()
        page.wait_for_timeout(pause)

    def cap(page, text, ms=0):
        page.evaluate('t => window.__cap(t)', text)
        if ms: page.wait_for_timeout(ms)

    def box(page, sel, ms=0):
        page.evaluate('s => window.__box(s)', sel)
        if ms: page.wait_for_timeout(ms)

    # ---- video 1: tomorrow's plan (chief) ----
    c, tmp = recorder('plan'); page = c.new_page()
    page.goto(BASE + '/store/index.html#/plan'); page.evaluate("localStorage.removeItem('freshflow-store-v1')"); page.reload(); page.wait_for_timeout(700)
    page.mouse.move(640, 300)
    cap(page, "16:30 · The chief opens tomorrow's plan on the kitchen tablet", 2300)
    cap(page, 'Tap a food name to see how its number is worked out')
    move_click(page, '.sname[data-id="karaage"]', 600)
    box(page, '.receipt', 0); cap(page, 'Last 4 same weekdays (full price only) → average 50 · rain forecast ×0.85 → suggests 43', 3600)
    box(page, None)
    cap(page, 'The chief knows about a school sports day: +5 adds to the number')
    move_click(page, '[data-a="pp5"][data-id="karaage"]', 1300)
    box(page, '#chips-karaage', 0); cap(page, 'Any change shows the reason chips. One tap records why.', 1800)
    move_click(page, '#chips-karaage [data-r="localEvent"]', 1200)
    box(page, None)
    cap(page, 'Confirm: the kitchen gets the plan; the reason goes to nearby stores')
    move_click(page, '[data-a="decide"]', 2600)
    poster(page, OUT / 'plan-poster.png')
    cap(page, '', 300)
    finish(c, tmp, 'plan')

    # ---- video 2: 18:30 markdowns (evening worker), continuing from the confirmed plan ----
    c, tmp = recorder('count'); page = c.new_page()
    page.goto(BASE + '/store/index.html#/count?embed=1&preset=count-s1&lang=en'); page.wait_for_timeout(800)
    page.evaluate('window.scrollTo(0,0)'); page.mouse.move(640, 200)
    cap(page, '18:30 · The evening worker counts what is left (karaage: 10)', 2300)
    box(page, '.wxrow', 0); cap(page, "Today's forecast was rain; the weather data now says heavy rain", 2600)
    box(page, None); page.locator('#band-karaage').scroll_into_view_if_needed(); page.wait_for_timeout(400)
    box(page, '#band-karaage', 0); cap(page, 'Worse than forecast → expected full-price sales fall 11 → 8 → 20% off, 10 stickers, ¥318', 3600)
    box(page, None)
    cap(page, 'If the rain is only as forecast…')
    page.evaluate('window.scrollTo(0,0)'); page.wait_for_timeout(300)
    move_click(page, '[data-a="actual"][data-w="rain"]', 900)
    page.locator('#band-karaage').scroll_into_view_if_needed(); box(page, '#band-karaage', 0)
    cap(page, '…no discount: the chief already cooked less for the forecast rain', 3200)
    box(page, None); page.evaluate('window.scrollTo(0,0)'); page.wait_for_timeout(300)
    cap(page, ''); move_click(page, '[data-a="actual"][data-w="heavyRain"]', 900)
    cap(page, 'Back to heavy rain: print the stickers in one go')
    move_click(page, '[data-a="stickers"]', 1800)
    cap(page, '10 stickers at 20% off, ready for the label printer', 2600)
    poster(page, OUT / 'count-poster.png')
    move_click(page, '[data-a="closemodal"]', 600)
    cap(page, '', 300)
    finish(c, tmp, 'count')

    browser.close()
print('done')
