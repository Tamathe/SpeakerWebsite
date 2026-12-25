import fs from 'fs';
import {createRequire} from 'module';
const require = createRequire('/tmp/tools/');
const topo = require('topojson-client');
const d3 = require('d3-geo');
const us = JSON.parse(fs.readFileSync('/tmp/atlas/package/counties-10m.json','utf8'));
const geoms = us.objects.counties.geometries.filter(g=>String(g.id).startsWith('21'));
const fc = {type:'FeatureCollection',features:geoms.map(g=>topo.feature(us,g))};
const W=1000,H=440;
const proj = d3.geoConicConformal().parallels([37.0,38.7]).rotate([85.75,0]).fitExtent([[8,8],[W-8,H-8]],fc);
const path = d3.geoPath(proj);
const X = JSON.parse(fs.readFileSync('/tmp/data/extra2.json','utf8'));
const names={}; for(const l of fs.readFileSync('/tmp/data/places2024.csv','utf8').trim().split('\n').slice(1)){const m=l.match(/^"KY","Kentucky","([^"]+)","(\d+)"/); if(m) names[m[2]]=m[1];}
const round=s=>s.replace(/-?\d+\.\d+/g,m=>(+m).toFixed(1));
const out=[];
for(const f of fc.features){
  const id=String(f.id); const v=X.c[id]; if(!v||!names[id]) throw new Error('missing '+id);
  const [cx,cy]=path.centroid(f);
  const {pop,p18,hpsa,mcaidN,eyeN,khie,tr,...vals}=v;
  const gc=d3.geoCentroid(f); vals.dist=+(Math.min(...X.fac.filter(x=>x.t=='h'||x.t=='c').map(x=>d3.geoDistance(gc,[x.lon,x.lat])))*3958.8).toFixed(1); delete vals.cd_breast;
  vals.mi_mam=+(Math.min(...X.fac.filter(x=>x.t=='m').map(x=>d3.geoDistance(gc,[x.lon,x.lat])))*3958.8).toFixed(1);
  for(const g of ['oph','onc','gi','card','pulm','neph','endo','psy','neuro']) vals['mi_'+g]=+(Math.min(...X.spec.filter(x=>x.g[g]).map(x=>d3.geoDistance(gc,[x.lon,x.lat])))*3958.8).toFixed(1);
  out.push({f:id,n:names[id],d:round(path(f)),c:[+cx.toFixed(1),+cy.toFixed(1)],pop,p18,hpsa,mcaidN,eyeN,khie,tr,v:vals});
}
out.sort((a,b)=>a.n.localeCompare(b.n));
const fac=X.fac.map(x=>{const p=proj([x.lon,x.lat]);const hosp=x.t=='h'||x.t=='c'; const r=[x.t,hosp?(x.t=='h'?'Acute care hospital':'Critical access hospital'):x.n,+p[0].toFixed(1),+p[1].toFixed(1),x.f,x.a]; if(!hosp&&x.s) r.push(x.s); return r}); // hospital names and hospital-level numbers are left out on purpose (Tama, Dec 25 2026)
const spec=X.spec.map(x=>{const p=proj([x.lon,x.lat]);return [+p[0].toFixed(1),+p[1].toFixed(1),x.f,x.g]});
delete X.ky.cd_breast; delete X.ky.q_periods; delete X.us.cd_breast;
const outline = round(path(topo.merge(us,geoms)));
const head='// Kentucky counties. Shapes: US Census Bureau cartographic boundaries via us-atlas 3.0.1.\n// Values in v: CDC PLACES 2024 release (2022), NCI State Cancer Profiles, CDC heart and stroke mortality 2022-2024, County Health Rankings 2025. null = not reported.\n// pop = total population, p18 = adults 18+ (Census 2022 estimates via CDC PLACES). hpsa = primary care shortage area status (HRSA).\n';
const fhead='// Facilities: [type, name, x, y, county, approximate]. h = acute care hospital, c = critical access or rural emergency hospital (CMS Hospital General Information),\n// f = federally qualified health center site, r = rural health clinic (CMS enrollment files, Sept 29 2026). Located with the Census geocoder; approximate = placed in its town.\n';
fs.writeFileSync('/tmp/build/site/counties.js',head+'window.KY_OUTLINE='+JSON.stringify(outline)+';\nwindow.KY_REF='+JSON.stringify({ky:X.ky,us:X.us})+';\nwindow.KY_COUNTIES='+JSON.stringify(out).replace(/\},\{"f"/g,'},\n{"f"')+';\n'+fhead+'window.KY_FACILITIES='+JSON.stringify(fac).replace(/\],\[/g,'],\n[')+';\n// Specialist practice locations: [x, y, county, {specialty: clinicians}]. CMS Doctors and Clinicians national file, Dec 4 2026.\nwindow.KY_SPEC='+JSON.stringify(spec).replace(/\],\[/g,'],\n[')+';\n');
console.log(out.length, fs.statSync('/tmp/build/site/counties.js').size);
console.log(JSON.stringify(out.find(o=>o.n=='Pike')).slice(400));console.log(fac.length,fac[0]);

