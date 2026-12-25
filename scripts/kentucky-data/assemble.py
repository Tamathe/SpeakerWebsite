import csv,json,re,collections
D='/tmp/data/'
out=collections.defaultdict(dict); ky={}; us={}; periods={}
def num(s):
    s=(s or '').strip().replace(',','')
    try: return float(s)
    except: return None
# PLACES
for r in csv.DictReader(open(D+'places2024.csv')):
    f=r['countyfips']
    for k,c in dict(dia='diabetes',smk='csmoking',chd='chd',strk='stroke',copd='copd',obes='obesity',dep='depression',col='colon_screen',mam='mammouse',chk='checkup',unins='access2').items():
        out[f][k]=num(r[c+'_crudeprev'])
    out[f]['pop']=int(r['totalpopulation']); out[f]['p18']=int(r['totalpop18plus'])
# cancer
for kind in 'di':
    for name in ('all','lung','crc','breast'):
        if kind=='i' and name=='all': continue
        L=open(D+f'{kind}_{name}.csv',encoding='latin-1').read().split('\n')
        periods['c'+kind+'_'+name]=re.search(r'(\d{4}-\d{4})',L[2]).group(1)
        hi=[i for i,l in enumerate(L) if l.startswith('County,FIPS')][0]
        for row in csv.reader(L[hi+1:]):
            if len(row)<5 or not row[1].strip().isdigit(): continue
            f=row[1].strip(); v=num(row[4] if kind=='d' else row[3]); key='c'+kind+'_'+name
            if f=='21000': ky[key]=v
            elif f=='00000': us[key]=v
            elif f.startswith('21'): out[f][key]=v
# CDC heart / stroke deaths
for id,key in (('mri7-5jtw','heart'),('y5ii-knwc','strokeD')):
    for x in json.load(open(D+id+'.json')):
        if x.get('stratification1')=='Overall' and x.get('stratification2')=='Overall': out[x['locationid']][key]=num(x.get('data_value'))
# CHR
r=csv.reader(open(D+'chr2025.csv',encoding='utf-8-sig')); h=next(r); next(r)
ix={c:i for i,c in enumerate(h)}
CH={'le':('Life Expectancy raw value',1),'od':('Drug Overdose Deaths raw value',1),'prev':('Preventable Hospital Stays raw value',1),'pcp':('Primary Care Physicians raw value',1e5),'mhp':('Mental Health Providers raw value',1e5),
    'cpov':('Children in Poverty raw value',100),'inc':('Median Household Income raw value',1),'a65':('% 65 and Older raw value',100),'rural':('% Rural raw value',100),'bb':('Broadband Access raw value',100)}
for row in r:
    f=row[2]
    if not (f.startswith('21') or f=='00000'): continue
    for k,(c,m) in CH.items():
        v=num(row[ix[c]]); v=None if v is None else round(v*m,1)
        if f=='21000': ky[k]=v
        elif f=='00000': us[k]=v
        else: out[f][k]=v
# Medicare eye exams among people with diabetes (CDC VEHSS)
for x in json.load(open(D+'eye.json')):
    if x['riskfactor']=='Diabetes' and x['age']=='All ages' and x['response']=='By any provider type' and x['yearstart']=='2021':
        v=num(x.get('data_value')); v=None if v is None else round(v,1)
        if x['geographiclevel']=='County': out[x['locationid']]['eye']=v
        elif x['geographiclevel']=='State': ky['eye']=v
for x in json.load(open(D+'eye_us.json')):
    if x['age']=='All ages' and x['response']=='By any provider type' and x['yearstart']=='2021': us['eye']=round(num(x['data_value']),1)
for f in out: out[f].setdefault('eye',None)
# Kentucky Medicaid members by county (CHFS monthly report, Aug 2026) and hepatitis C lab results (KDPH, 2021)
byname={}
for r in csv.DictReader(open(D+'places2024.csv')): byname[r['countyname'].lower().replace(' ','')]=r['countyfips']
mc={}
for l in open(D+'mmcc.txt'):
    m=re.match(r'\s*(\d{3}) - ([A-Za-z .\']+?)\s{2,}.*?([\d,]+)\s*$',l)
    if m and m.group(1)!='000':
        f=byname.get(m.group(2).lower().replace(' ','')); assert f and int(f[2:])==2*int(m.group(1))-1,(l,f)
        mc[f]=int(m.group(3).replace(',',''))
