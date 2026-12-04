let lang=localStorage.getItem("lang")||(navigator.language.startsWith("it")?"it":"en");
const $=s=>document.querySelector(s),T=k=>I18N[lang][k],cfg=CONFIG,n=id=>parseFloat($("#"+id).value)||0;
Object.entries(cfg.colors).forEach(([k,v])=>document.documentElement.style.setProperty("--"+k,v));
$("#brandName").textContent=cfg.brand;$("#date").valueAsDate=new Date();
let S=null,lastHR=null,lastHRt=0,demo=false,wake=null,actx=null,res=null,tmNow=null,tmName="";
const tmLog=s=>{const p=$("#tmLog");p.textContent+=new Date().toLocaleTimeString()+" "+s+"\n";p.scrollTop=p.scrollHeight};
function tmStateText(){if(!TM.ok&&!tmName)return"";return(TM.ok?"● "+T("connected"):"○ "+T("disc"))+" — "+tmName+(TM.ok?` · ${T("tmLimits")}: ${TM.speedR.min}–${TM.speedR.max} km/h, ${TM.incR.min}–${TM.incR.max}%`+(TM.rangeRead?"":" (default)"):"")}
function i18n(){document.documentElement.lang=lang;document.querySelectorAll("[data-i]").forEach(e=>e.textContent=T(e.dataset.i));
 $("#bConn").textContent=T("connect");$("#bTM").textContent=T("connTM");$("#bDemo").textContent=(demo?"✓ ":"")+T("demo");$("#bStart").textContent=T("start");$("#bStop").textContent=T("stop");$("#bEmerg").textContent=T("emerg");
 $("#siteLink").href=cfg.website;$("#siteLink").textContent=T("visit")+" "+cfg.websiteLabel;$("#tmState").textContent=tmStateText();
 document.querySelectorAll(".lang button").forEach(b=>b.classList.toggle("on",b.dataset.l===lang));if(!HR.supported())$("#bleState").textContent=T("noBLE");if(res)showRes()}
document.querySelectorAll(".lang button").forEach(b=>b.onclick=()=>{lang=b.dataset.l;localStorage.setItem("lang",lang);i18n()});
const onHR=b=>{lastHR=b;lastHRt=Date.now()};
$("#bConn").onclick=async()=>{if(!HR.supported()){alert(T("noBLE"));return}
 try{await HR.connect(onHR,(s,nm)=>{document.body.classList.toggle("connected",s=="on");$("#bleState").textContent=(s=="on"?"● "+T("connected"):"○ "+T("disc"))+" — "+(nm||"")})}catch(e){$("#bleState").textContent=String(e.message||e)}};
$("#bTM").onclick=async()=>{if(!TM.supported()){alert(T("noBLE"));return}
 try{await TM.connect(d=>{tmNow=d;tmNow.t=Date.now()},(s,nm)=>{tmName=nm||"";$("#tmState").textContent=tmStateText();if(s=="off"&&S&&S.ctl){S.ctl=false;S.lost=true;$("#tmBanner").textContent=T("tmLost");$("#tmBanner").hidden=false;$("#bEmerg").hidden=true;[0,400,800].forEach(t=>setTimeout(()=>beep(300,.3),t))}},tmLog)}catch(e){$("#tmState").textContent=String(e.message||e)}};
$("#bDemo").onclick=()=>{demo=!demo;i18n()};
function beep(f=880,d=.12){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.connect(g);g.connect(actx.destination);g.gain.value=.2;o.start();o.stop(actx.currentTime+d)}catch(e){}}
const demoHR=(ve,t)=>Math.round(62+(ve-6)*9.5-Math.max(0,ve-13.5)*3.2+Math.sin(t)*1.2);
function curHR(){const m=document.body.classList.contains("connected")?0:parseFloat($("#manualHR2").value||$("#manualHR").value);if(m)return m;if(demo)return demoHR(A.veq(S.v,S.g,S.g0),S.el);return lastHR&&Date.now()-lastHRt<6000?lastHR:null}
async function applyTargets(v,g){if(!S.ctl)return;if(S.sent.v!==v){S.sent.v=v;await TM.setSpeed(v)}if(S.sent.g!==g){S.sent.g=g;await TM.setIncline(g)}}
$("#bStart").onclick=async()=>{S={warm:n("warm")*60,wv:n("warmV"),sv:n("startV"),inc:n("inc"),mv:n("maxV"),sl:Math.max(20,n("stage")),g0:n("g0"),ig:n("incG"),rec:n("recV")||5,el:0,smp:[],v:n("warmV"),g:n("g0"),stage:-2,lastSec:-1,lastB:-1,ctl:false,lost:false,sent:{v:null,g:null},limit:false};
 if(!S.sv||!S.inc||!S.ig||S.mv<S.sv)return;
 const wantCtl=$("#auto").checked&&TM.ok;
 if(wantCtl){if(!confirm(T("preflight")))return;
  const r1=await TM.requestControl();
  if(r1!==1){alert(T("ctlFail"))}else{S.ctl=true;
   S.mv=Math.min(S.mv,TM.speedR.max);S.wv=TM.qSpeed(S.wv);S.g0=TM.qInc(S.g0);S.ig=Math.max(S.ig,TM.incR.inc);
   await TM.setIncline(S.g0);await TM.start();await new Promise(r=>setTimeout(r,1500));await TM.setSpeed(S.wv);S.sent={v:S.wv,g:S.g0}}}
 S.nv=Math.floor((S.mv-S.sv)/S.inc+1e-9)+1;S.t0=performance.now();
 $("#vSetup").hidden=true;$("#vRun").hidden=false;$("#bEmerg").hidden=!S.ctl;$("#tmBanner").hidden=!S.lost;
 try{wake=await navigator.wakeLock?.request("screen")}catch(e){}beep(660,.2);S.timer=setInterval(tick,250)};
