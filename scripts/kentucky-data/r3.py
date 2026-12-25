# Dec 25 2026 additions: EPA radon zones (1993 map, 2024 spreadsheet) and FDA-certified mammography facilities (file dated Dec 21 2026).
# Adds to extra2.json (run after r1.py and r2.py, before prep.mjs).
import csv,json,re,collections
D='/tmp/data/'; E='/tmp/data4/'
X=json.load(open(D+'extra2.json')); out=X['c']
names={}
for l in open(D+'places2024.csv'):
    m=re.match(r'^"KY","Kentucky","([^"]+)","(\d+)"',l)
    if m: names[m.group(1).upper().replace(' ','')]=m.group(2)
n=0
for r in json.load(open(E+'zones_ky.json')):
    f=names.get(r[0].split(',')[0].upper().replace(' ',''))
    if f: out[f]['radon']=int(r[4]); n+=1
print('radon',n,collections.Counter(out[f].get('radon') for f in out))
geo={}; byzip=collections.defaultdict(list)
for g in csv.reader(open(E+'mq_out.csv')):
    if len(g)>9 and g[2]=='Match': lon,lat=map(float,g[5].split(',')); geo[int(g[0])]=(lon,lat,g[8]+g[9])
for p in (D+'geo_out.csv','/tmp/data2/r1_geo_out.csv'):
    for g in csv.reader(open(p)):
        if len(g)>9 and g[2]=='Match':
            lon,lat=map(float,g[5].split(',')); z=g[4].split(',')[-1].strip()[:5]; byzip[z].append((lon,lat,g[8]+g[9]))
k=json.load(open(E+'mq_ky.json'))
for i,g in geo.items(): byzip[k[i][6][:5]].append(g)
X['fac']=[x for x in X['fac'] if x['t']!='m']; nm=ap=0
for i,r in enumerate(k):
    g=geo.get(i); a=0
    if not g:
        c=byzip.get(r[6][:5])
        if not c: continue
        f=collections.Counter(x[2] for x in c).most_common(1)[0][0]; c=[x for x in c if x[2]==f]; g=(sum(x[0] for x in c)/len(c),sum(x[1] for x in c)/len(c),f); a=1; ap+=1
    if g[2] in out: X['fac'].append({'t':'m','n':r[0],'lon':g[0],'lat':g[1],'f':g[2],'a':a}); nm+=1
print('mammography',nm,'approx',ap,'of',len(k),'counties with one',len({x['f'] for x in X['fac'] if x['t']=='m'}))
json.dump(X,open(D+'extra2.json','w'))
