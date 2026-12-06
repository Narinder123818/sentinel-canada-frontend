/* Sentinel Canada — DATA LAYER: the only file to change when the backend is ready */
/* ================= DATA LAYER — replace with your backend later ================= */
// Each alert: id, type (fire|flood|storm|heat), name, place, region, lon, lat,
// sev (1 Advisory .. 4 Emergency), score (0-100), leadH (hours to impact), pop, hAgo (hours since issued)
const SAMPLE=[
 ['ab-fm','fire','Wildfire moving toward the city','Fort McMurray, AB','prairies',-111.4,56.7,4,91,18,68000,2],
 ['ab-hl','fire','Fast-growing fire north of town','High Level, AB','prairies',-117.1,58.5,4,88,12,4000,1],
 ['nt-yk','fire','Lightning-started fires nearby','Yellowknife, NT','north',-114.4,62.45,3,78,30,20000,5],
 ['bc-pg','fire','Fire weather turning extreme','Prince George, BC','west',-122.75,53.9,3,73,28,77000,6],
 ['sk-lr','fire','Fires spreading in boreal forest','La Ronge, SK','prairies',-105.3,55.1,3,70,34,2700,10],
 ['bc-kl','fire','High fire danger in the valley','Kelowna, BC','west',-119.5,49.9,2,64,48,150000,8],
 ['qc-cb','fire','Forest fire risk rising','Chibougamau, QC','central',-74.4,49.9,2,58,60,7500,12],
 ['yt-wh','fire','Dry conditions building','Whitehorse, YT','west',-135.05,60.72,1,45,72,28000,16],
 ['mb-wp','flood','Red River expected to rise 1.2 m','Winnipeg, MB','prairies',-97.1,49.9,3,76,40,750000,3],
 ['nb-fr','flood','Saint John River flood warning','Fredericton, NB','atlantic',-66.6,45.96,3,72,26,65000,1],
 ['bc-ab','flood','Atmospheric river flood watch','Abbotsford, BC','west',-122.3,49.05,2,63,54,160000,7],
 ['qc-mt','flood','Rivière des Prairies flood watch','Montréal, QC','central',-73.6,45.55,2,60,44,120000,14],
 ['on-ot','storm','Severe thunderstorms, possible tornado','Ottawa, ON','central',-75.7,45.4,3,74,9,1000000,.7],
 ['ab-cg','storm','Large hail and damaging winds','Calgary, AB','prairies',-114.07,51.05,3,71,14,1300000,2.5],
 ['ns-hx','storm','Post-tropical storm, high winds','Halifax, NS','atlantic',-63.6,44.65,2,61,66,440000,9],
 ['nl-sj','storm','Winter storm and coastal surge','St. John\'s, NL','atlantic',-52.7,47.56,2,57,50,110000,19],
 ['on-to','heat','Extreme heat warning','Toronto, ON','central',-79.4,43.7,2,66,22,2800000,4]
].map(a=>({id:a[0],type:a[1],name:a[2],place:a[3],region:a[4],lon:a[5],lat:a[6],sev:a[7],score:a[8],leadH:a[9],pop:a[10],hAgo:a[11]}));
const API={
  // Later: getAlerts:()=>fetch('/api/alerts').then(r=>r.json())
  getAlerts:()=>Promise.resolve(SAMPLE)
};
/* =============================================================================== */
