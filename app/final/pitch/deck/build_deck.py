"""Build the 3-minute English pitch deck from the pitch pages (app/final/pitch) with python-pptx.
Usage: python build_deck.py <out_dir_with_data_and_videos> <deck.pptx>"""
import json, sys, pathlib
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION, XL_LABEL_POSITION

OUT = pathlib.Path(sys.argv[1]); DECK = sys.argv[2]
D = json.loads((OUT / 'data.json').read_text(encoding='utf-8'))

INK, PAPER, WHITE = RGBColor(0x1F, 0x1D, 0x1A), RGBColor(0xF6, 0xF1, 0xE6), RGBColor(0xFF, 0xFF, 0xFF)
YEL, RED, GRN, MUTED, LINE = RGBColor(0xFF, 0xD2, 0x3F), RGBColor(0xC8, 0x10, 0x2E), RGBColor(0x1F, 0x7A, 0x4D), RGBColor(0x5F, 0x58, 0x4E), RGBColor(0xD9, 0xCF, 0xBD)
GREY = RGBColor(0x8A, 0x83, 0x78)
HEAD, BODY = 'Cambria', 'Calibri'

prs = Presentation(); prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
BLANK = prs.slide_layouts[6]
SW, SH = 13.333, 7.5

def bg(slide, color):
    f = slide.background.fill; f.solid(); f.fore_color.rgb = color

def text(slide, x, y, w, h, runs, size=16, color=INK, bold=False, font=BODY, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, name=None):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    if name: tb.name = name
    tf = tb.text_frame; tf.word_wrap = True; tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = Inches(0.05); tf.margin_top = tf.margin_bottom = Inches(0.03)
    paras = runs if isinstance(runs, list) else [runs]
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph(); p.alignment = align
        parts = para if isinstance(para, list) else [(para, {})] if isinstance(para, str) else [para]
        for part in parts:
            s, o = (part, {}) if isinstance(part, str) else part
            r = p.add_run(); r.text = s
            r.font.size = Pt(o.get('size', size)); r.font.bold = o.get('bold', bold); r.font.name = o.get('font', font)
            r.font.color.rgb = o.get('color', color); r.font.italic = o.get('italic', False)
        if isinstance(para, list) or isinstance(para, str): p.space_after = Pt(6)
    return tb

def box(slide, x, y, w, h, fill, line=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE, name=None, radius=0.08):
    s = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    if name: s.name = name
    s.fill.solid(); s.fill.fore_color.rgb = fill
    if line: s.line.color.rgb = line; s.line.width = Pt(1)
    else: s.line.fill.background()
    s.shadow.inherit = False
    if shape == MSO_SHAPE.ROUNDED_RECTANGLE: s.adjustments[0] = radius
    return s

def title(slide, t, dark=False):
    text(slide, 0.6, 0.45, 12.1, 1.0, t, size=30, bold=True, font=HEAD, color=WHITE if dark else INK, name='Title')

def sticker(slide, x, y, d, label, sub=None, fill=RED, color=WHITE, size=20):
    c = box(slide, x, y, d, d, fill, shape=MSO_SHAPE.OVAL, name='Sticker')
    tf = c.text_frame; tf.margin_left = tf.margin_right = 0; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER; r = p.add_run(); r.text = label
    r.font.size = Pt(size); r.font.bold = True; r.font.name = BODY; r.font.color.rgb = color
    if sub:
        p2 = tf.add_paragraph(); p2.alignment = PP_ALIGN.CENTER; r2 = p2.add_run(); r2.text = sub
        r2.font.size = Pt(11); r2.font.name = BODY; r2.font.color.rgb = color
    return c

def source(slide, t, dark=False):
    text(slide, 0.6, 6.95, 12.1, 0.4, t, size=10, color=RGBColor(0xC9, 0xC3, 0xB8) if dark else MUTED, name='Source')

def stat_card(slide, x, y, w, h, label, value, sub, value_color=INK, fill=WHITE, vsize=36):
    box(slide, x, y, w, h, fill, line=LINE, name='Card')
    text(slide, x + 0.25, y + 0.18, w - 0.5, 0.4, label, size=14, color=MUTED)
    text(slide, x + 0.25, y + 0.55, w - 0.5, 0.85, value, size=vsize, bold=True, color=value_color, font=HEAD)
    text(slide, x + 0.25, y + 1.42, w - 0.5, h - 1.55, sub, size=12, color=MUTED)

