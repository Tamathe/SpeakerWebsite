# Round 1: build the address list for the Census batch geocoder (specialists, dialysis units, opioid treatment programs).
import csv,json,sys
D='/tmp/data2/'
SPEC={'OPHTHALMOLOGY':'oph','OPTOMETRY':'opt','HEMATOLOGY/ONCOLOGY':'onc','MEDICAL ONCOLOGY':'onc','RADIATION ONCOLOGY':'onc','GYNECOLOGICAL ONCOLOGY':'onc','SURGICAL ONCOLOGY':'onc',
 'DIAGNOSTIC RADIOLOGY':'rad','INTERVENTIONAL RADIOLOGY':'rad','GASTROENTEROLOGY':'gi','CARDIOVASCULAR DISEASE (CARDIOLOGY)':'card','INTERVENTIONAL CARDIOLOGY':'card',
 'CARDIAC ELECTROPHYSIOLOGY':'card','ADVANCED HEART FAILURE AND TRANSPLANT CARDIOLOGY':'card','PULMONARY DISEASE':'pulm','NEPHROLOGY':'neph','ENDOCRINOLOGY':'endo',
 'PSYCHIATRY':'psy','NEUROLOGY':'neuro'}
addr={}; docs=[]
for r in csv.DictReader(open(D+'dac_ky.csv',encoding='utf-8',errors='replace')):
    if r['State']!='KY' or r['pri_spec'] not in SPEC: continue
    a=(r['adr_ln_1'].strip(),r['City/Town'].strip(),'KY',r['ZIP Code'][:5])
    addr.setdefault(a,len(addr)); docs.append([r['NPI'],SPEC[r['pri_spec']],addr[a]])
other=[]
for r in csv.DictReader(open(D+'dfc.csv',encoding='utf-8',errors='replace')):
    if r['State']=='KY':
        a=(r['Address Line 1'].strip(),r['City/Town'].strip(),'KY',r['ZIP Code'][:5]); addr.setdefault(a,len(addr))
        other.append(['d',r['Facility Name'].title(),addr[a],r.get('Five Star','')])
json.dump({'docs':docs,'other':other,'addr':[list(a) for a in addr]},open(D+'r1_addr.json','w'))
w=csv.writer(open(D+'r1_geo_in.csv','w',newline=''))
for a,i in addr.items(): w.writerow([i,*a])
print(len(docs),len({d[0] for d in docs}),len(other),len(addr))
