/* Werner Academy, inside: the great hall, the library in the west wing and the lecture room in the east wing */
window.LVAcademy=function(kit){
const{gKit,lin,IY,day}=kit,g=new THREE.Group();g.position.y=IY;g.visible=false;
const K=gKit(g,4211),{T,rn,M,GLOW,cvt,B,CY,SP,TO,PLN,flush,mesh,flameTex,flames,beam,beamMat}=K;

/* ---- painted surfaces ---- */
const tStone=cvt(256,256,(x,w)=>{x.fillStyle='#6d6354';x.fillRect(0,0,w,w);const h=w/6;for(let r=0;r<6;r++){let px=(r%2)*30-60;while(px<w){const bw=56+rn()*44,v=(rn()-.5)*26;x.fillStyle=`rgb(${186+v|0},${171+v|0},${146+v|0})`;x.fillRect(px+1.5,r*h+1.5,bw-3,h-3);
  for(let k=0;k<30;k++){x.fillStyle=`rgba(90,74,52,${rn()*.14})`;x.fillRect(px+rn()*bw,r*h+rn()*h,1+rn()*5,1+rn()*2)}px+=bw}}});
const tCheck=cvt(256,256,(x,w)=>{const h=w/2;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const d=(i+j)%2;x.fillStyle=d?'#263a31':'#c9bda2';x.fillRect(i*h,j*h,h,h);for(let k=0;k<200;k++){x.fillStyle=d?`rgba(200,220,200,${rn()*.07})`:`rgba(110,95,70,${rn()*.1})`;x.fillRect(i*h+rn()*h,j*h+rn()*h,1+rn()*9,1+rn()*2)}
  x.strokeStyle='rgba(30,24,18,.7)';x.lineWidth=2;x.strokeRect(i*h,j*h,h,h)}});
const tPlank=cvt(256,256,(x,w)=>{const h=w/8;for(let r=0;r<8;r++){const v=(rn()-.5)*24;x.fillStyle=`rgb(${104+v|0},${66+v*.7|0},${38+v*.5|0})`;x.fillRect(0,r*h,w,h);for(let k=0;k<40;k++){x.fillStyle=`rgba(40,20,8,${rn()*.25})`;x.fillRect(rn()*w,r*h+rn()*h,10+rn()*50,1)}
  x.fillStyle='rgba(20,10,4,.8)';x.fillRect(0,r*h,w,1.5);x.fillRect((rn()*w)|0,r*h,2,h)}});
const tBooks=cvt(512,512,(x,w)=>{x.fillStyle='#1d1109';x.fillRect(0,0,w,w);const rows=4,h=w/rows,cols=['#6e1f1a','#1f4b33','#21325a','#8a6a2a','#4a2b52','#5c3a1e','#a58b5c','#2d4a52'];
  for(let r=0;r<rows;r++){let px=2;while(px<w-6){const bw=9+rn()*15,bh=h*(.62+rn()*.27);if(rn()<.05){px+=bw;continue}x.fillStyle=cols[rn()*cols.length|0];x.fillRect(px,r*h+h-9-bh,bw-1.5,bh);x.fillStyle='rgba(225,190,110,.75)';for(const f of[.14,.22,.8])x.fillRect(px+1,r*h+h-9-bh+bh*f,bw-4,2);px+=bw}
   x.fillStyle='#6b4526';x.fillRect(0,r*h+h-9,w,9)}},false);
const tBoard=cvt(1024,512,(x,w,h)=>{x.fillStyle='#17281f';x.fillRect(0,0,w,h);for(let k=0;k<500;k++){x.fillStyle=`rgba(230,235,225,${rn()*.035})`;x.fillRect(rn()*w,rn()*h,4+rn()*40,2+rn()*10)}
  x.strokeStyle=x.fillStyle='rgba(235,238,228,.9)';x.lineWidth=3;x.font='italic 44px Georgia, serif';x.fillText('Lecture IV  —  Energy and Matter',60,66);x.fillRect(60,82,620,3);
  x.font='italic 40px Georgia, serif';for(const[t,px,py]of[['E = mc²',70,160],['F = G m₁m₂ / r²',70,235],['∮ E · dA = Q / ε₀',70,310],['a² + b² = c²',70,385],['λ = h / p',70,455]])x.fillText(t,px,py);
  x.beginPath();x.arc(760,270,130,0,7);x.stroke();for(const a of[0,1.05,2.1]){x.beginPath();x.ellipse(760,270,180,52,a,0,7);x.stroke()}x.beginPath();x.arc(760,270,16,0,7);x.fill()},false);
