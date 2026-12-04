let lang=localStorage.getItem("lang")||(navigator.language.startsWith("it")?"it":"en"),tab="cyc",mode="multi",last=null;
const $=s=>document.querySelector(s),T=k=>I18N[lang][k],cfg=CONFIG;
const R=document.documentElement.style;R.setProperty("--dark",cfg.colors.dark);R.setProperty("--wine",cfg.colors.wine);R.setProperty("--coral",cfg.colors.coral);R.setProperty("--cream",cfg.colors.cream);
$("#brandName").textContent=cfg.brand;$("#date").valueAsDate=new Date();
function buildRows(){
 const cr=$("#cycRows");const old=[...cr.querySelectorAll("input")].map(i=>i.value);cr.innerHTML="";
 ["short","mid","long"].forEach((k,i)=>{const c=cfg.cycTests[k];
  cr.insertAdjacentHTML("beforeend",`<div class="row"><b>${T(k)}</b> — <span id="dv${i}"></span>
  <input type="range" id="dur${i}" min="${c.min}" max="${c.max}" step="5" value="${c.def}">
  <div class="grid"><label>${T("pw")}<input type="number" id="pw${i}"></label><label class="hrf">${T("hr")}<input type="number" id="ch${i}"></label></div></div>`);
  const s=$("#dur"+i),f=()=>$("#dv"+i).textContent=Math.floor(s.value/60)+"′"+String(s.value%60).padStart(2,"0")+"″";s.oninput=f;f()});
 const rr=$("#runRows");rr.innerHTML="";
 for(let i=0;i<3;i++)rr.insertAdjacentHTML("beforeend",`<div class="row"><div class="grid"><label>${T("dist")}<input type="number" step="0.01" id="rd${i}"></label>
 <label>${T("min")}<input type="number" id="rm${i}"></label><label>${T("sec")}<input type="number" id="rs${i}"></label><label>${T("hr")}<input type="number" id="rh${i}"></label></div></div>`);
 [...cr.querySelectorAll("input[type=number]")].forEach((e,i)=>{if(old[i+3])e.value=old[i+3]});
 toggleHR()}
function toggleHR(){document.querySelectorAll(".hrf").forEach(e=>e.style.display=$("#useHR").checked?"":"none")}
function i18n(){document.documentElement.lang=lang;document.querySelectorAll("[data-i]").forEach(e=>e.textContent=T(e.dataset.i));
 $("#tCyc").textContent=T("cyc");$("#tRun").textContent=T("run");$("#m1").textContent=T("multi");$("#m2").textContent=T("t30");$("#calc").textContent=T("tip");
 $("#siteLink").href=cfg.website;$("#siteLink").textContent=T("visit")+" "+cfg.websiteLabel;
 document.querySelectorAll(".lang button").forEach(b=>b.classList.toggle("on",b.dataset.l===lang));buildRows();if(last)render()}
document.querySelectorAll(".lang button").forEach(b=>b.onclick=()=>{lang=b.dataset.l;localStorage.setItem("lang",lang);i18n()});
document.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{tab=b.dataset.t;$("#cyc").hidden=tab!="cyc";$("#run").hidden=tab!="run";
 document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("on",x==b));document.querySelectorAll(".runonly").forEach(e=>e.style.display=tab=="run"?"":"none");$("#out").hidden=true;last=null});
document.querySelectorAll(".seg button").forEach(b=>b.onclick=()=>{mode=b.dataset.m;$("#runMulti").hidden=mode!="multi";$("#run30").hidden=mode!="t30";
 document.querySelectorAll(".seg button").forEach(x=>x.classList.toggle("on",x==b))});