r = D['replay']; L = D['learn']; V = D['value']
pct1 = lambda x: f"{x*100:.1f}%"
notes = {}

# 1 Title -----------------------------------------------------------------
s = prs.slides.add_slide(BLANK); bg(s, INK)
text(s, 0.8, 1.9, 8.6, 1.3, [[('Fresh', {'color': WHITE}), ('Flow', {'color': YEL})]], size=72, bold=True, font=HEAD, name='Brand')
text(s, 0.8, 3.25, 8.6, 0.7, 'Cook the right amount. Price what\'s left.', size=28, color=WHITE, font=HEAD)
text(s, 0.8, 4.15, 8.6, 1.0, 'A store app for supermarket deli chiefs and evening staff · Day 2 prototype', size=16, color=RGBColor(0xC9, 0xC3, 0xB8))
sticker(s, 9.9, 1.8, 2.6, '−20%', 'waste, pilot target', fill=RED, size=36)
source(s, 'Case 02 "Beyond the Shelf" · Yamabuki Retail HD (fictional) · all app data simulated', dark=True)
s.notes_slide.notes_text_frame.text = ("(10 s) Hi, we're FreshFlow. Our app helps supermarket deli teams cook the right amount, and price what's left.")

# 2 Problem ---------------------------------------------------------------
s = prs.slides.add_slide(BLANK); bg(s, WHITE)
title(s, 'Cooked by guesswork, cleared by sticker gun')
box(s, 0.6, 1.65, 4.6, 4.9, INK, name='Scene')
text(s, 0.95, 1.95, 3.9, 0.5, 'One October night, Toyonaka', size=16, bold=True, color=YEL)
text(s, 0.95, 2.5, 3.9, 2.6, ['8:30 p.m.: half-price stickers on karaage and sushi, one by one.', 'By closing, 38 kg went in the bin.', 'Every store, every night.'], size=18, color=WHITE)
sticker(s, 3.55, 5.0, 1.35, '50%', 'OFF', size=24)
cw, ch = 3.55, 2.3
stat_card(s, 5.5, 1.65, cw, ch, 'Deli markdowns and waste', '≈¥2.0bn', 'a year: ¥1.28bn markdowns + ¥745m waste (Exh. 1), over twice operating profit (Exh. 6)', RED)
stat_card(s, 9.2, 1.65, cw, ch, 'Evening markdown work', '50–70 min', 'one person after 19:00 (Exh. 5)')
stat_card(s, 5.5, 4.25, cw, ch, 'Waste depends on the chief', '3.2% vs 6.3%', 'experienced chiefs\' stores vs others (Exh. 5)', GRN, vsize=30)
stat_card(s, 9.2, 4.25, cw, ch, 'Forecast miss', '±27%', 'planned the evening before from last year\'s sales and gut feel (Exh. 5)')
source(s, 'Source: Case 02 (Exhibits 1, 5, 6; p.2). Who has the problem: the chief (how much to cook) and the evening worker (markdowns). Head office pays.')
s.notes_slide.notes_text_frame.text = ("(25 s) One October night in Toyonaka, one worker spent an hour putting half-price stickers on deli food, and 38 kilos still went in the bin. "
  "Across Yamabuki that is about two billion yen a year, more than twice its operating profit. The know-how exists: experienced chiefs throw away half as much.")

# 3 How it works ----------------------------------------------------------
s = prs.slides.add_slide(BLANK); bg(s, WHITE)
title(s, 'One loop, from the evening before to closing')
steps = [('16:30', 'Chief plans tomorrow', 'Suggested amount per item; one tap records why a number changes'),
         ('18:30', 'Worker prices what\'s left', 'Counts leftovers; discounts only if the weather is worse than forecast'),
         ('Close', 'Worker logs the night', 'What was thrown away and what sold out'),
         ('Next day', 'Rules get better', 'Logs and reasons revise the learned rules')]
