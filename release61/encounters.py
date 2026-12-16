"""Verify in-browser dialogue branches in the actual build.
Each hub is an independent setup. Every interaction uses E and a rendered button.
The previous branch save is restored before trying the next ending.
"""
from pathlib import Path
import functools, http.server, json, os, threading
from playwright.sync_api import sync_playwright

root = Path(os.getenv("GAME_ROOT", "release")).resolve()
out = Path(os.getenv("RESULTS_DIR","world61-results")).resolve()
out.mkdir(exist_ok=True)
hubs = [(22,67),(28,268),(28,412),(28,556),(28,700),(28,844),(28,988)]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def play(page):
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    assert page.goto("http://127.0.0.1:"+str(server.server_port)+"/").ok
    rev=(root/"build-revision.txt").read_text().strip()
    assert page.evaluate("window.__aysuRevision")==rev
    page.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
    page.locator('[data-do="new"]').click()
    page.wait_for_function("()=>!document.querySelector('#hud').hidden",timeout=240000)
    events=page.evaluate('()=>__aysuLife50.events')
    assert len(events)==30
    report=dict(revision=rev,results=[],restored=False,errors=errors)
    def write():
        (out/"encounters.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
    def snapshot():
        return page.evaluate("""()=>{const d=__aysuLife50.data(),g=__qa.g;
            return {life:d,rep:g.reputation,points:(d.level-1)*100+d.xp,
                    saved:JSON.parse(localStorage.getItem('aysu61-test:save'))?.life60?.completed}}""")
    def wait_for_pair(id):
        page.wait_for_function("""id=>__aysuPlaces60Active.status().pair===id &&
            __aysuPlaces60Active.canTalkEvent() &&
            __aysuLife50.nearbyEvent()?.[0]===id""",arg=id,timeout=13000)
    try:
        for hi,(x,z) in enumerate(hubs):
            # Seed the test at speaking distance, without writing any completion or reward.
            page.evaluate("""([x,z])=>{const {g,state}=__qa;
                g.x=x;g.z=z-1.1;g.yaw=0;g.tilt=.06;state.world.walker.reset()
            }""",[x,z])
            page.wait_for_function("i=>__aysuLife50.data().discovered[i]",arg=hi,timeout=9000)
            for i in range(hi,len(events),len(hubs)):
                id,a,b,line,*actions=events[i]
                wait_for_pair(id)
                before=snapshot()
                assert not before['life']['completed'].get(id)
                assert not page.locator("#life50").count()
                for branch in [3,1,2,0]:
                    if branch!=3:
                        page.evaluate("""b=>{const g=__qa.g;g.life60=b.life;g.reputation=b.rep;
                            g.xp=b.life.xp;g.level=b.life.level}""",before)
                        wait_for_pair(id)
                    page.keyboard.press('KeyE')
                    panel=page.locator("#life50")
                    panel.wait_for(state="visible",timeout=7000)
                    assert panel.get_attribute("aria-label")==a+" и "+b,(id,panel.inner_text())
                    assert line in panel.inner_text()
                    if i==0 and branch==3:page.screenshot(path=str(out/"guitar.png"))
                    label=actions[branch] if branch!=3 else "Уйти"
                    panel.get_by_role("button",name=label,exact=True).click(timeout=8000)
                    after=snapshot()
                    assert not errors,errors
                    d=after["life"]
                    awarded=after["points"]-before["points"]
                    if branch==3:
                        assert not d["completed"].get(id) and not awarded
                    else:
                        assert d["completed"][id] and after["saved"][id]
                        assert d["events"]==before["life"]["events"]+1
                        assert awarded==(50+d["skills"]["eloquence"] if branch==0 else 30)
                        for name in [a,b]:
                            assert d["relations"][name]["memory"][-1]["reason"]==id
                        assert after['rep']==min(100,before['rep']+(branch==0))
                    report["results"].append(dict(id=id,number=i+1,hub=hi,choice=label,xp=awarded,
                        reputation=after["rep"],level=d["level"],saved=bool(after["saved"].get(id))))
                    write()
                print("EV",i+1,id,"four responses passed",flush=True)
        page.reload()
        page.locator('[data-do="continue"]').click(timeout=25000)
        page.wait_for_function("()=>!document.querySelector('#hud').hidden",timeout=240000)
        restored=snapshot()
        assert all(restored["life"]["completed"].get(event[0]) for event in events)
        assert not errors,errors
        report["restored"]=True
    except Exception as exc:
        report["failure"]=str(exc)[:400]
        page.screenshot(path=str(out/"encounter-failure.png"))
        raise
    finally:write()

with http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(root))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    try:
        play(browser.new_page(viewport=dict(width=840,height=520)))
    finally:
        browser.close()
        server.shutdown()
