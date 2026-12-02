const STATES = {
"01":"Alabama","02":"Alaska","04":"Arizona","05":"Arkansas","06":"California","08":"Colorado","09":"Connecticut","10":"Delaware","11":"District of Columbia","12":"Florida","13":"Georgia","15":"Hawaii","16":"Idaho","17":"Illinois","18":"Indiana","19":"Iowa","20":"Kansas","21":"Kentucky","22":"Louisiana","23":"Maine","24":"Maryland","25":"Massachusetts","26":"Michigan","27":"Minnesota","28":"Mississippi","29":"Missouri","30":"Montana","31":"Nebraska","32":"Nevada","33":"New Hampshire","34":"New Jersey","35":"New Mexico","36":"New York","37":"North Carolina","38":"North Dakota","39":"Ohio","40":"Oklahoma","41":"Oregon","42":"Pennsylvania","44":"Rhode Island","45":"South Carolina","46":"South Dakota","47":"Tennessee","48":"Texas","49":"Utah","50":"Vermont","51":"Virginia","53":"Washington","54":"West Virginia","55":"Wisconsin","56":"Wyoming"
};
let accounts=[], candidates=[], meetings=[], selectedState="";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const levelLabel=a=>a.level||"Organization";
function loadData() {
  ({ accounts, candidates, meetings } = siteSnapshot);
  renderAccounts();
  renderCandidates();
  renderMeetings();
}
function safeLink(value){
  if (value === "#") return value;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}
function linksHtml(links){return (links||[]).filter(x=>safeLink(x.url)).map(x=>`<a href="${esc(safeLink(x.url))}" target="_blank" rel="noopener">${esc(x.label||"Visit account")} ↗</a>`).join("");}
function badges(a){return `<div class="pills">${a.status==="verified"?'<span class="pill verified">✓ VERIFIED</span>':""}${a.endorsed?'<span class="pill endorsed">★ ENDORSED</span>':""}</div>`;}
function renderAccounts(){
 const q=(document.getElementById("account-search")?.value||"").toLowerCase(),level=document.getElementById("level-filter")?.value||"";
 const items=accounts.filter(a=>(!level||a.level===level)&&[a.name,a.state,a.region,a.city,a.county,a.description].join(" ").toLowerCase().includes(q));
 document.getElementById("account-list").innerHTML=items.length?items.map(a=>`<article class="account-card"><div class="account-meta">${esc(levelLabel(a))}${a.state?" · "+esc(a.state):""}</div><h3>${esc(a.name)}</h3><div class="account-desc">${esc(a.description||"Official Young Patriots organization.")}</div>${badges(a)}<div class="account-links">${linksHtml(a.links)}</div></article>`).join(""):'<div class="empty-state">No matching official accounts found.</div>';
}
function renderCandidates(){
 const el=document.getElementById("candidate-list");
 el.innerHTML=candidates.length?candidates.map(c=>`<article class="candidate-card"><div class="account-meta">${esc(c.office||"Candidate")} · ${esc([c.city,c.state].filter(Boolean).join(", "))}</div><h3>${esc(c.name)}</h3><p class="account-desc">${esc(c.election||"")} ${c.party?"· "+esc(c.party):""}</p><div class="pills"><span class="pill endorsed">★ OFFICIALLY ENDORSED</span></div><div class="account-links">${safeLink(c.url)?`<a href="${esc(safeLink(c.url))}" target="_blank" rel="noopener">Campaign website ↗</a>`:""}</div></article>`).join(""):'<div class="empty-state">No candidate endorsements have been published yet.</div>';
}
function meetingDate(meeting) {
  return new Date(meeting.dateTime).toLocaleString(undefined, {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short"
  });
}

function upcomingMeetings() {
  const now = Date.now();
  return meetings.filter(meeting => Date.parse(meeting.dateTime) >= now)
    .sort((a, b) => Date.parse(a.dateTime) - Date.parse(b.dateTime));
}