function at(el){if(el<S.warm)return{v:S.wv,g:S.g0,stage:-1,ph:0,rem:S.warm-el,frac:el/S.warm};const e=el-S.warm,i=Math.floor(e/S.sl),rem=S.sl-(e-i*S.sl),frac=(e-i*S.sl)/S.sl;
 return i<S.nv?{v:S.sv+i*S.inc,g:S.g0,stage:i,ph:1,rem,frac,k:i+1}:{v:S.sv+(S.nv-1)*S.inc,g:S.g0+(i-S.nv+1)*S.ig,stage:i,ph:2,rem,frac,k:i-S.nv+1}}
function tick(){S.el=(performance.now()-S.t0)/1000;const c=at(S.el);
 if(S.ctl){if(c.ph==2&&c.g>TM.incR.max+1e-6){endTest("limit");return}c.v=TM.qSpeed(c.v);c.g=TM.qInc(c.g)}
 if(c.stage!==S.stage){if(S.stage!==-2)beep(988,.35);S.stage=c.stage;applyTargets(c.v,c.g)}
 const rb=Math.ceil(c.rem);if(c.rem<=3&&rb!==S.lastB){S.lastB=rb;beep(520,.08)}
 S.v=c.v;S.g=c.g;const sec=Math.floor(S.el);if(sec!==S.lastSec){S.lastSec=sec;S.smp.push({t:sec,v:c.v,g:c.g,stage:c.stage,hr:curHR()});drawLive()}
 const h=curHR();$("#phase").textContent=c.ph==0?T("warmup"):(c.ph==1?T("p1"):T("p2"))+" "+c.k;
 $("#lvSpeed").textContent=c.v.toFixed(1);$("#lvGrade").textContent=c.g.toFixed(1);$("#lvHR").textContent=h?Math.round(h):"–";
 $("#lvPace").textContent=T("pace")+" "+A.pace(c.v)+" /km";$("#lvTime").textContent=T("time")+" "+Math.floor(S.el/60)+":"+String(sec%60).padStart(2,"0");
 $("#lvTM").textContent=S.ctl&&tmNow&&Date.now()-tmNow.t<4000?`${T("tmNow")}: ${(tmNow.speed??0).toFixed(1)} km/h · ${(tmNow.incl??0).toFixed(1)}%`:"";
 $("#bar").style.width=(c.frac*100)+"%";$("#lvNext").textContent=Math.ceil(c.rem)+" s";$("#lvWarn").textContent=h?"":T("noHR")}