assert len(mc)==120,len(mc)
for f in out: out[f]['mcaidN']=mc[f]; out[f]['mcaid']=round(100*mc[f]/out[f]['pop'],1)
ky['mcaid']=round(100*sum(mc.values())/sum(out[f]['pop'] for f in out),1)
cur=None; hc={}
for l in open(D+'hcv_KYHCVTestingby%20County2018_2021.txt'):
    m=re.match(r'\s*([A-Za-z][A-Za-z .\']*?)?\s+(20\d\d)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s+[\d.]+%',l)
    if not m: continue
    if m.group(1): cur=m.group(1).strip()
    if m.group(2)=='2021': hc[cur.lower().replace(' ','')]=m.group(6)
print('hcv rows',len(hc),[k for k in hc if k not in byname])
for k,v in hc.items():
    n=None if '*' in v else int(v.replace(',',''))
    if k=='kentucky': ky['hcv']=round(1e5*n/sum(out[f]['pop'] for f in out),1)
    elif k in byname: out[byname[k]]['hcv']=None if n is None else round(1e5*n/out[byname[k]]['pop'],1)
for f in out: out[f].setdefault('hcv',None)
# ---- second batch ----
cnt={}
for name in ('all','lung'):
    L=open(D+f'd_{name}.csv',encoding='latin-1').read().split('\n'); hi=[i for i,l in enumerate(L) if l.startswith('County,FIPS')][0]
    for row in csv.reader(L[hi+1:]):
        if len(row)>10 and row[1].strip().isdigit(): cnt[(name,row[1].strip())]=num(row[10])
for name in ('lung','crc','breast'):
    L=open(D+f'l_{name}.csv',encoding='latin-1').read().split('\n'); hi=[i for i,l in enumerate(L) if l.startswith('County,FIPS')][0]
    for row in csv.reader(L[hi+1:]):
        if len(row)<11 or not row[1].strip().isdigit(): continue
        f=row[1].strip(); v=num(row[10]); k='pl_'+name
        if f=='21000': ky[k]=v
        elif f=='00000': us[k]=v
        elif f.startswith('21'): out[f][k]=v
for r in csv.DictReader(open(D+'places2024.csv')):
    for k,c in dict(bph='bphigh',asth='casthma',vis='vision',food='foodinsecu').items(): out[r['countyfips']][k]=num(r[c+'_crudeprev'])
r=csv.reader(open(D+'chr2025.csv',encoding='utf-8-sig')); h=next(r); next(r); ix={c:i for i,c in enumerate(h)}
CH2={'ypll':('Premature Death raw value',1),'lbw':('Low Birth Weight raw value',100),'teen':('Teen Births raw value',1),'unkid':('Uninsured Children raw value',100),'pfh':('Poor or Fair Health raw value',100),
 'sui':('Suicides raw value',1),'flu':('Flu Vaccinations raw value',100),'dent':('Dentists raw value',1e5),'unemp':('Unemployment raw value',100),'fmd':('Frequent Mental Distress raw value',100),'inact':('Physical Inactivity raw value',100),'drink':('Excessive Drinking raw value',100)}
for row in r:
    f=row[2]
    if not (f.startswith('21') or f=='00000'): continue
    for k,(c,m) in CH2.items():
        v=num(row[ix[c]]); v=None if v is None else round(v*m,1)
        if f=='21000': ky[k]=v
        elif f=='00000': us[k]=v
        else: out[f][k]=v
MG={'er':('ER_VISITS_PER_1000_BENES',1),'readm':('ACUTE_HOSP_READMSN_PCT',100),'spend':('TOT_MDCR_STDZD_PYMT_PC',1),'dual':('BENE_DUAL_PCT',100),'ma':('MA_PRTCPTN_RATE',100)}
for x in json.load(open(D+'mgv.json')):
    for k,(c,m) in MG.items():
        v=num(x.get(c)); v=None if v is None else round(v*m,1)
        if x['BENE_GEO_LVL']=='County': out[x['BENE_GEO_CD']][k]=v
        elif x['BENE_GEO_DESC']=='KY': ky[k]=v
        elif x['BENE_GEO_LVL']=='National': us[k]=v