x = 0.6
for i, (t1, t2, t3) in enumerate(steps):
    box(s, x, 1.9, 2.75, 3.6, PAPER, name='Step')
    sticker(s, x + 0.95, 2.15, 0.85, str(i + 1), fill=INK, color=YEL, size=26)
    text(s, x + 0.2, 3.15, 2.35, 0.45, t1, size=14, bold=True, color=RED, align=PP_ALIGN.CENTER)
    text(s, x + 0.2, 3.55, 2.35, 0.8, t2, size=18, bold=True, align=PP_ALIGN.CENTER, font=HEAD)
    text(s, x + 0.2, 4.35, 2.35, 1.1, t3, size=13, color=MUTED, align=PP_ALIGN.CENTER)
    if i < 3: text(s, x + 2.75, 3.3, 0.35, 0.6, '→', size=28, color=GREY, align=PP_ALIGN.CENTER)
    x += 3.1
text(s, 0.6, 5.85, 12.1, 0.8, [[('No new hardware: ', {'bold': True}), ('the store\'s tablet, a phone and the label printer. The only data used is daily item-level sales (Exh. 9).', {})]], size=16)
s.notes_slide.notes_text_frame.text = ("(15 s) FreshFlow works as one loop. The evening before, the chief gets a suggested amount and decides. "
  "At six-thirty the evening worker counts what's left and gets a discount. At closing they log the night, and the rules improve. No new hardware.")

# 4/5 Videos --------------------------------------------------------------
def video_slide(ttl, vid, poster, bullets, note):
    s = prs.slides.add_slide(BLANK); bg(s, WHITE); title(s, ttl)
    vw = 8.0; vh = vw * 800 / 1280
    box(s, 0.5, 1.5, vw + 0.2, vh + 0.2, INK, name='Frame', radius=0.03)
    s.shapes.add_movie(str(OUT / vid), Inches(0.6), Inches(1.6), Inches(vw), Inches(vh), poster_frame_image=str(OUT / poster), mime_type='video/mp4').name = 'Video'
    y = 1.6
    for head, body in bullets:
        text(s, 9.05, y, 3.75, 0.45, head, size=17, bold=True, font=HEAD)
        text(s, 9.05, y + 0.45, 3.75, 1.0, body, size=14, color=MUTED)
        y += 1.55
    source(s, 'Live app recording (simulated data). Red rings mark each tap; yellow boxes mark the result. Click the video to play.')
    s.notes_slide.notes_text_frame.text = note
    return s
video_slide('Tomorrow\'s plan: the chief decides, one tap records why', 'plan.mp4', 'plan-start.png',
  [('Suggests 43 karaage', 'Last 4 same weekdays at full price (50) × rain forecast 0.85. Half-price sales are not counted as demand.'),
   ('Chief changes it to 48', 'A school sports day: +5. The reason chips appear on any change.'),
   ('One tap, shared', '"Local event" goes to 3 nearby stores; the kitchen gets the plan.')],
  "(25 s) Here's the real app. The chief opens tomorrow's plan. FreshFlow suggests 43 karaage: the last four same weekdays at full price, "
  "times the rain forecast. Half-price sales don't count as demand. The chief knows about a school sports day, adds five, and taps why. That reason helps nearby stores too.")
video_slide('18:30: discount only if it\'s worse than forecast', 'count.mp4', 'count-start.png',
  [('Heavier rain → 20% off', '10 left, expected full-price sales fall from 11 to 8: 10 stickers at ¥318, not half price.'),
   ('Rain as forecast → no discount', 'The chief already cooked less for the forecast rain.'),
   ('Stickers in one go', 'The sheet goes straight to the label printer.')],
  "(25 s) At six-thirty the worker counts ten left. Rain was forecast, but it's heavier. FreshFlow suggests twenty percent off, not half price. "
  "If the rain were only as forecast, no discount: we already cooked less. Weather is used twice: forecast for cooking, actual for pricing.")

