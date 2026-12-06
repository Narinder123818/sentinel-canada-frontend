/* =========================================================
   Sentinel Canada — "Ask Sentinel" chat assistant (RAG)

   Two modes:
   1. AI mode: when CHAT_API_URL is set, questions go to the team's
      RAG backend (LangGraph + Claude + vector store).
      Request:  POST { question, history:[{role,text}] }
      Response: { answer: "…", sources: [{ title, url? }] }
   2. Demo mode (default): retrieval over KNOWLEDGE (js/knowledge.js)
      plus the live alert data, answered in the browser.
   ========================================================= */

const CHAT_API_URL = '';   // e.g. 'https://<backend>/api/chat' — leave empty for demo mode

const chatHistory = [];
const STOP = new Set('a an the is are was were be to of in on for and or what how why when where who which do does did i my me we our you your it its this that with can could should would will about any there tell please show give'.split(' '));
const PROV = { 'british columbia':'BC', 'alberta':'AB', 'saskatchewan':'SK', 'manitoba':'MB', 'ontario':'ON', 'quebec':'QC', 'québec':'QC', 'new brunswick':'NB', 'nova scotia':'NS', 'newfoundland':'NL', 'yukon':'YT', 'northwest territories':'NT', 'nunavut':'NU' };
const HZWORDS = { fire:['fire','wildfire','wildfires','fires','smoke'], flood:['flood','floods','flooding','river'], storm:['storm','storms','thunderstorm','tornado','hail','wind'], heat:['heat','heatwave','hot'] };

/* ---------- Retrieval (BM25-style keyword search) ---------- */
const stem = w => w.replace(/(ings|ing|ed|es|s)$/, '');
const tokens = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9]+/g)?.filter(w => !STOP.has(w)).map(stem) || [];
const DOCS = KNOWLEDGE.map(k => ({ ...k, toks: [...tokens(k.title + ' ' + k.title + ' ' + k.tags + ' ' + k.tags + ' ' + k.text)] }));
const AVG = DOCS.reduce((s, d) => s + d.toks.length, 0) / DOCS.length;
const DF = {};
DOCS.forEach(d => new Set(d.toks).forEach(t => DF[t] = (DF[t] || 0) + 1));

function retrieve(q, k = 3) {
  const qt = [...new Set(tokens(q))];
  return DOCS.map(d => {
    let score = 0;
    for (const t of qt) {
      const tf = d.toks.filter(x => x === t).length;
      if (!tf) continue;
      const idf = Math.log(1 + (DOCS.length - DF[t] + 0.5) / (DF[t] + 0.5));
      score += idf * tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * d.toks.length / AVG));
    }
    return { d, score };
  }).filter(r => r.score > 0.8).sort((a, b) => b.score - a.score).slice(0, k);
}

/* ---------- Answers about the live alerts ---------- */
function alertLine(e) {
  return { text: `${e.place}: ${HZ[e.type]} ${LV[e.sev]} — ${e.name}. Risk ${e.score}/100, impact in ${e.leadH} h, ${fmt(e.pop)} people in the zone.`, id: e.id };
}
function alertAnswer(q) {
  const s = q.toLowerCase();
  const byCity = data.filter(e => s.includes(e.place.split(',')[0].toLowerCase()));
  const provCode = Object.entries(PROV).find(([n]) => s.includes(n))?.[1] || (s.match(/\b(bc|ab|sk|mb|on|qc|nb|ns|nl|yt|nt|nu)\b/i)?.[1] || '').toUpperCase();
  const type = Object.keys(HZWORDS).find(t => HZWORDS[t].some(w => new RegExp('\\b' + w + '\\b').test(s)));
  const asksAlerts = /alert|warning|risk|danger|safe|happening|active|now|today|current/.test(s);

  if (byCity.length) return { answer: `Active alerts for ${byCity[0].place.split(',')[0]}:`, alerts: byCity.map(alertLine), sources: [{ title: 'Live alert data' }] };
  if (provCode && asksAlerts) {
    const list = data.filter(e => e.place.endsWith(provCode));
    return list.length
      ? { answer: `${list.length} active alert${list.length > 1 ? 's' : ''} in ${provCode}:`, alerts: list.map(alertLine), sources: [{ title: 'Live alert data' }] }
      : { answer: `There are no active alerts in ${provCode} right now.`, sources: [{ title: 'Live alert data' }] };
  }
  if (/highest|most dangerous|worst|top|biggest|most severe/.test(s)) {
    const top = [...data].sort((a, b) => b.score - a.score).slice(0, 3);
    return { answer: 'The three highest-risk alerts right now:', alerts: top.map(alertLine), sources: [{ title: 'Live alert data' }] };
  }
  if (/how many/.test(s) && /alert/.test(s)) {
    const list = type ? data.filter(e => e.type === type) : data;
    return { answer: `There are ${list.length} active ${type ? HZ[type].toLowerCase() + ' ' : ''}alerts across Canada, ${list.filter(e => e.sev >= 3).length} of them at Warning level or higher.`, sources: [{ title: 'Live alert data' }] };
  }
  if (type && /alert|any|where|active|current|now/.test(s) && !/safety|tip|what to do|prepare|how/.test(s)) {
    const list = data.filter(e => e.type === type).sort((a, b) => b.score - a.score);
    return { answer: `${list.length} active ${HZ[type].toLowerCase()} alert${list.length === 1 ? '' : 's'}:`, alerts: list.map(alertLine), sources: [{ title: 'Live alert data' }] };
  }
  return null;
}