eyegap={}
for x in json.load(open(D+'eye.json')):
    if x['riskfactor']=='Diabetes' and x['age']=='All ages' and x['response']=='By any provider type' and x['yearstart']=='2021' and x['geographiclevel'] in('County','State'):
        try: g=int(float(x['sample_size']))-int(float(x['numerator']))
        except: g=None
        if x['geographiclevel']=='County': out[x['locationid']]['eyeN']=g
        else: ky['eyeN']=g
for x in json.load(open(D+'veh2.json')):
    if x['yearstart']!='2022' or x['geographiclevel'] not in ('County','State'): continue
    k=None
    if x['category']=='Diabetic Eye Diseases' and x.get('response')=='All Diabetic eye diseases' and x['riskfactor']=='Diabetes': k='ded'
    if x['category']=='Diagnosed Blindness and Low Vision' and x.get('response')=='All Blindness and low vision' and x['riskfactor']=='All patients': k='blind'
    if not k: continue
    v=num(x.get('data_value')); v=None if v is None else round(v,1)
    if x['geographiclevel']=='County': out[x['locationid']][k]=v
    else: ky[k]=v
# ---- models (our calculations) ----
for f in [f for f in out if 'pop' not in out[f]]: print('drop',f); del out[f]
for f in out:
    for name,key,rk in (('all','xs_c','cd_all'),('lung','xs_l','cd_lung')):
        n=cnt.get((name,f)); rt=out[f].get(rk)
        out[f][key]=None if not n or not rt else round(n*(1-us[rk]/rt),1)
for name,key,rk in (('all','xs_c','cd_all'),('lung','xs_l','cd_lung')): ky[key]=round(cnt[(name,'21000')]*(1-us[rk]/ky[rk]))
def pct(key,inv=False):
    vals=sorted(out[f][key] for f in out if out[f].get(key) is not None); r={}
    for f in out:
        v=out[f].get(key)
        if v is None: continue
        p=sum(1 for y in vals if y<v)/(len(vals)-1 or 1); r[f]=1-p if inv else p
    return r
need=[pct('cd_all'),pct('heart'),pct('dia'),pct('smk'),pct('od'),pct('le',True)]
cap=[pct('pcp'),pct('mhp'),pct('bb'),pct('col'),pct('eye'),pct('unins',True)]
for f in out:
    n=[p[f] for p in need if f in p]; c=[p[f] for p in cap if f in p]
    out[f]['need']=round(100*sum(n)/len(n)); out[f]['capx']=round(100*sum(c)/len(c)); out[f]['prio']=round(50+50*(sum(n)/len(n)-sum(c)/len(c)))
allk=set(k for f in out for k in out[f])
for f in out:
    for k in allk: out[f].setdefault(k,None)
# KHIE participant list entries by county (collected Dec 2026 from khie.ky.gov/Participants by the data-streams thread)
for r in csv.DictReader(open(D+'khie.csv')):
    if r['fips'] in out: out[r['fips']]['khie']=[int(r[k]) for k in ('health_care_providers','mental_health_providers','hospital_entries','pharmacies','others')]
# ---- trends and third-batch models ----
tr=collections.defaultdict(dict)
for name,key in (('all','cd_all'),('lung','cd_lung')):
    L=open(D+f'd_{name}.csv',encoding='latin-1').read().split('\n'); hi=[i for i,l in enumerate(L) if l.startswith('County,FIPS')][0]
    for row in csv.reader(L[hi+1:]):
        if len(row)>12 and row[1].strip().isdigit():
            v=num(row[12]); w=row[11].strip()
            if v is not None and w in('falling','rising','stable'): tr[row[1].strip()][key]=['y',v,w]
h0={x['locationid']:num(x.get('data_value')) for x in json.load(open(D+'heart1820.json'))}
for f in out:
    a=h0.get(f); b=out[f].get('heart')
    if a and b: tr[f]['heart']=['p',round(100*(b-a)/a,1),'2018–2020']
m0={}
for x in json.load(open(D+'mgv19.json')):
    k=x['BENE_GEO_CD'] if x['BENE_GEO_LVL']=='County' else ('21000' if x['BENE_GEO_DESC']=='KY' else None)
    if k: m0[k]=x