$("#useHR").onchange=toggleHR;
const n=id=>parseFloat($("#"+id).value)||0;
function compute(){
 const a={name:$("#name").value||"—",date:$("#date").value,weight:n("weight"),hrmax:n("hrmax"),hrrest:n("hrrest")};
 if(tab=="cyc"){
  const tests=[0,1,2].map(i=>({t:n("dur"+i),p:n("pw"+i),hr:n("ch"+i)})).filter(x=>x.p>0);
  if(tests.length<3)return null;const m=C.cp(tests);if(!(m.cp>0&&m.wp>0))return null;
  a.hasHR=$("#useHR").checked&&tests.every(x=>x.hr>0);
  const r={type:"cyc",a,tests,m,zones:C.cycZones(m.cp),lt1:cfg.thresholds.lt1.map(x=>Math.round(m.cp*x)),lt2:cfg.thresholds.lt2.map(x=>Math.round(m.cp*x)),peak5:n("peak5"),peak60:n("peak60")};
  if(a.hasHR){r.hrCp=Math.round(C.hrAtT(tests,1800));r.hrz=C.hrZonesFromLthr(r.hrCp);r.hrLt1=[Math.round(r.hrCp*.80),Math.round(r.hrCp*.85)];
   r.eff=tests.map(x=>(x.p/x.hr).toFixed(2));r.hrWarn=a.hrmax&&r.hrCp>a.hrmax}
  return r}
 let lthr,cs=0,dp=0,tests=[];
 if(mode=="multi"){tests=[0,1,2].map(i=>({d:n("rd"+i)*1000,t:n("rm"+i)*60+n("rs"+i),hr:n("rh"+i)})).filter(x=>x.d>0&&x.t>0);
  if(tests.length<2)return null;const f=C.linreg(tests.map(x=>x.t),tests.map(x=>x.d));cs=f.m;dp=f.q;
  const h=tests.filter(x=>x.hr>0);if(h.length<2)return null;lthr=Math.round(h.length>=2?C.hrAtT(h.map(x=>({t:x.t,hr:x.hr})),1800):h[0].hr);}
 else{lthr=n("hr30");if(!lthr)return null;const d=n("dist30");if(d>0)cs=d*1000/1800}
 const pcs=[[0,.80],[.80,.88],[.88,.95],[.95,1.02],[1.02,null]];
 const r={type:"run",a,mode,cs,dp,lthr,lt1:Math.round(lthr*cfg.runLt1Pct),hrz:C.hrZonesFromLthr(lthr),
  paces:cs>0?pcs.map(([x,y])=>[y?C.pace(cs*y):"–",x?C.pace(cs*x):"–"]):null};
 if(a.hrmax&&a.hrrest)r.kar=C.karvonen(a.hrmax,a.hrrest,lthr);
 r.warn=a.hrmax&&lthr>a.hrmax;return r}
function curveCanvas(r){const c=document.createElement("canvas");c.width=1200;c.height=520;const x=c.getContext("2d");
 x.fillStyle="#fff";x.fillRect(0,0,1200,520);const L=70,B=460,Wd=1100,H=420,tmin=Math.log(5),tmax=Math.log(3600);
 const pts=[];for(let i=0;i<=200;i++){const t=Math.exp(tmin+(tmax-tmin)*i/200);let p=C.power(r.m,t);
  if(t<=60&&r.peak5)p=Math.min(p,r.peak5*(1-0.0*t));pts.push([t,p])}
 if(r.peak5){pts[0][1]=r.peak5}if(r.peak5&&r.peak60){pts.forEach(q=>{if(q[0]<=60)q[1]=Math.max(r.peak60,r.peak5-(r.peak5-r.peak60)*(Math.log(q[0]/5)/Math.log(12)))})}
 const pmax=Math.max(...pts.map(q=>q[1]))*1.08,X=t=>L+(Math.log(t)-tmin)/(tmax-tmin)*(Wd-L),Y=p=>B-p/pmax*H;
 x.font="18px sans-serif";x.fillStyle="#555";x.strokeStyle="#eee";
 [5,15,30,60,180,300,600,1200,3600].forEach(t=>{x.beginPath();x.moveTo(X(t),20);x.lineTo(X(t),B);x.stroke();x.fillText(t<60?t+"s":t/60+"m",X(t)-12,B+26)});
 for(let p=0;p<pmax;p+=100){x.beginPath();x.moveTo(L,Y(p));x.lineTo(Wd,Y(p));x.stroke();x.fillText(p,20,Y(p)+6)}
 x.setLineDash([8,6]);x.strokeStyle=cfg.colors.coral;x.beginPath();x.moveTo(L,Y(r.m.cp));x.lineTo(Wd,Y(r.m.cp));x.stroke();x.setLineDash([]);x.fillStyle=cfg.colors.coral;x.fillText("CP "+Math.round(r.m.cp)+" W",Wd-130,Y(r.m.cp)-8);
 x.strokeStyle=cfg.colors.wine;x.lineWidth=5;x.beginPath();pts.forEach((q,i)=>i?x.lineTo(X(q[0]),Y(q[1])):x.moveTo(X(q[0]),Y(q[1])));x.stroke();
 x.fillStyle=cfg.colors.dark;r.tests.forEach(t=>{x.beginPath();x.arc(X(t.t),Y(t.p),8,0,7);x.fill()});return c}
