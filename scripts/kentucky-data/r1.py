# Round 1 of the data plan (Dec 2026): Medicare chronic conditions, specialists, dialysis units, nursing homes,
# opioid treatment programs, hospital finances and hospital quality. Reads extra.json, writes extra2.json for prep.mjs.
import csv,json,re,collections
D='/tmp/data/'; E='/tmp/data2/'
X=json.load(open(D+'extra.json')); out=X['c']; ky=X['ky']; us=X['us']
names={}
for l in open(D+'places2024.csv'):
    m=re.match(r'^"KY","Kentucky","([^"]+)","(\d+)"',l)
    if m: names[m.group(1).upper()]=m.group(2)
def num(s):
    try: return float(str(s).replace(',',''))
    except: return None
# --- Medicare chronic conditions, traditional Medicare, 2023 (CMS Mapping Medicare Disparities tool) ---
COND={'16':'mc_hf','12':'mc_ckd','13':'mc_copd','14':'mc_dep','1':'mc_alz','19':'mc_ihd','11':'mc_af','23':'mc_tia','9':'mc_3p'}
for k in COND.values():
    for f in out: out[f][k]=None
for r in json.load(open(E+'prev23c.json')):
    if r['fips'] in out and r['condition'] in COND and r['sexcat']=='.' and r['racecat']=='.': out[r['fips']][COND[r['condition']]]=num(r['rate'])
for r in json.load(open(E+'prev23s.json')):
    if r['fips']=='21' and r['condition'] in COND: ky[COND[r['condition']]]=num(r['rate'])
for r in json.load(open(E+'prev23n.json')):
    if r['condition'] in COND: us[COND[r['condition']]]=num(r['rate'])
# --- geocoded addresses ---
def geoload(path):
    g={}
    for r in csv.reader(open(path)):
        if len(r)>9 and r[2]=='Match': lon,lat=map(float,r[5].split(',')); g[int(r[0])]=(lon,lat,r[8]+r[9])
    return g
A=json.load(open(E+'r1_addr.json')); geo=geoload(E+'r1_geo_out.csv')
byzip=collections.defaultdict(list)
for i,g in geo.items(): byzip[A['addr'][i][3]].append(g)
for i,rw in enumerate(json.load(open(D+'fac_raw.json'))):
    pass
old=geoload(D+'geo_out.csv'); rows=json.load(open(D+'fac_raw.json'))
for i,g in old.items(): byzip[rows[i][4]].append(g)
def place(i,addr,g):
    if i in g: return g[i]+(0,)
    c=byzip.get(addr[3])
    if not c: return None
    f=collections.Counter(x[2] for x in c).most_common(1)[0][0]; c=[x for x in c if x[2]==f]
    return (sum(x[0] for x in c)/len(c),sum(x[1] for x in c)/len(c),f,1)
# --- specialists (CMS Doctors and Clinicians national file, Dec 4 2026) ---
GR=['oph','opt','onc','rad','gi','card','pulm','neph','endo','psy','neuro']
cnt={f:{g:set() for g in GR} for f in out}; pts=collections.defaultdict(lambda: collections.defaultdict(set)); miss=set(); tot={g:set() for g in GR}
loc={}
for npi,g,ai in A['docs']:
    p=loc.get(ai) or place(ai,A['addr'][ai],geo); loc[ai]=p
    if not p or p[2] not in out: miss.add(npi); continue
    cnt[p[2]][g].add(npi); pts[ai][g].add(npi); tot[g].add(npi)
for f in out:
    for g in GR: out[f]['sp_'+g]=len(cnt[f][g])
for g in GR: ky['sp_'+g]=len(tot[g])
spec=[{'lon':loc[ai][0],'lat':loc[ai][1],'f':loc[ai][2],'a':loc[ai][3],'g':{g:len(s) for g,s in gs.items()}} for ai,gs in pts.items()]
print('specialists',{g:len(tot[g]) for g in GR},'unplaced',len(miss-set().union(*tot.values())),'points',len(spec),'approx',sum(x['a'] for x in spec))
fac=X['fac']
# --- hospital finances (CMS Hospital Provider Cost Report 2022-2024) and quality (Care Compare, Oct 2026) ---
H={h['address'].upper()+'|'+h['zip_code']:h for h in json.load(open(D+'hosp.json'))['results']}
cr=collections.defaultdict(dict)
for fn in ['cr_8457c184-a531-40db-8597-2497fec80c7a.json','cr_f08d4c46-c0e4-4bcb-a54a-c62c87d59251.json','cr_44060663-47d8-4ced-a115-b53b4c270acb.json']:
    for r in json.load(open(E+fn)):
        npr,oth,ni,svc=num(r['Net Patient Revenue']),num(r['Total Other Income']) or 0,num(r['Net Income']),num(r['Net Income from Service to Patients'])
        b,e=r['Fiscal Year Begin Date'],r['Fiscal Year End Date']
        if not npr or ni is None or npr<=0: continue
        from datetime import date
        days=(date.fromisoformat(e)-date.fromisoformat(b)).days
        if days<300: continue
        cr[r['Provider CCN']][e[:4]]={'tm':round(100*ni/(npr+oth),1),'pm':round(100*svc/npr,1) if svc is not None else None,'beds':num(r['Number of Beds']),'rev':npr,'oth':oth,'ni':ni,'svc':svc}
