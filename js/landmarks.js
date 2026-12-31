/* Citadel tower and Werner Academy exteriors, drawn from the reference pictures */
window.LVLand=(()=>{
const STONE=.03,ROOF=.12,WOOD=.2,FLAT=.3,GLOW=1;
/* every range drawn here gets the game's stone / roof / wood surface shading and upright texture coordinates */
function range(m,fn){const b=m.p.length/3;fn();const r=[b,m.p.length/3-b];(m.hr=m.hr||[]).push(r);(m.uvr=m.uvr||[]).push(r)}

function tower(m,S,y0,ang,night){range(m,()=>{
 m.set(S.x,y0,S.z,ang);
 const dark=[.19,.195,.21],bronze=[.33,.29,.24],line=[.09,.09,.1],pale=[.66,.66,.62],gold=[.82,.62,.24],steel=[.45,.5,.58],
  core=night?[.32,1,.74]:[.22,.78,.58],core2=night?[.1,.55,.42]:[.1,.45,.34],white=night?[.93,.96,.9]:[.82,.84,.8],warm=night?[1,.82,.48]:[.75,.68,.5];
 const q=(a,b,c,d,col,em)=>m.quad(a,b,c,d,col,em);
 const H=70,zf=y=>5-.8*y/H,zb=y=>-9+.8*y/H,xo=y=>15-1.2*y/H;
 m.box(0,-6,0,44,6.1,30,line);
 /* the two slabs */
 for(const s of[-1,1]){const col=s<0?dark:bronze,em=s<0?FLAT:WOOD,i=1.8*s;
  const f0=[i,0,zf(0)],f1=[s*xo(0),0,zf(0)],f2=[s*xo(H),H,zf(H)],f3=[i,H,zf(H)],b0=[i,0,zb(0)],b1=[s*xo(0),0,zb(0)],b2=[s*xo(H),H,zb(H)],b3=[i,H,zb(H)];
  q(f0,f1,f2,f3,col,em);q(b1,b0,b3,b2,col,em);q(f1,b1,b2,f2,col.map(v=>v*.85),em);q(b0,f0,f3,b3,col.map(v=>v*.7),em);q(f3,f2,b2,b3,line,FLAT);
  /* pale coping on top */
  const x0=i,x1=s*xo(H);m.box((x0+x1)/2,H,(zf(H)+zb(H))/2,Math.abs(x1-x0)+.5,.9,zf(H)-zb(H)+.5,pale,FLAT);
  /* courses on every face, and rows of carved marks on the bronze slab */
  for(let y=19;y<H-1;y+=6.3){const z=zf(y)+.05;q([i,y,z],[s*xo(y),y,z],[s*xo(y),y+.16,z-.002],[i,y+.16,z-.002],line,FLAT);
   const Z=zb(y)-.05;q([s*xo(y),y,Z],[i,y,Z],[i,y+.16,Z],[s*xo(y),y+.16,Z],line,FLAT);
   const X=s*(xo(y)+.05);q([X,y,zf(y)],[X,y,zb(y)],[X,y+.16,zb(y)],[X,y+.16,zf(y)],line,FLAT)}
  if(s>0)for(let r=0,y=17;y<H-3;y+=1.25,r++)for(let k=0,x=3.1;x<xo(y)-1.1;k++){const w=.2+((r*7+k*13)%5)*.14,z=zf(y)+.07;
   if((r*11+k*5)%7)q([x,y,z],[x+w,y,z],[x+w,y+.42,z-.004],[x,y+.42,z-.004],[.47,.41,.31],FLAT);x+=w+.3}
  /* lit inner edge */
  q([i-s*.02,12,zf(12)+.06],[i+s*.3,12,zf(12)+.06],[i+s*.3,49,zf(49)+.06],[i-s*.02,49,zf(49)+.06],core2,GLOW)}
 /* the core between them */
 m.box(0,0,-3.5,3.7,66,11,line,FLAT);
 const panel=(x0,x1,ya,yb,z,col,em)=>q([x0,ya,z],[x1,ya,z],[x1,yb,z],[x0,yb,z],col,em);
 panel(-.55,.55,10,49,2.08,core,GLOW);
 for(const s of[-1,1]){panel(s*.95,s*1.3,13,47,2.1,core2,GLOW);m.box(s*1.62,6,2.2,.26,45,.5,gold,FLAT);
  for(let y=16;y<45;y+=2.3)panel(s*.6,s*.9,y,y+1.3,2.12,core,GLOW)}
 for(let y=15;y<48;y+=4.6){m.box(0,y,2.3,3.3,.32,.45,gold,FLAT);m.box(0,y+.5,2.3,1.7,.18,.45,line,FLAT)}
 m.box(0,39,2.45,.5,6,.5,gold,FLAT);m.box(0,42.6,2.45,2.4,.5,.5,gold,FLAT);
 panel(-1.2,1.2,7,12,2.45,white,GLOW);m.box(0,6.2,2.4,3.5,.8,.9,gold,FLAT);
 panel(-.45,.45,12,48,-9.05,core2,GLOW);for(let y=15;y<48;y+=4.6)m.box(0,y,-9.15,3.3,.32,.3,gold,FLAT);
 /* medallion */
 const CY=55,Z=zf(CY)+.12,disc=(r,z,col,em,n=40)=>{for(let k=0;k<n;k++){const a=k/n*Math.PI*2,b=(k+1)/n*Math.PI*2;m.tri([0,CY,z],[Math.cos(a)*r,CY+Math.sin(a)*r,z],[Math.cos(b)*r,CY+Math.sin(b)*r,z],col,em)}},
  ring=(r0,r1,z0,z1,col,em,n=40)=>{for(let k=0;k<n;k++){const a=k/n*Math.PI*2,b=(k+1)/n*Math.PI*2,p=(r,t,z)=>[Math.cos(t)*r,CY+Math.sin(t)*r,z];
   q(p(r0,a,z1),p(r1,a,z1),p(r1,b,z1),p(r0,b,z1),col,em);q(p(r1,a,z0),p(r1,a,z1),p(r1,b,z1),p(r1,b,z0),col.map(v=>v*.6),em);q(p(r0,a,z0),p(r0,a,z1),p(r0,b,z1),p(r0,b,z0),col.map(v=>v*.6),em)}};
 disc(6.3,Z,line,FLAT);ring(6.3,6.8,Z-.1,Z+.5,dark,FLAT);ring(3.5,4.6,Z,Z+1,gold,FLAT);ring(4.65,4.95,Z,Z+.4,[.5,.36,.14],FLAT);
 disc(3.5,Z+.3,core2,GLOW);ring(2.2,2.55,Z+.3,Z+.75,gold,FLAT);disc(2.2,Z+.45,core,GLOW);disc(.95,Z+.65,white,GLOW);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;m.box(Math.cos(a)*4.05,CY+Math.sin(a)*4.05-.25,Z+1.05,.5,.5,.3,k%3?[.55,.4,.15]:warm,k%3?FLAT:GLOW)}
 m.box(0,61.6,zf(63)+.2,1.7,6,.9,pale,FLAT);m.box(0,63,zf(63)+.75,.4,3.4,.15,line,FLAT);m.box(0,67.4,zf(67)+.2,2.3,.6,1.1,gold,FLAT);
 m.box(0,47.8,zf(48)-.1,2.6,.9,.9,gold,FLAT);m.box(0,45.9,zf(46)-.3,1.5,1.9,.7,gold,FLAT);
 /* flared wings at the foot of each slab */
 const top=[[1.85,4.85],[14.8,4.85],[14.8,-8.85],[1.85,-8.85]],bot=[[6,18],[29,15.5],[29,-19],[6,-21]],N=10,HT=16,prof=t=>1.3+(HT-1.3)*Math.pow(1-t,2.3);
 for(const s of[-1,1]){const P=(i,t)=>[s*(top[i][0]+(bot[i][0]-top[i][0])*t),prof(t),top[i][1]+(bot[i][1]-top[i][1])*t];
  for(let e=0;e<4;e++){const a=e,b=(e+1)%4,col=e===3?steel.map(v=>v*.45):e===1?steel.map(v=>v*.82):steel;
   for(let k=0;k<N;k++)q(P(a,k/N),P(b,k/N),P(b,(k+1)/N),P(a,(k+1)/N),col,FLAT);
   /* rim, with a run of small lights */
   const A=P(a,1),B=P(b,1),len=Math.hypot(B[0]-A[0],B[2]-A[2]);q([A[0],0,A[2]],[B[0],0,B[2]],B,A,dark,FLAT);
   for(let d=1;d<len-.5;d+=1.9){const t=d/len,x=A[0]+(B[0]-A[0])*t,z=A[2]+(B[2]-A[2])*t,ox=e===1?s*.18:e===3?-s*.18:0,oz=e===0?.18:e===2?-.18:0;m.box(x+ox,.55,z+oz,.4,.35,.4,warm,GLOW)}}
  /* seams running down the corners */
  for(let i=0;i<3;i++)for(let k=0;k<N;k++){const a=P(i,k/N),b=P(i,(k+1)/N),w=.22;q([a[0]-w,a[1]+.08,a[2]+.08],[a[0]+w,a[1]+.08,a[2]+.08],[b[0]+w,b[1]+.08,b[2]+.08],[b[0]-w,b[1]+.08,b[2]+.08],pale,FLAT)}
  for(const t of[.3,.55])for(let k=0;k<2;k++){const u=[.34,.66][k],a=P(0,t),b=P(1,t),c=P(0,1),d=P(1,1),p=[a[0]+(b[0]-a[0])*u,a[1]+.1,a[2]+(b[2]-a[2])*u+.06],r=[c[0]+(d[0]-c[0])*u,c[1]+.1,c[2]+(d[2]-c[2])*u+.06];
   q([p[0]-.07,p[1],p[2]],[p[0]+.07,p[1],p[2]],[r[0]+.07,r[1],r[2]],[r[0]-.07,r[1],r[2]],line,FLAT)}}
 /* gateway under the white block */
 for(const s of[-1,1]){m.box(s*5.9,0,16,1.5,11,2,dark,FLAT);m.box(s*5.9,1,17.05,.35,5,.15,warm,GLOW);m.box(s*5.9,11,16,2,.6,2.5,gold,FLAT)}
 m.box(0,0,15.4,10.4,6.4,.5,[.07,.09,.09],FLAT);for(let x=-4;x<=4;x+=1.6)panel(x-.09,x+.09,.3,5.6,15.68,x?core2:core,GLOW);
 for(const y of[2,4.2])m.box(0,y,15.6,10.4,.22,.35,gold,FLAT);
 m.box(0,6.4,16,10.6,4.2,2.2,white,GLOW);m.box(0,10.6,16,11.2,.45,2.6,gold,FLAT);m.box(0,6.1,16,10.6,.3,2.6,gold,FLAT);
 for(let x=-3.6;x<=3.6;x+=1.2)panel(x-.28,x+.28,7.3,9.6,17.13,[.66,.68,.62],GLOW);
 for(const s of[-1,1])for(let k=0;k<5;k++)m.box(s*(5.2+k*.05),.3,7+k*1.7,.12,.25,.9,white,GLOW);
 /* terrace, front parapet with lamps, and the low ranks in front of the wings */
 for(const s of[-1,1]){q([s*5,.14,-24],[s*31,.14,-24],[s*31,.14,24.5],[s*5,.14,24.5],[.24,.24,.25],STONE);
  m.box(s*15.5,0,23.6,17,1,.8,dark,FLAT);m.box(s*15.5,1,23.6,17.3,.18,1.1,pale,FLAT);for(let x=8;x<=23;x+=2.5)m.box(s*x,.35,24.05,.55,.35,.12,warm,GLOW);
  for(let r=0;r<3;r++)for(let x=9;x<=21;x+=1.1)m.box(s*x,0,18.6+r*1.15,.6,.55,.6,line,FLAT)}
 /* four guards: plain helmeted sentinels holding staves */
 const guard=(x,z,k)=>{const st=[.34,.3,.24],st2=[.25,.22,.18],b=(cx,cy,cz,w,h,d,col,em)=>m.box(x+cx*k,cy*k,z+cz*k,w*k,h*k,d*k,col,em==null?FLAT:em),cy=(cx,y,cz,r,h,n,col,r2)=>m.cyl(x+cx*k,y*k,z+cz*k,r*k,h*k,n,col,r2*k,FLAT);
  b(0,0,0,4.4,1.5,4.4,dark);b(0,1.5,0,3.8,.5,3.8,pale);b(0,.55,2.25,3,.3,.1,warm,GLOW);
  for(const s of[-1,1]){b(s*.65,2,.1,.95,3.9,1.1,st2);b(s*.65,2,.35,1.05,.6,1.7,st);b(s*1.85,7,0,1.1,1.2,1.5,st);b(s*1.85,5.6,.2,.7,1.9,.8,st2);b(s*1.15,5.5,.9,1.5,.65,.7,st)}
  b(0,5.6,0,2.2,.9,1.4,st2);cy(0,6.4,0,1.05,2,8,st,1.5);b(0,8.4,0,3.1,.35,1.5,st2);cy(0,8.7,0,.5,.3,8,st2,.5);
  cy(0,9,0,.66,.95,10,st,.66);b(0,9.45,.6,.8,.14,.12,line);cy(0,9.95,0,.72,.35,10,st2,.4);b(0,10.2,0,.16,.6,1.3,gold);
  b(0,3.6,-.85,2.7,4.8,.25,st2);cy(0,2,1.35,.13,9.6,6,gold,.13);m.cone(x,11.6*k,z+1.35*k,.34*k,1.3*k,4,core,GLOW)};
 guard(-27,21,1.15);guard(27,21,1.15);guard(-26,-23,1);guard(26,-23,1);
 m.clr()})}

function academy(m,S,y0,ang,night){range(m,()=>{
 m.set(S.x,y0,S.z,ang);
 const stone=[.69,.63,.54],trim=[.8,.75,.66],base=[.42,.39,.36],slate=[.22,.245,.31],lead=[.42,.45,.5],iron=[.08,.08,.09],wood=[.29,.17,.09],leaf=[.075,.2,.11],leaf2=[.1,.24,.12],
  glass=[.09,.12,.17],lit=night?[1,.74,.38]:[.3,.33,.38],warm=night?[1,.82,.5]:[.6,.55,.42];
 const q=(a,b,c,d,col,em)=>m.quad(a,b,c,d,col,em==null?STONE:em);
 const cs=Math.cos(ang),sn=Math.sin(ang),sign=(k,x,y,z,yaw,w,h)=>(m.sg=m.sg||[]).push({k,x:S.x+x*cs+z*sn,y:y0+y,z:S.z-x*sn+z*cs,a:ang+yaw,w,h});
 /* wall faces: (u along the wall, y, d out of the wall) */
 const Fz=z=>(u,y,d)=>[u,y,z+d],Bz=z=>(u,y,d)=>[-u,y,z-d],Rx=x=>(u,y,d)=>[x+d,y,-u],Lx=x=>(u,y,d)=>[x-d,y,u];
 const rect=(F,u0,u1,y0_,y1,d,col,em)=>q(F(u0,y0_,d),F(u1,y0_,d),F(u1,y1,d),F(u0,y1,d),col,em);
 /* pointed-arch outline: up the left jamb, over, down the right */
 const arch=(u,y,w,h,spring)=>{const ys=y+h*spring,top=y+h,L=[];for(let k=0;k<=5;k++){const t=k/5;L.push([-(w/2)*(1-t),ys+(top-ys)*Math.sin(t*1.25)/Math.sin(1.25)])}
  return[[u-w/2,y],...L.map(p=>[u+p[0],p[1]]),...L.slice(0,-1).reverse().map(p=>[u-p[0],p[1]]),[u+w/2,y]]};
 function win(F,u,y,w,h,o){o=o||{};const P=arch(u,y,w,h,o.spring||.72),f=o.fr||.28,
   on=o.lit!=null?o.lit:(Math.abs(Math.sin(u*12.9+y*7.3+F(0,0,0)[0]*3.1+F(0,0,0)[2]*5.7))*97)%1<.28,col=on?lit:glass,em=on?GLOW:FLAT;
  for(let i=1;i<P.length-2;i++)m.tri(F(u,y+h*.45,.1),F(P[i][0],P[i][1],.1),F(P[i+1][0],P[i+1][1],.1),col,em);
  m.tri(F(u,y+h*.45,.1),F(P[0][0],y,.1),F(P[1][0],P[1][1],.1),col,em);m.tri(F(u,y+h*.45,.1),F(P[P.length-2][0],P[P.length-2][1],.1),F(P[P.length-1][0],y,.1),col,em);m.tri(F(u,y+h*.45,.1),F(u+w/2,y,.1),F(u-w/2,y,.1),col,em);
  const O=P.map((p,i)=>i===0?[p[0]-f,p[1]]:i===P.length-1?[p[0]+f,p[1]]:[p[0]+(p[0]<u-.01?-f:p[0]>u+.01?f:0),p[1]+(p[1]>y+h*.75?f:0)]);
  for(let i=0;i<P.length-1;i++){q(F(O[i][0],O[i][1],.26),F(P[i][0],P[i][1],.26),F(P[i+1][0],P[i+1][1],.26),F(O[i+1][0],O[i+1][1],.26),trim);
   q(F(P[i][0],P[i][1],.1),F(P[i][0],P[i][1],.26),F(P[i+1][0],P[i+1][1],.26),F(P[i+1][0],P[i+1][1],.1),base)}
  rect(F,u-w/2-f,u+w/2+f,y-.3,y,.34,trim);
  if(w>1){rect(F,u-.07,u+.07,y,y+h*.94,.18,trim);rect(F,u-w/2,u+w/2,y+h*.45,y+h*.45+.14,.18,trim);if(w>2.6)for(const s of[-1,1])rect(F,u+s*w/4-.06,u+s*w/4+.06,y,y+h*.82,.18,trim)}}
 /* buttress with a pinnacle */
 function butt(F,u,h,w,d,pin){w=w||.7;d=d||.55;rect(F,u-w/2,u+w/2,0,h,d,trim);for(const s of[-1,1])q(F(u+s*w/2,0,0),F(u+s*w/2,0,d),F(u+s*w/2,h,d),F(u+s*w/2,h,0),stone);q(F(u-w/2,h,0),F(u+w/2,h,0),F(u+w/2,h,d),F(u-w/2,h,d),trim);
  if(pin!==0){const p=F(u,h,d/2);m.box(p[0],h,p[2],w*.8,1.1,w*.8,trim);m.cone(p[0],h+1.1,p[2],w*.62,pin||1.9,4,stone,STONE);m.box(p[0],h+1+(pin||1.9),p[2],.18,.45,.18,trim)}}
 const band=(x0,x1,z0,z1,y,t,o,col)=>{o=o||.3;m.box((x0+x1)/2,y,z1,x1-x0+o*2,t,o*2,col||trim);m.box((x0+x1)/2,y,z0,x1-x0+o*2,t,o*2,col||trim);m.box(x0,y,(z0+z1)/2,o*2,t,z1-z0,col||trim);m.box(x1,y,(z0+z1)/2,o*2,t,z1-z0,col||trim)};
 const block=(x0,x1,z0,z1,h)=>{m.box((x0+x1)/2,0,(z0+z1)/2,x1-x0,h,z1-z0,stone,STONE);band(x0,x1,z0,z1,0,1.1,.35,base);band(x0,x1,z0,z1,5.6,.35,.25);band(x0,x1,z0,z1,h-.5,.7,.4)};
 /* hipped slate roof; the ridge runs along the longer side */
 function roof(x0,x1,z0,z1,y,rise,inset){const ax=x1-x0>=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;inset=inset==null?Math.min(x1-x0,z1-z0)/2:inset;
  const r0=ax?[Math.min(cx,x0+inset),y+rise,cz]:[cx,y+rise,Math.min(cz,z0+inset)],r1=ax?[Math.max(cx,x1-inset),y+rise,cz]:[cx,y+rise,Math.max(cz,z1-inset)],
   a=[x0,y,z1],b=[x1,y,z1],c=[x1,y,z0],d=[x0,y,z0];
  if(ax){q(a,b,r1,r0,slate,ROOF);q(c,d,r0,r1,slate,ROOF);m.tri(d,a,r0,slate,ROOF);m.tri(b,c,r1,slate,ROOF);m.box((r0[0]+r1[0])/2,y+rise-.1,cz,r1[0]-r0[0]+.2,.3,.3,lead,FLAT)}
  else{q(b,c,r0,r1,slate,ROOF);q(d,a,r1,r0,slate,ROOF);m.tri(a,b,r1,slate,ROOF);m.tri(c,d,r0,slate,ROOF);m.box(cx,y+rise-.1,(r0[2]+r1[2])/2,.3,.3,r1[2]-r0[2]+.2,lead,FLAT)}
  for(const p of[r0,r1]){m.cyl(p[0],p[1],p[2],.1,1.6,5,lead,.04,FLAT);m.box(p[0],p[1]+1,p[2],.34,.34,.34,lead,FLAT)}}
 function gable(F,u,y,w,h){m.tri(F(u-w/2,y,.05),F(u+w/2,y,.05),F(u,y+h,.05),stone,STONE);
  for(const s of[-1,1]){q(F(u+s*w/2,y,.3),F(u+s*(w/2+.4),y,.3),F(u,y+h+.55,.3),F(u,y+h,.3),trim);q(F(u+s*(w/2+.4),y,.3),F(u+s*(w/2+.4),y,-2.2),F(u,y+h+.55,-2.2),F(u,y+h+.55,.3),slate,ROOF)}
  const p=F(u,y+h+.4,.1);m.box(p[0],p[1],p[2],.22,1.3,.22,trim);m.box(p[0],p[1]+.8,p[2],.6,.2,.3,trim);if(h>3)win(F,u,y+.5,w*.22,h*.55,{lit:false,fr:.18})}
 function turret(x,z,r,h,sp){m.cyl(x,0,z,r*1.12,1.1,8,base,r*1.12);m.cyl(x,0,z,r,h,8,stone,r);for(const y of[5.6,h*.66,h-.3])m.cyl(x,y,z,r*1.18,.4,8,trim,r*1.18);
  m.cone(x,h+.1,z,r*1.2,sp,8,slate,ROOF);m.cyl(x,h+sp-.3,z,.09,1.5,5,lead,.03,FLAT);m.box(x,h+sp+.6,z,.3,.3,.3,lead,FLAT);
  for(const[F,u]of[[Fz(z+r*.93),x],[Bz(z-r*.93),-x],[Rx(x+r*.93),-z],[Lx(x-r*.93),z]]){win(F,u,h-3.4,r*.42,2.3,{fr:.12,lit:false});win(F,u,7.4,r*.42,2.6,{fr:.12})}}
 function dormer(x,z,y,s){m.box(x,y,z-s*.8,1.6,1.7,1.6,stone);const F=s>0?Fz(z):Bz(z),u=s*x;win(F,u,y+.25,.8,1.3,{fr:.14});
  m.tri(F(u-1,y+1.7,.12),F(u+1,y+1.7,.12),F(u,y+3,.12),trim,STONE);for(const t of[-1,1])q(F(u+t,y+1.7,.2),F(u,y+3,.2),F(u,y+3,-1.9),F(u+t,y+1.7,-1.9),slate,ROOF);m.box(x,y+2.9,z,.14,.8,.14,lead,FLAT)}
 const chimney=(x,z,y,h)=>{m.box(x,y,z,1.1,h,1.1,stone);m.box(x,y+h,z,1.4,.35,1.4,trim);for(const s of[-.28,.28])m.cyl(x+s,y+h+.35,z,.18,.8,6,base,.18)};
 m.box(0,-6,4.5,73,6.05,52,base);
 /* ---- main range ---- */
 block(-23,23,-10,4,17);roof(-23,23,-10.5,4.5,17.2,9,5);
 for(const s of[-1,1]){
  for(const u of[9.8,13.6,17.4,21]){win(Fz(4),s*u,1.5,1.9,3.4);win(Fz(4),s*u,6.7,2.3,7.6,{spring:.76});win(Fz(4),s*u,14.9,.9,1.4,{fr:.14})
   win(Bz(-10),s*u,1.5,1.9,3.4);win(Bz(-10),s*u,6.7,2.3,7.6,{spring:.76});win(Bz(-10),s*u,14.9,.9,1.4,{fr:.14})}
  for(const u of[7.9,11.7,15.5,19.3]){butt(Fz(4),s*u,17.6);butt(Bz(-10),s*u,17.6)}
  for(const x of[11.7,17.4]){dormer(s*x,2.9,18.6,1);dormer(s*x,-8.9,18.6,-1)}
  chimney(s*9.6,-3,22,6.4);chimney(s*19.3,-3,22,5.2)}
 /* ---- end pavilions ---- */
 for(const s of[-1,1]){const x0=s<0?-33:22,x1=x0+11,c=(x0+x1)/2;
  block(x0,x1,-13,10,19);roof(x0-.4,x1+.4,-13.4,10.4,19.2,11,6);
  for(const x of[x0,x1])for(const z of[-13,10])turret(x,z,1.45,22,7);
  for(const[F,u]of[[Fz(10),c],[Bz(-13),-c]]){win(F,u,6.8,4.6,10.2,{spring:.68,fr:.4});for(const d of[-2.2,2.2])win(F,u+d,1.4,1.7,3.6);gable(F,u,19.2,7,6);for(const d of[-3.4,3.4])butt(F,u+d,19.4,.7,.6)}
  /* outer side: a projecting bay, windows either side, and an arched porch at the front corner */
  const X=s*33,side=s<0?Lx(X):Rx(X),uz=z=>s<0?z:-z,B=s*35;
  m.box(s*34,0,-2,2,20,9,stone,STONE);const bay=s<0?Lx(B):Rx(B);
  m.box(s*34,0,-2,2.6,1.1,9.6,base);m.box(s*34,19.6,-2,2.6,.6,9.6,trim);gable(bay,uz(-2),20.1,9,6.6);
  for(const d of[-4.2,4.2])butt(bay,uz(-2)+d,20.2,.8,.5,2.6);
  if(s<0){win(bay,uz(-2),6.6,5.6,11.6,{spring:.66,fr:.45});win(bay,uz(-2),1.4,2.4,3.6)}
  else{sign('banner',35.45,12.4,-2,Math.PI/2,4.4,11);for(const d of[-1.7,1.7])win(bay,uz(-2)+d,1.4,1.5,3.6)}
  for(const z of[-9.4,4.6]){win(side,uz(z),1.4,1.9,3.6);win(side,uz(z),6.8,2.5,7.6,{spring:.76});win(side,uz(z),15.4,1.3,2,{fr:.16})}
  butt(side,uz(-7),19.4);butt(side,uz(2.9),19.4);
  m.box(s*34.1,0,8,2.4,6.6,4.6,stone,STONE);const porch=s<0?Lx(s*35.3):Rx(s*35.3);win(porch,uz(8),0,2.4,5,{spring:.62,lit:night,fr:.4});
  m.box(s*34.1,6.6,8,2.9,.45,5.1,trim);roof(Math.min(s*32.7,s*35.6),Math.max(s*32.7,s*35.6),5.5,10.5,7,3.4)}
 /* ---- central tower ---- */
 block(-7,7,-6,9,27);
 for(const x of[-7,7])for(const z of[-6,9])turret(x,z,1.3,31,6.5);
 m.box(0,27,1,10.4,6.5,9,stone,STONE);band(-5.2,5.2,-3.5,5.5,33.2,.6,.35);roof(-5.8,5.8,-4.1,6.1,33.8,12);
 for(const x of[-5.2,5.2])for(const z of[-3.5,5.5]){m.cyl(x,27,z,.7,8,8,stone,.7);m.cone(x,35,z,.85,3.6,8,slate,ROOF)}
 for(const u of[-2.6,0,2.6]){win(Fz(5.5),u,28,1.5,4.4);win(Bz(-3.5),u,28,1.5,4.4)}
 for(const u of[-2,2]){win(Rx(5.2),u-1,28,1.5,4.4);win(Lx(-5.2),u+1,28,1.5,4.4)}
 gable(Fz(9),0,27.2,8.6,6.4);gable(Bz(-6),0,27.2,8.6,6.4);
 for(const u of[-4.7,4.7]){win(Fz(9),u,9.2,1.9,6.4);win(Fz(9),u,18,1.9,6.6);butt(Fz(9),u+(u<0?1.7:-1.7),26.8,.55,.5,2.4)}
 for(const u of[-2.4,2.4]){win(Bz(-6),u,19,2.6,6.2);}
 sign('banner',0,18.6,9.75,0,5,13);
 win(Fz(9),0,0,4.2,6.8,{spring:.6,fr:.7,lit:false});rect(Fz(9),-1.9,1.9,0,4.1,.3,wood,WOOD);rect(Fz(9),-.06,.06,0,4.1,.34,iron,FLAT);
 for(const s of[-1,1]){m.box(s*3.3,4.4,9.6,.5,.8,.5,warm,GLOW);m.box(s*3.3,5.2,9.6,.75,.25,.75,iron,FLAT)}
 for(let k=0;k<5;k++)m.box(0,0,9.6+k*.75,9-k*0+(k*.5),1-k*.2,.85,trim);
 /* ---- back bay ---- */
 block(-8,8,-13,-10,19);roof(-8,8,-14,-9,19.2,6,3);
 for(const u of[-4.6,0,4.6])win(Bz(-13),u,7,u?2.6:3.4,10.4,{spring:.72,fr:.4});
 win(Bz(-13),0,0,3.2,5.6,{spring:.62,fr:.55,lit:false});rect(Bz(-13),-1.4,1.4,0,3.4,.3,wood,WOOD);
 for(const u of[-4.6,4.6])win(Bz(-13),u,1.4,2,3.4);
 for(const u of[-7.6,-2.4,2.4,7.6])butt(Bz(-13),u,19.6,.8,.65,2.6);
 gable(Bz(-13),0,19.3,6,4.6);
 for(let k=0;k<5;k++)m.box(0,0,-13.6-k*.75,8+k*.6,1-k*.2,.85,trim);
 /* ---- gatehouse ---- */
 const GZ=33,GD=4;
 for(const s of[-1,1]){const x=s*8.3;m.box(x,0,GZ-GD/2,5,13.6,GD,stone,STONE);m.box(x,0,GZ-GD/2,5.6,1.6,GD+.6,base);m.box(x,8,GZ-GD/2,5.4,.4,GD+.4,trim);m.box(x,13.6,GZ-GD/2,5.8,.8,GD+.8,trim);
  for(const d of[-2.2,2.2]){m.box(x+d,14.4,GZ-.4,.8,1.5,.8,trim);m.cone(x+d,15.9,GZ-.4,.6,1.8,4,stone,STONE);m.box(x+d,14.4,GZ-GD+.4,.8,1.5,.8,trim);m.cone(x+d,15.9,GZ-GD+.4,.6,1.8,4,stone,STONE)}
  sign('banner',x,7.2,GZ+.2,0,3,7.8);
  m.box(x,11.3,GZ+.5,.7,1.1,.6,warm,GLOW);m.box(x,12.4,GZ+.5,1,.3,.9,iron,FLAT);m.box(x,11,GZ+.5,.9,.3,.8,iron,FLAT);
  /* iron gate leaf, swung open */
  for(let z=25.4;z<=28.6;z+=.55){const t=(z-25.4)/3.2;m.box(s*5.6,0,z,.12,6.2+t*1.2,.12,iron,FLAT);m.cone(s*5.6,6.2+t*1.2,z,.16,.5,4,iron,FLAT)}
  for(const y of[.6,3.2,5.6])m.box(s*5.6,y,27,.16,.16,3.6,iron,FLAT)}
 const ay=x=>8+2.7*Math.pow(1-Math.abs(x)/5.8,.6);
 for(let k=0;k<20;k++){const a=-5.8+k*.58,b=a+.58;
  for(const z of[GZ,GZ-GD+.2]){q([a,ay(a),z],[b,ay(b),z],[b,13.6,z],[a,13.6,z],stone);const o=z===GZ?.22:-.22;q([a,ay(a),z+o],[b,ay(b),z+o],[b,ay(b)+.55,z+o],[a,ay(a)+.55,z+o],trim)}
  q([a,ay(a),GZ],[b,ay(b),GZ],[b,ay(b),GZ-GD+.2],[a,ay(a),GZ-GD+.2],base,FLAT)}
 m.box(0,13.6,GZ-GD/2,11.6,.8,GD+.5,trim);
 m.box(0,10.95,GZ+.12,9.9,2.5,.16,iron,FLAT);sign('name',0,12.2,GZ+.3,0,9.6,2.3);
 /* ---- walls, railings, hedges ---- */
 const post=(x,z,h)=>{m.box(x,0,z,1.5,h,1.5,stone);m.box(x,0,z,1.75,.9,1.75,base);m.box(x,h,z,1.9,.45,1.9,trim);m.cone(x,h+.45,z,.95,.9,4,trim,STONE)};
 function fence(x0,z0,x1,z1,wh,top,solid){const len=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(len/7.4)),ax=Math.abs(x1-x0)>Math.abs(z1-z0),seg=len/n;
  for(let k=0;k<n;k++){const cx=x0+(x1-x0)*(k+.5)/n,cz=z0+(z1-z0)*(k+.5)/n;
   m.box(cx,0,cz,ax?seg:1,wh,ax?1:seg,solid?base:stone,STONE);m.box(cx,wh,cz,ax?seg:1.3,.35,ax?1.3:seg,trim);
   for(let d=-seg/2+.9;d<seg/2-.8;d+=.75){const px=ax?cx+d:cx,pz=ax?cz:cz+d;m.box(px,wh+.35,pz,.12,top,.12,iron,FLAT);m.cone(px,wh+.35+top,pz,.13,.35,4,iron,FLAT)}
   m.box(cx,wh+.1+top,cz,ax?seg:.1,.14,ax?.1:seg,iron,FLAT)}
  for(let k=0;k<=n;k++)post(x0+(x1-x0)*k/n,z0+(z1-z0)*k/n,wh+top+.5)}
 for(const s of[-1,1]){fence(s*11.6,31,s*37,31,3.4,1.7,true);
  fence(s*37,31,s*37,-22,1.4,1.9);fence(s*5,-22,s*37,-22,1.4,1.9);
  m.box(s*24.3,0,32.4,23.5,1,1.3,leaf,FLAT)}
 /* ---- clipped cypresses and round shrubs ---- */
 const cypress=(x,z,h)=>{m.cyl(x,0,z,.28,1.2,6,wood,.28,WOOD);m.cone(x,.9,z,h*.17,h,9,leaf,FLAT);m.cone(x,.9+h*.3,z,h*.14,h*.72,9,leaf2,FLAT)};
 const shrub=(x,z,r)=>{m.cyl(x,0,z,r,r*.9,8,leaf2,r*.9,FLAT);m.cone(x,r*.9,z,r*.9,r*.8,8,leaf2,FLAT)};
 for(const s of[-1,1]){for(const[x,z,h]of[[13.5,26.5,10],[17,27.5,6.5],[31,26,8.5],[34.6,22,7],[11,14,7.5],[20,8.5,6],[35.2,-12,8],[35.2,-18,6.5],[12,-18.5,8],[21,-18,7],[30,-18.5,9]])cypress(s*x,z,h);
  for(const[x,z]of[[22,27],[26,27.5],[15,8],[25,14],[28,13.5]])shrub(s*x,z,1.2)}
 m.clr()})}

