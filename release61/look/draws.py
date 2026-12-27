"""Break down the SCENE_SPLIT=1 captures by pass and scene root."""
import json,collections,sys
for f in sys.argv[1:]:
 for k,v in json.load(open(f))['views'].items():
    print(k,v['calls'],v['triangles'])
    for lane in ['sun','eye']:
       groups=collections.defaultdict(lambda:[0,0])
       call=zero=total=0
       for mode,path,n,tri,material,geo,static in v["draw"]:
         if mode!=lane:continue
         if not n:zero+=1;continue
         group=material[:32] if material.startswith('harbour') else ('static ' if static else '')+path[:28]
         groups[group][0]+=1;groups[group][1]+=tri
         call+=1;total+=tri
       print(lane,call,zero,total,sorted(groups.items(),key=lambda x:-x[1][1])[:6])
