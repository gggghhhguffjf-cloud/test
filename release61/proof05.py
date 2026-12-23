"""Read-only assertions for separately earned objectives. No state edits or navigation."""
import json

def earned(page,out,start,end):
    result=page.evaluate("""([start,end])=>{
       const done=Lights05.checks(__qa.g)
       return {revision:__aysuRevision,entries:Lights05.labels.slice(start,end).map(
        (name,i)=>({id:start+i+1,name,earned:done[start+i]}))}
    }""",[start,end])
    assert len(result['entries'])==end-start>0 and all(entry['earned'] for entry in result['entries']),result
    (out/('earned-%02d-%02d.json'%(start+1,end))).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print('Earned in browser',start+1,end,flush=True)
