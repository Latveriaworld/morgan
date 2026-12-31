/* ===== LVLoco: shared skeletal locomotion for every playable character =====
   Works on the game's 17-bone layout and adds Clavicle_L/R and Toe_L/R at load time (bind pose unchanged).
   Body motion comes from AnimationClips generated to fit each character's own bone lengths, blended by an
   AnimationMixer. Legs are then solved with two-bone IK so that a supporting foot stays fixed in the world. */
(function(){
'use strict';
const T=THREE,TAU=Math.PI*2;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, sat=x=>clamp(x,0,1), sm=x=>{x=sat(x);return x*x*(3-2*x)}, mix=(a,b,t)=>a+(b-a)*t;
const frac=x=>x-Math.floor(x), angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const V=(x,y,z)=>new T.Vector3(x,y,z), X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1);
const q1=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
const eul=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));

/* ---- gait table: one row per movement speed (metres per second). S = stride length (two steps), D = share of the cycle a foot is on the ground */
const KEYS=['v','S','D','front','strike','push','tFlat','tRise','lift','kick','lean','drop','bob','arm','afwd','elbow','evar','pyaw','proll','sway','out'];
const TABLE=[
 [0.8,1.05,.66,.48,-.20,.55,.18,.62,.030,.00,.030,.015, .010,.16,.00, .22,.10,.070,.030,.022,.14],
 [1.4,1.40,.61,.47,-.30,.80,.16,.60,.038,.00,.055,.020, .020,.27,.00, .28,.18,.100,.050,.020,.14],
 [2.0,1.70,.56,.46,-.32,.90,.15,.56,.050,.01,.080,.030, .024,.36,.02, .55,.22,.110,.055,.016,.15],
 [3.0,2.25,.39,.42,-.08,.85,.18,.45,.090,.11,.130,.045,-.028,.48,.06,1.35,.18,.120,.050,.012,.17],
 [5.0,3.10,.28,.40, .14,.95,.20,.40,.100,.17,.220,.050,-.035,.68,.08,1.52,.25,.160,.055,.008,.19]
].map(r=>Object.fromEntries(KEYS.map((k,i)=>[k,r[i]])));
const NAMES=['SlowWalk','Walk','FastWalk','Jog','Sprint'];
function gait(v){
 if(v<=TABLE[0].v){const k=sat(v/TABLE[0].v),g=Object.assign({},TABLE[0]);g.S=mix(.7,TABLE[0].S,k);g.v=v;return g}
 for(let i=1;i<TABLE.length;i++)if(v<=TABLE[i].v){const a=TABLE[i-1],b=TABLE[i],t=(v-a.v)/(b.v-a.v);return Object.fromEntries(KEYS.map(k=>[k,mix(a[k],b[k],t)]))}
 return Object.assign({},TABLE[TABLE.length-1]);
}

/* ---- rig extension: clavicles and toe joints, appended after the original 17 bones ---- */
const cget=(A,i,k)=>k===0?A.getX(i):k===1?A.getY(i):k===2?A.getZ(i):A.getW(i);
const cset=(A,i,k,v)=>k===0?A.setX(i,v):k===1?A.setY(i,v):k===2?A.setZ(i,v):A.setW(i,v);
function extendRig(bones,meshes){
 const by=Object.fromEntries(bones.map(b=>[b.name,b]));
 if(!by.Hips||!by.Foot_L||by.Toe_L)return;
 const idx=n=>bones.findIndex(b=>b.name===n);
 bones[0].parent&&bones[0].updateWorldMatrix(true,true);
 const wp=b=>b.getWorldPosition(V(0,0,0));
 const add=(name,parent,pos)=>{const b=new T.Bone();b.name=name;b.position.copy(pos);parent.add(b);bones.push(b);return b};
 const info=[];
 for(const s of['L','R']){
  const sg=s==='L'?1:-1,up=by['UpArm_'+s],chest=by.Chest,foot=by['Foot_'+s];
  const cpos=V(sg*.045,up.position.y-.012,up.position.z*.5);
  const clav=add('Clavicle_'+s,chest,cpos);clav.add(up);up.position.sub(cpos);
  const ankle=wp(foot),toe=add('Toe_'+s,foot,V(0,-ankle.y*.62,.105));
  info.push({s,sg,clav:idx(clav.name),toe:idx(toe.name),chest:idx('Chest'),foot:idx('Foot_'+s),ankle,shoulder:wp(up),ball:ankle.z+.105});
 }
 for(const m of meshes){
  const g=m.g;if(!g||g.userData.lvExt||!g.attributes.skinIndex)continue;g.userData.lvExt=1;
  const P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight;
  const move=(i,from,to,f)=>{
   let a=-1,free=-1;for(let k=0;k<4;k++){const w=cget(W,i,k);if(cget(I,i,k)===from&&w>0)a=k;else if(w<=1e-5&&free<0)free=k}
   if(a<0||free<0||f<=0)return;const w=cget(W,i,a);
   cset(I,i,free,to);cset(W,i,free,w*f);cset(W,i,a,w*(1-f))};
  for(let i=0;i<P.count;i++){
   const x=P.getX(i),y=P.getY(i),z=P.getZ(i);
   for(const n of info){
    if(y<n.ankle.y+.02&&x*n.sg>0)move(i,n.foot,n.toe,sm((z-n.ball+.025)/.05));
    if(x*n.sg>0)move(i,n.chest,n.clav,.6*sm((Math.abs(x)-.07)/.11)*sm((y-n.shoulder.y+.13)/.1));
   }
  }
  I.needsUpdate=W.needsUpdate=true;
 }
}

