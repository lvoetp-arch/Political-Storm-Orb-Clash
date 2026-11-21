/** Render each complete score once, then let the audio engine loop it without JS scheduling. */
const buffers=new Map<string,Promise<AudioBuffer>>();
export function musicBuffer(key:string,rate:number,seconds:number,score:(ctx:OfflineAudioContext)=>void):Promise<AudioBuffer>{
 const id=`${key}:${rate}`;let result=buffers.get(id);
 if(!result){
  result=(async()=>{const ctx=new OfflineAudioContext(1,Math.round(seconds*rate),rate);score(ctx);return ctx.startRendering();})();
  if(buffers.size>=4)buffers.delete(buffers.keys().next().value!);
  buffers.set(id,result);void result.catch(()=>{if(buffers.get(id)===result)buffers.delete(id);});
 }
 return result;
}
export class BufferedMusicLoop {
 private source:AudioBufferSourceNode|null=null;private requested=false;private generation=0;private offset=0;private startedAt=0;
 constructor(private ctx:AudioContext,private destination:AudioNode,private render:()=>Promise<AudioBuffer>){}
 start():void{
  if(this.requested||this.ctx.state!=='running')return;
  this.requested=true;const generation=++this.generation;
  void this.render().then(buffer=>{
   if(!this.requested||generation!==this.generation)return;
   if(this.ctx.state!=='running'){this.requested=false;return;}
   const source=this.ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration;source.connect(this.destination);
   source.onended=()=>source.disconnect();this.source=source;this.offset%=buffer.duration;this.startedAt=this.ctx.currentTime;source.start(0,this.offset);
  }).catch(()=>{if(generation===this.generation)this.requested=false;});
 }
 stop():void{
  this.requested=false;this.generation++;
  const source=this.source;this.source=null;
  if(source){if(source.buffer)this.offset=(this.offset+Math.max(0,this.ctx.currentTime-this.startedAt))%source.buffer.duration;try{source.stop();}catch{/* Already stopped. */}source.disconnect();}
 }
}
