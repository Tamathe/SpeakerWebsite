# Rounds 2 and 3 of the data plan (Dec 2026): opioid prescribing, provisional overdose deaths, air, housing, safety,
# infant and child deaths, and weekly emergency visits. Adds to extra2.json (run after r1.py, before prep.mjs).
import csv,json,collections
D='/tmp/data/'; E='/tmp/data2/'
X=json.load(open(D+'extra2.json')); out=X['c']; ky=X['ky']; us=X['us']
def num(s):
    try: return float(str(s).replace(',',''))
    except: return None
def setall(k):
    for f in out: out[f].setdefault(k,None)
# Medicare Part D opioid prescribing, 2024 (CMS)
setall('rx_op'); oc=tc=0
for r in json.load(open(E+'pdo_a.json')):
    f=r['Prscrbr_Geo_Cd']
    if f in out:
        out[f]['rx_op']=num(r['Opioid_Prscrbng_Rate']); c=num(r['Opioid_Prscrbng_Rate_5Y_Chg'])
        if c is not None: out[f].setdefault('tr',{})['rx_op']=['pt',c,'2019']
        oc+=num(r['Tot_Opioid_Clms']) or 0; tc+=num(r['Tot_Clms']) or 0
ky['rx_op']=round(100*oc/tc,2); us['rx_op']=3.52
# CDC provisional county overdose deaths, 12 months ending March 2026 against 12 months ending March 2025
setall('od12'); o=json.load(open(E+'od12.json')); cur={}; prev={}
for r in o:
    v=num(r.get('provisional_drug_overdose'))
    if r['year']=='2026' and r['month']=='3': cur[r['fips']]=v
    if r['year']=='2025' and r['month']=='3': prev[r['fips']]=v
for f in out:
    out[f]['od12']=cur.get(f)
    if cur.get(f) is not None and prev.get(f): out[f].setdefault('tr',{})['od12']=['p',round(100*(cur[f]-prev[f])/prev[f],1),'the year before']
print('od12 reported',sum(1 for f in out if out[f]['od12'] is not None),'sum',sum(v for v in cur.values() if v))
# County Health Rankings 2025: more measures
r=csv.reader(open(D+'chr2025.csv',encoding='utf-8-sig')); h=next(r); next(r); ix={c:i for i,c in enumerate(h)}
CH={'pm25':('Air Pollution: Particulate Matter raw value',1),'hous':('Severe Housing Problems raw value',100),'imr':('Infant Mortality raw value',1),'cmr':('Child Mortality raw value',1),
    'inj':('Injury Deaths raw value',1),'mvc':('Motor Vehicle Crash Deaths raw value',1),'gun':('Firearm Fatalities raw value',1),'hiv':('HIV Prevalence raw value',1),'sti':('Sexually Transmitted Infections raw value',1),'hs':('High School Completion raw value',100)}
for row in r:
    f=row[2]
    if not (f.startswith('21') or f=='00000'): continue
    for k,(c,m) in CH.items():
        v=num(row[ix[c]]); v=None if v is None else round(v*m,1)
        if f=='21000': ky[k]=v
        elif f=='00000': us[k]=v
        elif f in out: out[f][k]=v
# CDC weekly emergency department visits (National Syndromic Surveillance Program), latest week
e=json.load(open(E+'ed.json')); wk=max(x['week_end'] for x in e)
for k in ('ed_flu','ed_cov','ed_rsv'): setall(k)
for x in e:
    if x['week_end']==wk and x.get('fips') in out:
        out[x['fips']]['ed_flu']=num(x.get('percent_visits_influenza')); out[x['fips']]['ed_cov']=num(x.get('percent_visits_covid')); out[x['fips']]['ed_rsv']=num(x.get('percent_visits_rsv'))
    if x['week_end']==wk and x.get('county')=='All': ky['ed_flu']=num(x.get('percent_visits_influenza')); ky['ed_cov']=num(x.get('percent_visits_covid')); ky['ed_rsv']=num(x.get('percent_visits_rsv'))
u=[x for x in json.load(open(E+'ed_us.json')) if x['week_end']==wk][0]
us['ed_flu']=num(u['percent_visits_influenza']); us['ed_cov']=num(u['percent_visits_covid']); us['ed_rsv']=num(u['percent_visits_rsv'])
ky['week']=wk[:10]
json.dump(X,open(D+'extra2.json','w'))
new=['rx_op','od12','ed_flu','ed_cov','ed_rsv']+list(CH)
print('week',wk,{k:out['21195'].get(k) for k in new}); print('ky',{k:ky.get(k) for k in new}); print('us',{k:us.get(k) for k in new})
print('nulls',{k:sum(1 for f in out if out[f].get(k) is None) for k in new})
