function makePDF(r,lang,curveCanvas){
 const {jsPDF}=window.jspdf,d=new jsPDF({unit:"mm",format:"a4"}),cfg=CONFIG,T=k=>I18N[lang][k];
 const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),W=210;let y;
 d.setFillColor(...rgb(cfg.colors.dark));d.rect(0,0,W,38,"F");d.setFillColor(...rgb(cfg.colors.wine));d.triangle(W*.55,0,W,0,W,38,"F");
 d.addImage(window.LOGO_DATA,"JPEG",12,6,26,26);
 d.setTextColor(255);d.setFont("helvetica","bold");d.setFontSize(20);d.text(cfg.brand,44,18);
 d.setFontSize(10);d.setFont("helvetica","normal");d.text(r.type=="cyc"?T("rcyc"):T("rrun"),44,26);
 d.setTextColor(...rgb(cfg.colors.coral));d.text(cfg.websiteLabel,W-12,14,{align:"right"});
 d.setTextColor(...rgb(cfg.colors.dark));d.setFont("helvetica","bold");d.setFontSize(16);d.text(r.a.name,12,50);
 d.setFont("helvetica","normal");d.setFontSize(9);d.setTextColor(110);
 d.text([r.a.date,r.a.weight?r.a.weight+" kg":"",r.a.hrmax?"HRmax "+r.a.hrmax:""].filter(Boolean).join("  ·  "),12,56);
 const card=(x,w,label,val,col)=>{d.setFillColor(...rgb(col));d.roundedRect(x,62,w,22,3,3,"F");d.setTextColor(255);d.setFontSize(8);d.text(label,x+4,69);d.setFont("helvetica","bold");d.setFontSize(14);d.text(val,x+4,79);d.setFont("helvetica","normal")};
 const zc=cfg.zoneColors,wine=cfg.colors.wine,dk=cfg.colors.dark;
 const zoneRows=(rows,y0)=>{rows.forEach((z,i)=>{d.setFillColor(...rgb(zc[i]));d.roundedRect(12,y0,W-24,9,2,2,"F");d.setTextColor(255);d.setFont("helvetica","bold");d.setFontSize(10);d.text(z[0],16,y0+6);d.text(z[1],W-16,y0+6,{align:"right"});y0+=11});return y0};
 const head=(t,y0)=>{d.setTextColor(...rgb(wine));d.setFont("helvetica","bold");d.setFontSize(12);d.text(t,12,y0);return y0+5};
 if(r.type=="cyc"){
  const w=(W-24-12)/4;card(12,w,"CP",Math.round(r.m.cp)+" W",wine);card(12+w+4,w,"W′",(r.m.wp/1000).toFixed(1)+" kJ",dk);
  card(12+2*(w+4),w,"LT1 (est.)",r.lt1[0]+"–"+r.lt1[1]+" W",zc[1]);card(12+3*(w+4),w,"LT2 (est.)",r.lt2[0]+"–"+r.lt2[1]+" W",zc[4]);
  y=head(T("zones")+" · Coggan (% CP)",94);const Z=T("z");
  y=zoneRows(r.zones.map((z,i)=>["Z"+(i+1)+"  "+Z[i],(z.hi?z.lo+" – "+z.hi:"> "+z.lo)+" W"]),y);
  if(r.hrz){y=head(T("hrAn")+" · "+T("hrCp")+": "+r.hrCp+" bpm",y+2);y=zoneRows(r.hrz.map((z,i)=>[T("rz")[i],z.lo+" – "+z.hi+" bpm"]),y)}
  else y+=2;
  const img=curveCanvas(r).toDataURL("image/png");const h=Math.min(60,297-y-52);y=head(T("curve"),y+2);d.addImage(img,"PNG",12,y,W-24,(W-24)*520/1200>h?h:(W-24)*520/1200);
  y=Math.min(y+(W-24)*520/1200,297-48)+6;
  d.setFillColor(250,244,239);d.roundedRect(12,y,W-24,26,3,3,"F");d.setTextColor(...rgb(wine));d.setFont("helvetica","bold");d.setFontSize(9);d.text(T("what"),16,y+6);
  d.setFont("helvetica","normal");d.setTextColor(60);d.setFontSize(8);d.text(d.splitTextToSize("CP: "+T("cpExp")+"  W′: "+T("wpExp")+"  "+T("estNote"),W-32),16,y+11);
 }else{
  const w=(W-24-8)/3;card(12,w,"LTHR (LT2)",r.lthr+" bpm",wine);card(12+w+4,w,"LT1 (est.)",r.lt1+" bpm",zc[1]);
  card(12+2*(w+4),w,T("cs"),r.cs?C.pace(r.cs):"–",dk);
  y=head(T("zones")+" · Friel (% LTHR)",94);
  y=zoneRows(r.hrz.map((z,i)=>[T("rz")[i],z.lo+" – "+z.hi+" bpm"+(r.paces?"   |   "+r.paces[i][0]+" → "+r.paces[i][1]:"")]),y);
  if(r.kar){y=head(T("hrr"),y+4);y=zoneRows(r.kar.map((z,i)=>[T("rz")[i],z.lo+" – "+z.hi+" bpm"]),y)}
  d.setTextColor(60);d.setFont("helvetica","normal");d.setFontSize(8);d.text(d.splitTextToSize(T("runExp"),W-24),12,y+8);
 }
 d.setFillColor(...rgb(dk));d.rect(0,285,W,12,"F");d.setTextColor(255);d.setFontSize(9);
 d.textWithLink(T("visit")+" "+cfg.websiteLabel,W/2,292,{url:cfg.website,align:"center"});
 d.save(`${cfg.brand.replace(/ /g,"_")}_${r.type}_${(r.a.name||"atleta").replace(/ /g,"_")}.pdf`)}