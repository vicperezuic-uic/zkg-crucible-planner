// ====== CONFIG ======
// Paste your deployed Apps Script Web App URL (ends with /exec)
const API_URL = "https://script.google.com/macros/s/AKfycbwgqUa14K4cMZVDP7qxg6rqDs17vGKSiWCVJOavIA-D0oC6o2SkhvqwJHuJ4oZdqtE/exec";

// ====== UI ======
const ddWrap = document.getElementById("dropdowns");
const resultEl = document.getElementById("result");
document.getElementById("searchBtn").addEventListener("click", onSearch);
document.getElementById("resetBtn").addEventListener("click", resetUI);

let characters = [];
let selects = [];

// init
bootstrap();

async function bootstrap() {
  lockUI(true);
  const ok = await loadCharacters();
  buildDropdowns(ok ? characters : []);
  lockUI(false);
}

function lockUI(locked){
  [...document.querySelectorAll("select,button")].forEach(el => el.disabled = locked);
}

function resetUI(){
  selects.forEach(s => s.selectedIndex = 0);
  resultEl.innerHTML = "";
}

async function loadCharacters(){
  try {
    const r = await fetch(`${API_URL}?action=getcharacters`);
    const data = await r.json();
    if (!data.ok) throw new Error(data.error || "Failed to load characters.");
    characters = data.characters || [];
    return true;
  } catch(e){
    resultEl.innerHTML = `<div class="muted">Error: ${e.message}</div>`;
    return false;
  }
}

function buildDropdowns(list){
  ddWrap.innerHTML = "";
  selects = [];
  for (let i=0;i<5;i++){
    const sel = document.createElement("select");
    const ph = document.createElement("option");
    ph.value = ""; ph.textContent = `Team Member ${i+1}`;
    sel.appendChild(ph);
    list.forEach(name => {
      const opt = document.createElement("option");
      opt.value = name; opt.textContent = name;
      sel.appendChild(opt);
    });
    ddWrap.appendChild(sel);
    selects.push(sel);
  }
}

async function onSearch(){
  const team = selects.map(s => s.value).filter(Boolean);
  if (team.length !== 5){
    resultEl.innerHTML = `<div class="muted">Please select exactly 5 characters.</div>`;
    return;
  }
  lockUI(true);
  try{
    const r = await fetch(`${API_URL}?action=findcounters&team=${encodeURIComponent(JSON.stringify(team))}`);
    const data = await r.json();
    if (!data.ok) throw new Error(data.error || "Lookup failed");
    renderResult(data.matches || []);
  } catch(e){
    resultEl.innerHTML = `<div class="muted">Error: ${e.message}</div>`;
  } finally {
    lockUI(false);
  }
}

function renderResult(matches){
  if (!matches.length){
    resultEl.innerHTML = `<div class="muted">No 5-character team match found.</div>`;
    return;
  }
  const cards = matches.map((m,i)=>`
    <div class="card" style="margin-top:8px">
      <h3>Match #${i+1}</h3>
      <div><b>Counter Team:</b> ${m.counterTeam.filter(Boolean).join(', ')}</div>
      <ul class="muted">
        <li><b>Room:</b> ${m.room || '-'}</li>
        <li><b>Punch-up / Down:</b> ${m.punchup || '-'}</li>
        <li><b>TCP Diff:</b> ${m.tcpDiff || '-'}</li>
        <li><b>Combo / Notes:</b> ${m.combo || '-'}</li>
      </ul>
    </div>
  `).join('');
  resultEl.innerHTML = cards;
}
