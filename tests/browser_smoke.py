import csv
import os
from pathlib import Path
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory='dist', **kw)
    def log_message(self,*args):
        pass

server = ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
Path('browser-checks').mkdir(exist_ok=True)
with sync_playwright() as pl:
    browser=pl.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in (1280,390,320):
        page=browser.new_page(viewport={'width':width,'height':850},accept_downloads=True)
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.goto('http://127.0.0.1:%d/'%server.server_port)
        page.wait_for_selector('main h1')
        def fits():
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        page.wait_for_selector('#list button')
        assert page.locator('#list button').count()==6
        page.screenshot(path=f'browser-checks/home-{width}.png',full_page=True)
        fits()
        page.select_option('#start','20110415')
        page.select_option('#end','20110515')
        page.select_option('#filter','onlyA')
        assert page.locator('#list button').count()==3
        page.locator('#list button').first.click()
        assert 'editing' in page.locator('#group').inner_text()
        with page.expect_download() as event:page.click('#csv')
        assert len(event.value.path().read_text().splitlines())==4
        page.fill('#q','none-here-987654321')
        assert page.locator('#csv').is_disabled()
        page.get_by_text('All groups',exact=True).click()
        page.click('#more')
        assert page.locator('#list button').count()>40
        fits()
        page.click('#jump')
        page.get_by_role('button',name='EverQuest',exact=True).click()
        assert '63 yes' in page.inner_text('#real')
        assert '53 more' in page.inner_text('#why')
        page.click('#minimum')
        assert 'Pass' in page.inner_text('#trial')
        page.click('#actual')
        assert 'Fail' in page.inner_text('#trial')
        page.click('#again button')
        assert '163 yes' in page.inner_text('#real')
        page.click('#observe')
        assert page.input_value('#q')=='rec.games.computer.everquest'
        page.get_by_role('button',name='Near misses',exact=True).click()
        assert 'failed' in page.inner_text('#verdict').lower()
        page.fill('#ballotQuery','rec.games.computer.anarchy-online')
        assert '4 more' in page.inner_text('#why')
        page.click('#voteLink')
        page.wait_for_function("document.querySelector('#ballotOrder').value==='date'")
        assert '112 yes' in page.inner_text('#real')
        page.fill('#ballotQuery','not-represented-123')
        assert page.locator('#vote').is_hidden()
        fits()
        assert not errors,errors
        page.close()
    browser.close()
server.shutdown()
