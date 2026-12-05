#!/usr/bin/env node
/* ui-pattern-board: recommends a UI pattern for each feature in a spec.
   Rules, questions and pattern reasons live in ../rules.json. This script only applies them.
   Usage
     node run.js schema                      task types, questions and options (JSON)
     node run.js form                        an empty input file to fill in
     node run.js run <input.json> <out.html> recommend a pattern per feature, write node diagram + table
     node run.js log <decision.json>         record what was recommended and what you shipped (decisions.jsonl)
   Input
     { "title": "Order list", "features": [ { "name": "Select several orders and ship them at once", "task": "list", "ans": { "act": "bulk", "axes": "one", "expert": "power" } } ] }
   MIT License, Juyeon Song (juyeonsong.dev) */
"use strict";
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "..");
const BOARD = "https://juyeonsong.dev/ui/";
const DECISIONS = process.env.UIPB_DECISIONS || path.join(process.cwd(), "decisions.jsonl");

function load() {
  const J = JSON.parse(fs.readFileSync(path.join(DIR, "rules.json"), "utf8"));
  const part = {}; J.patterns.forEach(p => { part[p.id] = p; });
  let cases = [];
  try { cases = fs.readFileSync(DECISIONS, "utf8").split("\n").filter(l => l.trim()).map(l => JSON.parse(l)); } catch (e) {}
  const bundles = {}; J.tasks.forEach(t => { bundles[t.id] = t.ask; });
  return { J, part, cases, bundles };
}
const dot = s => String(s == null ? "" : s);
function pat(D, id) {
  const p = D.part[id] || { name: id, source: "", onBoard: false, code: "" };
  return { id, name: p.name, svc: p.source, onBoard: p.onBoard, url: p.code, motion: p.motion || "" };
}
function hit(cond, ans) { const m = [], miss = [], open = []; for (const k in cond) { if (!ans[k]) open.push(k); else if (cond[k].indexOf(ans[k]) >= 0) m.push(k); else miss.push(k); } return { m, miss, open }; }
function match(D, ans) {
  const J = D.J, Qs = J.questions, task = ans.task, res = { ok: [], more: [], aux: [] };
  const label = (k, v) => Qs[k].name + ": " + Qs[k].options[v];
  J.patterns.filter(p => p.task === task && J.rules[p.id]).forEach(p => {
    let best = null;
    J.rules[p.id].forEach(c => { const h = hit(c, ans); if (!best || h.miss.length < best.miss.length || (h.miss.length === best.miss.length && h.m.length > best.m.length)) best = h; });
    const row = { id: p.id, n: best.m.length, why: best.m.map(k => label(k, ans[k])), need: best.open.map(k => Qs[k].name), ev: p.evidence };
    if (best.miss.length) return;
    (best.open.length ? res.more : res.ok).push(row);
  });
  const by = (a, b) => b.n - a.n; res.ok.sort(by); res.more.sort(by);
  const used = {}; res.ok.forEach(r => { used[r.id] = 1; });
  (J.paired[task] || []).forEach(a => { const h = hit(a[1], ans); if (!h.miss.length && !h.open.length && !used[a[0]]) res.aux.push({ id: a[0], why: [a[2]] }); });
  return res;
}
function schema(D) {
  const J = D.J;
  return { tasks: J.tasks.map(t => ({ id: t.id, name: t.name, ask: t.ask })),
    questions: Object.keys(J.questions).map(k => ({ id: k, name: J.questions[k].name, options: J.questions[k].options })),
    counts: { tasks: J.tasks.length, questions: Object.keys(J.questions).length, patterns: Object.keys(J.rules).length,
      board: J.patterns.filter(p => p.onBoard).length, patternsOnBoard: Object.keys(J.rules).filter(i => D.part[i] && D.part[i].onBoard).length } };
}
function form(D) {
  return { how: "One row per feature. A feature is a user action, not a screen name. Pick a task id, then answer only the questions that task asks.",
    tasks: D.J.tasks.map(t => ({ id: t.id, name: t.name, ask: t.ask.map(k => ({ id: k, name: D.J.questions[k].name, options: D.J.questions[k].options })) })),
    blank: { title: "", features: [{ name: "", screen: "", task: "", ans: {}, basis: {} }] } };
}
function check(D, f) {
  const J = D.J, err = [];
  if (!f.name) err.push("A feature has no name");
  if (!D.bundles[f.task]) err.push((f.name || "?") + ": task '" + f.task + "' does not exist. Options: " + Object.keys(D.bundles).join(", "));
  Object.keys(f.ans || {}).forEach(k => {
    if (!J.questions[k]) err.push(f.name + ": question '" + k + "' does not exist");
    else if (!J.questions[k].options[f.ans[k]]) err.push(f.name + ": " + J.questions[k].name + " has no option '" + f.ans[k] + "'. Options: " + Object.keys(J.questions[k].options).join(", "));
  });
  return err;
}
function run(D, input) {
  const J = D.J, err = [].concat(...input.features.map(f => check(D, f)));
  if (err.length) throw new Error(err.join("\n"));
  const why1 = id => (D.part[id] || {}).why || "";
  const rows = input.features.map(f => {
    const ans = Object.assign({ task: f.task }, f.ans || {}), r = match(D, ans);
    const ok = r.ok.map(x => Object.assign(pat(D, x.id), { why: x.why, reason: why1(x.id), ev: x.ev }));
    const aux = r.aux.map(x => Object.assign(pat(D, x.id), { why: x.why, reason: "" }));
    const more = r.more.map(x => Object.assign(pat(D, x.id), { need: x.need }));
    const ask = D.bundles[f.task] || [];
    const asked = ask.filter(k => ans[k]).map(k => ({ k, v: ans[k], label: J.questions[k].name, val: J.questions[k].options[ans[k]] }));
    const unasked = ask.filter(k => !ans[k]).map(k => J.questions[k].name);
    const ids = r.ok.map(x => x.id);
    const past = D.cases.filter(c => c.task === f.task && (c.recommended || []).some(i => ids.indexOf(i) >= 0) && !c.same);
    return { name: f.name, task: f.task, taskName: (J.tasks.find(t => t.id === f.task) || {}).name || f.task, asked, unasked, ok, aux, more, past };
  });
  return { title: input.title || "Feature spec", rows, counts: schema(D).counts };
}
/* ---- node diagram + table HTML ---- */
const esc = s => dot(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function html(res) {
  const rows = res.rows, C = res.counts;
  const tasks = [...new Set(rows.map(r => r.task))].map(t => ({ id: t, name: rows.find(r => r.task === t).taskName, n: rows.filter(r => r.task === t).length }));
  const conds = []; rows.forEach(r => r.asked.forEach(a => { const key = a.k + "=" + a.v; if (!conds.some(c => c.key === key && c.task === r.task)) conds.push({ key, task: r.task, label: a.label, val: a.val }); }));
  conds.sort((a, b) => tasks.findIndex(t => t.id === a.task) - tasks.findIndex(t => t.id === b.task));
  const res5 = [], seen = {};
  rows.forEach(r => r.ok.forEach(p => { if (!seen[p.id]) { seen[p.id] = 1; res5.push(Object.assign({ main: true }, p)); } }));
  rows.forEach(r => r.aux.forEach(p => { if (!seen[p.id]) { seen[p.id] = 1; res5.push(Object.assign({ main: false }, p)); } }));
  const none = rows.filter(r => !r.ok.length);
  const data = { tasks, conds, res5, nFeat: rows.length, C, none: none.map(r => r.name) };
  const onBoard = res5.filter(p => p.onBoard).length, off = res5.length - onBoard;

  const table = rows.map(r => {
    const cell = (list, main) => list.length ? list.map(p => '<li class="' + (main ? "" : "sub") + '"><b>' + esc(p.name) + '</b><span class="svc">' + esc(p.svc) + '</span>' +
      (main ? '<span class="why">' + esc(p.why.join(", ")) + (p.reason ? ". " + esc(p.reason) : "") + '</span><span class="ev">Evidence: ' + esc(p.ev) + '</span>' : '<span class="why">Paired pattern. ' + esc(p.why.join(", ")) + '</span>') +
      (p.onBoard ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">Open component code</a>' : '<em class="nob">Not on the board</em>') +
      (p.motion ? '<a class="mo" href="' + esc(p.motion) + '" target="_blank" rel="noopener">Same pattern with motion, on UImotion</a>' : '') + '</li>').join("") : "";
    const main = r.ok.length ? cell(r.ok, true) : '<li class="nob"><b>Not on the board</b><span class="why">No rule matches these answers.</span></li>';
    const past = (r.past || []).map(c => '<li class="sub"><span class="why">Past decision (' + esc(c.project) + ', ' + esc(c.date) + '): ' + esc(c.recommended.map(i => (rows.flatMap(x => x.ok).find(p => p.id === i) || { name: i }).name).join(", ")) + ' was recommended, ' + esc(c.chosen.name) + ' was shipped. ' + esc(c.reason) + '</span></li>').join("");
    const more = r.more.length ? '<li class="sub"><span class="why">Needs more answers: ' + esc(r.more.map(m => m.name + "(" + m.need.join(", ") + ")").join(", ")) + '</span></li>' : "";
    return '<tr><th scope="row">' + esc(r.name) + '</th><td data-l="Task type">' + esc(r.taskName) + '</td><td data-l="Decision criteria"><ul class="cd">' +
      r.asked.map(a => "<li>" + esc(a.label) + ": <b>" + esc(a.val) + "</b></li>").join("") + (r.unasked.length ? '<li class="sub">Not asked: ' + esc(r.unasked.join(", ")) + "</li>" : "") +
      '</ul></td><td data-l="Recommended pattern"><ul class="pt">' + main + cell(r.aux, false) + more + past + "</ul></td></tr>";
  }).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(res.title)} UI pattern recommendations</title>
<!-- ui-pattern-board skill output -->
<style>
:root{color-scheme:light dark;--bg:#fff;--ink:#0F1115;--sub:#5C6170;--mute:#8A8F98;--line:#E6E8EC;--ac:#2559F4}
@media (prefers-color-scheme:dark){:root{--bg:#0B0D14;--ink:#EEF0F5;--sub:#AEB4C6;--mute:#8A90A2;--line:#262B3D;--ac:#7D9BFF}}
*{box-sizing:border-box}
html,body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,system-ui,-apple-system,"Segoe UI",Pretendard,sans-serif;word-break:keep-all;overflow-x:hidden}
.pg{max-width:1440px;margin:0 auto;padding:48px clamp(16px,5vw,72px) 64px}
.hd small{display:block;font:500 14px/1 Pretendard,sans-serif;color:var(--mute);margin-bottom:12px}
.hd h1{margin:0;font:600 clamp(22px,3vw,32px)/1.3 Pretendard,sans-serif;letter-spacing:-.03em}
.hd p{margin:10px 0 0;font-size:15px;line-height:1.6;color:var(--sub)}
.fit{margin-top:28px;width:100%;overflow:hidden;border-radius:16px}
.cv{position:relative;width:1296px;overflow:hidden;background:#0E1120;background-image:radial-gradient(#1E2336 1px,transparent 1px);background-size:20px 20px;color:#E6E8EE;transform-origin:0 0}
.cv svg.ed{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ed path{fill:none;stroke:#3F4660;stroke-width:1.5}.ed path.ac{stroke:#2559F4}.ed path.dash{stroke-dasharray:5 5}
.lab{position:absolute;transform:translate(-50%,-50%);font:500 12px/1 Pretendard,sans-serif;color:#8A90A2;background:#0E1120;padding:3px 4px;white-space:nowrap}.lab.ac{color:#7D9BFF}
.colh{position:absolute;top:16px;font:500 12px/1 Pretendard,sans-serif;color:#6E7590;white-space:nowrap}.colh b{color:#AEB4C6;font-weight:600}
.big{position:absolute;width:88px;height:88px;border-radius:20px;background:#1A1E2E;border:1.5px solid #2E3550;display:flex;align-items:center;justify-content:center}
.big.ac{border-color:#2559F4;box-shadow:0 0 0 4px rgba(37,89,244,.14)}
.big svg{width:38px;height:38px;stroke:#C9CEDC;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.big.ac svg{stroke:#7D9BFF}
.bigt{position:absolute;transform:translateX(-50%);text-align:center;white-space:nowrap}
.bigt b{display:block;font:600 14px/1.3 Pretendard,sans-serif;color:#F2F3F7}.bigt span{display:block;font:400 12px/1.4 Pretendard,sans-serif;color:#8A90A2}
.tag{position:absolute;font:600 12px/1 Pretendard,sans-serif;color:#8A90A2;letter-spacing:.04em}
.nd{position:absolute;border-radius:12px;background:#1A1E2E;border:1px solid #2A3047;display:flex;align-items:center;gap:10px;padding:0 12px;text-decoration:none;color:inherit}
.nd i{flex:none;width:28px;height:28px;border-radius:8px;background:#242A3F;display:flex;align-items:center;justify-content:center}
.nd i svg{width:16px;height:16px;stroke:#AEB4C6;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.nd .tx{min-width:0;display:flex;flex-direction:column;gap:3px}
.nd .tx small{font:400 12px/1.2 Pretendard,sans-serif;color:#8A90A2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nd .tx b{font:600 13px/1.3 Pretendard,sans-serif;color:#EEF0F5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nd.res{border-color:#2559F4;background:#151B33}.nd.res i{background:#1D2A5C}.nd.res i svg{stroke:#7D9BFF}
.nd.mute{border-color:#2A3047;background:#1A1E2E}.nd.mute i{background:#242A3F}.nd.mute i svg{stroke:#AEB4C6}
.nd.off{border-style:dashed;background:transparent}
a.nd:hover{border-color:#7D9BFF}
.hdl{position:absolute;width:9px;height:9px;border-radius:50%;background:#0E1120;border:1.5px solid #59607A;transform:translate(-50%,-50%)}.hdl.ac{border-color:#2559F4}
.ft{position:absolute;left:24px;bottom:18px;display:flex;gap:16px;font:500 12px/1 Pretendard,sans-serif;color:#8A90A2}.ft a{color:#AEB4C6;text-underline-offset:3px}
h2{margin:48px 0 16px;font:600 20px/1.3 Pretendard,sans-serif;letter-spacing:-.02em}
table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.55}
thead th{text-align:left;font:500 12px/1 Pretendard,sans-serif;color:var(--mute);padding:0 12px 10px;border-bottom:1px solid var(--line)}
tbody th,tbody td{text-align:left;vertical-align:top;padding:16px 12px;border-bottom:1px solid var(--line)}
tbody th{font-weight:600;width:20%}
ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.cd{gap:4px;color:var(--sub)}.cd b{color:var(--ink);font-weight:600}
.pt li{display:flex;flex-direction:column;gap:2px}
.pt b{font-weight:600}.svc{font-size:12px;color:var(--mute)}.why{color:var(--sub)}.ev{font-size:12px;color:var(--mute)}
.pt a{color:var(--ac);font-size:13px;font-weight:500;text-underline-offset:3px}
.sub{color:var(--mute)}.sub b{font-weight:500}
.nob{font-style:normal;font-size:13px;color:var(--mute)}
@media (max-width:760px){
  thead{display:none}table,tbody,tr,th,td{display:block;width:auto}
  tbody tr{border-bottom:1px solid var(--line);padding:16px 0}
  tbody th,tbody td{border:0;padding:4px 0;width:auto}
  tbody th{font-size:16px}
  td[data-l]::before{content:attr(data-l);display:block;font-size:12px;color:var(--mute);margin:8px 0 4px}
}
</style>
</head>
<body>
<main class="pg">
  <header class="hd"><small>UI pattern recommendations</small><h1>${esc(res.title)}: ${res5.filter(p => p.main).length} patterns for ${rows.length} features</h1>
  <p>${C.patternsOnBoard} of the ${C.patterns} rules have component code on the board. Of the ${res5.length} patterns here, ${onBoard} link to code${off ? `, and ${off} ${off === 1 ? "is" : "are"} not on the board yet` : ""}.</p></header>
  <div class="fit" id="fit"><div class="cv" id="cv"><svg class="ed" id="ed"></svg>
    <div class="ft"><a href="${BOARD}" target="_blank" rel="noopener">UI Pattern Board</a><span>ui-pattern-board skill</span></div></div></div>
  <h2>Recommendations</h2>
  <table><thead><tr><th>Feature</th><th>Task type</th><th>Decision criteria</th><th>Pattern, reason and code</th></tr></thead><tbody>${table}</tbody></table>
</main>
<script>
(function(){
var D=${JSON.stringify(data).replace(/</g, "\\u003c")};
var cv=document.getElementById("cv"),ed=document.getElementById("ed");
var IC={doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 q:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6M12 17h.01"/>',
 rule:'<path d="M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6"/><circle cx="6" cy="3" r="1.5"/><circle cx="18" cy="21" r="1.5"/><path d="M18 3v6"/><circle cx="18" cy="3" r="1.5"/>',
 grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 code:'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',none:'<circle cx="12" cy="12" r="9"/><path d="M8 16L16 8"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',one:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h5"/>',
 multi:'<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',wait:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
 bar:'<path d="M4 20V10M10 20V4M16 20v-6"/>',nav:'<path d="M4 6h16M4 12h10M4 18h13"/>',gen:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
 conv:'<path d="M5 12h12M13 6l6 6-6 6"/>',intro:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10M7 14h6"/>'};
var TI={list:"list",detail:"one",job:"multi",first:"wait",metric:"bar",nav:"nav",gen:"gen",convert:"conv",intro:"intro"};
function sv(k){return '<svg viewBox="0 0 24 24">'+(IC[k]||IC.q)+'</svg>';}
function esc(s){return String(s).replace(/ · /g,", ").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function el(h){var d=document.createElement("div");d.innerHTML=h;var n=d.firstChild;cv.appendChild(n);return n;}
function hdl(x,y,ac){el('<span class="hdl'+(ac?' ac':'')+'" style="left:'+x+'px;top:'+y+'px"></span>');}
var P=[];function edge(a,b,c){var mx=(a[0]+b[0])/2;P.push('<path class="'+(c||'')+'" d="M'+a[0]+' '+a[1]+'C'+mx+' '+a[1]+' '+mx+' '+b[1]+' '+b[0]+' '+b[1]+'"/>');}
function lab(x,y,t,ac){el('<span class="lab'+(ac?' ac':'')+'" style="left:'+x+'px;top:'+y+'px">'+t+'</span>');}
function colh(x,h){el('<span class="colh" style="left:'+x+'px">'+h+'</span>');}
function spread(n,top,bot,h){if(!n)return[];if(n===1)return[(top+bot)/2];var g=(bot-top-h)/(n-1);return Array.from({length:n},function(_,i){return top+h/2+i*g;});}

var X1=24,X2=170,W2=150,X3=380,W3=196,X4=636,X5=784,W5=222,X6=1062,W6=210;
var NMAX=Math.max(D.conds.length,D.res5.length,D.tasks.length,1),H=Math.max(730,52+NMAX*68+60),BOT=H-60,MID=(52+BOT)/2;
cv.style.height=H+"px";ed.setAttribute("viewBox","0 0 1296 "+H);

el('<span class="tag" style="left:'+X1+'px;top:'+(MID-66)+'px">INPUT</span>');
el('<div class="big" style="left:'+X1+'px;top:'+(MID-44)+'px">'+sv("doc")+'</div>');
el('<div class="bigt" style="left:'+(X1+44)+'px;top:'+(MID+54)+'px"><b>Feature spec</b><span>Features '+D.nFeat+'</span></div>');
var o1=[X1+88,MID];hdl(o1[0],o1[1]);

var h3=56,y3=spread(D.conds.length,52,BOT,h3);
colh(X3,'Decision criteria <b>'+D.C.questions+' total, '+new Set(D.conds.map(function(c){return c.key.split("=")[0];})).size+' used</b>');
D.conds.forEach(function(c,i){el('<div class="nd" style="left:'+X3+'px;top:'+(y3[i]-h3/2)+'px;width:'+W3+'px;height:'+h3+'px"><i>'+sv("q")+'</i><span class="tx"><small>'+esc(c.label)+'</small><b>'+esc(c.val)+'</b></span></div>');hdl(X3,y3[i]);hdl(X3+W3,y3[i]);});

var h2=52;colh(X2,'Task types <b>'+D.C.tasks+' total, '+D.tasks.length+' used</b>');
var y2=spread(D.tasks.length,52,BOT,h2);
D.tasks.forEach(function(t,i){
  var ks=[];D.conds.forEach(function(c,k){if(c.task===t.id)ks.push(k);});
  var y=ks.length?ks.reduce(function(a,k){return a+y3[k];},0)/ks.length:y2[i];
  el('<div class="nd" style="left:'+X2+'px;top:'+(y-h2/2)+'px;width:'+W2+'px;height:'+h2+'px"><i>'+sv(TI[t.id])+'</i><span class="tx"><b>'+esc(t.name)+'</b><small>Features '+t.n+'</small></span></div>');
  hdl(X2,y);hdl(X2+W2,y);edge(o1,[X2,y]);ks.forEach(function(k){edge([X2+W2,y],[X3,y3[k]]);});
});
lab((o1[0]+X2)/2,MID-14,D.nFeat+" items");

var cx4=X4+44,i4=[X4,MID],o4=[X4+88,MID];
el('<div class="big ac" style="left:'+X4+'px;top:'+(MID-44)+'px">'+sv("rule")+'</div>');
el('<div class="bigt" style="left:'+cx4+'px;top:'+(MID+54)+'px"><b>Rule matching</b><span>Patterns '+D.C.patterns+'</span></div>');
hdl(i4[0],i4[1],1);hdl(o4[0],o4[1],1);
y3.forEach(function(y){edge([X3+W3,y],i4);});
if(D.conds.length)lab((X3+W3+X4)/2,MID-14,D.conds.length+" items");
var bw=196,bh=58,by=Math.max(60,MID-44-150);
el('<div class="nd" style="left:'+(cx4-bw/2)+'px;top:'+by+'px;width:'+bw+'px;height:'+bh+'px"><i>'+sv("grid")+'</i><span class="tx"><b>UI Pattern Board</b><small>'+D.C.board+' components</small></span></div>');
hdl(cx4,by+bh);hdl(cx4,MID-44,1);P.push('<path d="M'+cx4+' '+(by+bh)+'V'+(MID-44)+'"/>');
lab(cx4,(by+bh+MID-44)/2,D.C.patterns+" items");

var h5=52,y5=spread(D.res5.length,52,BOT,h5);
colh(X5,'Recommended <b>'+D.res5.filter(function(p){return p.main;}).length+'</b> Paired <b>'+D.res5.filter(function(p){return !p.main;}).length+'</b>');
colh(X6,'<b>OUTPUT</b> Component code');
D.res5.forEach(function(p,i){var y=y5[i];
  el('<div class="nd res'+(p.main?'':' mute')+'" style="left:'+X5+'px;top:'+(y-h5/2)+'px;width:'+W5+'px;height:'+h5+'px"><i>'+sv(p.main?"check":"plus")+'</i><span class="tx"><b>'+esc(p.name)+'</b><small>'+esc(p.main?p.svc:"Paired pattern")+'</small></span></div>');
  hdl(X5,y,1);hdl(X5+W5,y,1);edge(o4,[X5,y],p.main?"ac":"");
  var out=p.onBoard?'<a class="nd res'+(p.main?'':' mute')+'" href="'+esc(p.url)+'" target="_blank" rel="noopener" style="left:'+X6+'px;top:'+(y-h5/2)+'px;width:'+W6+'px;height:'+h5+'px"><i>'+sv("code")+'</i><span class="tx"><b>ui/#'+esc(p.id)+'</b><small>'+esc(p.svc)+' code</small></span></a>'
    :'<div class="nd off" style="left:'+X6+'px;top:'+(y-h5/2)+'px;width:'+W6+'px;height:'+h5+'px"><i>'+sv("none")+'</i><span class="tx"><b>Not on the board</b><small>Rule only, no code yet</small></span></div>';
  el(out);hdl(X6,y,p.onBoard);edge([X5+W5,y],[X6,y],p.onBoard?(p.main?"ac":""):"dash");
});
if(D.res5.length)lab((o4[0]+X5)/2,MID-14,D.res5.length+" items",1);
ed.innerHTML=P.join("");
function fit(){var f=document.getElementById("fit"),s=Math.min(1,f.clientWidth/1296);cv.style.transform="scale("+s+")";f.style.height=(H*s)+"px";}
fit();addEventListener("resize",fit);
})();
</script>
</body>
</html>
`;
}

function main() {
  const [cmd, inp, out] = process.argv.slice(2);
  const D = load();
  if (cmd === "schema") { console.log(JSON.stringify(schema(D), null, 1)); return; }
  if (cmd === "form") { console.log(JSON.stringify(form(D), null, 1)); return; }
  if (cmd === "log" && inp) {
    const c = JSON.parse(fs.readFileSync(inp, "utf8")), need = ["date", "project", "feature", "task", "ans", "recommended", "chosen"];
    const miss = need.filter(k => c[k] == null || c[k] === "");
    if (miss.length) throw new Error("Missing fields: " + miss.join(", "));
    const e = check(D, { name: c.feature, task: c.task, ans: c.ans }); if (e.length) throw new Error(e.join("\n"));
    c.same = (c.recommended || []).indexOf(c.chosen.id) >= 0;
    if (!c.same && !c.reason) throw new Error("You chose a different pattern, so 'reason' is required");
    fs.appendFileSync(DECISIONS, JSON.stringify(c) + "\n");
    console.log("Added one line to " + DECISIONS); return;
  }
  if (cmd === "run" && inp && out) {
    const res = run(D, JSON.parse(fs.readFileSync(inp, "utf8")));
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    fs.writeFileSync(out, html(res));
    console.log(JSON.stringify(res.rows.map(r => ({ feature: r.name, task: r.taskName, recommended: r.ok.map(p => p.name + (p.onBoard ? "" : " (not on the board)")), paired: r.aux.map(p => p.name), needsAnswers: r.more.map(p => p.name + ": " + p.need.join(", ")), notAsked: r.unasked })), null, 1));
    console.log("Wrote " + path.resolve(out));
    return;
  }
  console.error("Usage: node run.js schema | form | run <input.json> <out.html> | log <decision.json>"); process.exit(2);
}
main();