function render(){const r=last,o=$("#out");o.hidden=false;let h="";
 const zc=cfg.zoneColors;
 if(r.type=="cyc"){const Z=T("z");
  h=`<h2>${T("rcyc")}</h2><div class="kpis"><div class="kpi"><small>CP</small><div>${Math.round(r.m.cp)} W</div></div><div class="kpi"><small>W′</small><div>${(r.m.wp/1000).toFixed(1)} kJ</div></div>
  <div class="kpi"><small>LT1</small><div>${r.lt1[0]}–${r.lt1[1]} W</div></div><div class="kpi"><small>LT2</small><div>${r.lt2[0]}–${r.lt2[1]} W</div></div>
  ${r.a.weight?`<div class="kpi"><small>CP W/kg</small><div>${(r.m.cp/r.a.weight).toFixed(2)}</div></div>`:""}</div><p class="hint">${T("estNote")} R²=${r.m.r2.toFixed(3)}</p><h3>${T("zones")}</h3>`;
  r.zones.forEach((z,i)=>h+=`<div class="zone" style="background:${zc[i]}"><span>Z${i+1} ${Z[i]}</span><span>${z.hi?z.lo+"–"+z.hi:">"+z.lo} W</span></div>`);
  if(r.hrz){h+=`<h3>${T("hrAn")}</h3><p>${T("hrCp")}: <b>${r.hrCp} bpm</b> · ${T("eff")}: ${r.eff.join(" / ")} W/bpm</p>`;
   r.hrz.forEach((z,i)=>h+=`<div class="zone" style="background:${zc[i]}"><span>${T("rz")[i]}</span><span>${z.lo}–${z.hi} bpm</span></div>`);if(r.hrWarn)h+=`<p class="warn">⚠ HR&gt;HRmax</p>`}
  h+=`<h3>${T("curve")}</h3>`;o.innerHTML=h;o.appendChild(curveCanvas(r))}
 else{h=`<h2>${T("rrun")}</h2><div class="kpis"><div class="kpi"><small>LTHR (LT2)</small><div>${r.lthr} bpm</div></div><div class="kpi"><small>LT1</small><div>${r.lt1} bpm</div></div>
  ${r.cs?`<div class="kpi"><small>${T("cs")}</small><div>${C.pace(r.cs)}</div></div>`:""}</div><h3>${T("zones")}</h3>`;
  r.hrz.forEach((z,i)=>h+=`<div class="zone" style="background:${zc[i]}"><span>${T("rz")[i]}</span><span>${z.lo}–${z.hi} bpm${r.paces?" · "+r.paces[i][0]+" → "+r.paces[i][1]:""}</span></div>`);
  if(r.warn)h+=`<p class="warn">⚠ LTHR&gt;HRmax</p>`;o.innerHTML=h}
 const b=document.createElement("button");b.className="cta";b.textContent=T("pdf");b.onclick=()=>makePDF(r,lang,curveCanvas);o.appendChild(b)}
$("#calc").onclick=()=>{const r=compute();if(!r){alert(T("err"));return}last=r;render();$("#out").scrollIntoView({behavior:"smooth"})};
i18n();document.querySelectorAll(".runonly").forEach(e=>e.style.display="none");