/* ---------- Demo-mode answer: alerts first, then the knowledge base ---------- */
function localAnswer(q) {
  const a = alertAnswer(q);
  if (a) return a;
  const hits = retrieve(q);
  if (!hits.length) return { answer: "I couldn't find that in Sentinel's knowledge base. Try asking about alert levels, the risk score, what to do in a wildfire, flood, storm or heat event, emergency kits, or alerts in a city such as Winnipeg.", sources: [] };
  const used = hits.filter((h, i) => i === 0 || h.score >= hits[0].score * 0.75).slice(0, 2);
  return { answer: used.map(h => h.d.text).join('\n\n'), sources: used.map(h => ({ title: h.d.title })) };
}

async function ask(q) {
  if (!CHAT_API_URL) return localAnswer(q);
  try {
    const r = await fetch(CHAT_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, history: chatHistory.slice(-6) }) });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (err) {
    const a = localAnswer(q);
    a.note = 'The AI service is unreachable, so this answer comes from the built-in knowledge base.';
    return a;
  }
}

/* ---------- UI ---------- */
const chatEl = $('chat'), msgs = $('chatMsgs'), input = $('chatInput');
$('chatMode').textContent = CHAT_API_URL ? 'AI · connected' : 'Demo mode · knowledge base';

function addMsg(role, html) {
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  div.innerHTML = html;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return div;
}
function botHtml(a) {
  let h = esc(a.answer || '').replace(/\n/g, '<br>');
  if (a.alerts) h += '<div class="malerts">' + a.alerts.map(x => `<button class="malert" data-id="${esc(x.id)}">${esc(x.text)}</button>`).join('') + '</div>';
  if (a.sources?.length) h += '<div class="msrc">Sources: ' + a.sources.map(s => s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : `<span>${esc(s.title)}</span>`).join('') + '</div>';
  if (a.note) h += `<div class="mnote">${esc(a.note)}</div>`;
  return h;
}

async function send(q) {
  q = q.trim();
  if (!q) return;
  input.value = '';
  $('chatChips').hidden = true;
  addMsg('user', esc(q));
  chatHistory.push({ role: 'user', text: q });
  const typing = addMsg('bot typing', '<i></i><i></i><i></i>');
  const a = await ask(q);
  await new Promise(r => setTimeout(r, 350));   // short pause so the reply feels natural
  typing.className = 'msg bot';
  typing.innerHTML = botHtml(a);
  msgs.scrollTop = msgs.scrollHeight;
  chatHistory.push({ role: 'assistant', text: a.answer || '' });
}

function openChat(open) {
  chatEl.hidden = !open;
  $('chatBtn').setAttribute('aria-expanded', open);
  if (open) input.focus();
}

$('chatBtn').addEventListener('click', () => openChat(chatEl.hidden));
$('chatClose').addEventListener('click', () => openChat(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !chatEl.hidden) openChat(false); });
$('chatForm').addEventListener('submit', e => { e.preventDefault(); send(input.value); });
$('chatChips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) send(b.textContent); });
msgs.addEventListener('click', e => {
  const b = e.target.closest('.malert');
  if (!b) return;
  select(b.dataset.id);
  $('app').scrollIntoView({ behavior: 'smooth' });
  if (innerWidth < 700) openChat(false);
});

addMsg('bot', 'Hi, I\'m the Sentinel assistant. Ask me about active alerts, what an alert level means, or how to prepare for wildfires, floods, storms and heat.');
