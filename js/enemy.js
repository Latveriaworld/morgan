// Per-fight controller. Time is simulation time, including hit stop and slow motion.
window.LVEnemy=(()=>{
 // Stand-off distance, advance speed, warning range, sidestep distance, recovery.
 const profiles={
  deadpool:[2.05,4.65,4.7,2.35,.84],red:[2.55,3.7,6.2,1.55,1.12],
  hulk:[3.05,3.5,4.1,1.25,1.34],thor:[5.8,3.2,12,1.65,1.04],
  remy:[6.6,3.85,13,2.45,.86],'spider-man':[5.1,4.25,11,2.7,.75],
  invisible:[6.2,3.25,12,1.85,1.05],ultron:[7.5,3.65,15,2.05,.94],
  thanos:[4.35,2.95,10,1.38,1.18],haazareth:[6.8,3.3,13,2.15,1.06]
 };
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const ease=t=>t*t*(3-2*t);
 function create(b,g,p,style,io){
  const id=b.id,[name,radius,damage,delay,color]=style;
  const [range,speed,reach,evade,recovery]=profiles[id];
  const close=['deadpool','red','hulk'].includes(id);
  const agile=['deadpool','spider-man','remy'].includes(id);
  const m=b.move;
  let state='approach',timer=1.12,side=1,nextTurn=1.85,cycles=0,defences=0;
  let vx=0,vz=0,stuck=0,dx=0,dz=0,dist=0,facing=0;
  let reaction=null,lastKind=-1,lastTime=-10,repeats=0,defendAt=.14,press=[],punish=false;
  let stepX=0,stepZ=0,moveSet=null,guardPose=0,lean=0,follow=false;
  const warnings=[];let guardRing=null;
  function clearWarnings(){while(warnings.length)io.dispose(warnings.pop())}
  function measure(){
   dx=g.x-p.x;dz=g.z-p.z;dist=Math.hypot(dx,dz);
   dx/=dist||1;dz/=dist||1;
   facing=dx*Math.sin(m.enemyYaw)+dz*Math.cos(m.enemyYaw)
  }
  function enter(s,t){state=s;timer=t;vx=vz=0}
  function observe(k){
   // A completed three-punch input is one commitment. Extra button taps are counted separately.
   if(k===2||k>3)return;
   repeats=k===lastKind&&b.age-lastTime<1.55?repeats+1:1;
   lastKind=k;lastTime=b.age;
   if(k===1){press=[];return}
   reaction={at:b.age+(repeats>1?.115:.175),expires:b.age+.39,kind:k,repeat:repeats>1}
  }
  function tap(k){
   if(k!==0&&k!==3)return;
   press=press.filter(t=>b.age-t<.94);press.push(b.age);
   if(press.length===5||repeats>=3){
    punish=true;press=[];
    if(!reaction)reaction={kind:k,at:b.age+.12,expires:b.age+.65,repeat:true}
   }
  }
  function brace(size,colour){
   if(guardRing)io.dispose(guardRing);
   guardRing=io.mark(p,size,colour)
  }
  function interrupt(){
   b.lift=0;clearWarnings();if(guardRing){io.dispose(guardRing);guardRing=null}moveSet=null;follow=false;b.guard=0;b.phase=0;b.targets=[];
   reaction=null;punish=false;repeats=0;press=[];lean=0;b.recover=0;
   enter('recover',1.3)
  }
  function defend(){
   if(!reaction)return false;
   if(b.age>reaction.expires){reaction=null;return false}
   if(b.age<reaction.at||b.age<defendAt||facing<.36||!io.clearPath(p,g))return false;
   const q=reaction;
   if(dist>(q.kind===3?3.3:17.5))return false;
   if(!q.repeat&&!punish&&q.kind===3)return false;
   if(!q.repeat&&!punish&&cycles===0&&defences===0)return false;
   reaction=null;
   const evadeNow=!punish&&(q.kind===0&&dist>4.4&&(agile||defences%2===1)||q.kind===3&&agile&&defences%2===1);
   defences++;defendAt=b.age+(agile?1.65:2.05);
   if(evadeNow){
    side=-side;
    stepX=dz*side*evade;stepZ=-dx*side*evade;
    if(q.kind===3){stepX-=dx*.85;stepZ-=dz*.85}
    enter('sidestep',.42);io.sound(670,.12)
   }else{
    b.guard=punish?.53:.62;enter('guard',b.guard);
    brace(1.04,0x56ccff);io.sound(960,.14)
   }
   return true
  }
  function walk(dt,advance,lateral){
   const w=1-Math.exp(-dt*11);
   vx+=((dx*advance+dz*lateral)-vx)*w;
   vz+=((dz*advance-dx*lateral)-vz)*w;
   const x=p.x,z=p.z;
   io.move(p,x+dt*vx,z+dt*vz);
   if(Math.hypot(p.x-x,p.z-z)<dt*.08&&Math.hypot(vx,vz)>.4){
    stuck+=dt;
    io.move(p,x+dz*side*speed*dt*.75,z-dx*side*speed*dt*.75);
    if(stuck>.24){side=-side;stuck=0}
   }else stuck=0
  }
  let specialCount=0,lastStage=1;
  function warn(counter=false,second=false){
   clearWarnings();reaction=null;follow=second;
   if(lastStage!==b.stage){lastStage=b.stage;specialCount=0}
   const variant=b.stage>1&&!counter&&!second?specialCount++%3:-1;
   const aerial=variant===0,area=variant===1;
   const shot=close&&b.stage===1&&!counter&&!second&&cycles%2===1&&dist>m.space+.9;
   const melee=aerial||!shot&&!area&&(close||dist<2.65&&(counter||cycles%2===1));
   const smash=id==='hulk'&&!shot&&!area&&!aerial,rush=melee&&!smash;
   const title=shot?(id==='red'?'Shield throw':id==='hulk'?'Rock throw':'Quick shot'):aerial?'Skyfall':area?(b.stage===3?'Crossfire':'Rupture'):counter?(rush?'Counter lunge':smash?'Counter smash':'Counter shot'):
    second?(id==='thor'?'Second thunderbolt':'Reverse slash'):
    rush&&!close?'Close strike':name;
   const rate=[0,1,1.18,1.39][b.stage];
   const wind=aerial?(b.stage===3?.95:1.18):area?(b.stage===3?.86:1.04):Math.max(.54,(second?.62:counter?.74:rush&&!close?.78:delay)/rate);
   const r=shot?1.65:aerial?2.35:area?1.8:smash?radius:rush?(id==='red'?1.85:1.58):radius;
   const target={x:g.x,y:g.y,z:g.z};
   const targets=smash?[{...p}]:[target];
   if(area){
    for(const f of [-2.9,2.9]){
     targets.push({x:g.x+f*dz,y:g.y,z:g.z-f*dx});
     if(b.stage===3)targets.push({x:g.x+f*dx,y:g.y,z:g.z+f*dz})
    }
   }else if(!melee&&!counter){
    if(id==='remy')for(const offset of [-2.8,2.8])targets.push({x:g.x+offset*dz,y:g.y,z:g.z-offset*dx});
    if(id==='haazareth')targets.push({...p});
    if(id==='thanos'){target.x-=dx*1.5;target.z-=dz*1.5}
    if(id==='invisible'){b.guard=wind*.69;brace(1.3,color)}
   }
   moveSet={area,aerial,title,targets,r,wind,rush,melee,smash,counter,second,
    power:aerial||area?Math.round(damage*(b.stage===3?1.23:1.08)):counter?Math.round(damage*1.2):rush&&!close?15:damage,
    travel:Math.max(0,dist-m.space-.09),dx,dz};
   b.phase=second?2:1;b.wind=b.wait=wind;b.targets=targets;
   for(const t of targets){
    warnings.push(io.mark(t,r,0xff4426),io.mark(t,r,0xffcb73))
   }
   io.sound(counter?840:440,.16);enter('warn',wind);
   if(counter){punish=false;repeats=0;press=[]}
  }
  function resolve(){
   b.lift=0;const a=moveSet;clearWarnings();measure();
   let inside=false;
   for(const t of a.targets){
    const clear=io.clearPath(p,t);
    if(!a.melee&&clear){
     if(id==='thor')io.beam({...t,y:t.y+15},t,color,.21);
     else io.beam(p,t,color,.14)
    }
    io.ring(t,a.r,color,.23);
    if(clear&&Math.hypot(g.x-t.x,g.z-t.z)<=a.r&&Math.abs(g.y-t.y)<1.55)inside=true
   }
   const dodge=m.mode==='dodge'&&m.time>.06&&m.time<.34;
   const contact=inside&&(!a.rush||(dist<m.space+.95&&facing>.32))&&io.clearPath(p,g);
   if(contact&&!dodge&&!b.down){
    io.hit({x:g.x-dx*.38,y:g.y+1.18,z:g.z-dz*.38},a.power,color,id);
   }else io.sound(240,.12);
   b.phase=0;b.recover=1;b.targets=[];b.guard=0;
   if(!a.aerial&&!a.area&&!a.second&&!a.counter&&!b.ending&&(id==='deadpool'||id==='thor')&&dist<=reach&&io.clearPath(p,g)){
    enter('link',.2)
   }else{
    cycles++;side=-side;nextTurn=b.age+1.65;
    enter('recover',recovery/(b.stage===3?1.42:b.stage===2?1.2:1)+(contact&&!dodge?0:.28))
   }
  }
  function tick(dt){
   measure();timer-=dt;
   if(guardRing&&b.guard<=0){io.dispose(guardRing);guardRing=null}
   if(b.age-lastTime>2.2){punish=false;repeats=0}
   if(b.fall){lean=0;return}
   if(state==='warn'){
    const a=moveSet,f=clamp(1-timer/a.wind,0,1);
    b.wait=Math.max(0,timer);
    for(let i=1;i<warnings.length;i+=2)warnings[i].scale.setScalar(a.r*(.08+.92*f));
    if(a.rush){
     if(a.aerial){
      const t=clamp((f-.12)/.88,0,1);
      b.lift=(p.room?1.05:2.35)*4*t*(1-t)
     }
     const u=t=>ease(clamp(a.aerial?(t-.14)/.82:(t-.48)/.49,0,1));
     const l=a.travel*(u(f)-u(f-dt/a.wind));
     io.move(p,p.x+a.dx*l,p.z+a.dz*l)
    }
    if(id==='thanos'&&!a.area&&!a.melee&&!a.counter)io.pull(dx,dz,dt);
    if(timer<=0)resolve();
    return
   }
   if(state==='link'){
    if(timer<=0){
     if(dist<=reach&&io.clearPath(p,g))warn(false,true);
     else enter('recover',recovery)
    }
    return
   }
   if(state==='sidestep'){
    const f=clamp(1-timer/.42,0,1),h=ease(f)-ease(clamp(f-dt/.42,0,1));
    lean=side*Math.sin(Math.PI*f);
    io.move(p,p.x+stepX*h,p.z+stepZ*h);
    if(timer<=0){lean=0;enter('approach',.23)}
    return
   }
   if(state==='guard'){
    if(timer>0&&b.guard>0)return;
    b.guard=0;enter('approach',.08)
   }
   if(state==='recover'){
    if(timer>0)return;
    enter('approach',.46)
   }
   if(defend())return;
   if(b.flinch&&!punish)return;
   if(b.age>=nextTurn){side=-side;nextTurn=b.age+1.75}
   const clear=dist<=(close&&b.stage===1&&cycles%2===1?10:reach)&&io.clearPath(p,g);
   if(timer<=0&&clear&&facing>.68&&!b.down){
    warn(punish);return
   }
   const advance=clamp((dist-range)*2.1,-speed*.69,speed);
   const lateral=side*(dist>reach?.38:!clear?speed*.84:agile?1.68:1.03);
   const pace=b.stage===3?1.45:b.stage===2?1.22:1;walk(dt,advance*pace,lateral*pace)
  }
  function pose(dt){
   guardPose+=((b.guard>0?1:0)-guardPose)*(1-Math.exp(-dt*19));
   m.brace=guardPose;m.evadeLean=lean;
   const a=moveSet;
   m.style=a?(a.smash||a.aerial?'smash':a.rush?(a.second?'backhand':'punch'):id==='thor'?'smash':'cast'):'';
   m.swing=b.recover||0;
   if(state==='warn'){
    const f=clamp(1-timer/a.wind,0,1);
    m.swing=f<.62?-.35*ease(f/.62):-.35+1.35*ease((f-.62)/.38)
   }
  }
  function status(){
   if(state==='warn')return (b.guard>0?'Guard / ':'')+moveSet.title+' · '+Math.max(0,timer).toFixed(1)+'s';
   if(state==='guard')return 'Guard · break with pulse';
   if(state==='sidestep')return 'Sidestep';
   if(state==='link')return 'Follow-up';
   if(state==='recover')return 'Opening · '+Math.max(0,timer).toFixed(1)+'s';
   return ''
  }
  return {observe,tap,tick,pose,status,interrupt,dispose(){b.lift=0;clearWarnings();if(guardRing){io.dispose(guardRing);guardRing=null}},get state(){return state},get action(){return moveSet}}
 }
 return {create,profiles}
})();
