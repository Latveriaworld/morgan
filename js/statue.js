/* Castle statue: DoctorDoom-sculpt-v2.glb is stored byte for byte (gzip + base64) at the end of this file
   and handed to the monument code (MON) below through window.__DOOM_GLB. */
(function(){
 var KEY='embedded:doom-statue',load=THREE.GLTFLoader.prototype.load;
 async function unpack(){
  const response=window.lvLocalBytes ? new Response(new ReadableStream({
   index:0,
   async pull(controller){
    const i=this.index++;
    controller.enqueue(new Uint8Array(await window.lvLocalBytes('monument-'+i)));
    if(this.index===20)controller.close()
   }
  })) : await fetch('statue.bin');
  if(!response.ok)throw Error('Statue HTTP '+response.status);
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
 THREE.GLTFLoader.prototype.load=function(url,onLoad,onProgress,onError){
  if(url!==KEY)return load.apply(this,arguments);
  var loader=this;
  unpack().then(function(buf){loader.parse(buf,'',onLoad,onError)}).catch(function(e){console.error(e);if(onError)onError(e)})};
 window.__DOOM_GLB=KEY;
})();