const tBan=cvt(320,800,(c,W,H)=>{c.textAlign='center';c.textBaseline='middle';const shape=o=>{c.beginPath();c.moveTo(o,o);c.lineTo(W-o,o);c.lineTo(W-o,H-110-o*.4);c.lineTo(W/2,H-o*1.4);c.lineTo(o,H-110-o*.4);c.closePath()};
  shape(0);c.fillStyle='#d9b25a';c.fill();shape(14);c.fillStyle='#12301f';c.fill();shape(30);c.strokeStyle='#d9b25a';c.lineWidth=4;c.stroke();const cy=H*.4;c.fillStyle='#d9b25a';
  for(const s of[-1,1])for(let i=0;i<10;i++){const a=Math.PI/2+s*(.28+i*.245),x=W/2+Math.cos(a)*112,y=cy+Math.sin(a)*122;for(const t of[-1,1]){c.save();c.translate(x+Math.cos(a)*t*13,y+Math.sin(a)*t*13);c.rotate(a+Math.PI/2*s+t*s*.55);c.beginPath();c.ellipse(0,0,21,8,0,0,7);c.fill();c.restore()}}
  c.font='700 170px Georgia, "Times New Roman", serif';c.fillText('W',W/2,cy+4)},false);
const glass=(crest)=>cvt(256,512,(x,w,h)=>{const P=()=>{x.beginPath();x.moveTo(6,h);x.lineTo(6,h*.3);x.quadraticCurveTo(10,h*.08,w/2,4);x.quadraticCurveTo(w-10,h*.08,w-6,h*.3);x.lineTo(w-6,h);x.closePath()};
  x.save();P();x.clip();const cols=['#c4372d','#2a6fb0','#e0b03a','#2f8a5a','#6c4aa0','#d9dccb'];for(let j=0;j<16;j++)for(let i=0;i<8;i++){x.fillStyle=cols[(i*3+j*5+(rn()*2|0))%6];x.beginPath();x.moveTo(i*32+16,j*34);x.lineTo(i*32+32,j*34+17);x.lineTo(i*32+16,j*34+34);x.lineTo(i*32,j*34+17);x.fill()
     x.fillStyle=cols[(i+j*2)%6];x.fillRect(i*32+22,j*34+26,14,14)}
  if(crest){x.fillStyle='#12301f';x.beginPath();x.arc(w/2,h*.36,82,0,7);x.fill();x.strokeStyle='#e0b03a';x.lineWidth=9;x.stroke();x.fillStyle='#f0cd70';x.font='700 100px Georgia, serif';x.textAlign='center';x.textBaseline='middle';x.fillText('W',w/2,h*.36+4)}
  x.strokeStyle='#14100c';x.lineWidth=3;for(let k=-16;k<24;k++){x.beginPath();x.moveTo(0,k*34);x.lineTo(w,k*34+272);x.moveTo(w,k*34);x.lineTo(0,k*34+272);x.stroke()}x.restore();x.strokeStyle='#14100c';x.lineWidth=8;P();x.stroke();for(const u of[w/3,2*w/3]){x.beginPath();x.moveTo(u,h*.14);x.lineTo(u,h);x.stroke()}},false);