/* ---- measurements taken from the model itself ---- */
function measure(M,B){
 const hipsY=.95,th=B.Thigh_L.position,sh=B.Shin_L.position,ft=B.Foot_L.position;
 const R={hipsY,l1:sh.length(),l2:ft.length(),ankleH:hipsY+th.y+sh.y+ft.y,ankleZ:th.z+sh.z+ft.z,
  hipX:Math.abs(th.x),footX:Math.max(.085,Math.abs(th.x+sh.x+ft.x)*.92),heel:-.065,ball:.105};
 let lo=1e9,hi=-1e9;
 M.traverse(o=>{if(!o.isSkinnedMesh||o.userData.suit)return;const P=o.geometry.attributes.position,I=o.geometry.attributes.skinIndex,W=o.geometry.attributes.skinWeight;if(!I)return;
  for(let i=0;i<P.count;i++){if(P.getY(i)>R.ankleH*.6||P.getX(i)<=0)continue;let w=0;for(let k=0;k<4;k++){const n=o.skeleton.bones[cget(I,i,k)];if(n&&(n.name==='Foot_L'||n.name==='Toe_L'))w+=cget(W,i,k)}
   if(w>.6){const z=P.getZ(i)-R.ankleZ;lo=Math.min(lo,z);hi=Math.max(hi,z)}}});
 if(hi>lo+.12){R.heel=clamp(lo+.012,-.11,-.03);R.ball=clamp(lo+(hi-lo)*.70,.07,.16)}
 const u=B.Fore_L.position,f=B.Hand_L.position;
 R.armA=Math.atan2(Math.abs(u.x),-u.y);R.elbow0=u.angleTo(f);
 return R;
}

/* ---- foot path of one leg over a cycle (character space, ankle relative to its footprint) ---- */
function roll(R,a){const p=a<0?R.heel:R.ball,H=R.ankleH;return{oz:p+H*Math.sin(a)-p*Math.cos(a),y:H*Math.cos(a)+p*Math.sin(a)}}
function footPath(R,g,lp){
 const z0=g.front*g.S*g.D;
 if(lp<g.D){const s=lp/g.D;
  const a=s<g.tFlat?g.strike*(1-sm(s/g.tFlat)):s>g.tRise?g.push*Math.pow(sat((s-g.tRise)/(1-g.tRise)),1.6):0,r=roll(R,a);
  return{stance:true,s,z:z0-g.S*lp,oz:r.oz,y:r.y,pitch:a}}
 const s=(lp-g.D)/(1-g.D),zA=z0-g.S*g.D,zB=z0,m=-g.S*(1-g.D)*.6,s2=s*s,s3=s2*s;
 let z=(2*s3-3*s2+1)*zA+(s3-2*s2+s)*m+(-2*s3+3*s2)*zB+(s3-s2)*m;
 const A=roll(R,g.push),B=roll(R,g.strike),u=sm(s),k=Math.pow(Math.sin(Math.PI*Math.min(1,s/.78)),2);
 const a=mix(g.push,g.strike,sm(s/.8));
 z-=g.kick*.22*k;
 const y=mix(A.y,B.y,u)+g.lift*Math.pow(Math.sin(Math.PI*s),1.3)+g.kick*k;
 return{stance:false,s,z,oz:mix(A.oz,B.oz,u),y:Math.max(y,roll(R,a).y+.012*Math.sin(Math.PI*s)),pitch:a};
}