q=collections.defaultdict(dict)
for r in csv.DictReader(open(E+'tec.csv',encoding='utf-8',errors='replace')):
    if r['State']=='KY' and r['Measure ID']=='OP_18b' and num(r['Score']) is not None: q[r['Facility ID']]['ed']=num(r['Score']); q['_']['ed']=r['Start Date']+' to '+r['End Date']
for r in csv.DictReader(open(E+'uhv.csv',encoding='utf-8',errors='replace')):
    if r['State']=='KY' and r['Measure ID'] in ('Hybrid_HWR','READM_30_HF') and num(r['Score']) is not None:
        k='rd' if r['Measure ID']=='Hybrid_HWR' else 'rhf'; q[r['Facility ID']][k]=num(r['Score']); q['_'][k]=r['Start Date']+' to '+r['End Date']
hi=0; nfin=0; neg=0; latest=collections.Counter()
frows=[rw for i,rw in enumerate(rows)]
k=0
for i,rw in enumerate(rows):
    pass
# fac entries were built in row order, skipping unplaced rows; rebuild the index by name+type
byname={ (h['facility_name'].title(),): h for h in H.values()}
for x in fac:
    if x['t'] not in 'hc': continue
    h=next((v for v in H.values() if v['facility_name'].title()==x['n']),None)
    if not h: continue
    hi+=1; d={'ccn':h['facility_id']}
    if h['hospital_overall_rating'].isdigit(): d['star']=int(h['hospital_overall_rating'])
    d.update(q.get(h['facility_id'],{}))
    yrs=cr.get(h['facility_id'])
    if yrs:
        ys=sorted(yrs); last=yrs[ys[-1]]; nfin+=1; latest[ys[-1]]+=1
        d['fy']=int(ys[-1]); d['tm']=last['tm']; d['pm']=last['pm']; d['beds']=int(last['beds']) if last['beds'] else None
        d['tmh']=[[int(y),yrs[y]['tm']] for y in ys]
        if last['tm']<0: neg+=1
        d['_m']=[last['rev'],last['svc'] or 0,last['oth'],last['ni']]
    x['h']=d
print('hospitals matched',hi,'with finances',nfin,'negative total margin',neg,latest,q['_'])
# Statewide finance view (Tama, Dec 25 2026: show the financing, never the hospital names). Margins are rounded to whole
# percents and listed without name, county or size.
_h=[x for x in fac if x.get('h',{}).get('_m')]
ky['fin']={'n':len(_h),'rev':sum(x['h']['_m'][0] for x in _h),'svc':sum(x['h']['_m'][1] for x in _h),'oth':sum(x['h']['_m'][2] for x in _h),'ni':sum(x['h']['_m'][3] for x in _h),
 'pts':sorted([[x['t'],round(x['h']['pm']),round(x['h']['tm'])] for x in _h],key=lambda z:(z[1],z[2]))}
print('fin',{k:v for k,v in ky['fin'].items() if k!='pts'}, ky['fin']['pts'][:3], ky['fin']['pts'][-2:])
for f in out: out[f]['fin']=None
for x in _h:
    c=out[x['f']]; m=x['h']['_m']
    if not c['fin']: c['fin']=[0,0,0,0,0]
    c['fin'][0]+=1
    for i in range(4): c['fin'][i+1]+=round(m[i])
ky['hosp_fin']=nfin; ky['hosp_neg']=neg; ky['hosp_negp']=sum(1 for x in fac if x.get('h',{}).get('pm') is not None and x['h']['pm']<0); ky['q_periods']=q['_']
# --- dialysis units (CMS Dialysis Facility Compare, Oct 2026) ---
nd=0
for t,n,ai,star in A['other']:
    p=place(ai,A['addr'][ai],geo)
    if p and p[2] in out: fac.append({'t':'d','n':n,'lon':p[0],'lat':p[1],'f':p[2],'a':p[3]}); nd+=1
# --- nursing homes (CMS Provider Information, Nov 2026); file carries coordinates ---
nn=0
for r in csv.DictReader(open(E+'nh.csv',encoding='utf-8',errors='replace')):
    if r['State']!='KY': continue
    f=names.get(r['County/Parish'].upper()); la,lo=num(r['Latitude']),num(r['Longitude'])
    if not f or la is None or lo is None: continue
    x={'t':'n','n':r['Provider Name'].title(),'lon':lo,'lat':la,'f':f,'a':0}
    if r['Overall Rating'].isdigit(): x['s']=int(r['Overall Rating'])
    fac.append(x); nn+=1
# --- opioid treatment programs enrolled in Medicare (CMS, Dec 22 2026) ---
og=geoload(E+'otp_geo_out.csv'); no=0
for i,o in enumerate(json.load(open(E+'otp_ky.json'))):
    p=place(i,o[1:],og)
    if p and p[2] in out: fac.append({'t':'o','n':o[0].title(),'lon':p[0],'lat':p[1],'f':p[2],'a':p[3]}); no+=1
print('dialysis',nd,'nursing homes',nn,'otp',no)
X['spec']=spec
json.dump(X,open(D+'extra2.json','w'))
print({k:out['21195'][k] for k in out['21195'] if k.startswith(('mc_','sp_'))}); print({k:ky[k] for k in ky if k.startswith(('mc_','sp_','hosp'))}); print({k:us[k] for k in us if k.startswith('mc_')})
print('nulls',collections.Counter(k for f in out for k,v in out[f].items() if v is None and k.startswith('mc_')))
