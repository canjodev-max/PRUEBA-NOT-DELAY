"""Run after npm run build with Python Playwright and Chromium installed."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b = w.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    p = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    p.route('https://game.test/play', lambda r: r.fulfill(path=str(Path('Ey-Vos-Caja.html').resolve()), content_type='text/html;charset=utf-8'))
    p.clock.install()
    p.goto('https://game.test/play')
    p.set_default_timeout(4000)

    def ready(state):
        p.locator(f'main[data-view="{state}"]:not([data-motion])').wait_for()
    p.clock.run_for(3700)
    p.get_by_text('Jugar').tap()
    ready('setup')
    p.evaluate('Math.random=()=>0.01')
    p.get_by_text('Empezar').tap()
    ready('roll')
    p.clock.run_for(2300)
    ready('ready')
    p.clock.run_for(5100)
    ready('play')

    def passes(n):
        for i in range(n):
            assert not p.locator('main[data-flash]').count()
            p.locator('.timer').tap()
        assert p.locator('main[data-flash]').count()
    p.evaluate('Math.random=()=>0.99')
    passes(5)
    p.clock.run_for(2300)
    assert p.locator('main[data-flash]').count()
    p.locator('.timer').tap()
    last = p.locator('h1').inner_text()
    p.clock.run_for(15700)
    assert p.locator('.announcement strong').inner_text().lower() == 'relámpago!'
    p.clock.run_for(2200)
    ready('lightningScore')
    p.clock.run_for(16000)
    ready('lightningScore')
    score = p.locator('.result-member').first
    score.dblclick(delay=50)
    p.clock.run_for(410)
    score.locator('[data-earned="true"]').wait_for()
    p.get_by_text('Siguiente categoría').tap()
    ready('roll')
    p.clock.run_for(2300)
    ready('ready')
    p.clock.run_for(5100)
    ready('play')
    assert p.locator('h1').inner_text() == last
    p.locator('.timer').tap()
    p.get_by_text('Fin de categoría', exact=True).tap()
    ready('roll')
    p.clock.run_for(2300)
    ready('ready')
    p.clock.run_for(5100)
    ready('play')
    passes(11)
    p.clock.run_for(2300)
    p.locator('.timer').tap()
    p.locator('.timer').tap()
    lastTurn = p.locator('h1').inner_text()
    assert p.locator('.announcement strong').inner_text().lower() == 'relámpago!'
    p.clock.run_for(2200)
    ready('lightningScore')
    score.locator('[data-earned="true"]').wait_for()
    p.get_by_text('Siguiente categoría').tap()
    ready('roll')
    p.clock.run_for(2300)
    ready('ready')
    p.clock.run_for(5100)
    ready('play')
    assert p.locator('h1').inner_text() == lastTurn
    p.get_by_text('Fin de ronda', exact=True).tap()
    ready('end')
    assert p.locator('h1').inner_text() == 'Fin de ronda 1'
    print('OK')