for f in list(out)+['21000']:
    x=m0.get(f); cur=out[f] if f in out else ky
    if not x: continue
    for key,col,mult,kind in (('er','ER_VISITS_PER_1000_BENES',1,'p'),('spend','TOT_MDCR_STDZD_PYMT_PC',1,'p'),('readm','ACUTE_HOSP_READMSN_PCT',100,'pt')):
        a=num(x.get(col)); b=cur.get(key)
        if a is None or b is None: continue
        a*=mult; tr[f][key]=[kind, round(100*(b-a)/a,1) if kind=='p' else round(b-a,1), '2019']
ky['tr']=tr.get('21000',{})
for f in out: out[f]['tr']=tr.get(f,{})
late={f:0 for f in out}; kyl=0; anyl=set()
for name in ('lung','crc','breast'):
    L=open(D+f'l_{name}.csv',encoding='latin-1').read().split('\n'); hi=[i for i,l in enumerate(L) if l.startswith('County,FIPS')][0]
    rows=[r for r in csv.reader(L[hi+1:]) if len(r)>10 and r[1].strip().isdigit()]
    usr=[num(r[3]) for r in rows if r[1].strip()=='00000'][0]
    for r in rows:
        f=r[1].strip(); rt=num(r[3]); n=num(r[9])
        if not rt or not n: continue
        x=n*(1-usr/rt)
        if f=='21000': kyl+=x
        elif f in late: late[f]+=x; anyl.add(f)
for f in out: out[f]['xs_late']=round(late[f],1) if f in anyl else None
ky['xs_late']=round(kyl)
print('late',ky['xs_late'],out['21195']['xs_late'],out['21195']['tr'],ky['tr'])
# HPSA primary care
hp={}
for x in csv.DictReader(open(D+'hpsa.csv',encoding='latin-1')):
    if x['Primary State Abbreviation']!='KY' or x['HPSA Status']!='Designated': continue
    t=x['Designation Type']
    if t not in ('Geographic HPSA','HPSA Population','High Needs Geographic HPSA'): continue
    f=x['Common State County FIPS Code'].strip()
    whole = x['HPSA Component Type Description']=='Single County'
    kind='g' if 'Geographic' in t else 'p'
    cur=hp.get(f); new=('w' if whole else 'part')+kind
    rank={'wg':4,'wp':3,'partg':2,'partp':1}
    if not cur or rank[new]>rank[cur]: hp[f]=new
for f in out: out[f]['hpsa']=hp.get(f,'none')
print('hpsa',collections.Counter(hp.values()), len(hp))
# facilities
rows=json.load(open(D+'fac_raw.json')); geo={}
for g in csv.reader(open(D+'geo_out.csv')):
    if len(g)>9 and g[2]=='Match': lon,lat=map(float,g[5].split(',')); geo[int(g[0])]=(lon,lat,g[8]+g[9])
names={}
byzip=collections.defaultdict(list); bycity=collections.defaultdict(list)
for i,rw in enumerate(rows):
    if i in geo: byzip[rw[4]].append(geo[i]); bycity[rw[3].upper()].append(geo[i])
fac=[]; miss=0; approx=0
for i,rw in enumerate(rows):
    g=geo.get(i); a=0
    if not g:
        c=byzip.get(rw[4]) or bycity.get(rw[3].upper())
        if not c: miss+=1; continue
        fips=collections.Counter(x[2] for x in c).most_common(1)[0][0]
        c=[x for x in c if x[2]==fips]; g=(sum(x[0] for x in c)/len(c),sum(x[1] for x in c)/len(c),fips); a=1; approx+=1
    if not g[2].startswith('21'): miss+=1; continue
    fac.append({'t':rw[0],'n':rw[1],'lon':g[0],'lat':g[1],'f':g[2],'a':a})
print('fac',len(fac),'approx',approx,'missing',miss, collections.Counter(x['t'] for x in fac))
json.dump({'c':out,'ky':ky,'us':us,'periods':periods,'fac':fac},open(D+'extra.json','w'))
print(periods); print('ky',ky); print('us',us)
print({k:out['21195'][k] for k in ('pl_lung','bph','lbw','er','readm','eyeN','ded','blind','xs_c','xs_l','need','capx','prio')}); print('kyx',ky['xs_c'],ky['xs_l'],ky.get('eyeN'),ky.get('ded'),ky.get('blind'))
nulls=collections.Counter(k for f in out for k,v in out[f].items() if v is None); print('nulls',nulls, len(out))
