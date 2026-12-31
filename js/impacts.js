// Per-encounter effect pool. All streaks and fragments share one draw call.
window.LVImpacts=function(scene){
 const T=THREE,group=new T.Group(),N=144,temp=new T.Object3D(),tint=new T.Color();
 scene.add(group);
 const bits=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({toneMapped:false}),N);
 bits.frustumCulled=false;bits.instanceMatrix.setUsage(T.DynamicDrawUsage);bits.count=0;group.add(bits);
 const pool=Array.from({length:N},()=>({life:0}));let cursor=0;
 function mesh(geometry,color,opacity){
  const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
  group.add(m);m.visible=false;return m
 }
 const orb=(color,alpha)=>mesh(new T.SphereGeometry(1,12,8),color,alpha);
 const core=orb(0xffffff,.95),halo=orb(0x35bbff,.36),trail=mesh(new T.CylinderGeometry(.085,.004,1,10),0x62dfff,.72);
 const wave=mesh(new T.RingGeometry(.93,1,72),0x89ecff,.8);wave.rotation.x=-Math.PI/2;
 const bursts=Array.from({length:5},()=>({m:orb(0xffffff,.8),life:0}));let n=0;
 const axis=new T.Vector3(0,1,0),dir=new T.Vector3();
 function light(p,size){
  core.visible=halo.visible=!!p;if(!p)return;
  core.position.copy(p);halo.position.copy(p);core.scale.setScalar(size);halo.scale.setScalar(size*2.45)
 }
 function bolt(p){
  trail.visible=!!p;light(p,.122);if(!p)return;
  const len=Math.min(p.travel,1.8);
  dir.set(p.dx,p.dy,p.dz);trail.quaternion.setFromUnitVectors(axis,dir);
  trail.scale.y=len;trail.position.copy(p).addScaledVector(dir,-len*.5)
 }
 function ripple(p){
  wave.visible=!!p;if(!p)return;
  wave.position.set(p.x,p.y+.19,p.z);wave.scale.setScalar(p.r);wave.material.opacity=.96-.07*p.r
 }
 function burst(p,color,heavy){
  const a=bursts[n++%bursts.length];a.life=a.max=heavy?.235:.135;
  a.m.position.copy(p);a.m.material.color.setHex(color);a.m.visible=true;a.m.scale.setScalar(.23);a.m.material.opacity=.95;
  const random=Math.random;
  for(let i=0;i<(heavy?46:18);i++){
   const v=pool[cursor++%N],theta=random()*6.283,s=(1+random()*4)*(heavy?1.45:1);
   v.x=p.x;v.y=p.y;v.z=p.z;v.floor=p.y-1;v.vx=Math.cos(theta)*s;v.vz=Math.sin(theta)*s;v.vy=(random()-.25)*7;
   v.chunk=heavy&&i%5===0;v.life=v.max=v.chunk?.64:.12+random()*.28;
   v.color=v.chunk?0x755848:i%3===0?color:i%2?0xffb346:0xfff6cc
  }
  tick(0)
 }
 function tick(dt){
  let j=0;
  for(const v of pool){
   if(v.life<=0||(v.life-=dt)<=0)continue;
   v.vy-=16*dt;v.x+=dt*v.vx;v.y+=dt*v.vy;v.z+=dt*v.vz;
   if(v.y<v.floor){v.y=v.floor;v.vy=Math.abs(v.vy)*.35}
   const w=v.life/v.max;
   temp.position.set(v.x,v.y,v.z);
   if(v.chunk){temp.rotation.set(v.life*9,v.x,v.z);temp.scale.setScalar(.08*Math.sqrt(w))}
   else{temp.lookAt(v.x+v.vx,v.y+v.vy,v.z+v.vz);temp.scale.set(.023*w,.023*w,.26*w)}
   temp.updateMatrix();bits.setMatrixAt(j,temp.matrix);bits.setColorAt(j++,tint.setHex(v.color))
  }
  bits.count=j;if(j){bits.instanceMatrix.needsUpdate=bits.instanceColor.needsUpdate=true}
  for(const a of bursts)if(a.life>0){
   a.life-=dt;a.m.visible=a.life>0;a.m.material.opacity=Math.max(0,a.life/a.max)**2;
   a.m.scale.setScalar(.23+5*(a.max-a.life))
  }
 }
 return {tick,light,bolt,ripple,burst,dispose(){
  scene.remove(group);for(const m of group.children){m.geometry.dispose();m.material.dispose();m.dispose?.()}
 }}
}