/* ---- two-bone IK: returns world rotations for thigh and shin (bind rotations are identity) ---- */
function basis(v,side){const y=v.clone().normalize(),x=side.clone().addScaledVector(y,-side.dot(y)).normalize(),z=x.clone().cross(y);return new T.Matrix4().makeBasis(x,y,z)}
function aim(v0,s0,v1,s1){return new T.Quaternion().setFromRotationMatrix(basis(v1,s1).multiply(basis(v0,s0).transpose()))}
function solve(B,side,target,forward){
 const th=B['Thigh_'+side],sh=B['Shin_'+side],ft=B['Foot_'+side];
 const H=th.getWorldPosition(V(0,0,0)),l1=sh.position.length(),l2=ft.position.length();
 const d=target.clone().sub(H),full=l1+l2,knee=full*.975,len=d.length(),ext=len>knee?knee+(full*.9985-knee)*(1-Math.exp(-(len-knee)/(full*.9985-knee))):len,D=Math.max(ext,full*.34),dir=d.normalize();
 const a=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-a*a));
 const along=forward.dot(dir),pole=forward.clone().multiplyScalar(-dir.y).addScaledVector(Y,along);
 pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 const K=H.clone().addScaledVector(dir,a).addScaledVector(pole,h),A=H.clone().addScaledVector(dir,D),hinge=pole.clone().cross(dir).normalize();
 const qt=aim(sh.position,X,K.clone().sub(H),hinge),qs=aim(ft.position,X,A.clone().sub(K),hinge);
 const pq=th.parent.getWorldQuaternion(new T.Quaternion());
 th.quaternion.copy(pq.invert().multiply(qt));
 sh.quaternion.copy(qt.clone().invert().multiply(qs));
 return qs;
}

/* ---- body pose (everything except the leg IK) ---- */
function armPose(R,q,side,swing,out,flex){
 const sg=side==='L'?1:-1,a=R.armA;
 q['UpArm_'+side]=q1(X,swing).multiply(q1(Z,-sg*(a-out)));
 q['Fore_'+side]=q1(V(-Math.cos(a),-sg*Math.sin(a),0).normalize(),flex-R.elbow0);
 q['Hand_'+side]=eul(-.08,0,0);
}
function gaitPose(R,g,p){
 const w=TAU*p,c=Math.cos(w),lag=Math.cos(w-.2),mid=Math.cos(w-Math.PI*g.D),q={};
 const hips=V(g.sway*mid,R.hipsY-g.drop+g.bob*Math.cos(2*(w-Math.PI*g.D)),0);
 const roll_=g.proll*mid,yaw=g.pyaw*c,lean=g.lean;
 q.Hips=eul(lean*.25,-yaw,roll_);
 q.Spine=eul(lean*.5,yaw*.7,-roll_*.6);
 q.Chest=eul(lean*.4,yaw*.9,-roll_*.4);
 q.Neck=eul(-lean*.35,-yaw*.35,0);
 q.Head=eul(-lean*.5-.008*Math.cos(2*w),-yaw*.25,0);
 q.Clavicle_L=eul(0,.09*g.arm*c,0);q.Clavicle_R=eul(0,.09*g.arm*c,0);
 armPose(R,q,'L', g.arm*lag-g.afwd-lean*.35,g.out,g.elbow+g.evar*(Math.max(0,-lag)-.3*Math.max(0,lag)));
 armPose(R,q,'R',-g.arm*lag-g.afwd-lean*.35,g.out,g.elbow+g.evar*(Math.max(0,lag)-.3*Math.max(0,-lag)));
 q.Toe_L=new T.Quaternion();q.Toe_R=new T.Quaternion();
 return{hips,q};
}
function idlePose(R,t){
 const br=Math.sin(TAU*t/4),slow=Math.sin(TAU*t/8),look=.17*Math.sin(TAU*t/8+1)+.08*Math.sin(TAU*2*t/8),q={};
 const hips=V(.014*slow,R.hipsY-.012+.003*br,0);
 q.Hips=eul(.01,0,.012*slow);q.Spine=eul(.015,0,-.008*slow);q.Chest=eul(.01-.016*br,0,-.004*slow);
 q.Neck=eul(-.015,look*.35,0);q.Head=eul(-.01+.006*br,look*.65,0);
 q.Clavicle_L=eul(0,0,.015*br);q.Clavicle_R=eul(0,0,-.015*br);
 armPose(R,q,'L',.02+.012*br,.14,.24);armPose(R,q,'R',.02+.012*br,.14,.24);
 q.Toe_L=new T.Quaternion();q.Toe_R=new T.Quaternion();
 return{hips,q};
}

