import sys,os,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page()
  pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,demoV:36}))");pg.goto('file:///home/claude/avtoimperia/game/dist/avtoimperia.html');pg.wait_for_timeout(800)
  v=pg.evaluate(sys.argv[1]); open(sys.argv[2],'w').write(json.dumps(v,ensure_ascii=False)); b.close()
