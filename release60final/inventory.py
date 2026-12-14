import json,re,zipfile,io
from pathlib import Path
root=Path('audit-build')
with zipfile.ZipFile(io.BytesIO(Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes())) as z:
 assert z.testzip() is None
 z.extractall(root)
s=(root/'game.js').read_text()
life=(root/'assets/life50.js').read_text()
# Known mission declarations in story, rp, community, and life modules.
# Titles are checked against the actual packaged game, not assumed completed.
families={
 'story':['Хлеб для Руслана','Рыба для ухи','Тест-драйв','Праздник у озера','Первый шаг'],
 'delivery':['Почтальон','Обед на берегу','Фрукты для кафе','Пикник в сквере','Открытка из Айсу','Свежая рыба'],
 'factions':['Ночные метки','Огни на воде','Чистый круг','Долг за старт'],
 'exploration':['Последний паром','Северный парк'],
 'work':['Заказ клиента','Накладная','Совещание']
}
rows=[]
for family,names in families.items():
 for name in names:
  found=name in s or name in life
  rows.append({'family':family,'name':name,'declarationFound':found,'fullPlaythrough':'NOT_RUN','branches':'NOT_RUN','recovery':'NOT_RUN'})
event_source=life.split('const events=[',1)[1].split('const hubs=',1)[0]
for m in re.finditer(r"\['([a-z]+)','([^']+)','([^']+)','([^']+)'",event_source):
 code,a,b,description=m.groups()
 if code in ('cunning','strength','charm','intelligence','endurance','agility','driving','luck','eloquence','composure','resilience','enterprise'):continue
 rows.append({'family':'social','id':code,'name':a+' / '+b,'description':description,'declarationFound':True,'fullPlaythrough':'NOT_RUN','branches':'NOT_RUN','recovery':'NOT_RUN'})
out=Path('final-audit');out.mkdir(exist_ok=True)
report={'archiveVersion':'6.0.0-preview.1','note':'Partial declaration inventory. No mission completion credited; dynamic mission variants and all branch recovery cases still require discovery and actual playthrough.','rows':rows}
(out/'mission-inventory.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('Mission inventory:',json.dumps({'declared':sum(r['declarationFound'] for r in rows),'missing':sum(not r['declarationFound'] for r in rows),'fullPlaythroughs':0,'totalRows':len(rows)},ensure_ascii=False),flush=True)