/* ---- materials ---- */
const stone=M([1,1,1],.9,{map:tStone});stone.userData.uv=1/3;
const trim=M([.8,.75,.64],.8),dark=M([.3,.27,.23],.85);
const check=M([1,1,1],.45,{map:tCheck});check.userData.uv=1/2.4;
const plank=M([1,1,1],.6,{map:tPlank});plank.userData.uv=1/3;
const wood=M([.33,.19,.1],.6),wood2=M([.19,.11,.06],.7),gold=M([.78,.6,.24],.35,{metalness:.5,emissive:lin([.1,.07,.02])}),iron=M([.09,.09,.1],.5,{metalness:.4}),
 green=M([.08,.26,.17],.9),red=M([.34,.07,.06],.95),white=M([.86,.83,.76],.6),paper=M([.9,.86,.72],.9),
 shade=GLOW([.32,.86,.55]),candle=GLOW([1,.86,.55]),
 books=new T.MeshStandardMaterial({map:tBooks,roughness:.85,envMapIntensity:0,emissive:lin([.14,.1,.07]),emissiveMap:tBooks}),
 board=new T.MeshStandardMaterial({map:tBoard,roughness:.95,envMapIntensity:0,emissive:lin([.3,.3,.3]),emissiveMap:tBoard}),
 banner=new T.MeshStandardMaterial({map:tBan,alphaTest:.5,roughness:.95,side:T.DoubleSide,envMapIntensity:0,emissive:lin([.22,.22,.22]),emissiveMap:tBan}),
 gl1=GLOW([1,1,1],{map:glass(true),transparent:true,alphaTest:.1}),gl2=GLOW([1,1,1],{map:glass(false),transparent:true,alphaTest:.1});
const hang=(mat,w,h,x,y,z,ry)=>mesh(new T.PlaneGeometry(w,h),mat,x,y,z,0,ry||0,0);
const BOX=[],solid=(x0,x1,z0,z1)=>BOX.push([x0,x1,z0,z1]),COL=[];
const fire=flames(flameTex('rgba(255,170,60,.95)','rgba(255,70,0,0)'),.55),wick=flames(flameTex('rgba(255,210,110,.9)','rgba(255,120,0,0)'),.22);
const lights=[],lamp=(col,i,d,x,y,z)=>{const L=new T.PointLight(col,i,d,2);L.position.set(x,y,z);g.add(L);lights.push([L,i])};

/* ---- floors, walls, ceilings ---- */
const HH=12,WH=8;
PLN(check,20,24,0,0,0);
for(const s of[-1,1]){PLN(plank,14,20,s*17.3,0,0);B(stone,.7,.02,6,s*10.2,0,0)}
B(stone,20.8,HH,.4,0,0,-12.2);B(stone,20.8,HH,.4,0,0,12.2);
for(const s of[-1,1]){const x=s*10.2;
 for(const z of[-7.5,7.5])B(stone,.4,HH,9,x,0,z);
 B(stone,.4,HH-6.4,6,x,6.4,0);
 /* pointed arch into the wing */
 for(let k=0;k<32;k++){const y=3.8+k*.08125,t=(y-3.8)/2.6,w=3*(1-Math.cos(t*1.35))/(1-Math.cos(1.35));for(const e of[-1,1])if(w>.03){B(stone,.4,.09,w,x,y,e*(3-w/2));B(trim,.56,.13,.22,x,y,e*(3-w))}}
 for(const e of[-1,1])B(trim,.6,3.9,.35,x,0,e*3.1);
 B(stone,14.4,WH,.4,s*17.4,0,-10.2);B(stone,14.4,WH,.4,s*17.4,0,10.2);B(stone,.4,WH,20.8,s*24.4,0,0);
 /* panelling, cornice */
 for(const z of[-10,10]){B(wood2,14,1.3,.1,s*17.3,0,z*.996);B(trim,14,.3,.3,s*17.3,WH-.55,z*.99)}
 B(wood2,.1,1.3,20,s*24.15,0,0);
 PLN(wood2,14.4,20.6,s*17.3,WH,0,false);for(let x=12;x<=23;x+=2.75)B(wood,.3,.4,20,s*x,WH-.4,0)}
for(const z of[-11.95,11.95]){B(trim,20,.35,.2,0,10.7,z);B(wood2,20,1.5,.1,0,0,z)}
PLN(wood2,20.6,24.6,0,HH,0,false);for(let z=-10;z<=10;z+=4)B(wood,20,.55,.4,0,HH-.55,z);for(const x of[-5,5])B(wood,.4,.4,24,x,HH-.4,0);

