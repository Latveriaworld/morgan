/* One yaw owner per root. Positions remain in the world's collision controller. */
window.LVCombatMotion=(()=>{
 const {sin,cos,exp,atan2,hypot,abs,min,max,PI}=Math;
 const clamp=(x,a,b)=>max(a,min(x,b)), delta=(to,from)=>atan2(sin(to-from),cos(to-from));
 function turn(y,target,dt,rate=7.5,response=13){
   return y+clamp(delta(target,y)*(1-exp(-response*dt)),-rate*dt,rate*dt)
 }
 function begin(g,p,id){
   const h=atan2(p.x-g.x,p.z-g.z);
   return {p,heading:h,enemyYaw:h+PI,space:['thanos','hulk'].includes(id)?1.85:1.32,
     pace:0,prevX:p.x,prevZ:p.z,mode:'',time:0,cool:0,blend:0,aim:0,guard:0,dx:0,dz:0,pending:'',lean:0,side:0,step:0}
 }
 function request(s,kind){
   if(!s||s.busy||s.cool>0||s.pending)return;
   s.pending=kind
 }
 function input(s,g,ix,iz,m,dt){
   const dx=s.p.x-g.x,dz=s.p.z-g.z;
   if(hypot(dx,dz)>.12)s.heading=atan2(dx,dz);
   const a=sin(s.heading),b=cos(s.heading);
   let x=a*iz-b*ix,z=b*iz+a*ix;
   s.cool=max(0,s.cool-dt);
   if(s.pending&&g.grounded&&!s.cool){
     s.mode=s.pending;s.time=0;s.duration=s.mode==='dash'?.39:.46;s.cool=s.duration+.36;
     s.dx=m?x/m:s.mode==='dash'?a:-a;s.dz=m?z/m:s.mode==='dash'?b:-b;
     s.side=s.dx*(-b)+s.dz*a;
   }
   s.pending='';
   let speed=0;
   if(s.mode){
     const q=min(1,(s.time+dt*.5)/s.duration);
     speed=(s.mode==='dash'?9:7.6)*sin(PI*q);
     s.lean=sin(PI*q);s.time+=dt;
     x=s.dx;z=s.dz;m=1;
     if(s.time>=s.duration){s.mode='';s.lean=0}
   }
   s.blend+= (1-s.blend)*(1-exp(-dt*10));
   return [m?x/m:0,m?z/m:0,m,speed];
 }
 function velocity(s,g,x,z,v,h){
   const dx=x*v-g.vx,dz=z*v-g.vz;
   const u=min(1,h*(s.mode?85:v?19:28)/max(1e-7,hypot(dx,dz)));
   g.vx+=dx*u;g.vz+=dz*u
 }
 // Resolve only inward velocity. A glancing approach retains its tangential component.
 function separate(s,g){
   const x=g.x-s.p.x,z=g.z-s.p.z,r=hypot(x,z);
   if(r>s.space+.34)return;
   const nx=r>.001?x/r:-sin(s.heading),nz=r>.001?z/r:-cos(s.heading);
   const inward=g.vx*nx+g.vz*nz,limit=-max(0,r-s.space)*12;
   if(inward<limit){g.vx+=nx*(limit-inward);g.vz+=nz*(limit-inward)}
 }
 function face(s,g,cam,dt){
   const x=s.p.x-g.x,z=s.p.z-g.z;
   if(hypot(x,z)>.12)s.heading=atan2(x,z);
   g.face=turn(g.face,s.heading,dt);
   g.bank*=exp(-12*dt);
   const error=delta(s.heading+PI,cam.yaw);
   const gap=.038;
   cam.yaw=turn(cam.yaw,cam.yaw+error-clamp(error,-gap,gap),dt,3.8,8)
 }
 function pose(s,U,dt,shot,shield){
   const w=s.blend,l=s.lean;
   s.aim+=((shot>0?1:0)-s.aim)*(1-exp(-dt*24));
   s.guard+=((shield>0?1:0)-s.guard)*(1-exp(-dt*16));
   const guard=s.guard,aim=s.aim*(1-guard);
   U.spine.rotation.x+=w*(.075+.23*l);
   U.spine.rotation.z-=l*s.side*.31;
   U.head.rotation.x-=.06*w;
   U.armL.rotation.x+=(-.58-.37*guard-U.armL.rotation.x)*w;
   U.armR.rotation.x+=(-.42-1.15*aim-.53*guard-U.armR.rotation.x)*w;
   U.elbL.rotation.x+=(-1.12-.3*guard-U.elbL.rotation.x)*w;
   U.elbR.rotation.x+=(-1.18+1.06*aim-.22*guard-U.elbR.rotation.x)*w;
   U.armL.rotation.y+=w*(.22-U.armL.rotation.y);U.armR.rotation.y+=w*(-.18*(1-aim)-U.armR.rotation.y)
 }
 function release(n){
   if(n.layer&&n.resting){for(const [b,q] of n.resting)b.quaternion.copy(q);n.layer=false}
 }
 function npcStep(s,n,g,p,dt){
   const x=g.x-p.x,z=g.z-p.z;
   if(hypot(x,z)>.12)s.enemyYaw=turn(s.enemyYaw,atan2(x,z),dt,7,14);
   n.m.rotation.y=s.enemyYaw;
   const dx=p.x-s.prevX,dz=p.z-s.prevZ,d=hypot(dx,dz);
   s.prevX=p.x;s.prevZ=p.z;
   const v=min(6,d/max(dt,.0001));
   s.pace+=(min(1,v/.95)-s.pace)*(1-exp(-dt*18));
   const forward=dx*sin(s.enemyYaw)+dz*cos(s.enemyYaw);
   const lateral=dx*cos(s.enemyYaw)-dz*sin(s.enemyYaw);
   // A small radial correction while circling should not reverse the gait every frame.
   if(abs(forward)>d*.32)s.back=forward<0;
   const back=!!s.back;
   const steer=d>.00001?lateral/d*(back?-1:1):0;
   s.strafe=(s.strafe||0)+(steer-(s.strafe||0))*(1-exp(-dt*17));
   n.walk.setEffectiveWeight(s.pace);n.idle.setEffectiveWeight(1-s.pace);
   n.walk.setEffectiveTimeScale((back?-1:1)*v/n.speed);
   // Rewind the additive layer even when Three skips a constant channel.
   if(n.layer)release(n);
   n.mixer.update(dt);
   if(!n.resting)n.resting=Object.values(n.R).filter(Boolean).map(b=>[b,b.quaternion.clone()]);
   for(const [b,q] of n.resting)q.copy(b.quaternion);
   n.layer=true;
   const R=n.R,w=s.blend;
   // Use parent-space axes so named and generated skeletons share the same guard.
   if(!s.axis){s.axis=new THREE.Vector3();s.q=new THREE.Quaternion()}
   function bend(b,r){
     if(!b)return;
     b.parent.getWorldQuaternion(s.q).invert();
     s.axis.set(cos(s.enemyYaw),0,-sin(s.enemyYaw)).applyQuaternion(s.q);
     b.quaternion.premultiply(s.q.setFromAxisAngle(s.axis,r*w));
   }
   // Redirect a portion of the walking stride sideways without rotating the torso.
   if(abs(s.strafe)>.02&&s.pace>.015){
     const phase=cos(PI*2*n.walk.time/n.walk.getClip().duration);
     const step=phase*s.pace*.38;
     for(const leg of [R.thighl,R.thighr]){
       if(!leg)continue;
       const k=leg===R.thighl?1:-1;
       bend(leg,k*step*(1-Math.sqrt(max(0,1-s.strafe*s.strafe))));
       leg.parent.getWorldQuaternion(s.q).invert();
       s.axis.set(sin(s.enemyYaw),0,cos(s.enemyYaw)).applyQuaternion(s.q);
       leg.quaternion.premultiply(s.q.setFromAxisAngle(s.axis,k*step*s.strafe*w))
     }
   }
   const down=s.down||0;
   if(down){
    n.m.position.y-=n.h*.21*down;
    bend(R.thighl,-1.18*down);bend(R.shinl,1.76*down);bend(R.footl,-.58*down);
    bend(R.thighr,-.43*down);bend(R.shinr,1.98*down);
    bend(R.spine,.75*down);bend(R.head,.34*down)
   }
   bend(R.spine,.07);bend(R.arml,-.44);bend(R.armr,-.32);bend(R.forel,-1.04);bend(R.forer,-1.13);
   const guard=s.brace||0,side=s.evadeLean||0,u=s.swing||0;
   if(guard){
     bend(R.arml,-.65*guard);bend(R.armr,-.77*guard);
     bend(R.forel,-.38*guard);bend(R.forer,-.33*guard);
     bend(R.spine,.14*guard);bend(R.head,.16*guard)
   }
   if(side){
     const w=abs(side);
     n.m.position.y-=.09*w;bend(R.spine,.2*w);R.chest?.rotateZ(-.3*side);
     bend(R.thighl,-.36*w);bend(R.shinl,.64*w);
     bend(R.thighr,-.36*w);bend(R.shinr,.64*w)
   }
   if(u){
     const left=s.style==='backhand',both=s.style==='smash'||s.style==='cast'&&['invisible','haazareth'].includes(n.kind);
     const over=s.style==='smash',extend=over?min(0,u)*4.2-u*.92:-1.23*u;
     if(!left||both){bend(R.armr,extend);bend(R.forer,.98*u)}
     if(left||both){bend(R.arml,extend);bend(R.forel,.93*u)}
     R.spine?.rotateY((both?.08:left?-.54:.54)*u);
     bend(R.chest,(over?.54:.17)*u);
     if(n.kind==='remy'||n.kind==='deadpool')(left?R.arml:R.armr)?.rotateZ((left?-.57:.57)*u)
   }
 }
 return {release,turn,begin,request,input,velocity,separate,face,pose,npcStep};
})();
