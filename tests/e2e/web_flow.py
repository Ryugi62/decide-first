"""End-to-end browser check of the web UI (real clicks, offline critic). Run: python3 tests/e2e/web_flow.py
Fails on: any console error, a step that does not advance, critique reachable before sealing, replay mixed into real."""
import http.server, socketserver, threading, sys, os
from functools import partial
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
errors = []

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def check(cond, msg):
    if not cond:
        print('FAIL', msg); sys.exit(1)
    print('ok  ', msg)

with socketserver.TCPServer(('127.0.0.1', 0), partial(H, directory=ROOT)) as srv:
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = os.environ.get('DF_E2E_BASE') or f'http://127.0.0.1:{port}/web/'  # DF_E2E_BASE=https://ryugi62.github.io/decide-first/web/ checks the live demo
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page()
        pg.on('console', lambda m: m.type == 'error' and errors.append(m.text))
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(base + 'index.html'); pg.wait_for_load_state('networkidle')
        check(pg.locator('text=Write my first decision').is_visible(), 'E1 empty state shows one primary action')
        # real decision
        pg.click('text=Write my first decision'); pg.wait_for_url('**/new.html')
        pg.click('#go'); check('new.html' in pg.url and pg.locator('#err').inner_text() != '', 'E2 pressing next with nothing written says what is missing')
        bc = pg.evaluate("() => { const el = document.querySelector('[aria-invalid=true]'); return el && document.activeElement === el ? getComputedStyle(el).borderTopColor : null; }")
        pg.wait_for_timeout(400); bc = pg.evaluate("() => { const el = document.querySelector('[aria-invalid=true]'); return el && document.activeElement === el ? getComputedStyle(el).borderTopColor : null; }")
        check(bc == 'rgb(210, 32, 48)', f'E21 the focused field with an error keeps its red border ({bc})')
        pg.fill('#q', 'Launch the paid tier this week?'); pg.fill('#o1', 'Launch'); pg.fill('#o2', 'Wait')
        pg.click('#go'); pg.wait_for_url('**/commit.html?id=*')
        did = pg.url.split('id=')[1]
        # lock: going straight to the critique bounces back to commit
        p2 = ctx.new_page(); p2.goto(base + f'challenge.html?id={did}'); p2.wait_for_url('**/commit.html?id=*')
        check('commit.html' in p2.url, 'E3 critique screen unreachable before sealing (redirects to commit)'); p2.close()
        pg.click('#go'); check('commit.html' in pg.url and 'option' in pg.locator('#err').inner_text(), 'E4 sealing without an option says what is missing')
        pg.click('label.choice >> nth=0'); pg.fill('#r', '6 waitlist users asked about pricing')
        pg.click('#go'); check('commit.html' in pg.url and 'sure' in pg.locator('#err').inner_text(), 'E4b sealing without moving the % slider asks for it (no anchored default)')
        pg.fill('#p', '70')
        check(pg.locator('#err').inner_text() == '', 'E4c the % error clears as soon as a value is set')
        check(pg.locator('.progress').count() == 1, 'E19 every step shows the same progress bar (commit = step 2)')
        check(pg.locator('.cta .cta-note').count() == 0 and pg.locator('form .lock-note').count() == 1, 'E22 the lock note sits in the form, so the fixed button stays one line tall')
        pg.click('label.choice >> nth=1')
        check(pg.locator('#pn').inner_text() == '?%' and 'Wait' in pg.locator('#plabel').inner_text(), 'E4d switching the option before sealing clears the % (never seal a % meant for the other option)')
        pg.click('label.choice >> nth=0'); pg.fill('#p', '70')
        pg.click('#go'); pg.wait_for_url('**/challenge.html?id=*&i=0', timeout=15000)
        step = pg.locator('.step').inner_text()
        check(step.startswith('Step 3 of 4'), f'E5b challenge screen shows the overall step ({step})')
        n = int(step.split(' of ')[-1])
        check(n >= 3, f'E5 offline critic gave {n} challenges')
        for i in range(n):
            pg.click('label.choice >> nth=%d' % (0 if i == 0 else 1))
            if i == 0:
                pg.fill('#r', 'short'); pg.click('#go')
                check('&i=0' in pg.url and '8' in pg.locator('#err').inner_text(), 'E5c a one-word reason is refused (needs a real line)')
            pg.fill('#r', 'checked the reason number %d' % i)
            pg.click('#go'); pg.wait_for_load_state('networkidle')
            if i == 0:
                pg.go_back(); pg.wait_for_load_state('networkidle')
                check('index.html' in pg.url, f'E6b one back press from a step returns to the list, not a reviewed step ({pg.url})')
                pg.go_forward(); pg.wait_for_load_state('networkidle')
        check('final.html' in pg.url, 'E6 after the last review → final call')
        pg.click('label.choice >> nth=1'); pg.click('.cta .btn.primary')
        check('final.html' in pg.url and 'sure' in pg.locator('#err').inner_text(), 'E6c final % is not pre-filled from the sealed call — must be set')
        check(pg.locator('form .hint').bounding_box()['y'] < pg.locator('#p').bounding_box()['y'], 'E23 the final-call hint sits above the slider, never under the fixed button')
        check('Different from your sealed call' in pg.locator('main').inner_text(), 'E23b the other option is described, not commanded')
        pg.fill('#p', '55'); pg.click('label.choice >> nth=0')
        check(pg.locator('#pn').inner_text() == '?%' and 'Launch' in pg.locator('#plabel').inner_text(), 'E6d switching the option clears the % and names the option in the question')
        pg.click('label.choice >> nth=1'); pg.fill('#p', '55')
        pg.click('.cta .btn.primary'); pg.wait_for_url('**/done.html?id=*')
        check(pg.locator('h1').inner_text() == 'You changed your call', 'E7 flip shown on done screen')
        check(pg.locator('.change-line').count() == 1 and '→' in pg.locator('.change-line').inner_text(), 'E24 done screen shows the sealed → final change')
        pg.click("text=It's already resolved"); pg.wait_for_url('**/outcome.html?id=*')
        check('turned out' in pg.locator('main').inner_text(), 'E7b outcome asks which option turned out right, not what you did')
        check('Which option turned out right?' in pg.locator('main').inner_text() and 'not the one you did' not in pg.locator('main').inner_text(), 'E25 outcome asks one plain question')
        pg.click('label.choice >> nth=1'); pg.click('#go'); pg.wait_for_url('**/report.html*')
        check(pg.locator('text=Your real decisions').is_visible(), 'E8 report shows real section')
        rt = pg.locator('main').inner_text()
        check('Saved' in rt and 'Too early to tell' in rt and 'more accurate' not in rt, 'E8b report confirms the save and does not claim a trend from 1 decision')
        check(pg.locator('.hero-num .good, .hero-num .bad, .hero-num .same').count() == 1 and '→' not in pg.locator('.hero-num .good, .hero-num .bad, .hero-num .same').inner_text(), 'E20 the hero number colours only the after-AI score, not the before score')
        # practice
        pg.goto(base + 'practice.html'); pg.wait_for_selector('[data-id]')
        pg.click('[data-id] >> nth=0'); pg.wait_for_url('**/commit.html?id=*')
        check(pg.locator('.step').inner_text().endswith('Practice'), 'E9 practice decision labelled')
        pg.click('label.choice >> nth=0'); pg.fill('#r', 'base rate'); pg.fill('#p', '60'); pg.click('#go'); pg.wait_for_url('**/challenge.html?id=*&i=0')
        n = int(pg.locator('.step').inner_text().split(' of ')[-1])
        for i in range(n):
            pg.click('label.choice >> nth=1'); pg.fill('#r', 'base rate says otherwise'); pg.click('#go'); pg.wait_for_load_state('networkidle')
        pg.click('label.choice >> nth=0'); pg.fill('#p', '60'); pg.click('.cta .btn.primary'); pg.wait_for_url('**/done.html?id=*')
        pg.click('text=Show what actually happened'); pg.wait_for_url('**/outcome.html?id=*')
        pg.click('#go'); pg.wait_for_url('**/report.html*')
        txt = pg.locator('main').inner_text()
        check('Practice questions' in txt and txt.count('1 of 1') >= 2 and ' / ' not in txt, 'E10 report keeps real and practice apart (1 resolved each)')
        pg.goto(base + 'index.html'); pg.wait_for_load_state('networkidle')
        check(pg.locator('.row').count() == 2, 'E11 list shows both decisions')
        check(pg.locator('.section h2').count() == 1, 'E26 the links under the list have their own heading, so they are not read as another decision')
        pg.evaluate("""() => { const k='decide-first.v1.decisions'; const all=JSON.parse(localStorage.getItem(k)); const d=all.find(x=>x.source==='real'); const w=JSON.parse(JSON.stringify(d)); w.id='w-1'; w.outcome=null; w.resolveBy='2099-01-01'; all.push(w); localStorage.setItem(k, JSON.stringify(all)); }""")
        pg.reload(); pg.wait_for_load_state('networkidle')
        check('Waiting' in pg.locator('main').inner_text() and 'Outcome due' not in pg.locator('main').inner_text(), 'E15 a real outcome before its date shows Waiting, not Outcome due')
        mt = pg.locator('main').inner_text()
        check('Check back on' in mt and 'Record what happened' not in mt, 'E16 the Waiting row says when to come back, not an action it cannot take yet')
        pg.click('.row:has-text("Waiting")'); pg.wait_for_load_state('networkidle')
        check('only if you already know' in pg.locator('main').inner_text(), 'E18 opening a Waiting decision says it is not due yet before asking for the outcome')
        pg.goto(base + 'index.html'); pg.wait_for_load_state('networkidle')
        first = pg.locator('.row-title').first.inner_text()
        pg.goto(base + 'report.html'); pg.goto(base + 'index.html'); pg.wait_for_load_state('networkidle')
        check(pg.locator('.row-title').first.inner_text() == first, 'E17 list order is stable (opening a decision does not reorder it)')
        pg.goto(base + 'settings.html'); pg.wait_for_load_state('networkidle')
        pg.click('label.choice >> nth=0'); pg.click('#save')
        check('key' in pg.locator('#msg').inner_text().lower() and pg.evaluate("localStorage.getItem('decide-first.v1.settings')") in (None, '{}'),
              'E14 a provider that needs a key is not saved without one')
        pg.goto(base + 'challenge.html?id=nope'); pg.wait_for_load_state('networkidle')
        check(pg.locator("text=We couldn't find that decision").is_visible(), 'E12 unknown id → way back, no dead end')
        b.close()
    srv.shutdown()
check(not errors, f'E13 no console errors {errors[:3]}')