/* ---- great hall ---- */
for(const sx of[-1,1]){for(const z of[-7,-3.8,3.8,7]){const x=sx*6.6;CY(trim,.62,.35,x,0,z,.55,8);CY(stone,.4,7.6,x,.35,z,.36,10);
   for(const[dx,dz]of[[.34,0],[-.34,0],[0,.34],[0,-.34]])CY(trim,.11,7.4,x+dx,.4,z+dz,.11,6);CY(trim,.45,.5,x,7.9,z,.7,8);CY(stone,.3,HH-8.9,x,8.4,z,.3,8);COL.push([x,z,.55])}
  /* arches and a gallery rail between column tops */
  for(const[z0,z1]of[[-7,-3.8],[-3.8,3.8],[3.8,7]]){const L=z1-z0,c=(z0+z1)/2;B(trim,.5,.3,L,sx*6.6,8.4,c);for(let k=1;k<L/.55;k++)B(wood,.1,.9,.1,sx*6.6,8.7,z0+k*.55);B(wood,.18,.14,L,sx*6.6,9.6,c)}
  for(const z of[-5.4,5.4])hang(banner,1.7,4.3,sx*9.94,5.6,z,-sx*Math.PI/2);
  /* trophy cases by the door and benches along the walls */
  B(wood,.8,1,3,sx*9.5,0,8.6);B(wood2,.6,1.6,2.8,sx*9.65,1,8.6);for(let k=-1;k<=1;k++){CY(gold,.1,.12,sx*9.25,1,8.6+k*.85,.1,8);CY(gold,.04,.3,sx*9.25,1.12,8.6+k*.85,.04,6);CY(gold,.09,.34,sx*9.25,1.42,8.6+k*.85,.22,10)}solid(sx>0?9.1:-10,sx>0?10:-9.1,7.1,10.1);
  B(wood,.7,.12,3,sx*9.55,.46,-6.4);for(const e of[-1.3,1.3])B(wood2,.6,.46,.14,sx*9.55,0,-6.4+e);solid(sx>0?9.2:-10,sx>0?10:-9.2,-7.9,-4.9);
  /* scholars' busts */
  const bx=sx*4.6,bz=-10.6;B(stone,.9,1.2,.9,bx,.45,bz);B(trim,1.1,.14,1.1,bx,1.65,bz);CY(white,.34,.35,bx,1.79,bz,.18,10);SP(white,.27,bx,2.42,bz,.95,1.12,.95);CY(white,.11,.2,bx,2.08,bz,.11,8);solid(bx-.55,bx+.55,bz-.55,bz+.55)}
