// Encounter director. Uses the existing world coordinates, rigs and simulation clock.
window.LVClimax=(()=>{
 const sat=t=>Math.max(0,Math.min(1,t)),smooth=t=>(t=sat(t),t*t*(3-2*t));
 let theme;
 function score(ctx){
  if(!ctx||!window.LVFinalTheme)return;
  if(!theme){
   const str=atob(window.LVFinalTheme),bytes=new Uint8Array(str.length);
   for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);
   theme=ctx.decodeAudioData(bytes.buffer).catch(()=>{theme=null;return null})
  }
  return theme
 }
 function start(b,g,p,io){
  const T=THREE,m=b.move,root=new T.Group(),$=io.$,ui=$('.climax'),headline=$('.ctitle'),sub=$('.csub'),meter=$('.cfill'),tap=$('.ctap');
  io.scene.add(root);
  let time=0,elapsed=0,mode='intro',power=.38,lastTap=-1,nextSpark=0,pulse=0,side=0,disposed=false;
  let musicContext=null,music=null,gain=null,playing=false,impactDone=false,rankTime=0;
  const short=io.short,opening=short?.88:2.15;
  const a=new T.Vector3(),z=new T.Vector3(),meet=new T.Vector3(),up=new T.Vector3(0,1,0),axis=new T.Vector3();
  const view=new T.Vector3(),focus=new T.Vector3(),normal=new T.Vector3(),probe=new T.Vector3();
  function fx(geo,col,opacity){
   const material=new T.MeshBasicMaterial({color:col,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false});
   const mesh=new T.Mesh(geo,material);mesh.visible=false;root.add(mesh);return mesh
  }
  const tube=(col,alpha)=>fx(new T.CylinderGeometry(1,1,1,12,1,true),col,alpha);
  const blue=[tube(0x36caff,.38),tube(0xadffff,.96)],red=[tube(0xff3423,.44),tube(0xffcf65,.95)];
  const orb=fx(new T.SphereGeometry(1,18,12),0xfff7bc,.95);
  const flare=fx(new T.SphereGeometry(1,18,12),0xff9440,.24);
  const halo=fx(new T.TorusGeometry(.88,.025,6,48),0xff5c25,.95);
  const embers=Array.from({length:16},(_,i)=>fx(new T.OctahedronGeometry(.032),i%3?0xff6230:0xffd773,.85));
  function ray(pair,from,to,size){
   axis.subVectors(to,from);const len=axis.length();
   if(len>.0001)axis.normalize();else axis.copy(up);
   for(let i=0;i<2;i++){
    const r=pair[i],w=size*(i?.45:1);
    r.visible=len>.001;r.scale.set(w,len,w);r.position.lerpVectors(from,to,.5);r.quaternion.setFromUnitVectors(up,axis)
   }
  }
  function energy(on){
   halo.visible=on;
   halo.position.set(p.x,p.y+.18,p.z);halo.rotation.x=Math.PI/2;halo.scale.setScalar(1+.09*Math.sin(elapsed*8));
   for(let i=0;i<embers.length;i++){
    const e=embers[i];e.visible=on;if(!on)continue;
    const t=(i*.618+elapsed*.88)%1,q=i*2.4+elapsed*2.2,r=.6+t*.34;
    e.position.set(p.x+Math.sin(q)*r,p.y+.14+t*2.2,p.z+Math.cos(q)*r);
    e.scale.set(.58,Math.sin(t*Math.PI)*4,.58)
   }
  }
  function soundTrack(){
   if(playing||!io.audio.c)return;
   playing=true;const c=musicContext=io.audio.c;
   score(c)?.then(buffer=>{
    if(c!==io.audio.c||!buffer||disposed||mode==='win'||mode==='lose')return;
    music=c.createBufferSource();music.loop=true;music.buffer=buffer;
    gain=c.createGain();gain.gain.value=0;music.connect(gain);gain.connect(io.audio.output||c.destination);music.start()
   })
  }
  function volume(quiet=false){
   if(musicContext&&musicContext!==io.audio.c){musicContext=gain=music=null;playing=false}
   if(!gain)return;
   const v=quiet||!io.audio.on?0:io.mix.music*.006*(mode==='win'||mode==='lose'?sat(1-time):1);
   if(gain.target!==v){gain.target=v;gain.gain.setTargetAtTime(v,io.audio.c.currentTime,.12)}
  }
  function title(h,s){headline.textContent=h;sub.textContent=s}
  function set(type){
   m.cinematic=!!type;mode=type;time=0;b.cine=type;ui.className='climax '+(type||'fightlive');
   $('.fight').classList.toggle('cinematic',!!type);
   if(type){
    m.busy=true;m.mode=m.pending='';m.lean=0;g.vx=g.vz=0;
   }else m.busy=false;
   tap.hidden=type!=='clash';
   if(type==='intro')title(io.name,'I   /   Face-off');
   if(type==='charge')title('Beam clash','Get ready to tap');
   if(type==='clash')title('Overpower','Tap Space or the button');
   if(type==='strike')title('Final strike','');
   if(type==='win')title('Victory',io.name+'   /   Defeated');
   if(type==='lose')title('Defeat','The beam broke through');
   if(type==='down')title('Defeat','Armour depleted');
   if(!type){title('','');side=0}
  }
  b.stage=1;b.lift=0;m.down=0;ui.hidden=false;
  set('intro');
  function press(){
   if(mode==='intro'){time=Math.max(time,opening-.28);return}
   if(mode!=='clash'||time-lastTap<.065)return;
   lastTap=time;power=sat(power+.088);pulse=1;io.sound(650+power*870,.09)
  }
  tap.onclick=press;
  function phase(n){
   b.stage=n;rankTime=1.38;b.ai.interrupt();b.lift=0;m.swing=0;
   if(n===2)score(io.audio.c);
   if(n===3){m.rage=true;io.remix();soundTrack()}
   title(n===2?'II   /   Ascension':'III   /   Enraged',n===2?'Watch the landing zone':'Faster attacks  ·  shorter openings');
   ui.className='climax shift';io.ring(p,2.55,n===2?0x65dfff:0xff5828,.65);
   io.sound(n===2?470:175,.4)
  }
  function check(){
   if(mode)return;
   if(b.life<=0||b.hp<=0){
    b.ai.interrupt();b.act=b.bolt=b.wave=b.kick=b.recoil=null;
    b.fx.bolt(null);b.fx.ripple(null);b.fx.light(null);m.swing=m.brace=m.evadeLean=0;b.lift=0;
    b.down=b.fall=b.stun=b.flinch=b.flash=b.shake=0;g.impactShake=0;
    m.down=0;$('.hpbar').style.width=b.life+'%';$('.redbar').style.width=100*b.hp/b.max+'%';io.reset();set(b.life<=0?'down':'charge');io.sound(145,.55);return
   }
   if(b.stage===1&&b.hp<b.max*.6)phase(2);
   else if(b.stage===2&&b.hp<b.max*.25)phase(3)
  }
  function update(dt){
   elapsed+=dt;time+=dt;volume();energy(b.stage===3&&!mode);
   if(!mode){
    if(b.stage===3&&!playing)soundTrack();
    if(rankTime>0&&(rankTime-=dt)<=0){title('','');ui.className='climax fightlive'}
    return false
   }
   b.fx.tick(dt);pulse=Math.max(0,pulse-dt*4);g.impactShake*=Math.exp(-dt*8);
   if(mode==='intro'){
    if(time>=opening)set('');
    return true
   }
   if(mode==='down'||mode==='win'||mode==='lose'){
    const loss=mode!=='win';
    m.down=loss?0:smooth(time/.5);b.down=loss?.92-.42*sat(time/.49):0;
    m.swing=loss?1-smooth(time/.6):0;
    if(time>1.85){b.finished=true;volume(true);io.finish(!loss)}
    return true
   }
   const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz)||1,x=dx/d,y=dz/d;
   if(mode==='charge'&&d<4) {
    const l=Math.min(4-d,dt*3.4);
    io.move(p,p.x+x*l,p.z+y*l)
   }
   const raise=mode==='charge'?smooth(time/.64):1;
   m.style='cast';m.swing=raise;
   a.set(g.x+x*.56,g.y+1.29,g.z+y*.56);
   z.set(p.x-x*.36,p.y+Math.min(1.52,io.height()*.66),p.z-y*.36);
   if(mode==='charge'&&time>=1.18){set('clash');io.sound(900,.21)}
   if(mode==='clash'){
    power=sat(power-dt*.068);meter.style.width=(100*power)+'%';
    sub.textContent='Tap Space or below   ·   '+Math.max(0,7-time).toFixed(1)+'s';
    if(power>=.99){set('strike');io.sound(1400,.5)}
    else if(power<=0||time>=7){set('break');io.sound(130,.4)}
   }
   const winning=mode==='strike',losing=mode==='break';
   const travel=winning?smooth((time-.22)/.78):losing?smooth(time/.5):0;
   let f=winning?.81+.19*travel:losing?.18*(1-travel):.18+.64*power;
   meet.lerpVectors(a,z,f);
   const width=raise*(.18+.023*Math.sin(elapsed*39)+pulse*.075);
   ray(blue,a,meet,width*(winning?1+travel:1));ray(red,z,meet,width);
   orb.visible=flare.visible=true;orb.position.copy(meet);flare.position.copy(meet);
   orb.scale.setScalar(width*1.47);flare.scale.setScalar(width*(2.5+.35*Math.sin(elapsed*21)));
   if(elapsed>=nextSpark&&raise>.55){nextSpark=elapsed+.145;b.fx.burst(meet,0xffdf94,false)}
   if((winning||losing)&&travel>=1&&!impactDone){
    impactDone=true;
    const point=winning?z:a;
    b.fx.burst(point,winning?0x6defff:0xff562c,true);
    io.ring(winning?p:g,2.4,winning?0x88edff:0xff6536,.44);
    io.sound(95,.5);b.freeze=.09;g.impactShake=.145;
    if(losing){b.life=0;$('.hpbar').style.width='0%'}
    else{b.hp=0;$('.redbar').style.width='0%'}
    for(const obj of [...blue,...red,orb,flare])obj.visible=false;
    set(winning?'win':'lose')
   }
   return true
  }
  function pose(u){
   if(!mode||mode==='intro'||mode==='down')return;
   const v=mode==='charge'?smooth(time/.6):mode==='win'||mode==='lose'?1-smooth(time/.52):1;
   const k=mode==='strike'?smooth((time-.12)/.56):0;
   u.spine.rotation.x+=v*(-.18+.39*k-.08*pulse);
   u.spine.rotation.y+=v*.14;
   for(const side of ['L','R']){
    const arm=u['arm'+side],fore=u['elb'+side];
    arm.rotation.x+=(-1.48-arm.rotation.x)*v;
    fore.rotation.x+=(-.22-fore.rotation.x)*v;
    arm.rotation.y+=(side==='L'?.14:-.14)*v;
   }
  }
  function camera(cam,target,blocked){
   if(!mode)return;
   const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz)||1,x=dx/d,y=dz/d;
   const intro=mode==='intro',end=['win','lose','down'].includes(mode);
   const blend=intro?smooth(time/.32)*smooth((opening-time)/.44):end?smooth((1.85-time)/.52):mode==='charge'?smooth(time/.66):1;
   if(!blend)return;
   const spin=intro?.55*Math.cos(Math.PI*time/opening):.13*Math.sin(elapsed*.9);
   const half=Math.max(2.65,(d*.52+1.05)/Math.max(.24,Math.min(.66,(cam.aspect||1)*.46))),radius=half*(mode==='strike'?1-.2*smooth(time):1);
   focus.set((p.x+g.x)*.5,(p.y+g.y)*.5+1.07,(p.z+g.z)*.5);
   const position=s=>view.set(focus.x+radius*(s*y-x*spin),focus.y+.52+radius*.13,focus.z+radius*(-s*x-y*spin));
   function clear(){
    for(let i=1;i<=18;i++){
     probe.lerpVectors(focus,view,i/18);
     if(blocked(probe.x,probe.y,probe.z,!!g.int))return false
    }
    return true
   }
   if(!side){position(1);side=clear()?1:-1}
   position(side);if(!clear())return;
   normal.set(target.tx,target.ty,target.tz).lerp(focus,blend);
   cam.position.lerp(view,blend);cam.position.y+=g.impactShake||0;cam.lookAt(normal)
  }
  return {update,check,pose,camera,press,volume,get mode(){return mode},dispose(){
    disposed=true;if(m.rage){m.rage=false;io.remix()}if(music){music.stop();music.disconnect();gain.disconnect()}
    root.parent?.remove(root);for(const q of root.children){q.geometry.dispose();q.material.dispose()}
    tap.onclick=null;ui.hidden=true;$('.fight').classList.remove('cinematic')
  }}
 }
 return {start}
})();
