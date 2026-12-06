/* =========================================================
   DATA LAYER  —  the ONLY file that changes when the backend is ready.

   Every alert must have these fields (share this with the backend team):
   id      string   unique id, e.g. "ab-fm"
   type    string   "fire" | "flood" | "storm" | "heat"
   name    string   short headline
   place   string   "City, PR"
   region  string   "west" | "prairies" | "central" | "atlantic" | "north"
   lon,lat number   coordinates
   sev     number   1 Advisory, 2 Watch, 3 Warning, 4 Emergency
   score   number   AI risk score 0–100
   leadH   number   hours until expected impact
   pop     number   people in the alert zone
   hAgo    number   hours since the alert was issued
   ========================================================= */

const SAMPLE_ALERTS = [
  { id:'ab-fm', type:'fire',  name:'Wildfire moving toward the city', place:'Fort McMurray, AB', region:'prairies', lon:-111.4,  lat:56.7,  sev:4, score:91, leadH:18, pop:68000,   hAgo:2 },
  { id:'nt-yk', type:'fire',  name:'Lightning-started fires nearby',  place:'Yellowknife, NT',   region:'north',    lon:-114.4,  lat:62.45, sev:3, score:78, leadH:30, pop:20000,   hAgo:5 },
  { id:'bc-kl', type:'fire',  name:'High fire danger in the valley',  place:'Kelowna, BC',       region:'west',     lon:-119.5,  lat:49.9,  sev:2, score:64, leadH:48, pop:150000,  hAgo:8 },
  { id:'mb-wp', type:'flood', name:'Red River expected to rise 1.2 m', place:'Winnipeg, MB',     region:'prairies', lon:-97.1,   lat:49.9,  sev:3, score:76, leadH:40, pop:750000,  hAgo:3 },
  { id:'nb-fr', type:'flood', name:'Saint John River flood warning',  place:'Fredericton, NB',   region:'atlantic', lon:-66.6,   lat:45.96, sev:3, score:72, leadH:26, pop:65000,   hAgo:1 },
  { id:'on-ot', type:'storm', name:'Severe thunderstorms possible',   place:'Ottawa, ON',        region:'central',  lon:-75.7,   lat:45.4,  sev:3, score:74, leadH:9,  pop:1000000, hAgo:0.7 },
  { id:'ns-hx', type:'storm', name:'Post-tropical storm, high winds', place:'Halifax, NS',       region:'atlantic', lon:-63.6,   lat:44.65, sev:2, score:61, leadH:66, pop:440000,  hAgo:9 },
  { id:'on-to', type:'heat',  name:'Extreme heat warning',            place:'Toronto, ON',       region:'central',  lon:-79.4,   lat:43.7,  sev:2, score:66, leadH:22, pop:2800000, hAgo:4 }
  // TODO: add more sample alerts
];

const API = {
  getAlerts() {
    return Promise.resolve(SAMPLE_ALERTS);
    // When the backend is ready, replace the line above with:
    // return fetch('http://localhost:8000/api/alerts').then(r => r.json());
  }
};