/* ---- clips ---- */
function proxyOf(bones){const by={},root=new T.Group();
 for(const b of bones){const o=new T.Object3D();o.name=b.name;o.position.copy(b.position);by[b.name]=o}
 for(const b of bones){const p=b.parent&&by[b.parent.name];(p||root).add(by[b.name])}
 by.Hips.position.set(0,.95,0);return{root,by}}
function makeClip(name,dur,N,fn,mode){
 const times=[],rows=[];for(let i=0;i<=N;i++){times.push(dur*i/N);rows.push(fn(i/N))}
 const tracks=Object.keys(rows[0].q).map(n=>new T.QuaternionKeyframeTrack(n+'.quaternion',times,rows.flatMap(r=>r.q[n].toArray())));
 tracks.push(new T.VectorKeyframeTrack('Hips.position',times,rows.flatMap(r=>r.hips.toArray())));
 return mode===undefined?new T.AnimationClip(name,dur,tracks):new T.AnimationClip(name,dur,tracks,mode);
}
function bakeLegs(R,P,g,p,pose){
 const B=P.by;for(const n in pose.q)if(B[n])B[n].quaternion.copy(pose.q[n]);B.Hips.position.copy(pose.hips);
 for(const s of['L','R']){const sg=s==='L'?1:-1,f=g?footPath(R,g,frac(p+(sg>0?0:.5))):{stance:true,z:0,oz:0,y:R.ankleH,pitch:0};
  P.root.updateMatrixWorld(true);
  const qs=solve(B,s,V(sg*R.footX,f.y,R.ankleZ+f.z+f.oz),Z);
  B['Foot_'+s].quaternion.copy(qs.invert().multiply(q1(X,f.pitch)));
  B['Toe_'+s].quaternion.copy(q1(X,f.stance&&f.pitch>0?-f.pitch*.9:0));
  for(const n of['Thigh_','Shin_','Foot_','Toe_'])pose.q[n+s]=B[n+s].quaternion.clone();
 }
 return pose;
}
function additive(name,dur,fn){
 return makeClip(name,dur,24,u=>{const d=fn(u),q={};for(const n of['Spine','Chest','Head','UpArm_L','UpArm_R'])q[n]=eul(...(d[n]||[0,0,0]));return{q,hips:V(0,d.y||0,0)}},T.AdditiveAnimationBlendMode);
}
function buildClips(R,P){
 const clips={};
 clips.Idle=makeClip('Idle',8,64,u=>bakeLegs(R,P,null,0,idlePose(R,u*8)));
 NAMES.forEach((n,i)=>{const g=TABLE[i];clips[n]=makeClip(n,g.S/g.v,60,p=>bakeLegs(R,P,g,p,gaitPose(R,g,p)))});
 const env=u=>Math.pow(Math.sin(Math.PI*u),2);
 clips.StartWalking=additive('StartWalking',.6,u=>({Spine:[.06*env(u),0,0],Head:[-.04*env(u),0,0]}));
 clips.StartRunning=additive('StartRunning',.8,u=>({Spine:[.14*env(u),0,0],Chest:[.07*env(u),0,0],Head:[-.14*env(u),0,0],y:-.035*env(u)}));
 clips.StopRunning=additive('StopRunning',.75,u=>({Spine:[-.13*env(u),0,0],Chest:[-.06*env(u),0,0],Head:[.1*env(u),0,0],UpArm_L:[-.25*env(u),0,0],UpArm_R:[-.25*env(u),0,0],y:-.05*env(u)}));
 for(const[n,s]of[['TurnLeft',1],['TurnRight',-1]])clips[n]=additive(n,1,u=>({Spine:[0,s*.09,0],Chest:[0,s*.1,0],Head:[0,s*.22,0]}));
 return clips;
}