# 6 Results ---------------------------------------------------------------
s = prs.slides.add_slide(BLANK); bg(s, WHITE)
title(s, 'Same demand, two ways of running the counter')
box(s, 0.6, 1.6, 4.0, 4.95, INK, name='Night')
text(s, 0.9, 1.85, 3.4, 0.5, 'One night (example)', size=15, color=YEL, bold=True)
text(s, 0.9, 2.3, 3.4, 0.5, 'Karaage thrown away', size=15, color=WHITE)
text(s, 0.9, 2.8, 3.4, 1.2, [[('12', {'color': RGBColor(0xFF, 0x6B, 0x7D)}), (' → ', {'color': WHITE}), ('0', {'color': RGBColor(0x6F, 0xDC, 0x9F)})]], size=66, bold=True, font=HEAD)
text(s, 0.9, 4.15, 3.4, 2.2, ['3.6 kg → 0 kg', 'Store evening work 60 → 16 min', 'Shelf still stocked at 18:00'], size=15, color=WHITE)
cd = CategoryChartData(); cd.categories = [f"W{w['week']}" for w in r['weeks']]
cd.add_series("Today's way", [round(w['todayWaste'] / 1000) for w in r['weeks']])
cd.add_series('FreshFlow', [round(w['ffWaste'] / 1000) for w in r['weeks']])
gf = s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(4.9), Inches(1.55), Inches(7.9), Inches(3.4), cd); ch = gf.chart
ch.has_title = True; ch.chart_title.text_frame.text = 'Weekly waste, 5 stores × 12 weeks (¥ thousand)'
tp = ch.chart_title.text_frame.paragraphs[0]; tp.runs[0].font.size = Pt(13); tp.runs[0].font.bold = True; tp.runs[0].font.name = BODY; tp.runs[0].font.color.rgb = INK
ch.has_legend = True; ch.legend.position = XL_LEGEND_POSITION.BOTTOM; ch.legend.include_in_layout = False; ch.legend.font.size = Pt(11); ch.legend.font.name = BODY
for ser, col in zip(ch.series, [GREY, GRN]):
    ser.format.fill.solid(); ser.format.fill.fore_color.rgb = col
ch.plots[0].gap_width = 60
va = ch.value_axis; va.has_major_gridlines = True; va.major_gridlines.format.line.color.rgb = LINE; va.tick_labels.font.size = Pt(10); va.tick_labels.font.color.rgb = MUTED; va.format.line.fill.background()
ca = ch.category_axis; ca.tick_labels.font.size = Pt(10); ca.tick_labels.font.color.rgb = MUTED; ca.format.line.color.rgb = LINE
kp = [('Waste', pct1(r['today']['wasteRate']), pct1(r['ff']['wasteRate'])), ('Markdowns', pct1(r['today']['markdownRate']), pct1(r['ff']['markdownRate'])),
      ('Evening work', f"{round(r['today']['staffMinutesPerDay'])}", f"{round(r['ff']['staffMinutesPerDay'])} min")]
x = 4.9
for lab, a, b in kp:
    box(s, x, 5.15, 2.5, 1.4, PAPER, name='KPI')
    text(s, x + 0.2, 5.25, 2.1, 0.4, lab + ' (share of sales)' if lab != 'Evening work' else lab + ' per day', size=12, color=MUTED)
    text(s, x + 0.2, 5.65, 2.1, 0.7, [[(a, {'color': RED}), (' → ', {}), (b, {'color': GRN})]], size=20, bold=True, font=HEAD)
    x += 2.7
source(s, 'Simulated demand, identical for both ways; today\'s way calibrated to the case (waste 4.6%, markdowns 7.9%, Exh. 7). Upper bound: every store follows every suggestion.')
s.notes_slide.notes_text_frame.text = ("(25 s) We replay the same demand both ways. On our example night, twelve packs of karaage go in the bin today, zero with FreshFlow, "
  "and evening work drops from an hour to about a quarter of an hour. Over twelve weeks in five stores, waste falls from 4.6 to 1.6 percent of sales. That's the upper bound.")

