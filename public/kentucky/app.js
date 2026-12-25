/* tamathe.com preview. Plain script, no build step.
   Real numbers come from counties.js. People counts are sample data until the live signup exists. */
(function () {
  'use strict';
  var C = window.KY_COUNTIES, byF = {};
  C.forEach(function (c) { byF[c.f] = c; });
  var $ = function (id) { return document.getElementById(id); };
  var NS = 'http://www.w3.org/2000/svg';
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); };

  var FIELDS = [
    { id: 'clin', name: 'Clinicians', why: 'Decide what to look for first, and what to do when we find it.', job: 'Rank the first five things the shared AI should look for across the state.', w: 20 },
    { id: 'pharm', name: 'Pharmacists', why: 'Find treatment that stops too soon and help people finish it.', job: 'Name the treatments people most often stop too soon, and how connected data would catch it.', w: 8 },
    { id: 'chw', name: 'Community health workers', why: 'Design how care reaches people in every county.', job: 'Lay out what has to happen after AI finds someone who needs care.', w: 9 },
    { id: 'res', name: 'Researchers', why: 'Test whether the tools work for Kentucky.', job: 'Set the tests an AI tool has to pass before Kentucky uses it.', w: 9 },
    { id: 'eng', name: 'Engineers and data scientists', why: 'Connect the records and build the shared tools.', job: 'List what it takes to connect one more hospital or practice.', w: 10 },
    { id: 'law', name: 'Lawyers', why: 'Write the agreements that let health systems share data and protect patients.', job: 'Outline one data agreement that every health system could sign.', w: 4 },
    { id: 'ent', name: 'Entrepreneurs', why: 'Build on one shared system instead of starting over at every hospital.', job: 'Describe what you’d build if you only had to connect once.', w: 5 },
    { id: 'lead', name: 'Hospital and practice leaders', why: 'Join early and share the cost.', job: 'Say what you’d need in order to join and share the cost.', w: 6 },
    { id: 'ins', name: 'Health insurers', why: 'Put a value on finding disease early.', job: 'Say what finding disease early is worth, and how you’d pay for it.', w: 2 },
    { id: 'pub', name: 'Public officials', why: 'Plan how the state keeps it running for 30 years.', job: 'Lay out ways to pay for it after federal grants end.', w: 3 },
    { id: 'stu', name: 'Students', why: 'Learn to build it, starting at the AI Incubator.', job: 'Build working demonstrations using synthetic data.', w: 12 },
    { id: 'all', name: 'Everyone else', why: 'Say what you want it to do for your county.', job: 'Say what you want it to do, and what it should never do.', w: 14 }
  ];
  var PL = 'CDC PLACES estimate, 2022', CHR = 'County Health Rankings, 2025 release';
  var MC = 'Medicare claims, traditional Medicare, 2023', SP = 'Medicare clinician file, December 2026', MI = 'Our calculation from the Medicare clinician file, December 2026';
  var GROUPS = [
    { id: 'cond', name: 'Health conditions' }, { id: 'care', name: 'Screening and coverage' }, { id: 'cancer', name: 'Cancer' },
    { id: 'death', name: 'Deaths and life expectancy' }, { id: 'kids', name: 'Mothers, children and daily health' },
    { id: 'mcare', name: 'Medicare' }, { id: 'mcond', name: 'Chronic conditions on Medicare' }, { id: 'env', name: 'Air, housing and safety' }, { id: 'week', name: 'This week in emergency rooms' }, { id: 'act', name: 'Who can act' }, { id: 'spec', name: 'Specialists' },
    { id: 'model', name: 'Models', model: true }, { id: 'reach', name: 'Miles to the nearest specialist or screen', model: true }
  ];
  var MEASURES = [
    { k: 'dia', g: 'cond', u: '%', src: PL, label: 'Adults with diabetes' },
    { k: 'smk', g: 'cond', u: '%', src: PL, label: 'Adults who smoke' },
    { k: 'obes', g: 'cond', u: '%', src: PL, label: 'Adults with obesity' },
    { k: 'chd', g: 'cond', u: '%', src: PL, label: 'Adults with coronary heart disease' },
    { k: 'strk', g: 'cond', u: '%', src: PL, label: 'Adults who have had a stroke' },
    { k: 'copd', g: 'cond', u: '%', src: PL, label: 'Adults with COPD' },
    { k: 'dep', g: 'cond', u: '%', src: PL, label: 'Adults told they have depression' },
    { k: 'bph', g: 'cond', u: '%', src: 'CDC PLACES estimate, 2021', label: 'Adults with high blood pressure' },
    { k: 'asth', g: 'cond', u: '%', src: PL, label: 'Adults with asthma' },
    { k: 'vis', g: 'cond', u: '%', src: PL, label: 'Adults with serious difficulty seeing' },
    { k: 'ded', g: 'cond', u: '%', src: 'CDC vision surveillance, Medicare claims, 2022', label: 'People on Medicare with diabetes who have diabetic eye disease' },
    { k: 'blind', g: 'cond', u: '%', src: 'CDC vision surveillance, Medicare claims, 2022', label: 'People on Medicare diagnosed with blindness or low vision' },
    { k: 'hcv', g: 'cond', u: 'r', src: 'Kentucky Department for Public Health, 2021', label: 'Lab tests that found active hepatitis C, per 100,000 people' },
    { k: 'col', g: 'care', u: '%', src: PL, label: 'Adults 45 to 75 up to date on colorectal cancer screening' },
    { k: 'mam', g: 'care', u: '%', src: PL, label: 'Women 50 to 74 with a mammogram in the past two years' },
    { k: 'chk', g: 'care', u: '%', src: PL, label: 'Adults with a routine checkup in the past year' },
    { k: 'eye', g: 'care', u: '%', src: 'CDC vision surveillance, Medicare claims, 2021', label: 'People on Medicare with diabetes who had an eye exam that year' },
    { k: 'mcaid', g: 'care', u: '%', src: 'Kentucky Medicaid, August 2026; 2022 population', label: 'Medicaid members as a share of residents' },
    { k: 'unins', g: 'care', u: '%', src: PL, label: 'Adults 18 to 64 with no health insurance' },
    { k: 'unkid', g: 'care', u: '%', src: 'County Health Rankings, 2022 data', label: 'Children with no health insurance' },
    { k: 'flu', g: 'care', u: '%', src: 'County Health Rankings, 2022 data', label: 'People on Medicare who got a flu shot' },
    { k: 'cd_all', g: 'cancer', u: 'r', src: 'NCI State Cancer Profiles, 2020–2024', label: 'Cancer deaths, all types, per 100,000 people' },
    { k: 'cd_lung', g: 'cancer', u: 'r', src: 'NCI State Cancer Profiles, 2020–2024', label: 'Lung cancer deaths per 100,000 people' },
    { k: 'cd_crc', g: 'cancer', u: 'r', src: 'NCI State Cancer Profiles, 2020–2024', label: 'Colorectal cancer deaths per 100,000 people' },
    { k: 'ci_lung', g: 'cancer', u: 'r', src: 'NCI State Cancer Profiles, 2019–2023', label: 'New lung cancer cases per 100,000 people' },
    { k: 'ci_crc', g: 'cancer', u: 'r', src: 'NCI State Cancer Profiles, 2019–2023', label: 'New colorectal cancer cases per 100,000 people' },
    { k: 'ci_breast', g: 'cancer', u: 'r', src: 'NCI State Cancer Profiles, 2019–2023', label: 'New breast cancer cases per 100,000 women' },
    { k: 'pl_lung', g: 'cancer', u: '%', src: 'NCI State Cancer Profiles, 2019–2023', label: 'Lung cancers found at a late stage' },
    { k: 'pl_crc', g: 'cancer', u: '%', src: 'NCI State Cancer Profiles, 2019–2023', label: 'Colorectal cancers found at a late stage' },
    { k: 'pl_breast', g: 'cancer', u: '%', src: 'NCI State Cancer Profiles, 2019–2023', label: 'Breast cancers found at a late stage' },
    { k: 'heart', g: 'death', u: 'r', src: 'CDC, 2022–2024', label: 'Heart disease deaths per 100,000 adults 35 and older' },
    { k: 'strokeD', g: 'death', u: 'r', src: 'CDC, 2022–2024', label: 'Stroke deaths per 100,000 adults 35 and older' },
    { k: 'od', g: 'death', u: 'r', src: 'County Health Rankings, 2020–2022 data', label: 'Drug overdose deaths per 100,000 people' },
    { k: 'le', g: 'death', u: 'y', src: 'County Health Rankings, 2020–2022 data', label: 'Life expectancy' },
    { k: 'prev', g: 'death', u: 'n', src: 'County Health Rankings, 2022 data', label: 'Preventable hospital stays per 100,000 Medicare enrollees' },
    { k: 'ypll', g: 'death', u: 'n', src: 'County Health Rankings, 2020–2022 data', label: 'Years of life lost before age 75, per 100,000 people' },
    { k: 'sui', g: 'death', u: 'r', src: 'County Health Rankings, 2018–2022 data', label: 'Suicides per 100,000 people' },
    { k: 'lbw', g: 'kids', u: '%', src: 'County Health Rankings, 2017–2023 data', label: 'Babies born at low birth weight' },
    { k: 'teen', g: 'kids', u: 'r', src: 'County Health Rankings, 2017–2023 data', label: 'Births per 1,000 girls 15 to 19' },
    { k: 'pfh', g: 'kids', u: '%', src: 'County Health Rankings, 2022 data', label: 'Adults in poor or fair health' },
    { k: 'fmd', g: 'kids', u: '%', src: 'County Health Rankings, 2022 data', label: 'Adults in frequent mental distress' },
    { k: 'inact', g: 'kids', u: '%', src: 'County Health Rankings, 2022 data', label: 'Adults with no physical activity outside work' },
    { k: 'drink', g: 'kids', u: '%', src: 'County Health Rankings, 2022 data', label: 'Adults who drink excessively' },
    { k: 'food', g: 'kids', u: '%', src: PL, label: 'Adults who ran short of food in the past year' },
    { k: 'er', g: 'mcare', u: 'n', src: 'Medicare, 2024, Original Medicare only', label: 'Emergency room visits per 1,000 people on Medicare' },
    { k: 'readm', g: 'mcare', u: '%', src: 'Medicare, 2024, Original Medicare only', label: 'Hospital stays followed by a readmission within 30 days' },
    { k: 'spend', g: 'mcare', u: '$', src: 'Medicare, 2024, Original Medicare only, price-adjusted', label: 'Medicare spending per person' },
    { k: 'dual', g: 'mcare', u: '%', src: 'Medicare, 2024', label: 'People on Medicare who also have Medicaid' },
    { k: 'ma', g: 'mcare', u: '%', src: 'Medicare, 2024', label: 'People on Medicare in a Medicare Advantage plan' },
    { k: 'pcp', g: 'act', u: 'r', src: 'County Health Rankings, 2021 data', label: 'Primary care physicians per 100,000 people' },
    { k: 'mhp', g: 'act', u: 'r', src: 'County Health Rankings, 2024 data', label: 'Mental health providers per 100,000 people' },
    { k: 'dent', g: 'act', u: 'r', src: 'County Health Rankings, 2022 data', label: 'Dentists per 100,000 people' },
    { k: 'unemp', g: 'act', u: '%', src: 'County Health Rankings, 2023 data', label: 'Unemployment' },
    { k: 'cpov', g: 'act', u: '%', src: 'County Health Rankings, 2023 data', label: 'Children in poverty' },
    { k: 'inc', g: 'act', u: '$', src: 'County Health Rankings, 2023 data', label: 'Median household income' },
    { k: 'a65', g: 'act', u: '%', src: 'County Health Rankings, 2023 data', label: 'People 65 and older' },
    { k: 'rural', g: 'act', u: '%', src: 'County Health Rankings, 2020 data', label: 'People living in rural areas' },
    { k: 'bb', g: 'act', u: '%', src: 'County Health Rankings, 2019–2023 data', label: 'Households with broadband' },
    { k: 'xs_c', g: 'model', u: 's', src: 'Our calculation from NCI rates, 2020–2024', label: 'Cancer deaths each year above the national rate' },
    { k: 'xs_l', g: 'model', u: 's', src: 'Our calculation from NCI rates, 2020–2024', label: 'Lung cancer deaths each year above the national rate' },
    { k: 'xs_late', g: 'model', u: 's', src: 'Our calculation from NCI rates, 2019–2023', label: 'Lung, colorectal and breast cancers found late each year, above the national rate' },
    { k: 'dist', g: 'model', u: 'm', src: 'Our calculation from Medicare hospital records, 2026. Kentucky hospitals only', label: 'Straight-line miles from the center of the county to the nearest hospital' },
    { k: 'need', g: 'model', u: 'i', src: 'Our index of six measures', label: 'Need score, 0 to 100' },
    { k: 'capx', g: 'model', u: 'i', src: 'Our index of six measures', label: 'Capacity score, 0 to 100' },
    { k: 'prio', g: 'model', u: 'i', src: 'Need minus capacity, rescaled', label: 'Need against capacity, 0 to 100' },
    { k: 'rx_op', g: 'mcare', u: '%', src: 'Medicare Part D prescribers, 2024', label: 'Share of Medicare drug plan prescriptions that are opioids' },
    { k: 'od12', g: 'death', u: 'n', src: 'CDC provisional counts, released October 2026. Counts from 1 to 9 are hidden', label: 'Overdose deaths in the 12 months ending March 2026' },
    { k: 'inj', g: 'death', u: 'r', src: 'County Health Rankings, 2018–2022 data', label: 'Injury deaths per 100,000 people' },
    { k: 'mvc', g: 'death', u: 'r', src: 'County Health Rankings, 2016–2022 data', label: 'Motor vehicle crash deaths per 100,000 people' },
    { k: 'gun', g: 'death', u: 'r', src: 'County Health Rankings, 2018–2022 data', label: 'Firearm deaths per 100,000 people' },
    { k: 'cmr', g: 'kids', u: 'r', src: 'County Health Rankings, 2019–2022 data', label: 'Deaths before age 20 per 100,000 young people' },
    { k: 'hs', g: 'kids', u: '%', src: 'County Health Rankings, 2019–2023 data', label: 'Adults who finished high school' },
    { k: 'hiv', g: 'cond', u: 'r', src: 'County Health Rankings, 2022 data', label: 'People living with HIV per 100,000' },
    { k: 'sti', g: 'cond', u: 'r', src: 'County Health Rankings, 2022 data', label: 'New chlamydia cases per 100,000 people' },
    { k: 'pm25', g: 'env', u: 'r', src: 'County Health Rankings, 2020 data', label: 'Fine particle air pollution, micrograms per cubic meter' },
    { k: 'radon', g: 'env', u: 'z', src: 'EPA Map of Radon Zones. Zone 1 is the highest predicted indoor radon, zone 3 the lowest', label: 'Radon zone, where 1 is the highest risk' },
    { k: 'hous', g: 'env', u: '%', src: 'County Health Rankings, 2017–2021 data', label: 'Households with a severe housing problem' },
    { k: 'ed_flu', g: 'week', u: '%', src: 'CDC emergency visit surveillance, week ending December 19, 2026. Reported by hospital service area', label: 'Emergency visits for flu' },
    { k: 'ed_cov', g: 'week', u: '%', src: 'CDC emergency visit surveillance, week ending December 19, 2026. Reported by hospital service area', label: 'Emergency visits for COVID' },
    { k: 'ed_rsv', g: 'week', u: '%', src: 'CDC emergency visit surveillance, week ending December 19, 2026. Reported by hospital service area', label: 'Emergency visits for RSV' },
    { k: 'mc_hf', g: 'mcond', u: 'p', src: MC, label: 'People on Medicare with heart failure or non-ischemic heart disease' },
    { k: 'mc_ihd', g: 'mcond', u: 'p', src: MC, label: 'People on Medicare with ischemic heart disease' },
    { k: 'mc_af', g: 'mcond', u: 'p', src: MC, label: 'People on Medicare with atrial fibrillation' },
    { k: 'mc_tia', g: 'mcond', u: 'p', src: MC, label: 'People on Medicare with a stroke or mini-stroke' },
    { k: 'mc_ckd', g: 'mcond', u: 'p', src: MC, label: 'People on Medicare with chronic kidney disease' },
    { k: 'mc_copd', g: 'mcond', u: 'p', src: MC, label: 'People on Medicare with COPD' },
    { k: 'mc_dep', g: 'mcond', u: 'p', src: MC, label: 'People on Medicare with depression' },
    { k: 'mc_alz', g: 'mcond', u: 'p', src: MC, label: 'People on Medicare with Alzheimer’s or another dementia' },
    { k: 'mc_3p', g: 'mcond', u: 'p', src: MC, label: 'People on Medicare with three or more chronic conditions' },
    { k: 'sp_oph', g: 'spec', u: 'n', src: SP, label: 'Ophthalmologists who practice here' },
    { k: 'sp_opt', g: 'spec', u: 'n', src: SP, label: 'Optometrists who practice here' },
    { k: 'sp_onc', g: 'spec', u: 'n', src: SP, label: 'Cancer doctors who practice here' },
    { k: 'sp_card', g: 'spec', u: 'n', src: SP, label: 'Heart doctors who practice here' },
    { k: 'sp_gi', g: 'spec', u: 'n', src: SP, label: 'Gut specialists who practice here' },
    { k: 'sp_pulm', g: 'spec', u: 'n', src: SP, label: 'Lung doctors who practice here' },
    { k: 'sp_neph', g: 'spec', u: 'n', src: SP, label: 'Kidney doctors who practice here' },
    { k: 'sp_endo', g: 'spec', u: 'n', src: SP, label: 'Diabetes and hormone doctors who practice here' },
    { k: 'sp_psy', g: 'spec', u: 'n', src: SP, label: 'Psychiatrists who practice here' },
    { k: 'sp_neuro', g: 'spec', u: 'n', src: SP, label: 'Neurologists who practice here' },
    { k: 'sp_rad', g: 'spec', u: 'n', src: SP, label: 'Radiologists who practice here' },
    { k: 'mi_mam', g: 'reach', u: 'm', src: 'Our calculation from the FDA list of certified mammography facilities, December 2026', label: 'Miles to the nearest mammography center' },
    { k: 'mi_oph', g: 'reach', u: 'm', src: MI, label: 'Miles to the nearest ophthalmologist' },
    { k: 'mi_onc', g: 'reach', u: 'm', src: MI, label: 'Miles to the nearest cancer doctor' },
    { k: 'mi_card', g: 'reach', u: 'm', src: MI, label: 'Miles to the nearest heart doctor' },
    { k: 'mi_gi', g: 'reach', u: 'm', src: MI, label: 'Miles to the nearest gut specialist' },
    { k: 'mi_pulm', g: 'reach', u: 'm', src: MI, label: 'Miles to the nearest lung doctor' },
    { k: 'mi_neph', g: 'reach', u: 'm', src: MI, label: 'Miles to the nearest kidney doctor' },
    { k: 'mi_endo', g: 'reach', u: 'm', src: MI, label: 'Miles to the nearest diabetes and hormone doctor' },
    { k: 'mi_psy', g: 'reach', u: 'm', src: MI, label: 'Miles to the nearest psychiatrist' },
    { k: 'mi_neuro', g: 'reach', u: 'm', src: MI, label: 'Miles to the nearest neurologist' }
  ];
  var GMODEL = {}; GROUPS.forEach(function (g) { if (g.model) GMODEL[g.id] = 1; });
  var REF = window.KY_REF || { ky: {}, us: {} };
  function val(v, u) { return v == null ? 'Not reported' : u === '%' ? v.toFixed(1) + '%' : u === 'p' ? Math.round(v) + '%' : u === 'z' ? 'Zone ' + v : u === '$' ? '$' + fmt(Math.round(v)) : u === 'n' ? fmt(Math.round(v)) : u === 'y' ? v.toFixed(1) + ' years' : u === 's' ? (v > 0 ? '+' : '') + fmt(Math.round(v)) : u === 'm' ? v.toFixed(1) + ' mi' : u === 'i' ? String(Math.round(v)) : v.toFixed(1); }
  MEASURES.forEach(function (m) {
    var v = C.map(function (c) { return c.v[m.k]; }).filter(function (x) { return x != null; }).sort(function (a, b) { return a - b; });
    m.n = v.length; m.min = v[0]; m.max = v[v.length - 1]; m.med = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
  });
  var FAC = window.KY_FACILITIES || [], FTYPE = { h: 'Acute care hospitals', c: 'Critical access hospitals', f: 'Community health center sites', r: 'Rural health clinics', d: 'Dialysis units', n: 'Nursing homes', o: 'Opioid treatment programs', m: 'Mammography centers' };
  var SPEC = window.KY_SPEC || [], STYPE = { oph: 'Eye physicians', opt: 'Optometrists', onc: 'Cancer doctors', card: 'Heart doctors', gi: 'Gut specialists', pulm: 'Lung doctors', neph: 'Kidney doctors', endo: 'Diabetes and hormone doctors', psy: 'Psychiatrists', neuro: 'Neurologists', rad: 'Radiologists' };
  var layers = { h: 1, c: 1, f: 1, r: 1 };
  var STATE_POP = C.reduce(function (s, c) { return s + c.pop; }, 0);

  /* ---------- sample people (clearly labeled wherever shown) ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var SAMPLE = {};
  (function () {
    var wsum = FIELDS.reduce(function (s, f) { return s + f.w; }, 0);
    C.forEach(function (c) {
      var r = rng(+c.f * 7919), by = FIELDS.map(function () { return 0; });
      var n = r() < 0.17 ? 0 : Math.max(1, Math.round(Math.sqrt(c.pop) * (0.04 + r() * 0.1)));
      for (var i = 0; i < n; i++) { var x = r() * wsum, j = 0; while ((x -= FIELDS[j].w) > 0) j++; by[j]++; }
      SAMPLE[c.f] = by;
    });
  })();

  var store = {
    get: function () { try { return JSON.parse(localStorage.getItem('kyb-join-v1')); } catch (e) { return null; } },
    set: function (v) { try { v ? localStorage.setItem('kyb-join-v1', JSON.stringify(v)) : localStorage.removeItem('kyb-join-v1'); } catch (e) {} }
  };
  var PUBLIC = document.documentElement.hasAttribute('data-public');
  var state = { mode: PUBLIC ? 'data' : 'people', measure: 'dia', sel: null, sample: !PUBLIC, me: PUBLIC ? null : store.get() };

  function people(f) { // counts by field for one county
    var by = state.sample ? SAMPLE[f].slice() : FIELDS.map(function () { return 0; });
    if (state.me && state.me.county === f) { var i = FIELDS.findIndex(function (x) { return x.id === state.me.field; }); if (i >= 0) by[i]++; }
    return by;
  }
  var sum = function (a) { return a.reduce(function (s, x) { return s + x; }, 0); };
  function totals() {
    var by = FIELDS.map(function () { return 0; }), counties = 0, n = 0;
    C.forEach(function (c) { var p = people(c.f), t = sum(p); if (t) counties++; n += t; p.forEach(function (x, i) { by[i] += x; }); });
    if (state.me && state.me.county === 'out') { var i = FIELDS.findIndex(function (x) { return x.id === state.me.field; }); if (i >= 0) { by[i]++; n++; } }
    return { by: by, counties: counties, n: n, fields: by.filter(Boolean).length };
  }
  var sampleTag = function () { return state.sample ? ' <span class="tag-sample">sample</span>' : ''; };

  /* ---------- map ---------- */
  var svg = $('map'), paths = {}, dots = {}, hi;
  function el(name, attrs, parent) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  (function build() {
    var g = el('g', { 'class': 'counties' }, svg);
    C.forEach(function (c) {
      var p = el('path', { d: c.d, 'data-f': c.f }, g);
      el('title', {}, p).textContent = c.n + ' County';
      paths[c.f] = p;
    });
    el('path', { d: window.KY_OUTLINE, 'class': 'outline' }, svg);
    var dg = el('g', { 'class': 'dots' }, svg);
    C.forEach(function (c) { dots[c.f] = el('circle', { cx: c.c[0], cy: c.c[1], r: 0, style: 'animation-delay:' + Math.round(c.c[0] * 1.1) + 'ms' }, dg); });
    var fg = el('g', { 'class': 'fac' }, svg);
    SPEC.forEach(function (x) {
      var n = 0, cls = 'sp'; Object.keys(x[3]).forEach(function (g) { cls += ' s-' + g; n = Math.max(n, x[3][g]); });
      el('circle', { cx: x[0], cy: x[1], r: (1.6 + Math.sqrt(n) * 0.7).toFixed(1), 'class': cls }, fg);
    });
    FAC.slice().sort(function (a, b) { return 'ondmrfch'.indexOf(a[0]) - 'ondmrfch'.indexOf(b[0]); }).forEach(function (x) {
      var hosp = x[0] === 'h' || x[0] === 'c', e = hosp ? el('rect', { x: x[2] - 3, y: x[3] - 3, width: 6, height: 6, 'class': 'f-' + x[0] }, fg) : el('circle', { cx: x[2], cy: x[3], r: 2.1, 'class': 'f-' + x[0] }, fg);
      el('title', {}, e).textContent = x[1];
    });
    hi = el('path', { 'class': 'hi', d: '' }, svg);
    svg.addEventListener('click', function (e) { var f = e.target.getAttribute && e.target.getAttribute('data-f'); if (f) select(f, false); });
  })();
  function mix(a, b, t) { return 'rgb(' + a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); }).join(',') + ')'; }
  var RAMP = [[14, 24, 52], [24, 87, 229], [145, 186, 255]];
  function ramp(t) { t = Math.max(0, Math.min(1, t)); return t < 0.6 ? mix(RAMP[0], RAMP[1], t / 0.6) : mix(RAMP[1], RAMP[2], (t - 0.6) / 0.4); }
  function paint() {
    var m = MEASURES.find(function (x) { return x.k === state.measure; });
    svg.setAttribute('class', 'mode-' + state.mode + Object.keys(layers).filter(function (k) { return layers[k]; }).map(function (k) { return ' show-' + k; }).join(''));
    C.forEach(function (c) {
      if (state.mode === 'data') {
        var cv = c.v[m.k]; paths[c.f].style.fill = cv == null ? '#1a1a1a' : ramp((cv - m.min) / (m.max - m.min));
        dots[c.f].setAttribute('r', 0);
      } else if (state.mode === 'fac') {
        paths[c.f].style.fill = ''; dots[c.f].setAttribute('r', 0);
      } else {
        var n = sum(people(c.f));
        paths[c.f].style.fill = n ? mix([13, 24, 56], [24, 87, 229], Math.min(1, Math.log(n + 1) / Math.log(90))) : '';
        dots[c.f].setAttribute('r', n ? (1.4 + Math.sqrt(n) * 0.5).toFixed(1) : 0);
      }
    });
    var t = totals();
    $('tally').innerHTML = t.n
      ? '<b>' + fmt(t.n) + '</b> ' + (t.n === 1 ? 'person' : 'people') + ' · <b>' + t.counties + '</b> of 120 counties · <b>' + t.fields + '</b> of 11 fields' + sampleTag()
      : PUBLIC ? '' : 'Nobody has joined yet. <a href="#join">Be the first.</a>';
    $('legend').innerHTML = state.mode === 'data'
      ? '<span class="lg-label">' + esc(m.label) + '</span><span class="lg-bar"><i>' + val(m.min, m.u) + '</i><span></span><i>' + val(m.max, m.u) + '</i></span><span class="lg-src">' + m.src + (m.n < 120 ? ' · grey = not reported' : '') + '</span>'
      : state.mode === 'fac' ? '<span class="lg-label">Switch layers on and off.</span>' + Object.keys(FTYPE).map(function (t) { return '<button type="button" class="lg-f" data-layer="' + t + '" aria-pressed="' + !!layers[t] + '"><i class="fk fk-' + t + '"></i>' + FAC.filter(function (x) { return x[0] === t; }).length + ' ' + FTYPE[t].toLowerCase() + '</button>'; }).join('') +
        Object.keys(STYPE).map(function (g) { return '<button type="button" class="lg-f" data-layer="s-' + g + '" aria-pressed="' + !!layers['s-' + g] + '"><i class="fk fk-s"></i>' + fmt(REF.ky['sp_' + g]) + ' ' + STYPE[g].toLowerCase() + '</button>'; }).join('') + '<span class="lg-src">Medicare records, 2026. Specialist circles mark practice addresses and grow with the number of clinicians.</span>'
      : '<span class="lg-label">Brighter counties have more people building it.' + sampleTag() + '</span>';
    FIELDS.forEach(function (f, i) {
      var b = document.querySelector('[data-fc="' + f.id + '"]'); if (!b) return;
      var max = Math.max.apply(null, t.by) || 1;
      b.querySelector('.fbar').style.setProperty('--w', (4 + 96 * t.by[i] / max) + '%');
      b.querySelector('.fn').innerHTML = fmt(t.by[i]) + sampleTag();
    });
  }

  /* ---------- county panel ---------- */
  function about(n) { var r = n >= 10000 ? 1000 : n >= 1000 ? 100 : 10; return fmt(Math.max(r, Math.round(n / r) * r)); }
  function rank(c, k) { return C.filter(function (x) { return x.v[k] != null && x.v[k] > c.v[k]; }).length + 1; }
  function group(g, c, open) {
    var ms = MEASURES.filter(function (m) { return m.g === g.id; });
    return '<details class="grp"' + (open ? ' open' : '') + '><summary><span>' + g.name + '</span><i>' + ms.length + ' measures</i></summary>' + ms.map(function (m) { return row(m, c); }).join('') + '</details>';
  }
  function trend(m, c) {
    var t = c ? (c.tr || {})[m.k] : (REF.ky.tr || {})[m.k]; if (!t) return '';
    var v = t[1], dir = t[0] === 'y' ? (t[2] === 'stable' ? 0 : v) : (Math.abs(v) < 0.05 ? 0 : v), a = Math.abs(v).toFixed(1);
    var txt = t[0] === 'y' ? (dir === 0 ? 'Holding steady' : (v < 0 ? 'Falling ' : 'Rising ') + a + '% a year')
            : (dir === 0 ? 'Unchanged since ' + t[2] : (v < 0 ? 'Down ' : 'Up ') + a + (t[0] === 'pt' ? ' points' : '%') + ' since ' + t[2]);
    return '<span class="trend">' + (dir === 0 ? '→ ' : v < 0 ? '↘ ' : '↗ ') + txt + '</span> ';
  }
  function row(m, c) {
    var v = c ? c.v[m.k] : (REF.ky[m.k] != null ? REF.ky[m.k] : m.med), span = (m.max - m.min) || 1;
    var ref = (REF.ky[m.k] != null ? 'Kentucky ' + val(REF.ky[m.k], m.u) + (REF.us[m.k] != null ? ' · U.S. ' + val(REF.us[m.k], m.u) : '') : 'Middle county ' + val(m.med, m.u));
    var sub = c ? (v == null ? 'Too few cases to report for this county. ' + ref : 'Rank ' + rank(c, m.k) + ' of ' + m.n + ' · ' + ref)
                : 'Counties range from ' + val(m.min, m.u) + ' to ' + val(m.max, m.u) + (REF.us[m.k] != null ? ' · U.S. ' + val(REF.us[m.k], m.u) : '');
    var med = (m.med - m.min) / span * 100;
    return '<div class="m"><div class="m-top"><span>' + esc(m.label) + '</span><b>' + val(v, m.u) + '</b></div>' +
      (v == null ? '' : '<div class="track" aria-hidden="true"><i class="med" style="left:' + med.toFixed(1) + '%"></i><i class="pt" style="left:' + Math.max(0, Math.min(100, (v - m.min) / span * 100)).toFixed(1) + '%"></i></div>') +
      '<p class="m-sub">' + trend(m, c) + sub + ' · ' + m.src + '</p></div>';
  }
  var HPSA = { wp: 'The whole county is a federal primary care shortage area for its low-income residents.', partp: 'Part of the county is a federal primary care shortage area for its low-income residents.', none: 'Not a federal primary care shortage area.' };
  function actBlock(c) {
    var fs = FAC.filter(function (x) { return !c || x[4] === c.f; });
    var n = function (t) { return fs.filter(function (x) { return x[0] === t; }).length; };
    var nh = fs.filter(function (x) { return x[0] === 'h' || x[0] === 'c'; }).length;
    var h = '<div class="block act"><p class="tag-real">Who can act' + (c ? ' here' : '') + ' · Medicare records, 2026</p><div class="facs">' +
      Object.keys(FTYPE).map(function (t) { return '<div><b>' + n(t) + '</b><span><i class="fk fk-' + t + '"></i>' + FTYPE[t] + '</span></div>'; }).join('') + '</div>';
    if (c) h += (nh ? '' : '<p class="note">No acute care or critical access hospital in this county.</p>') + '<p class="note">' + HPSA[c.hpsa] + ' <span class="yr">HRSA, December 2026</span></p>';
    else h += '<p class="note">' + REF.ky.hosp_fin + ' Kentucky hospitals have a recent Medicare cost report. <b>' + REF.ky.hosp_negp + '</b> lost money on patient care alone in their latest year. <b>' + REF.ky.hosp_neg + '</b> lost money after all other income. <span class="yr">Medicare cost reports, fiscal 2024 and 2025</span></p><p class="note">' + C.filter(function (x) { return x.hpsa !== 'none'; }).length + ' of 120 counties are federal primary care shortage areas, in whole or in part. <span class="yr">HRSA, December 2026</span></p>';
    return h + '</div>';
  }
  function usd(v) { var a = Math.abs(v); return (v < 0 ? '−$' : '$') + (a >= 1e9 ? (a / 1e9).toFixed(1) + ' billion' : a >= 1e6 ? (a / 1e6).toFixed(a >= 1e8 ? 0 : 1) + ' million' : fmt(Math.round(a / 1e3)) + ' thousand'); }
  function finBlock(c) {
    var f = c.v.fin; if (!f) return '';
    return '<div class="block act"><p class="tag-real">Hospital finances here · Medicare cost reports, fiscal 2024 or 2025</p>' +
      '<div class="facs"><div><b>' + usd(f[1]) + '</b><span>paid for patient care</span></div><div><b>' + usd(f[2]) + '</b><span>left after the cost of that care</span></div>' +
      '<div><b>' + usd(f[3]) + '</b><span>other income</span></div><div><b>' + usd(f[4]) + '</b><span>left at the end of the year</span></div></div>' +
      '<p class="note">' + (f[0] === 1 ? 'One hospital in ' + esc(c.n) + ' County filed a report.' : f[0] + ' hospitals in ' + esc(c.n) + ' County filed a report. Their numbers are added together.') + ' Reports are as filed and not audited. <a href="#finance">See all of Kentucky.</a></p></div>';
  }
  var KH = ['Health care providers', 'Mental health providers', 'Hospital entries', 'Pharmacies', 'Others'];
  function connBlock(c) {
    var t = [0, 0, 0, 0, 0];
    (c ? [c] : C).forEach(function (x) { (x.khie || []).forEach(function (n, i) { t[i] += n; }); });
    var total = sum(t);
    return '<div class="block act"><p class="tag-real">What’s connected' + (c ? ' here' : '') + ' · state exchange list, December 2026</p>' +
      (total ? '<div class="facs">' + KH.map(function (k, i) { return t[i] ? '<div><b>' + fmt(t[i]) + '</b><span>' + k + '</span></div>' : ''; }).join('') + '</div>'
             : '<p class="count">No entries listed for ' + esc(c.n) + ' County.</p>') +
      '<p class="note">These are entries on the Kentucky Health Information Exchange’s list of data contributors. One organization can appear many times, so read them as a sign of activity, not a count of practices.</p></div>';
  }
  function panel() {
    var c = state.sel && byF[state.sel], h, open = {};
    document.querySelectorAll('#panel details').forEach(function (d, i) { open[i] = d.open; });
    var groups = '', models = '';
    GROUPS.forEach(function (g, i) { var h2 = group(g, c, i in open ? open[i] : i === 0); if (g.model) models += h2; else groups += h2; });
    var nReal = MEASURES.filter(function (m) { return !GMODEL[m.g]; }).length;
    var modelBlock = '<div class="block model"><p class="tag-model">Models · our calculations, not measurements · draft</p>' +
      '<p class="note">' + (c ? '' : 'If Kentucky’s cancer death rate matched the nation’s, about <b>' + fmt(REF.ky.xs_c) + '</b> fewer Kentuckians would die of cancer each year. ') +
      (c ? '' : 'About <b>' + fmt(REF.ky.xs_late) + '</b> more lung, colorectal and breast cancers are found late here each year than at the national rate. ') + 'Deaths above the national rate compare each county’s cancer death rate with the U.S. rate. Need combines cancer and heart deaths, diabetes, smoking, overdoses and life expectancy. Capacity combines physicians, mental health providers, broadband, screening, eye exams and insurance. Distance is a straight line, not a drive, and counts Kentucky hospitals and practices only.</p>' + models + '</div>';
    if (!c) {
      h = '<p class="label">All of Kentucky</p><h3>120 counties</h3>' +
        '<p class="pop">' + fmt(STATE_POP) + ' people <span class="yr">Census Bureau, 2022</span></p>' +
        '<p class="pick">Choose a county on the map, or type its name above, to see its numbers and what a connected Kentucky could do there.</p>' +
        '<div class="block real"><p class="tag-real">Real numbers · ' + nReal + ' public measures</p><p class="note rk">Rank 1 is the highest county. The tick on each line marks the middle county.</p>' + groups + '</div>' + modelBlock + actBlock(null) + connBlock(null);
    } else {
      var p = people(c.f), n = sum(p), nf = p.filter(Boolean).length;
      var top = p.map(function (x, i) { return [x, FIELDS[i].name]; }).filter(function (x) { return x[0]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 3);
      h = '<p class="label">Your county</p><h3>' + esc(c.n) + ' County</h3>' +
        '<p class="pop">' + fmt(c.pop) + ' people <span class="yr">Census Bureau, 2022</span></p>' +
        '<div class="block real"><p class="tag-real">Real numbers · ' + nReal + ' public measures</p><p class="note rk">Rank 1 is the highest county. The tick on each line marks the middle county.</p>' + groups + '</div>' + modelBlock + actBlock(c) + finBlock(c) + connBlock(c) +
        (PUBLIC ? '' : '<div class="block ppl"><p class="tag-ppl">People building it here' + sampleTag() + '</p>' +
        (n ? '<p class="count"><b>' + fmt(n) + '</b> ' + (n === 1 ? 'person' : 'people') + ' from ' + nf + (nf === 1 ? ' field' : ' fields') + '</p><p class="note">' + top.map(function (x) { return x[0] + ' ' + esc(x[1].toLowerCase()); }).join(' · ') + '</p>'
           : '<p class="count">Nobody from ' + esc(c.n) + ' County yet.</p><p class="note">Be the first.</p>') + '</div>') +
        '<div class="block prop"><p class="tag-prop">Proposal · none of this runs in ' + esc(c.n) + ' County today</p><ul>' +
        '<li>About <b>' + about(c.p18 * c.v.dia / 100) + '</b> adults here have diabetes' + (c.v.eye != null ? ', and <b>' + (c.eyeN != null ? fmt(c.eyeN) + '</b> people on Medicare with diabetes' : Math.round(100 - c.v.eye) + '%</b> of those on Medicare') + ' went without an eye exam in 2021' : '') + '. Put AI screening for diabetic eye disease in every primary care office that serves them.</li>' +
        '<li>About <b>' + Math.round(100 - c.v.col) + '%</b> of adults 45 to 75 here are not up to date on colorectal cancer screening. Find everyone who is due and track every referral until the screening is done.</li>' +
        '<li>Read every radiology report from every hospital that serves this county, and find every recommended follow-up scan that never happened.</li></ul>' +
        '<p class="note">The diabetes count is calculated from the CDC estimate and the adult population.</p></div>' +
        (PUBLIC ? '' : '<button class="btn btn-wide" type="button" id="join-here">Build it with us from ' + esc(c.n) + ' County</button>') +
        '<button class="link" type="button" id="clear-sel">Back to all of Kentucky</button>';
    }
    $('panel').innerHTML = h;
    var jh = $('join-here'); if (jh) jh.onclick = function () { $('j-county').value = c.f; go('join'); };
    var cs = $('clear-sel'); if (cs) cs.onclick = function () { select(null, false); };
  }
  function go(id) { var e = $(id); if (e) e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
  function select(f, scroll) {
    state.sel = f;
    hi.setAttribute('d', f ? byF[f].d : '');
    panel();
    if (f && !$('j-county').value) $('j-county').value = f;
    if (scroll) go('county');
  }

  /* ---------- county search ---------- */
  (function () {
    var inp = $('county-search'), list = $('county-options'), active = -1, hits = [];
    function close() { list.hidden = true; inp.setAttribute('aria-expanded', 'false'); active = -1; }
    function render() {
      var q = inp.value.trim().toLowerCase().replace(/ county$/, '');
      if (!q) return close();
      hits = C.filter(function (c) { return c.n.toLowerCase().indexOf(q) === 0; })
        .concat(C.filter(function (c) { return c.n.toLowerCase().indexOf(q) > 0; })).slice(0, 6);
      list.innerHTML = hits.length ? hits.map(function (c, i) { return '<li role="option" id="opt-' + i + '" data-f="' + c.f + '"' + (i === active ? ' aria-selected="true"' : '') + '>' + esc(c.n) + ' County</li>'; }).join('')
        : '<li class="none">No Kentucky county matches. Check the spelling.</li>';
      list.hidden = false; inp.setAttribute('aria-expanded', 'true');
      if (active >= 0) inp.setAttribute('aria-activedescendant', 'opt-' + active); else inp.removeAttribute('aria-activedescendant');
    }
    function pick(f) { inp.value = byF[f].n + ' County'; close(); inp.blur(); select(f, true); }
    inp.addEventListener('input', function () { active = -1; render(); });
    inp.addEventListener('focus', render);
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!hits.length) return; active = (active + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; render(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (hits.length) pick(hits[Math.max(0, active)].f); }
      else if (e.key === 'Escape') close();
    });
    list.addEventListener('pointerdown', function (e) { var f = e.target.getAttribute('data-f'); if (f) { e.preventDefault(); pick(f); } });
    document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.finder-box')) close(); });
  })();

  /* ---------- map controls ---------- */
  if ($('dash-counts')) $('dash-counts').textContent = MEASURES.filter(function (m) { return !GMODEL[m.g]; }).length + ' public measures · ' + MEASURES.filter(function (m) { return GMODEL[m.g]; }).length + ' models · ' + fmt(FAC.length) + ' care sites · ' + fmt(SPEC.length) + ' specialist practices · 120 counties';
  $('measure').innerHTML = GROUPS.map(function (g) { return '<optgroup label="' + g.name + (g.model ? ' (our calculations)' : '') + '">' + MEASURES.filter(function (m) { return m.g === g.id; }).map(function (m) { return '<option value="' + m.k + '">' + esc(m.label) + '</option>'; }).join('') + '</optgroup>'; }).join('');
  function setMode(mode) {
    state.mode = mode;
    $('mode-people').setAttribute('aria-pressed', mode === 'people');
    $('mode-data').setAttribute('aria-pressed', mode === 'data');
    $('mode-fac').setAttribute('aria-pressed', mode === 'fac');
    $('measure-wrap').hidden = mode !== 'data';
    paint();
  }
  $('mode-people').onclick = function () { setMode('people'); };
  $('mode-data').onclick = function () { setMode('data'); };
  $('mode-fac').onclick = function () { setMode('fac'); };
  $('legend').addEventListener('click', function (e) { var b = e.target.closest('[data-layer]'); if (!b) return; var k = b.getAttribute('data-layer'); layers[k] = layers[k] ? 0 : 1; paint(); });
  $('measure').onchange = function () { state.measure = this.value; paint(); };
  $('sample-toggle').onchange = function () { state.sample = this.checked; paint(); panel(); if (state.me) joined(); };

  /* ---------- fields ---------- */
  $('field-list').innerHTML = FIELDS.map(function (f) {
    return '<li><button type="button" data-fc="' + f.id + '"><span class="ft"><b>' + esc(f.name) + '</b><span>' + esc(f.why) + '</span></span><span class="fline"><i class="fbar"></i><span class="fn"></span></span></button></li>';
  }).join('');
  $('field-list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var r = $('f-' + b.getAttribute('data-fc')); r.checked = true; why(); go('join');
  });
  $('fan').innerHTML = FIELDS.map(function (f, i) { var y = ((i + 0.5) / FIELDS.length * 100).toFixed(2); return '<path d="M0,' + y + ' C55,' + y + ' 45,50 100,50" vector-effect="non-scaling-stroke"/>'; }).join('');
  $('field-chips').innerHTML = FIELDS.map(function (f) {
    return '<label class="chip"><input type="radio" name="field" id="f-' + f.id + '" value="' + f.id + '"><span>' + esc(f.name) + '</span></label>';
  }).join('');
  function chosenField() { var r = document.querySelector('input[name="field"]:checked'); return r ? FIELDS.find(function (f) { return f.id === r.value; }) : null; }
  function why() { var f = chosenField(); $('why').innerHTML = f ? '<b>Why the work needs you.</b> ' + esc(f.why) : ''; }
  $('field-chips').addEventListener('change', why);

  /* ---------- join ---------- */
  $('j-county').insertAdjacentHTML('beforeend', C.map(function (c) { return '<option value="' + c.f + '">' + esc(c.n) + ' County</option>'; }).join('') + '<option value="out">I’m outside Kentucky</option>');
  var opened = Date.now();
  $('join-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = chosenField(), county = $('j-county').value, name = $('j-name').value.trim(), email = $('j-email').value.trim(), err = '', focus;
    if (!f) { err = 'Pick what you do.'; focus = $('f-clin'); }
    else if (!county) { err = 'Choose your county, or “I’m outside Kentucky”.'; focus = $('j-county'); }
    else if (!name) { err = 'Add your name.'; focus = $('j-name'); }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err = 'Add an email address we can reach you at.'; focus = $('j-email'); }
    else if (!$('j-contact').checked) { err = 'Tick the box so we’re allowed to email you.'; focus = $('j-contact'); }
    var bot = $('j-site').value || Date.now() - opened < 1500;
    $('join-error').hidden = !err; $('join-error').textContent = err;
    if (err) { focus.focus(); return; }
    if (bot) return;
    state.me = { field: f.id, county: county, name: name, listed: $('j-listed').checked, way: way(), org: way() === 'me' ? null : [way() === 'state' ? 'state' : $('j-orgtype').value, $('j-orgrole').value], answer: $('j-answer').value.trim(), t: Date.now() };
    store.set(state.me);
    this.reset(); $('j-orgbox').hidden = true; why();
    paint(); panel(); joined(true);
  });
  function joined(focus) {
    var me = state.me, box = $('joined');
    $('join-form').hidden = !!me; box.hidden = !me;
    if (!me) return;
    var f = FIELDS.find(function (x) { return x.id === me.field; }), c = byF[me.county], t = totals();
    var nf = t.by[FIELDS.indexOf(f)], nc = c ? sum(people(c.f)) : 0;
    box.innerHTML = '<p class="label">You’re in</p><h3>' + esc(me.name.split(/\s+/)[0]) + ', Kentucky needs what you know.</h3>' +
      '<div class="jgrid">' +
      '<div><p class="jk">' + esc(f.name) + '</p><p class="jv"><b>' + fmt(nf) + '</b> building it' + sampleTag() + '</p></div>' +
      '<div><p class="jk">' + (c ? esc(c.n) + ' County' : 'Outside Kentucky') + '</p><p class="jv">' + (c ? '<b>' + fmt(nc) + '</b> building it' + sampleTag() : 'You’re welcome here.') + '</p></div>' +
      '<div><p class="jk">All of Kentucky</p><p class="jv"><b>' + t.counties + '</b> of 120 counties' + sampleTag() + '</p></div></div>' +
      '<p><b>Why the work needs you.</b> ' + esc(f.why) + '</p>' +
      '<p><b>Your field’s first job.</b> ' + esc(f.job) + '</p>' +
      (me.org ? '<p><b>You’re joining with ' + ({ state: 'a statewide organization', hospital: 'a hospital', clinic: 'a clinic or health center', practice: 'a practice' }[me.org[0]] || 'an organization') + '.</b> ' + (me.org[1] === 'decide' ? 'We’ll contact you first' : 'We’ll contact you first about the introduction') + (me.org[0] === 'state' ? '. Its part: invite its members in every county and name one person to work with.' : '. Its part: be ready to go next after Pikeville, name one person and say what it would need.') + ' It is listed only when someone who can speak for it says yes.</p>' : '') +
      '<div class="gather"><p class="jk">First gathering</p><p>After the talk on April 4, 2027. The date is not set yet.</p></div>' +
      '<p class="next"><b>Do one thing now.</b> This works when every field is in the room. Send it to one person in a field that isn’t yours.</p>' +
      '<div class="jact">' + '<button class="btn" type="button" id="copy-link">Copy the link</button>' +
      (c ? '<button class="btn btn-ghost" type="button" id="see-county">See ' + esc(c.n) + ' County</button>' : '') +
      '<a class="btn btn-ghost" href="#plan">Read the plan</a></div>' +
      '<p class="hint">Preview: this is saved in this browser only. <button class="link" type="button" id="undo-join">Clear it and start over</button></p>';
    $('copy-link').onclick = function () { var b = this; try { navigator.clipboard.writeText('https://tamathe.com').then(function () { b.textContent = 'Copied tamathe.com'; }, function () { b.textContent = 'tamathe.com'; }); } catch (e) { b.textContent = 'tamathe.com'; } };
    var sc = $('see-county'); if (sc) sc.onclick = function () { setMode('people'); select(c.f, true); };
    $('undo-join').onclick = function () { state.me = null; store.set(null); opened = Date.now(); paint(); panel(); joined(); };
    if (focus) { box.focus(); go('join'); }
  }

  function way() { var r = document.querySelector('input[name="way"]:checked'); return r ? r.value : 'me'; }
  $('j-ways').addEventListener('change', function () { $('j-orgbox').hidden = way() === 'me'; $('j-orgtype-wrap').hidden = way() !== 'site'; });

  /* ---------- compare two counties ---------- */
  (function () {
    var A = $('cmp-a'), B = $('cmp-b'), G = $('cmp-g'); if (!A) return;
    var opts = C.slice().sort(function (x, y) { return x.n < y.n ? -1 : 1; }).map(function (c) { return '<option value="' + c.f + '">' + esc(c.n) + '</option>'; }).join('');
    A.innerHTML = opts; B.innerHTML = opts;
    var pike = C.find(function (c) { return c.n === 'Pike'; }), fay = C.find(function (c) { return c.n === 'Fayette'; });
    if (pike) A.value = pike.f; if (fay) B.value = fay.f;
    G.innerHTML = GROUPS.map(function (g) { return '<option value="' + g.id + '">' + esc(g.name) + (g.model ? ' (our calculations)' : '') + '</option>'; }).join('') + '<option value="fin">Hospital finances</option>';
    function draw() {
      var a = byF[A.value], b = byF[B.value], g = G.value, rows, note;
      var head = '<thead><tr><th scope="col">Measure</th><th scope="col">' + esc(a.n) + '</th><th scope="col">' + esc(b.n) + '</th><th scope="col">Kentucky</th></tr></thead>';
      if (g === 'fin') {
        var K = REF.ky.fin, L = ['Paid for patient care', 'Left after the cost of that care', 'Other income', 'Left at the end of the year'], kv = [K.rev, K.svc, K.oth, K.ni];
        var cell = function (c, i) { return c.v.fin ? usd(c.v.fin[i + 1]) : 'No report'; };
        rows = '<tr><th scope="row">Hospitals with a report</th><td>' + (a.v.fin ? a.v.fin[0] : 0) + '</td><td>' + (b.v.fin ? b.v.fin[0] : 0) + '</td><td>' + K.n + '</td></tr>' +
          L.map(function (l, i) { return '<tr><th scope="row">' + l + '</th><td>' + cell(a, i) + '</td><td>' + cell(b, i) + '</td><td>' + usd(kv[i]) + '</td></tr>'; }).join('');
        note = 'Real numbers. Medicare hospital cost reports, fiscal 2024 or 2025, as filed and not audited. A county’s hospitals are added together and not named.';
      } else {
        var ms = MEASURES.filter(function (m) { return m.g === g; }), model = GMODEL[g];
        rows = ms.map(function (m) {
          var k = REF.ky[m.k];
          return '<tr><th scope="row">' + esc(m.label) + '</th><td>' + val(a.v[m.k], m.u) + '</td><td>' + val(b.v[m.k], m.u) + '</td><td>' + (k != null ? val(k, m.u) : val(m.med, m.u) + '<span class="cmp-mid">middle county</span>') + '</td></tr>';
        }).join('');
        note = model ? 'Our calculations from public numbers, not measurements. Each one is explained under the county on the dashboard.' : 'Real numbers. The source and year for each measure are under the county on the dashboard and in Sources below.';
      }
      $('cmp-table').className = GMODEL[g] ? 'is-model' : '';
      $('cmp-table').innerHTML = head + '<tbody>' + rows + '</tbody>';
      $('cmp-note').textContent = note;
    }
    A.onchange = B.onchange = G.onchange = draw; draw();
  })();

  addEventListener('message', function (e) { var f = $('streams-frame'); if (f && e.source === f.contentWindow && e.data && e.data.streamsHeight) f.style.height = Math.ceil(e.data.streamsHeight) + 'px'; });
  if (PUBLIC) {
    $('sample-toggle').checked = false; $('mode-people').hidden = true; $('measure-wrap').hidden = false;
    $('mode-data').setAttribute('aria-pressed', 'true'); $('mode-people').setAttribute('aria-pressed', 'false');
    var jf = $('join-form'); jf.querySelectorAll('.who, button[type=submit], button[type=submit] + .hint').forEach(function (e) { e.hidden = true; });
    jf.insertAdjacentHTML('beforeend', '<p class="notopen"><b>Sign-ups are not open yet.</b> Pick what you do above to see your field’s part in this.</p>');
    jf.addEventListener('submit', function (e) { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  }
  paint(); panel(); joined();
})();