function init(M){
 const U=M.userData,B=Object.fromEntries((U.bones||[]).map(b=>[b.name,b]));
 if(!B.Hips||!B.Toe_L)return U.loco=false;
 const R=measure(M,B),bake=proxyOf(U.bones),clips=buildClips(R,bake),P=proxyOf(U.bones),mixer=new T.AnimationMixer(P.root),act={};
 for(const n in clips){const a=mixer.clipAction(clips[n]);a.play();a.setEffectiveWeight(0);act[n]=a}
 const feet=()=>[{mode:'none'},{mode:'none'}];
 return U.loco={R,B,P,mixer,act,clips,feet:feet(),reset:feet,p:0,v:0,w:0,mw:0,drop:0,moving:false,boost:1,ov:null,x:null,z:0,t:0,running:false,turn:0};
}

/* how far the upper arm of one skin hangs out from vertical in its bind pose (the armour is modelled with its arms lower than the suit jacket) */
function armHang(mesh){
 const sk=mesh.skeleton,i=sk.bones.findIndex(b=>b.name==='UpArm_L'),f=sk.bones.findIndex(b=>b.name==='Fore_L'),g=mesh.geometry,P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,used=g.index?g.index.array:null;
 const sh=V(0,0,0).setFromMatrixPosition(sk.boneInverses[i].clone().invert());let x=0,y=0,n=0;
 for(let t=0,N=used?used.length:P.count;t<N;t++){const v=used?used[t]:t;let w=0;for(let k=0;k<4;k++)if(cget(I,v,k)===f)w+=cget(W,v,k);if(w>.6){x+=P.getX(v);y+=P.getY(v);n++}}
 return n>20?{a:Math.atan2(x/n-sh.x,sh.y-y/n),n}:null;
}
function suitArms(M,S){
 let suit=null,body=null,best=0,bestB=0;
 if(S.suitD===undefined){
  M.traverse(o=>{if(!o.isSkinnedMesh)return;const h=armHang(o);if(!h)return;if(o.userData.suit){if(h.n>best){best=h.n;suit=h}}else if(h.n>bestB){bestB=h.n;body=h}});
  if(!suit)return 0;S.suitD=0;
 }
 return S.suitD;
}