# 7 Why AI ----------------------------------------------------------------
s = prs.slides.add_slide(BLANK); bg(s, WHITE)
title(s, 'Learned from a year of sales, run as simple rules')
cd = CategoryChartData(); cd.categories = ["Today's way (gut feel)", 'Spreadsheet (last 4 weeks)', 'FreshFlow regression']
cd.add_series('Miss', [round(L['acc']['today'] * 100, 1), round(L['acc']['last4'] * 100, 1), round(L['acc']['model'] * 100, 1)])
gf = s.shapes.add_chart(XL_CHART_TYPE.BAR_CLUSTERED, Inches(0.6), Inches(1.6), Inches(7.4), Inches(4.0), cd); ch = gf.chart
ch.has_title = True; ch.chart_title.text_frame.text = 'Forecast miss on 8 weeks the model never saw (%)'
tp = ch.chart_title.text_frame.paragraphs[0]; tp.runs[0].font.size = Pt(13); tp.runs[0].font.bold = True; tp.runs[0].font.name = BODY; tp.runs[0].font.color.rgb = INK
ch.has_legend = False
pl = ch.plots[0]; pl.gap_width = 55; pl.has_data_labels = True; dl = pl.data_labels; dl.number_format = '0.0"%"'; dl.number_format_is_linked = False
dl.position = XL_LABEL_POSITION.OUTSIDE_END; dl.font.size = Pt(14); dl.font.bold = True; dl.font.color.rgb = INK; dl.font.name = BODY
ser = ch.series[0]
for i, col in enumerate([GREY, RGBColor(0xC9, 0xB9, 0x8F), GRN]):
    pt = ser.points[i]; pt.format.fill.solid(); pt.format.fill.fore_color.rgb = col
va = ch.value_axis; va.visible = False; va.has_major_gridlines = False; va.maximum_scale = 35
ca = ch.category_axis; ca.tick_labels.font.size = Pt(13); ca.tick_labels.font.color.rgb = INK; ca.format.line.fill.background(); ca.reverse_order = True
box(s, 8.4, 1.6, 4.35, 2.15, PAPER, name='Model')
text(s, 8.65, 1.75, 3.9, 0.4, 'The model', size=16, bold=True, font=HEAD)
text(s, 8.65, 2.2, 3.9, 1.5, [f"Multiple regression on {L['rows']:,} sales rows (12 months, mock).", f"Rain ×0.85 learned from {L['rainDays']} rainy store-days."], size=14, color=MUTED)
sc = next(b for b in D['scorecard'] if b['reason'] == 'localEvent')
box(s, 8.4, 3.95, 4.35, 2.6, INK, name='Know-how')
text(s, 8.65, 4.1, 3.9, 0.4, 'The chiefs\' know-how', size=16, bold=True, font=HEAD, color=YEL)
text(s, 8.65, 4.55, 3.9, 1.9, [f"\"Local event\": the chief was closer {sc['closer']} of {sc['n']} times.", f"So FreshFlow now adds +{round(sc['lift']*100)}% on event days.", 'Reasons improve rules; they never rate staff.'], size=14, color=WHITE)
source(s, 'Simulated data built from the stated factors, so close estimates are expected. In the pilot the same calculation runs once on years of real data (Exh. 9: daily item-level sales).')
s.notes_slide.notes_text_frame.text = ("(20 s) Where's the AI? A regression learns from a year of sales how weather and events move each food, and stores run it as simple rules a chief can check. "
  "On weeks it never saw, it misses by 13.5 percent, against 28 for today's way. And it learns from chiefs: when they flag a local event they're usually right, so the rule adapts.")

# 8 Value & business ------------------------------------------------------
s = prs.slides.add_slide(BLANK); bg(s, WHITE)
title(s, 'Worth ≈¥200M a year; stores pay ¥50k a month')
stat_card(s, 0.6, 1.65, 3.9, 2.4, 'Pilot: 5 stores × 12 weeks', f"≈¥{V['pilot']/1e6:.1f}M", 'waste −20%, markdowns −15% (half counted), minus 25% cannibalisation')
box(s, 4.75, 1.65, 4.0, 2.4, INK, name='Chain')
text(s, 5.0, 1.83, 3.5, 0.4, '85 stores × 1 year', size=14, color=RGBColor(0xE9, 0xE4, 0xDA))
text(s, 5.0, 2.2, 3.5, 0.9, f"≈¥{round(V['chainYear']/1e7)*10}M", size=40, bold=True, color=YEL, font=HEAD)
text(s, 5.0, 3.1, 3.5, 0.8, f"about {round(V['shareOfOperatingProfit']*100)}% of operating profit (Exh. 6)", size=13, color=RGBColor(0xE9, 0xE4, 0xDA))
stat_card(s, 9.0, 1.65, 3.75, 2.4, 'Back to each store', f"≈¥{D['perStore']/1e6:.1f}M", f"a year vs a ¥600k fee: about {round(D['perStore']/600000)}×")
rows = [('Who pays', 'Head office: ¥50,000 per store per month (SaaS)'), ('Who uses', 'The deli chief and the evening worker'),
        ('Pilot', 'Up to 5 stores, 12 weeks, unpaid, against control stores (Exh. 9)'), ('Year one', 'Contract up to ¥15m (Exh. 9)')]