function groupMeetings(items, label) {
  const groups = new Map();
  for (const item of items) {
    const key = label(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return [...groups.entries()];
}

function meetingLink(meeting, label) {
  const link = safeLink(meeting.rsvp);
  return link && link !== "#"
    ? `<a href="${esc(link)}" target="_blank" rel="noopener">${label} ↗</a>`
    : "";
}

function renderMeetings() {
  const container = document.getElementById("upcoming-meetings");
  const groups = groupMeetings(upcomingMeetings(), meeting =>
    [meeting.state || "Other", meeting.region || "General meetings"].join(" — "));
  container.innerHTML = groups.length ? groups.map(([name, entries]) => `
    <h3 class="meeting-region-heading">${esc(name)}</h3>
    ${entries.map(meeting => `
      <article class="meeting-card">
        <div class="meeting-date">${esc(meetingDate(meeting))}</div>
        <h3>${esc(meeting.title)}</h3>
        <div class="meeting-place">${esc([meeting.region, meeting.state].filter(Boolean).join(" · "))}</div>
        <p>${esc(meeting.venue)}${meeting.address ? `<br>${esc(meeting.address)}` : ""}</p>
        ${meeting.details ? `<p class="meeting-details">${esc(meeting.details)}</p>` : ""}
        ${meetingLink(meeting, "Meeting details / RSVP")}
      </article>`).join("")}`).join("")
    : '<div class="empty-state">No upcoming meetings have been announced yet. Check back soon.</div>';
}

function stateMeetingsHtml(state) {
  const items = upcomingMeetings().filter(meeting => meeting.state === state);
  const groups = groupMeetings(items, meeting => meeting.region || "Statewide meetings");
  const body = groups.length ? groups.map(([region, entries]) => `
    <div class="state-region-group">
      <b class="state-region-title">${esc(region)}</b>
      ${entries.map(meeting => `
        <div class="state-meeting">
          <b>${esc(meeting.title)}</b>
          <small>${esc(meetingDate(meeting))}</small><small>${esc(meeting.venue)}</small>
          ${meeting.address ? `<small>${esc(meeting.address)}</small>` : ""}
          ${meeting.details ? `<p>${esc(meeting.details)}</p>` : ""}
          ${meetingLink(meeting, "Details / RSVP")}
        </div>`).join("")}
    </div>`).join("") : '<p class="account-desc">No upcoming meetings are currently listed for this state.</p>';
  return `<div class="state-meetings"><div class="state-subtitle">UPCOMING MEETINGS</div>${body}</div>`;
}

function showState(name){
 selectedState=name;
 const list=accounts.filter(a=>a.state===name || (a.states||[]).includes(name));
 const panel=document.getElementById("state-panel");
 panel.innerHTML=`<div class="state-subtitle">STATE ORGANIZATIONS</div><h3 class="state-title">${esc(name)}</h3><p class="account-desc">${list.length?`${list.length} organization${list.length===1?"":"s"} listed for this state.`:"No state or local organizations have been listed here yet."}</p>${list.length?list.map(a=>`<div class="state-account"><b>${esc(a.name)}</b><small>${esc(levelLabel(a))}${a.leader?" · "+esc(a.leader):""}</small>${badges(a)}${linksHtml(a.links)}</div>`).join(""):'<p class="account-desc">Want to establish an organization here? Contact the national organization.</p>'}`;
 document.querySelectorAll(".state-shape").forEach(x=>x.classList.toggle("selected",x.dataset.name===name));
 panel.insertAdjacentHTML("beforeend", stateMeetingsHtml(name));
}
function buildMap(){
 const svg=d3.select("#us-map");
 try{
  const topo=mapData;
  const features=topojson.feature(topo,topo.objects.states).features.filter(f=>STATES[String(f.id).padStart(2,"0")]);
  const projection=d3.geoAlbersUsa().fitSize([950,560],{type:"FeatureCollection",features});
  const path=d3.geoPath(projection);
  svg.selectAll("path").data(features).join("path")
   .attr("d",path).attr("class","state-shape")
   .attr("data-name",d=>STATES[String(d.id).padStart(2,"0")])
   .attr("tabindex",0).attr("role","button")
   .attr("aria-label",d=>STATES[String(d.id).padStart(2,"0")])
   .on("click",(event,d)=>showState(STATES[String(d.id).padStart(2,"0")]))
   .on("keydown",(event,d)=>{if(event.key==="Enter"||event.key===" ")showState(STATES[String(d.id).padStart(2,"0")]);});
 }catch(e){
  console.error("Young Patriots map failed to load:",e);
  svg.html('<text x="50%" y="45%" text-anchor="middle" fill="#7b8797" font-size="16">The interactive map is temporarily unavailable.</text><text x="50%" y="51%" text-anchor="middle" fill="#7b8797" font-size="12">Please refresh the page or try again shortly.</text>');
 }
}
document.getElementById("account-search").addEventListener("input",renderAccounts);
document.getElementById("level-filter").addEventListener("change",renderAccounts);
document.getElementById("year").textContent=new Date().getFullYear();
buildMap();
loadData();