/* ---- per frame ---- */
function update(M,G,o){
 let S=M.userData.loco;if(S===undefined)S=init(M);if(!S)return 0;
 const{B,R,act}=S,dt=Math.max(1e-4,o.dt);
 const jumped=S.x===null||o.t-S.t>.3||Math.hypot(G.x-S.x,G.z-S.z)>1.2;
 const dist=jumped?0:Math.hypot(G.x-S.x,G.z-S.z);S.x=G.x;S.z=G.z;S.t=o.t;
 if(jumped){S.hold=null;S.feet=S.reset();S.drop=0;S.moving=false;S.v=0;S.mw=0;S.w=0;S.fresh=true}
 const target=(1-o.air)*(1-sat(o.cr*1.5))*(1-sat(o.land*3))*(o.pose?0:1);
 S.w=S.fresh?target:S.w+(target-S.w)*Math.min(1,dt*10);S.fresh=false;
 for(const n of['Clavicle_L','Clavicle_R','Toe_L','Toe_R'])B[n].quaternion.identity();
 if(S.w<.005){S.hold=null;S.airborne=true;S.feet=S.reset();S.moving=false;S.drop=0;return G.locoW=0}

 /* leaving the ground: ease from the last planted pose into the jump instead of solving legs toward a floor we left */
 if(!G.grounded&&S.hold){
  const bs=M.userData.bones,bd=M.userData.body,h=S.hold,u=S.w;
  bs.forEach((b,j)=>b.quaternion.slerp(h.q[j],u));B.Hips.position.lerp(h.hips,u);bd.position.lerp(h.bp,u);bd.quaternion.slerp(h.bq,u);
  S.airborne=true;S.moving=false;S.feet=S.reset();S.goals=null;
  return G.locoW=u;
 }
 const dbg=G.dbg!=null;
 const inst=dbg?G.dbg:dist/dt;S.v=dbg?G.dbg:S.v+(inst-S.v)*Math.min(1,dt*14);
 const moving=dbg?G.dbg>.05:(S.v>.14||(o.m>0&&o.sp>.05&&inst>.05));
 const g=gait(Math.max(.05,S.v));
 if(moving&&!S.moving&&S.airborne){S.p=0;S.boost=1}
 else if(moving&&!S.moving){
  /* first step: lift the foot that is further back */
  const f=G.face,fwd=i=>S.feet[i].mode==='none'?0:(S.feet[i].x-G.x)*Math.sin(f)+(S.feet[i].z-G.z)*Math.cos(f);
  S.p=fwd(1)<fwd(0)-.02?frac(g.D+.5):g.D;S.boost=.65;S.ov={n:o.run?'StartRunning':'StartWalking',t:0};
 }
 if(S.running&&!o.run&&S.v>3.2)S.ov={n:'StopRunning',t:0};
 if(!S.running&&o.run&&moving&&!S.ov)S.ov={n:'StartRunning',t:0};
 S.running=!!o.run&&moving;S.moving=moving;S.airborne=false;
 if(moving){S.p=frac(S.p+(dbg?S.v*dt:dist)/(g.S*S.boost));S.boost=Math.min(1,S.boost+dist*.3)}
 if(G.dbgPh!=null)S.p=frac(G.dbgPh/TAU-.25);

 /* clip weights */
 S.mw=dbg?(moving?1:0):S.mw+((moving?sm(S.v/.8):0)-S.mw)*Math.min(1,dt*9);
 for(const n in act)act[n].setEffectiveWeight(0);
 const vv=clamp(S.v,TABLE[0].v,TABLE[4].v);let i=1;while(i<4&&vv>TABLE[i].v)i++;
 const k=(vv-TABLE[i-1].v)/(TABLE[i].v-TABLE[i-1].v);
 const cyc=(n,w)=>{if(w<=0)return;act[n].setEffectiveWeight(w);act[n].time=S.p*S.clips[n].duration};
 cyc(NAMES[i-1],S.mw*(1-k));cyc(NAMES[i],S.mw*k);
 if(S.mw<1){act.Idle.setEffectiveWeight(1-S.mw);act.Idle.time=o.t%8}
 if(S.ov){S.ov.t+=dt;const d=S.clips[S.ov.n].duration;if(S.ov.t>=d)S.ov=null;else{act[S.ov.n].setEffectiveWeight(1);act[S.ov.n].time=S.ov.t}}
 S.turn+=(clamp((G.yr||0)/3,-1,1)-S.turn)*Math.min(1,dt*8);
 if(Math.abs(S.turn)>.01){const n=S.turn>0?'TurnLeft':'TurnRight';act[n].setEffectiveWeight(Math.abs(S.turn));act[n].time=0}
 S.mixer.update(0);

 /* keep the pose the rest of the game made, so jumps, crouching and landing blend in and out */
 const bones=M.userData.bones,body=M.userData.body;
 const prevQ=S.prevQ||(S.prevQ=bones.map(()=>new T.Quaternion())),prevH=B.Hips.position.clone(),prevBP=body.position.clone(),prevBQ=body.quaternion.clone();
 bones.forEach((b,j)=>prevQ[j].copy(b.quaternion));
 for(const b of bones){const s=S.P.by[b.name];if(s)b.quaternion.copy(s.quaternion)}
 if(G.suit===2){const d=suitArms(M,S);if(d)for(const[sd,sg]of[['L',1],['R',-1]]){const z=q1(Z,sg*d);B['UpArm_'+sd].quaternion.multiply(z);B['Fore_'+sd].quaternion.premultiply(z.clone().invert()).multiply(z)}}
 body.position.set(0,.95,0);body.quaternion.identity();
 B.Hips.position.copy(S.P.by.Hips.position);B.Hips.position.y-=.95;
 M.updateMatrixWorld(true);

 /* ---- where each foot goes, in the world ---- */
 const face=G.face,sin=Math.sin(face),cos=Math.cos(face),wade=G.wade?.22:0;
 // Stride follows velocity, while stance width and knee poles follow the torso.
 const speed=Math.hypot(G.vx,G.vz),free=G.lockMotion&&speed>.08;
 const strideX=free?G.vx/speed:sin,strideZ=free?G.vz/speed:cos;
 const world=(lx,lz)=>[G.x+cos*lx+strideX*lz,G.z-sin*lx+strideZ*lz];
 const ground=(x,z)=>{const h=o.ground(x,z)-wade;return Math.abs(h-(G.y-wade))>.6?M.position.y:h}; /* ignore walls and ledges too high to be a footing */
 const goals=['L','R'].map((side,n)=>{
  const sg=n?-1:1,F=S.feet[n],other=S.feet[1-n],lx=sg*R.footX;
  if(F.mode==='none'||dbg){const[x,z]=world(lx,0);Object.assign(F,{mode:'plant',x,z,yaw:face})}
  {const[hx,hz]=world(lx,0),ex=F.x-hx,ez=F.z-hz,far=Math.hypot(ex,ez),lim=moving?.66:.5;if(F.mode==='plant'&&far>lim){F.x=hx+ex*lim/far;F.z=hz+ez*lim/far}}
  let ax,az,y,pitch=0,yaw,stance=true,sw=0;
  if(moving){
   const lp=frac(S.p+(n?.5:0)),f=footPath(R,g,lp);
   if(dbg){const[x,z]=world(lx,f.z);Object.assign(F,{mode:f.stance?'plant':'swing',x,z,yaw:face,dx:0,dz:0,dyaw:0,s0:0})}
   if(f.stance){
    if(F.mode!=='plant'){const[x,z]=world(lx,f.z);F.mode='plant';F.x=x;F.z=z;F.yaw=face}
    yaw=F.yaw;ax=F.x+Math.sin(yaw)*(R.ankleZ+f.oz);az=F.z+Math.cos(yaw)*(R.ankleZ+f.oz);
   }else{
    stance=false;sw=f.s;
    if(F.mode!=='swing'){const[lx0,lz0]=world(lx,g.front*g.S*g.D-g.S*g.D);
     F.dx=F.x-lx0;F.dz=F.z-lz0;F.dyaw=angDiff(F.yaw,face);F.s0=Math.min(.7,f.s);F.mode='swing'}
    const kk=1-sm((f.s-F.s0)/Math.max(.2,(1-F.s0)*.85));
    const[x,z]=world(lx,f.z);F.x=x+F.dx*kk;F.z=z+F.dz*kk;F.yaw=face+F.dyaw*kk;
    yaw=F.yaw;ax=F.x+Math.sin(yaw)*(R.ankleZ+f.oz);az=F.z+Math.cos(yaw)*(R.ankleZ+f.oz);
   }
   y=f.y;pitch=f.pitch;
  }else{
   const[rx,rz]=world(lx,0);
   if(F.mode==='swing'){F.mode='step';F.u=0;F.fx=F.x;F.fz=F.z;F.fyaw=F.yaw;F.fh=Math.max(0,(F.y||R.ankleH)-R.ankleH);F.fp=F.pitch||0}
   else if(F.mode==='plant'){
    const err=Math.hypot(F.x-rx,F.z-rz),ye=Math.abs(angDiff(F.yaw,face));
    const oe=Math.hypot(other.x-world(-lx,0)[0],other.z-world(-lx,0)[1]);
    if((err>.3)||(other.mode==='plant'&&(err>.09||ye>.45)&&err+ye*.2>=oe+Math.abs(angDiff(other.yaw,face))*.2)){F.mode='step';F.u=0;F.fx=F.x;F.fz=F.z;F.fyaw=F.yaw;F.fh=0;F.fp=0}
   }
   /* a heel that was raised when we stopped settles instead of snapping flat */
   const was=F.pitch||0,flat=was-clamp(was,-5*dt,5*dt),rr=roll(R,flat);y=rr.y;pitch=flat;
   if(F.mode==='step'){
    F.u=Math.min(1,F.u+dt/.3);const u=sm(F.u);
    F.x=mix(F.fx,rx,u);F.z=mix(F.fz,rz,u);F.yaw=F.fyaw+angDiff(face,F.fyaw)*u;
    y+=.055*Math.sin(Math.PI*F.u)+F.fh*(1-u);pitch=F.fp*(1-u);stance=false;
    if(F.u>=1){F.mode='plant';stance=true}
   }
   const oz=F.mode==='plant'?roll(R,pitch).oz:0;yaw=F.yaw;ax=F.x+Math.sin(yaw)*(R.ankleZ+oz);az=F.z+Math.cos(yaw)*(R.ankleZ+oz);
  }
  F.y=y;F.pitch=pitch;
  /* terrain under the sole */
  const dx=Math.sin(yaw),dz=Math.cos(yaw),hy=ground(ax-dx*.06,az-dz*.06),ty=ground(ax+dx*.12,az+dz*.12);
  let gy=Math.max(ground(ax,az),hy,ty);if(!stance)gy=Math.min(gy,G.y-wade+.42); /* a swinging foot does not jump up to a kerb or rail beside it */let slope=Math.atan2(ty-hy,.18);if(Math.abs(slope)>.6)slope=0;
  F.gy=F.gy===undefined||jumped?gy:F.gy+(gy-F.gy)*Math.min(1,dt*(gy>F.gy?45:stance?30:14));
  F.sl=F.sl===undefined||jumped?slope:F.sl+(slope-F.sl)*Math.min(1,dt*14);
  const need=F.sl>0?0:0;
  return{side,F,stance,s:sw,pitch,yaw,sole:F.sl,pos:V(ax,Math.max(F.gy,gy-.02)+y+need,az)};
 });

 /* lower the pelvis when a supporting leg would otherwise have to stretch */
 let want=0;const L=(R.l1+R.l2)*.988;
 for(const gl of goals){
  const wt=gl.stance?1:sm((gl.s-.55)/.45);if(wt<=0)continue;
  const H=B['Thigh_'+gl.side].getWorldPosition(V(0,0,0)),h=Math.hypot(gl.pos.x-H.x,gl.pos.z-H.z);
  const maxY=gl.pos.y+Math.sqrt(Math.max(.2,L*L-h*h));want=Math.min(want,(maxY-H.y)*wt);
 }
 want=Math.max(want,moving?-.2:-.12);
 S.drop=jumped||dbg?want:S.drop+(want-S.drop)*Math.min(1,dt*(want<S.drop?35:7));
 B.Hips.position.y+=Math.min(S.drop,want*.6);
 M.updateMatrixWorld(true);

 const fwd=V(sin,0,cos);
 for(const gl of goals){
  const s=gl.side;
  {const hipY=B['Thigh_'+s].getWorldPosition(V(0,0,0)).y;if(!gl.stance)gl.pos.y=Math.min(gl.pos.y,hipY-.36)}
  gl.pitch=gl.F.fp2=jumped||dbg||gl.F.fp2===undefined?gl.pitch:gl.F.fp2+clamp(gl.pitch-gl.F.fp2,-18*dt,18*dt);
  gl.yaw=gl.F.fy2=jumped||dbg||gl.F.fy2===undefined?gl.yaw:gl.F.fy2+clamp(angDiff(gl.yaw,gl.F.fy2),-20*dt,20*dt); /* no one-frame foot flicks */
  const qs=solve(B,s,gl.pos,fwd);
  const fw=q1(Y,gl.yaw).multiply(q1(X,gl.pitch-(gl.stance?gl.sole:gl.sole*.4)));
  B['Foot_'+s].quaternion.copy(qs.invert().multiply(fw));
  const toe=gl.stance&&gl.pitch>0?-gl.pitch*.9:0;gl.F.toe=jumped||gl.F.toe===undefined?toe:gl.F.toe+clamp(toe-gl.F.toe,-9*dt,7*dt);
  B['Toe_'+s].quaternion.copy(q1(X,gl.F.toe));
 }

 {const h=S.hold||(S.hold={q:bones.map(()=>new T.Quaternion()),hips:V(0,0,0),bp:V(0,0,0),bq:new T.Quaternion()});
  bones.forEach((b,j)=>h.q[j].copy(b.quaternion));h.hips.copy(B.Hips.position);h.bp.copy(body.position);h.bq.copy(body.quaternion)}
 if(S.w<.999){const u=1-S.w,q=new T.Quaternion();
  bones.forEach((b,j)=>b.quaternion.slerp(q.copy(prevQ[j]),u));
  B.Hips.position.lerp(prevH,u);body.position.lerp(prevBP,u);body.quaternion.slerp(prevBQ,u)}
 if(S.w>.5)G.ph=S.p*TAU+Math.PI/2;
 S.goals=goals;
 return G.locoW=S.w;
}

/* ---- character controller: gradual starts, stops and turns on the ground ---- */
function steer(G,m,ux,uz,spd,h){
 let s=Math.hypot(G.vx,G.vz),dir=s>.02?Math.atan2(G.vx,G.vz):Math.atan2(ux,uz);
 const wade=G.wade?.6:1;
 if(m>0){
  const d=angDiff(Math.atan2(ux,uz),dir);
  if(s<.35)dir+=d;
  else if(Math.abs(d)>2.3&&s>1.6){s=Math.max(0,s-9*wade*h);G.vx=Math.sin(dir)*s;G.vz=Math.cos(dir)*s;return}
  else dir+=clamp(d,-1,1)*0+clamp(d,-Math.min(8,9/s)*h,Math.min(8,9/s)*h);
  s=s<spd?Math.min(spd,s+(s<1.4?3.5:4.5)*wade*h):Math.max(spd,s-6*h);
 }else s=Math.max(0,s-(s>2.5?7:5)*wade*h);
 G.vx=Math.sin(dir)*s;G.vz=Math.cos(dir)*s;
}
window.LVLoco={extendRig,update,steer,gait,TABLE};
})();
