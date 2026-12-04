// Dmax sulla FC (HRDP): Cheng et al. 1992; Kara et al. 1996. Polinomio di 3° grado.
// Costo energetico vs pendenza: Minetti et al. 2002, J Appl Physiol 93:1039
const A={
 cost(g){const i=g/100;return 155.4*i**5-30.4*i**4-43.3*i**3+46.3*i**2+19.5*i+3.6},
 veq(v,g,g0){return v*A.cost(g)/A.cost(g0)},
 solve(M,v){const n=v.length;for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(M[k][i])>Math.abs(M[p][i]))p=k;[M[i],M[p]]=[M[p],M[i]];[v[i],v[p]]=[v[p],v[i]];
  for(let k=i+1;k<n;k++){const f=M[k][i]/M[i][i];for(let j=i;j<n;j++)M[k][j]-=f*M[i][j];v[k]-=f*v[i]}}
  const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=v[i];for(let j=i+1;j<n;j++)s-=M[i][j]*x[j];x[i]=s/M[i][i]}return x},
 polyfit(xs,ys,deg){const m=xs.reduce((a,b)=>a+b)/xs.length,sc=(Math.max(...xs)-Math.min(...xs))||1,u=xs.map(x=>(x-m)/sc);
  const M=[],v=[];for(let i=0;i<=deg;i++){M.push([]);let b=0;for(let k=0;k<u.length;k++)b+=ys[k]*u[k]**i;v.push(b);
   for(let j=0;j<=deg;j++)M[i].push(u.reduce((s,x)=>s+x**(i+j),0))}
  const c=A.solve(M,v);return x=>{const t=(x-m)/sc;return c.reduce((s,ci,i)=>s+ci*t**i,0)}},
 analyse(st){if(st.length<5)return null;const xs=st.map(s=>s.v),ys=st.map(s=>s.hr),f=A.polyfit(xs,ys,3);
  const x0=xs[0],x1=xs[xs.length-1],y0=f(x0),y1=f(x1),N=400,sl=(y1-y0)/(x1-x0);let best=-1,bx=x0;
  for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N,d=Math.abs(sl*(x-x0)-(f(x)-y0))/Math.sqrt(sl*sl+1);if(d>best){best=d;bx=x}}
  const edge=(bx-x0)/(x1-x0),my=ys.reduce((a,b)=>a+b)/ys.length,sse=ys.reduce((s,y,i)=>s+(y-f(xs[i]))**2,0),sst=ys.reduce((s,y)=>s+(y-my)**2,0);
  const vAt=h=>{if(h<f(x0)||h>f(x1))return null;for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N;if(f(x)>=h)return x}return null};
  const vAtX=h=>{const v=vAt(h);if(v!==null)return{v,ext:false};
   if(h<f(x0)){const s=Math.max(2,(f(x0+.3)-f(x0))/.3);return{v:Math.max(3,x0+(h-f(x0))/s),ext:true}}
   const s=Math.max(2,(f(x1)-f(x1-.3))/.3);return{v:x1+(h-f(x1))/s,ext:true}};
  return{f,x0,x1,hrdpV:bx,lthr:Math.round(f(bx)),dist:best,r2:1-sse/sst,reliable:edge>.2&&edge<.95&&best>.4,vAt,vAtX,hrMaxObs:Math.max(...ys),vMax:x1}},
 zones(l){return [[.65,.84],[.85,.89],[.90,.94],[.95,.99],[1.00,1.06]].map(([a,b])=>({lo:Math.round(l*a),hi:Math.round(l*b)}))},
 pace(v){if(!v||v<=0)return"–";const s=3600/v;return Math.floor(s/60)+":"+String(Math.round(s%60)).padStart(2,"0")}
};if(typeof module!=="undefined")module.exports=A;