/* runner, dais, lectern */
B(red,3,.02,19,0,0,2.2);for(const e of[-1.55,1.55])B(gold,.12,.025,19,e,0,2.2);
const STP=[[-7,7,-8.45,-8.05,.15],[-7,7,-8.85,-8.45,.3],[-7,7,-11.9,-8.85,.45]];
for(const s of STP)B(trim,s[1]-s[0],s[4],s[3]-s[2],(s[0]+s[1])/2,0,(s[2]+s[3])/2);
B(red,3,.02,2.9,0,.45,-10.3);
B(wood,.9,1.15,.55,0,.45,-9.9);B(wood2,1.2,.1,.8,0,1.6,-9.9,0,.22);B(paper,.8,.05,.55,0,1.73,-9.9,0,.22);B(gold,.3,.3,.05,0,1,-9.61);solid(-.6,.6,-10.3,-9.5);
/* stained glass at the far end, with light falling from it */
hang(gl1,4.2,8.4,0,6.1,-11.96);for(const x of[-6.4,6.4])hang(gl2,2.4,6,x,6.4,-11.96);
for(const x of[-2.35,2.35])B(trim,.3,8.4,.3,x,1.7,-11.9);B(trim,5,.3,.35,0,1.65,-11.85);
const bm=beamMat([1,.86,.6]);bm.opacity=.07;beam(bm,0,8.5,-11.6,0,.5,-6.5,3.2,5,[1,0,0]);
/* front door, clock */
B(wood2,4.2,5,.18,0,0,11.94);for(const x of[-2.1,0,2.1])B(trim,x?.35:.08,x?5:4.9,.3,x,0,11.88);for(const y of[1.2,3.2])B(iron,4,.14,.24,0,y,11.86);B(trim,4.9,.4,.35,0,5,11.86);for(const x of[-.35,.35])SP(gold,.11,x,2.2,11.75);
hang(gl2,2.6,2,0,6.3,11.94,Math.PI);CY(gold,.9,.08,0,9.3,11.9,.9,28);{const f=new T.Mesh(new T.CircleGeometry(.75,28),GLOW([.95,.91,.8]));f.position.set(0,9.34,11.8);f.rotation.y=Math.PI;f.userData.keep=1;g.add(f)}
B(iron,.07,.55,.03,0,9.3,11.77);B(iron,.4,.07,.03,.19,9.3,11.77);
for(const s of[-1,1])hang(banner,1.8,4.5,s*5.4,5.2,11.92,Math.PI);
/* chandeliers */
for(const z of[-3,5]){const y=7.6;CY(iron,.03,HH-y-.5,0,y+.5,z,.03,6);TO(gold,1.3,.07,0,y,z,Math.PI/2,0,0,Math.PI*2,28);TO(gold,.7,.05,0,y+.42,z,Math.PI/2,0,0,Math.PI*2,20);CY(gold,.14,.55,0,y-.25,z,.05,10);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2,x=Math.cos(a)*1.3,d=z+Math.sin(a)*1.3;CY(white,.045,.26,x,y+.06,d,.045,6);wick.add(x,y+.42,d)}lamp(0xffcf8a,1.25,21,0,y-.4,z)}
lamp(0xffe2b0,.7,11,0,5,-9.4);

/* ---- library, west wing ---- */
const shelf=(x,z,ry,w,h)=>{const c=Math.cos(ry),s=Math.sin(ry);B(wood2,w+.2,h+.2,.5,x,0,z,ry);hang(books,w,h,x+s*.27,h/2+.1,z+c*.27,ry);B(wood,w+.4,.18,.62,x,h+.2,z,ry)};
for(const x of[-21.2,-17.4,-13.6]){shelf(x,-9.7,0,3.4,5.4);shelf(x,9.7,Math.PI,3.4,5.4)}
for(const z of[-6.6,6.6])shelf(-23.9,z,Math.PI/2,5.4,5.4);
/* free-standing stacks, shelved on both faces */
for(const z of[-5.6,5.6]){const x=-20;B(wood2,4,3.4,.5,x,0,z);hang(books,3.8,3.2,x,1.7,z+.27,0);hang(books,3.8,3.2,x,1.7,z-.27,Math.PI);B(wood,4.2,.16,.75,x,3.4,z);solid(x-2.05,x+2.05,z-.4,z+.4)}
solid(-23.6,-11.6,-9.9,-9.3);solid(-23.6,-11.6,9.3,9.9);solid(-24.2,-23.5,-9.4,-3.8);solid(-24.2,-23.5,3.8,9.4);
/* reading tables with green lamps */
const table=(x,z,w,d)=>{B(wood,w,.12,d,x,.82,z);for(const a of[-1,1])for(const b of[-1,1])B(wood2,.14,.82,.14,x+a*(w/2-.18),0,z+b*(d/2-.18));solid(x-w/2,x+w/2,z-d/2,z+d/2)};
const chair=(x,z,dir,seat)=>{B(seat||green,.55,.1,.55,x,.48,z);for(const a of[-.22,.22])for(const b of[-.22,.22])B(wood2,.08,.48,.08,x+a,0,z+b);B(wood,.55,.75,.08,x,.58,z-dir*.26)};
for(const[x,z]of[[-15.2,-3.4],[-15.2,3.4]]){table(x,z,3.6,1.3);for(const a of[-1.1,0,1.1]){chair(x+a,z-1.05,1);chair(x+a,z+1.05,-1)}
 for(const a of[-.9,.9]){CY(gold,.14,.05,x+a,.94,z,.1,10);CY(gold,.025,.42,x+a,.99,z,.025,6);CY(shade,.28,.18,x+a,1.36,z,.12,12)}B(paper,.5,.04,.36,x,.94,z+.2,.3);B(red,.34,.1,.46,x+.1,.94,z-.3,-.4)}