/* ---------- statewide hospital finance view: every hospital, none named ---------- */
(function () {
  var F = (window.KY_REF && window.KY_REF.ky && window.KY_REF.ky.fin), svg = document.getElementById('fin-chart'); if (!F || !svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function usd(v) { var a = Math.abs(v); return (v < 0 ? '−$' : '$') + (a >= 1e9 ? (a / 1e9).toFixed(1) + ' billion' : Math.round(a / 1e6) + ' million'); }
  var P = F.pts, n = P.length, negP = window.KY_REF.ky.hosp_negp, negT = window.KY_REF.ky.hosp_neg;
  document.getElementById('fin-tiles').innerHTML = [
    [usd(F.rev), 'paid for patient care across ' + F.n + ' hospitals'],
    [usd(F.svc), 'left after the cost of that care'],
    [usd(F.oth), 'other income: grants, contributions, investments and other sources'],
    [usd(F.ni), 'left at the end of the year'],
    [negP + ' of ' + n, 'hospitals lost money on patient care alone'],
    [negT + ' of ' + n, 'still lost money after all other income']
  ].map(function (t) { return '<div><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('');
  var L = 56, R = 990, T = 16, B = 340, LO = -40, HI = 50;
  function y(v) { return T + (HI - Math.max(LO, Math.min(HI, v))) / (HI - LO) * (B - T); }
  [-40, -20, 0, 20, 40].forEach(function (v) {
    el('line', { x1: L, x2: R, y1: y(v), y2: y(v), 'class': v === 0 ? 'fin-zero' : 'fin-grid' }, svg);
    el('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end', 'class': 'fin-ax' }, svg).textContent = (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%';
  });
  var step = (R - L) / n;
  P.forEach(function (d, i) {
    var x = L + step * (i + 0.5), g = el('g', { 'class': 'fin-h fin-' + d[0] }, svg);
    el('line', { x1: x, x2: x, y1: y(d[1]), y2: y(d[2]) }, g);
    el('circle', { cx: x, cy: y(d[1]), r: 3, 'class': 'fin-pc' }, g);
    el('circle', { cx: x, cy: y(d[2]), r: 3.2, 'class': 'fin-tm' }, g);
    if (d[1] < LO || d[2] < LO) el('path', { d: 'M' + (x - 4) + ' ' + (B + 2) + 'l4 7l4 -7z', 'class': 'fin-off' }, g);
    el('title', {}, g).textContent = (d[0] === 'c' ? 'Critical access hospital' : 'Acute care hospital') + ': ' + d[1] + '% on patient care, ' + d[2] + '% after all income';
  });
  document.getElementById('fin-cap').innerHTML = '<span class="fin-read">Each column is one hospital, ordered from the largest loss on patient care to the largest gain.</span><span><i class="fin-k fin-k-pc"></i>Margin on patient care alone</span><span><i class="fin-k fin-k-tm"></i>Margin after all income</span><span><i class="fin-k fin-k-c"></i>Blue columns are critical access hospitals</span><span>A triangle marks a hospital below −40%</span>';
})();