y = 4.35
for a, b in rows:
    text(s, 0.6, y, 2.2, 0.45, a, size=16, bold=True, font=HEAD)
    text(s, 2.8, y, 9.9, 0.45, b, size=16)
    y += 0.55
source(s, 'Targets, not results; measured in the pilot. Deck formula on case figures (Exh. 1, 6); fee and cannibalisation are deck assumptions.')
s.notes_slide.notes_text_frame.text = ("(20 s) In five pilot stores over twelve weeks we target about 2.7 million yen, after cannibalisation. Across all 85 stores that's about 200 million a year, "
  "around 23 percent of operating profit. Head office pays fifty thousand yen per store per month, and each store gets about four times that back.")

# 9 Close -----------------------------------------------------------------
s = prs.slides.add_slide(BLANK); bg(s, INK)
text(s, 0.8, 2.2, 11.7, 1.4, 'Every store cooks like its best chief', size=48, bold=True, font=HEAD, color=WHITE)
text(s, 0.8, 3.65, 11.7, 0.8, 'Cook the right amount. Price what\'s left.', size=26, color=YEL, font=HEAD)
text(s, 0.8, 4.7, 11.7, 0.9, ['Try it: app/final/store (the store app) · app/final/pitch (these pages, live)'], size=16, color=RGBColor(0xC9, 0xC3, 0xB8))
sticker(s, 10.6, 4.9, 1.7, 'Thank you', fill=YEL, color=INK, size=20)
s.notes_slide.notes_text_frame.text = ("(10 s) Today, deli food is cooked by guesswork and cleared with a sticker gun. With FreshFlow, every store cooks like its best chief. Thank you.")

# 10 Appendix: assumptions ------------------------------------------------
s = prs.slides.add_slide(BLANK); bg(s, WHITE)
title(s, 'Appendix: assumptions and sources')
data = [('Item', 'Value', 'Source'),
        ('Cost rate', '52%', 'Case Exh. 7 (48% margin)'), ('Disposal fee', '¥95/kg', 'Case Exh. 8'),
        ('Rain factor', '×0.85', 'Assumption; checked by the regression on mock data'),
        ('Event factor', '×1.15', 'Assumption (regression ×1.27, scorecard +23%; pilot measures one value)'),
        ('Share sold after 18:30', '25%', 'Assumption'), ('Sales lift at 20% off', '×1.4', 'Assumption'),
        ('Cost of teaching shoppers to wait (λ)', '0.25', 'Assumption'), ('Cannibalisation', '25%', 'Deck assumption'),
        ('Today\'s evening work', '60 min', 'Case Exh. 5 (50–70 min)'), ('New work limit', '30 min a day', 'Case Exh. 9'),
        ('Sales history', '12 mock months, 5 stores × 40 items', 'Assumption'), ('Sell-out time', '—', 'Collected by FreshFlow\'s closing log (not in case data)'),
        ('Outside research', 'none', 'All figures from the case, the deck or labelled assumptions')]
tbl = s.shapes.add_table(len(data), 3, Inches(0.6), Inches(1.5), Inches(12.1), Inches(5.2)).table
tbl.columns[0].width = Inches(3.9); tbl.columns[1].width = Inches(3.0); tbl.columns[2].width = Inches(5.2)
for i, row in enumerate(data):
    for j, v in enumerate(row):
        c = tbl.cell(i, j); c.text = v
        p = c.text_frame.paragraphs[0]; p.runs[0].font.size = Pt(12); p.runs[0].font.name = BODY
        p.runs[0].font.bold = i == 0; p.runs[0].font.color.rgb = WHITE if i == 0 else INK
        c.fill.solid(); c.fill.fore_color.rgb = INK if i == 0 else (PAPER if i % 2 else WHITE)
        c.margin_top = c.margin_bottom = Inches(0.03)
s.notes_slide.notes_text_frame.text = 'Backup for Q&A: every number on the slides comes from these assumptions, the case exhibits or the deck.'

prs.core_properties.title = 'FreshFlow — Day 2 pitch'; prs.core_properties.author = 'Team FreshFlow'
prs.save(DECK); print('saved', DECK)