/* fireplace */
B(stone,.9,3.2,4,-23.8,0,0);B(dark,.2,2,2.4,-23.3,0,0);B(trim,1.3,.3,4.6,-23.6,3.2,0);B(stone,.6,4.4,2.6,-23.9,3.5,0);solid(-24.2,-23,-2.3,2.3);
for(const z of[-.4,.3])CY(wood2,.13,1.3,-23,.14,z-.6,.13,8);for(let k=0;k<16;k++)fire.add(-23.05+rn()*.25,.35+rn()*.35,-.8+rn()*1.6);
hang(banner,1.5,3.6,-23.55,5.7,0,Math.PI/2);for(const z of[-1.7,1.7]){CY(gold,.07,.5,-23.4,3.5,z,.05,8);wick.add(-23.4,4.12,z)}
/* globe */
CY(wood2,.4,.1,-12.4,0,-7.6,.35,10);CY(wood,.07,1,-12.4,.1,-7.6,.07,8);SP(M([.16,.4,.52],.5),.55,-12.4,1.55,-7.6,null,null,null,18);TO(gold,.66,.035,-12.4,1.55,-7.6,0,0,.4);solid(-13,-11.8,-8.2,-7);
lamp(0xff9a45,1.5,13,-22,1.8,0);lamp(0xffd9a0,1.25,17,-15.5,5.6,0);

/* ---- lecture room, east wing ---- */
hang(board,9,4.3,24.14,3.7,0,-Math.PI/2);for(const[w,h,y,z]of[[.18,9.4,1.45,0],[.18,9.4,5.85,0]])B(wood,w,.2,h,24.15,y,z);for(const z of[-4.6,4.6])B(wood,.18,4.6,.2,24.15,1.45,z);B(wood,.35,.1,9.2,24,1.4,0);
for(const z of[-6.8,6.8])hang(banner,1.6,4,24.12,4.4,z,-Math.PI/2);
/* master's desk on a low step */
B(wood2,1.3,1.05,3,21.6,0,0);B(wood,1.6,.12,3.3,21.6,1.05,0);B(paper,.5,.05,.7,21.5,1.17,-.5,.2);B(green,.45,.14,.6,21.6,1.17,.7,-.3);CY(iron,.09,.12,21.4,1.17,.2,.09,8);solid(20.8,22.4,-1.7,1.7);chair(22.9,0,1,red);
/* rows of desks facing the board */
for(const x of[12.8,15.4,18])for(const z of[-5.8,-2.9,2.9,5.8]){B(wood,.7,.09,1.9,x+.35,.78,z,0,0,0);for(const e of[-.85,.85])B(wood2,.55,.78,.09,x+.35,0,z+e);B(wood,.42,.08,1.9,x-.45,.46,z);for(const e of[-.8,.8])B(wood2,.3,.46,.08,x-.45,0,z+e);
 if((x+z*3|0)%2){B(paper,.32,.02,.42,x+.35,.87,z-.4,.2);B(red,.26,.07,.36,x+.35,.87,z+.45,-.25)}solid(x-.7,x+.7,z-.95,z+.95)}
/* laboratory benches with flasks */
const liquids=[GLOW([.3,1,.6]),GLOW([.35,.75,1]),GLOW([.85,.45,1]),GLOW([1,.6,.25])];
for(const s of[-1,1]){const z=s*9.15;B(wood2,7,.9,1,17,0,z);B(dark,7.2,.1,1.15,17,.9,z);solid(13.4,20.6,z-.6,z+.6);
 for(let k=0;k<9;k++){const x=14+k*.75,m=liquids[(k+(s>0?1:0))%4];if(k%3===2){CY(m,.07,.45,x,1,z,.07,8);CY(white,.09,.04,x,1.45,z,.09,8)}else{CY(m,.2,.3,x,1,z,.06,10);CY(white,.06,.2,x,1.3,z,.06,8)}}}