function drawLive(){const c=$("#live"),x=c.getContext("2d");x.clearRect(0,0,1000,300);const pts=S.smp.filter(s=>s.hr);if(pts.length<2)return;
 const tmax=Math.max(60,S.el),hs=pts.map(p=>p.hr),lo=Math.min(...hs)-5,hi=Math.max(...hs)+5;
 x.strokeStyle=cfg.colors.wine;x.lineWidth=3;x.beginPath();pts.forEach((p,i)=>{const X=p.t/tmax*980+10,Y=285-(p.hr-lo)/(hi-lo)*270;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()}
async function endTest(reason){if(S.ended)return;S.ended=true;clearInterval(S.timer);try{wake&&wake.release()}catch(e){}beep(440,.5);
 const wasCtl=S.ctl;
 if(wasCtl){if(reason=="emergency"){await TM.stop()}else{await TM.setSpeed(S.rec);await TM.setIncline(0)}}
 const st=[];for(let i=0;;i++){const sm=S.smp.filter(s=>s.stage===i);if(!sm.length||sm.length<S.sl*.8)break;
  const w=Math.min(20,Math.round(S.sl/2)),last=sm.slice(-w).filter(s=>s.hr);
  if(last.length>=w*.6)st.push({v:A.veq(sm[0].v,sm[0].g,S.g0),hr:last.reduce((a,b)=>a+b.hr,0)/last.length,sv:sm[0].v,g:sm[0].g})}
 res={a:A.analyse(st),st,g0:S.g0,maxTV:S.mv,dur:Math.round(S.el),ctl:wasCtl,reason,
  proto:{w:S.warm/60,s:S.sl,a:S.sv,b:S.mv,i:S.inc,g:S.g0,p:S.ig},
  ath:{name:$("#name").value||"—",date:$("#date").value,weight:n("weight"),hrmax:n("hrmax"),notes:$("#notes").value.trim()}};
 $("#vRun").hidden=true;$("#vRes").hidden=false;
 const rb=$("#recBanner");rb.hidden=!(wasCtl&&reason!="emergency");rb.innerHTML=`${T("recNote")} <button class="cta danger" id="bStopTM" style="margin:10px 0 0">${T("stopTM")}</button>`;
 const sb=$("#bStopTM");if(sb)sb.onclick=async()=>{await TM.stop();rb.hidden=true};
 showRes()}
$("#bStop").onclick=()=>endTest("user");$("#bEmerg").onclick=()=>endTest("emergency");
function protoText(r,lang){const p=r.proto,f=x=>String(x).replace(".",lang=="it"?",":".");return I18N[lang].protoTxt.replace("%w",f(p.w)).replace("%s",p.s).replace("%a",f(p.a)).replace("%b",f(p.b)).replace("%i",f(p.i)).replace("%g",f(p.g)).replace("%p",f(p.p))}
function chart(r,w=1400,h=560){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d"),col=cfg.colors,a=r.a;x.fillStyle="#fff";x.fillRect(0,0,w,h);
 const L=95,Rr=w-40,top=40,B=h-70,vs=r.st.map(s=>s.v),hs=r.st.map(s=>s.hr),v0=Math.min(...vs)-.3,v1=Math.max(...vs)+.3,h0=Math.floor((Math.min(...hs)-5)/10)*10,h1=Math.ceil((Math.max(...hs)+5)/10)*10;
 const X=v=>L+(v-v0)/(v1-v0)*(Rr-L),Y=p=>B-(p-h0)/(h1-h0)*(B-top),curve=()=>{x.beginPath();for(let i=0;i<=200;i++){const v=a.x0+(a.x1-a.x0)*i/200;i?x.lineTo(X(v),Y(a.f(v))):x.moveTo(X(v),Y(a.f(v)))}};
 x.font="22px system-ui,sans-serif";x.fillStyle="#7a6a6a";x.strokeStyle="#eee";x.lineWidth=1;x.textBaseline="middle";
 for(let p=h0;p<=h1;p+=10){x.beginPath();x.moveTo(L,Y(p));x.lineTo(Rr,Y(p));x.stroke();x.textAlign="right";x.fillText(p,L-12,Y(p))}
 for(let v=Math.ceil(v0);v<=v1;v++){x.textAlign="center";x.fillText(v+"",X(v),B+28)}x.textAlign="left";x.fillText("bpm",20,top-18);x.textAlign="right";x.fillText("km/h eq.",Rr,B+55);
 if(r.maxTV&&r.maxTV>v0&&r.maxTV<v1){x.setLineDash([4,6]);x.strokeStyle="#bbb";x.beginPath();x.moveTo(X(r.maxTV),top);x.lineTo(X(r.maxTV),B);x.stroke();x.setLineDash([]);x.textAlign="left";x.fillStyle="#999";x.font="18px system-ui,sans-serif";x.fillText("max "+r.maxTV+" km/h",X(r.maxTV)+6,B-12)}
 const g=x.createLinearGradient(0,top,0,B);g.addColorStop(0,col.wine+"55");g.addColorStop(1,col.wine+"05");curve();x.lineTo(X(a.x1),B);x.lineTo(X(a.x0),B);x.closePath();x.fillStyle=g;x.fill();
 x.strokeStyle=col.wine;x.lineWidth=6;x.lineJoin="round";curve();x.stroke();
 x.setLineDash([10,8]);x.strokeStyle=col.coral;x.lineWidth=3;x.beginPath();x.moveTo(X(a.hrdpV),B);x.lineTo(X(a.hrdpV),Y(a.lthr));x.lineTo(L,Y(a.lthr));x.stroke();x.setLineDash([]);
 r.st.forEach(s=>{x.fillStyle="#fff";x.strokeStyle=col.dark;x.lineWidth=4;x.beginPath();x.arc(X(s.v),Y(s.hr),8,0,7);x.fill();x.stroke()});
 x.fillStyle=col.coral;x.beginPath();x.arc(X(a.hrdpV),Y(a.lthr),14,0,7);x.fill();
 const tx="LT2  "+a.hrdpV.toFixed(1)+" km/h eq.  ·  "+a.lthr+" bpm";x.font="bold 26px system-ui,sans-serif";const tw=x.measureText(tx).width+36;
 x.fillStyle=col.coral;x.beginPath();x.roundRect?x.roundRect(L+24,top+10,tw,46,23):x.rect(L+24,top+10,tw,46);x.fill();x.fillStyle="#fff";x.textAlign="left";x.fillText(tx,L+42,top+34);return c}
function zonePaces(r){const a=r.a;return A.zones(a.lthr).map((q,i)=>{const lo=a.vAtX(q.lo),hi=a.vAtX(q.hi),t=(o)=>(o.ext?"~":"")+A.pace(o.v);
 let p=i==0?">"+t(hi):i==4?"<"+t(lo):t(lo)+" → "+t(hi);return{...q,pace:p}})}
function build(r){const a=r.a,lt1=Math.round(a.lthr*cfg.runLt1Pct);return{lt1,vlt1:a.vAt(lt1),zs:zonePaces(r)}}
function showRes(){const r=res,o=$("#out");if(!r.a){o.innerHTML=`<h2>${T("results")}</h2><p class="warn">${T("few")}</p><button class="cta" id="bAgain">${T("again")}</button>`;$("#bAgain").onclick=()=>location.reload();return}
 const b=build(r),a=r.a;r.b=b;const zc=cfg.zoneColors,at=r.ath,mm=Math.floor(r.dur/60)+"′"+String(r.dur%60).padStart(2,"0")+"″";
 let h=`<h2>${T("rep")}</h2><h3>${at.name}</h3><div class="det"><div class="row"><div><small>${T("date")}</small><b>${at.date||"–"}</b></div><div><small>${T("weight")}</small><b>${at.weight||"–"}</b></div>
 <div><small>HR max</small><b>${at.hrmax||"–"}</b></div><div><small>${T("dur")}</small><b>${mm}</b></div><div><small>${T("steps")}</small><b>${r.st.length}</b></div></div>
 <p><b>${T("proto")}:</b> ${protoText(r,lang)}</p>${r.reason=="limit"?`<p><b>${T("limitEnd")}</b></p>`:""}${at.notes?`<p><b>${T("noteT")}:</b> ${at.notes.replace(/</g,"&lt;")}</p>`:""}</div>
 <h3>${T("results")}</h3><div class="glass"><div class="g lt1"><small>${T("lt1")}</small><div>${b.lt1} <span style="font-size:1rem">bpm</span></div><span>${b.vlt1?b.vlt1.toFixed(1)+" km/h eq. · "+A.pace(b.vlt1)+" /km":""}</span></div>
 <div class="g lt2"><small>${T("lt2")}</small><div>${a.lthr} <span style="font-size:1rem">bpm</span></div><span>${a.hrdpV.toFixed(1)} km/h eq. · ${A.pace(a.hrdpV)} /km</span></div></div>
 <div class="kpis"><div class="kpi"><small>${T("vmax")}</small><div>${a.vMax.toFixed(1)} km/h eq.</div></div><div class="kpi"><small>${T("hrobs")}</small><div>${Math.round(a.hrMaxObs)} bpm</div></div></div>`;
 if(!a.reliable)h+=`<p class="warn">⚠ ${T("unrel")}</p>`;h+=`<h3>${T("chart")}</h3><div id="ch"></div><h3>${T("zones")}</h3><p class="hint">${T("eqn").replace("%g",r.g0)}</p>`;
 b.zs.forEach((q,i)=>h+=`<div class="zone" style="background:linear-gradient(90deg,${zc[i]},${zc[i]}22)"><span>${T("z")[i]}</span><span>${q.lo}–${q.hi} bpm</span><span>${q.pace} /km</span></div>`);
 h+=`<p class="hint">${T("extNote")}</p><button class="cta" id="bPdf" style="margin-top:14px">${T("pdf")}</button><button class="cta alt" id="bAgain">${T("again")}</button>`;o.innerHTML=h;
 $("#ch").appendChild(chart(r));$("#bPdf").onclick=()=>makePDF(r,lang,chart,protoText);$("#bAgain").onclick=()=>location.reload()}
i18n();