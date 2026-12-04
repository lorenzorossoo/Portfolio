// Formule
// CP 2 parametri lavoro-tempo: W = CP*t + W'  (Monod & Scherrer 1965; Jones et al. 2019, Med Sci Sports Exerc)
// Velocità critica: d = CS*t + D' (Hughson 1984; Jones & Vanhatalo 2017)
// Zone potenza: Coggan (% CP). Zone FC: Friel (% LTHR), 30' test (Friel, Triathlete's Training Bible)
const C={
 linreg(x,y){const n=x.length,mx=x.reduce((a,b)=>a+b)/n,my=y.reduce((a,b)=>a+b)/n;
  let sxy=0,sxx=0,syy=0;for(let i=0;i<n;i++){sxy+=(x[i]-mx)*(y[i]-my);sxx+=(x[i]-mx)**2;syy+=(y[i]-my)**2}
  const m=sxy/sxx,q=my-m*mx;return{m,q,r2:syy?(sxy*sxy)/(sxx*syy):1}},
 cp(tests){const t=tests.map(a=>a.t),w=tests.map(a=>a.p*a.t);const f=C.linreg(t,w);return{cp:f.m,wp:f.q,r2:f.r2}},
 power(m,t){return m.cp+m.wp/t},
 cycZones(cp){const L=[[0,.55],[.56,.75],[.76,.90],[.91,1.05],[1.06,1.20],[1.21,1.50],[1.51,null]];
  return L.map(([a,b])=>({lo:Math.round(cp*a),hi:b?Math.round(cp*b):null}))},
 hrZonesFromLthr(l){const L=[[.65,.84],[.85,.89],[.90,.94],[.95,.99],[1.00,1.06]];
  return L.map(([a,b])=>({lo:Math.round(l*a),hi:Math.round(l*b)}))},
 karvonen(max,rest,l){const R=max-rest;const L=[[.5,.6],[.6,.7],[.7,.8],[.8,.9],[.9,1]];return L.map(([a,b])=>({lo:Math.round(rest+R*a),hi:Math.round(rest+R*b)}))},
 hrAtT(tests,t){const x=tests.map(a=>Math.log(a.t)),y=tests.map(a=>a.hr);return C.linreg(x,y).m*Math.log(t)+C.linreg(x,y).q},
 pace(v){if(!v||v<=0)return"–";const s=1000/v;return Math.floor(s/60)+":"+String(Math.round(s%60)).padStart(2,"0")+"/km"}
};