/* brass orrery */
CY(wood,.5,.9,21.6,0,-6,.35,10);SP(candle,.2,21.6,1.45,-6);CY(gold,.03,.5,21.6,.9,-6,.03,6);for(const[r,a,sz]of[[.45,.8,.07],[.7,2.6,.11],[.98,4.4,.09]]){TO(gold,r,.018,21.6,1.45,-6,Math.PI/2,0,0,Math.PI*2,30);SP(liquids[1],sz,21.6+Math.cos(a)*r,1.45,-6+Math.sin(a)*r)}solid(20.6,22.6,-7,-5);
lamp(0xffd9a0,1.25,17,15.5,5.6,0);lamp(0xfff0d0,.9,11,21.5,4.6,0);
/* arched windows along the wings */
for(const s of[-1,1])for(const x of[13.5,18,22])for(const z of[-10,10]){if(s<0)continue;hang(gl2,1.3,3.4,x,4.6,z*.995,z>0?Math.PI:0);B(trim,1.6,.18,.3,x,2.8,z*.985)}

fire.build();wick.build();flush();

/* ---- walking, camera ---- */
const WALK=[[-9.8,9.8,-11.8,11.7],[-11.2,-9.2,-2.6,2.6],[9.2,11.2,-2.6,2.6],[-23.9,-10.6,-9.9,9.9],[10.6,23.9,-9.9,9.9]];
const inR=(x,z,pad)=>WALK.some(r=>x>r[0]-pad&&x<r[1]+pad&&z>r[2]-pad&&z<r[3]+pad);
const pois=[
 {x:0,z:-8,r:4,y:0,name:'The great hall',text:'Stone columns, a gallery above and the academy banners. Founders and prize winners are named from the lectern under the coloured window.'},
 {x:0,z:8.5,r:3,y:0,name:'The door clock',text:'The hall clock sits over the entrance, so nobody leaving a lecture early can pretend not to know the time.'},
 {x:-15.2,z:0,r:4.5,y:0,name:'The library',text:'Shelves to the rafters, two long reading tables with green lamps, and a fire that is kept in all winter.'},
 {x:18.6,z:0,r:3.6,y:0,name:'The lecture room',text:'Today on the board: energy and matter. The front row is never the first to fill.'},
 {x:17,z:7.4,r:2.8,y:0,name:'The laboratory bench',text:'Flasks of bright liquids, carefully labelled by students and carefully relabelled by their professors.'}];
const tick=t=>{const f=1+.08*Math.sin(t*13)+.05*Math.sin(t*7.3+1)+.03*Math.sin(t*23);lights.forEach((l,i)=>l[0].intensity=l[1]*(i>=3&&i<4?1+2.2*(f-1):1+.35*(f-1)));fire.tick(t,.14);wick.tick(t,.04)};
return{k:'academy',nm:'Werner Academy',g,hemi:.42,hemiC:[1,.95,.85],hemiG:[.34,.27,.2],surf:'stone',
 refresh(){const d=Math.max(0,Math.min(1,day()));for(const m of[gl1,gl2])m.color.copy(lin([.42+.55*d,.44+.54*d,.56+.42*d]));bm.opacity=.015+.075*d},
 hA:(x,z)=>{let h=0;for(const s of STP)if(x>s[0]&&x<s[1]&&z>s[2]&&z<s[3]&&s[4]>h)h=s[4];return IY+h},
 hit:(x,z)=>{if(!inR(x,z,0))return true;for(const b of BOX)if(x>b[0]-.3&&x<b[1]+.3&&z>b[2]-.3&&z<b[3]+.3)return true;for(const c of COL)if((x-c[0])**2+(z-c[1])**2<(c[2]+.3)**2)return true;return false},
 cam:(ex,ey,ez)=>!inR(ex,ez,.05)||ey<IY+.3||ey>IY+(Math.abs(ex)>10.4?WH-.6:Math.abs(ex)>9.4&&Math.abs(ez)<3?5:HH-.8),
 exit:G=>G.z>8.8&&Math.abs(G.x)<2.8&&G.y-IY<1.5,
 spawn:{x:0,z:8,face:Math.PI,yaw:.2},pois,tick,walk:WALK,boxes:BOX}};