/* banners and the gate name board, painted on canvases */
function paint(k,T){const c=document.createElement('canvas');c.width=k==='name'?1024:320;c.height=k==='name'?248:800;const g=c.getContext('2d'),W=c.width,H=c.height,gold='#d9b25a',green='#12301f';
 g.textAlign='center';g.textBaseline='middle';
 if(k==='name'){g.fillStyle='#10180f';g.fillRect(0,0,W,H);g.strokeStyle=gold;g.lineWidth=10;g.strokeRect(12,12,W-24,H-24);
  g.fillStyle='#eccb7c';g.font='600 92px Georgia, "Times New Roman", serif';g.fillText('WERNER ACADEMY',W/2,96,W-90);g.font='600 56px Georgia, "Times New Roman", serif';g.fillText('LATVERIA',W/2,184,W-500);
  for(const s of[-1,1])g.fillRect(W/2+s*190-(s<0?150:0),182,150,4)}
 else{const shape=o=>{g.beginPath();g.moveTo(o,o);g.lineTo(W-o,o);g.lineTo(W-o,H-110-o*.4);g.lineTo(W/2,H-o*1.4);g.lineTo(o,H-110-o*.4);g.closePath()};
  shape(0);g.fillStyle=gold;g.fill();shape(14);g.fillStyle=green;g.fill();shape(30);g.strokeStyle=gold;g.lineWidth=4;g.stroke();
  const cy=H*.4;g.fillStyle=gold;
  for(const s of[-1,1])for(let i=0;i<10;i++){const a=Math.PI/2+s*(.28+i*.245),x=W/2+Math.cos(a)*112,y=cy+Math.sin(a)*122;
   for(const t of[-1,1]){g.save();g.translate(x+Math.cos(a)*t*13,y+Math.sin(a)*t*13);g.rotate(a+Math.PI/2*s+t*s*.55);g.beginPath();g.ellipse(0,0,21,8,0,0,Math.PI*2);g.fill();g.restore()}}
  g.font='700 170px Georgia, "Times New Roman", serif';g.fillText('W',W/2,cy+4)}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
function signs(sc,pl,night,T){if(!pl.sg)return;const M={};
 for(const s of pl.sg){const mat=M[s.k]||(M[s.k]=new T.MeshBasicMaterial({map:paint(s.k,T),alphaTest:.5,toneMapped:false,color:night?0xb4b4b4:0xffffff}));
  const o=new T.Mesh(new T.PlaneGeometry(s.w,s.h),mat);o.position.set(s.x,s.y,s.z);o.rotation.y=s.a;sc.add(o)}}
return{tower,academy,signs}})();
