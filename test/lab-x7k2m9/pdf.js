function makePDF(r,lang,chart,protoText){
 const {jsPDF}=window.jspdf,d=new jsPDF({unit:"mm",format:"a4"}),cfg=CONFIG,T=k=>{const v=I18N[lang][k];return typeof v=="string"?v.replace(/[′’]/g,"'").replace(/→/g,"-"):v};
 const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),W=210,zc=cfg.zoneColors,wine=cfg.colors.wine,dk=cfg.colors.dark,co=cfg.colors.coral,a=r.a,b=r.b;
 const mix=(c1,c2,t)=>c1.map((v,i)=>Math.round(v+(c2[i]-v)*t));const alpha=o=>d.setGState(new d.GState({opacity:o}));
 const header=(h,big)=>{const N=120,A1=rgb(dk),A2=rgb(wine),A3=[176,70,70];
  for(let i=0;i<N;i++){const t=i/(N-1),c=t<.65?mix(A1,A2,t/.65):mix(A2,A3,(t-.65)/.35);d.setFillColor(...c);d.rect(i*W/N,0,W/N+.3,h,"F")}
  d.setFillColor(...rgb(co));d.rect(0,h,W,1.2,"F");
  d.addImage(window.LOGO_DATA,"JPEG",12,big?7:5,big?30:14,big?30:14);const x0=big?48:30;
  d.setTextColor(255);d.setFont("times","bold");d.setFontSize(big?26:15);d.text(cfg.brand,x0,big?19:13);
  if(big){d.setFont("helvetica","normal");d.setFontSize(8.5);d.setTextColor(...rgb("#f6c9bf"));d.text((lang=="it"?cfg.tagline:cfg.taglineEn).toUpperCase(),x0,25);
   d.setTextColor(255);d.setFont("times","italic");d.setFontSize(13);d.text(T("rep"),x0,34)}};
 const footer=()=>{d.setFillColor(...rgb(dk));d.rect(0,285,W,12,"F");d.setTextColor(255);d.setFont("helvetica","normal");d.setFontSize(9);d.textWithLink(T("visit")+" "+cfg.websiteLabel,W/2,292,{url:cfg.website,align:"center"})};
 const sec=(t,y)=>{d.setTextColor(...rgb(wine));d.setFont("times","bold");d.setFontSize(14);d.text(t,12,y)};
 const glass=(x,y,w,h,col,tcol,label,val,sub)=>{alpha(.16);d.setFillColor(...rgb(col));d.roundedRect(x,y,w,h,4,4,"F");alpha(1);d.setDrawColor(...rgb(col));d.setLineWidth(.6);d.roundedRect(x,y,w,h,4,4,"S");
  d.setTextColor(...rgb(tcol));d.setFont("helvetica","bold");d.setFontSize(7.5);d.text(label,x+5,y+7);d.setFont("times","bold");d.setFontSize(22);d.text(val,x+5,y+18);d.setFont("helvetica","normal");d.setFontSize(8.5);d.text(sub,x+5,y+24)};
 const mini=(x,y,w,l,v)=>{d.setFillColor(...rgb(dk));d.roundedRect(x,y,w,15,3,3,"F");d.setTextColor(...rgb(co));d.setFont("helvetica","normal");d.setFontSize(7.5);d.text(l,x+4,y+5.5);d.setTextColor(255);d.setFont("helvetica","bold");d.setFontSize(11);d.text(v,x+4,y+12)};
 // PAGINA 1: dettagli -> risultati -> grafico
 header(44,true);
 d.setTextColor(...rgb(dk));d.setFont("times","bold");d.setFontSize(18);d.text(r.ath.name,12,56);
 d.setFont("helvetica","normal");d.setFontSize(9);d.setTextColor(110);d.text(r.ath.date||"",12,61.5);
 sec(T("data"),72);
 const items=[[T("date"),r.ath.date||"-"],[T("weight"),r.ath.weight?r.ath.weight+" kg":"-"],["HR max",r.ath.hrmax?r.ath.hrmax+" bpm":"-"],[T("dur"),Math.floor(r.dur/60)+"'"+String(r.dur%60).padStart(2,"0")+'"'],[T("steps"),String(r.st.length)]];
 const noteLines=r.ath.notes?d.splitTextToSize(r.ath.notes,W-34).slice(0,5):[];const ph=28+(noteLines.length?9+noteLines.length*4.2:0);
 d.setFillColor(250,244,239);d.roundedRect(12,76,W-24,ph,4,4,"F");const cw=(W-24)/5;
 items.forEach((it,i)=>{d.setTextColor(...rgb(co));d.setFont("helvetica","bold");d.setFontSize(7.5);d.text(it[0].toUpperCase(),17+i*cw,83);d.setTextColor(...rgb(dk));d.setFontSize(11);d.text(it[1],17+i*cw,89)});
 d.setTextColor(...rgb(wine));d.setFont("helvetica","bold");d.setFontSize(7.5);d.text(T("proto").toUpperCase(),17,97);d.setTextColor(70);d.setFont("helvetica","normal");d.setFontSize(9);d.text(protoText(r,lang).replace(/→/g,"-"),17,102.5);
 if(noteLines.length){d.setTextColor(...rgb(wine));d.setFont("helvetica","bold");d.setFontSize(7.5);d.text(T("noteT").toUpperCase(),17,110);d.setTextColor(70);d.setFont("helvetica","normal");d.setFontSize(9);d.text(noteLines,17,115,{lineHeightFactor:1.3})}
 let y=76+ph+10;sec(T("results"),y);y+=4;const gw=(W-24-5)/2;
 glass(12,y,gw,28,"#2f9e72","#1f6b4d",T("lt1").toUpperCase(),b.lt1+" bpm",b.vlt1?b.vlt1.toFixed(1)+" km/h eq.  |  "+A.pace(b.vlt1)+" /km":"");
 glass(12+gw+5,y,gw,28,"#e8862f","#a4510c",T("lt2").toUpperCase(),a.lthr+" bpm",a.hrdpV.toFixed(1)+" km/h eq.  |  "+A.pace(a.hrdpV)+" /km");
 y+=32;mini(12,y,gw,T("vmax"),a.vMax.toFixed(1)+" km/h eq.");mini(12+gw+5,y,gw,T("hrobs"),Math.round(a.hrMaxObs)+" bpm");
 y+=25;sec(T("chart"),y);const ih=Math.min((W-24)*560/1400,285-(y+4)-6);
 d.addImage(chart(r,1400,560).toDataURL("image/png"),"PNG",12,y+3,ih*1400/560,ih);footer();
 // PAGINA 2
 d.addPage();header(24,false);y=36;sec(T("zones"),y);d.setFont("helvetica","normal");d.setFontSize(8);d.setTextColor(110);d.text(T("eqn").replace("%g",r.g0),W-12,y,{align:"right"});y+=5;
 b.zs.forEach((q,i)=>{const N=60,c0=rgb(zc[i]);for(let k=0;k<N;k++){const c=mix(c0,[255,255,255],.82*k/N);d.setFillColor(...c);d.rect(12+k*(W-24)/N,y,(W-24)/N+.2,10,"F")}
  d.setFillColor(...c0);d.roundedRect(12,y,3,10,1,1,"F");
  d.setTextColor(...rgb(dk));d.setFont("helvetica","bold");d.setFontSize(10.5);d.text(T("z")[i],19,y+6.6);d.text(q.lo+" - "+q.hi+" bpm",W-72,y+6.6,{align:"right"});d.text(q.pace.replace(/→/g,"-")+" /km",W-15,y+6.6,{align:"right"});y+=12});
 d.setTextColor(110);d.setFont("helvetica","italic");d.setFontSize(7.5);d.text(T("extNote"),12,y+1);y+=7;
 d.setFillColor(250,244,239);d.roundedRect(12,y,W-24,32,4,4,"F");d.setTextColor(...rgb(wine));d.setFont("times","bold");d.setFontSize(12);d.text(T("what"),17,y+8);
 d.setTextColor(70);d.setFont("helvetica","normal");d.setFontSize(8.5);d.text(d.splitTextToSize(T("exp"),W-34),17,y+14,{lineHeightFactor:1.3});y+=40;
 sec(T("stepTbl"),y);y+=4;const cols=[12,38,78,110,142,172],hd=[T("cStep"),T("cSpeed"),T("cGrade"),T("cEq"),T("cHR")];
 d.setFillColor(...rgb(dk));d.rect(12,y,W-24,6,"F");d.setTextColor(255);d.setFont("helvetica","bold");d.setFontSize(8);hd.forEach((t,i)=>d.text(t,cols[i]+3,y+4.2));y+=6;
 const maxR=Math.floor((281-y)/5);r.st.slice(0,maxR).forEach((s,i)=>{if(i%2==0){d.setFillColor(250,244,239);d.rect(12,y,W-24,5,"F")}
  d.setTextColor(...rgb(dk));d.setFont("helvetica","normal");d.setFontSize(8);[String(i+1),s.sv.toFixed(1),s.g.toFixed(1),s.v.toFixed(1),String(Math.round(s.hr))].forEach((t,k)=>d.text(t,cols[k]+3,y+3.7));y+=5});
 footer();
 d.save(`${cfg.brand.replace(/ /g,"_")}_treadmill_${(r.ath.name||"atleta").replace(/ /g,"_")}.pdf`)}