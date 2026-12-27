const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../music.js'),'utf8');
function page(store=new Map()){
 function node(){
   const handlers={};
   return {addEventListener(name,callback){handlers[name]=callback},
     emit(name,target=this){handlers[name]({target})},
     setAttribute(key,value){this[key]=value}};
 }
 const score=Object.assign(node(),{paused:true,plays:0,
   async play(){this.plays++;if(this.blocked)throw Error('Denied');this.paused=false},
   pause(){this.paused=true}});
 const tidescore={...score};
 const music=node(),volume=node(),window=node();
 const document=Object.assign(node(),{getElementById:id=>({score,tidescore,music,volume})[id]});
 vm.runInNewContext(source,{window,document,localStorage:{
   getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)
 }});
 return {score,tidescore,music,volume,document,window}
}
test('music starts with one gesture, pauses in background and resumes when visible',()=>{
 const {score,document,window}=page();
 window.emit('pageshow');assert.equal(score.plays,0);
 document.emit('pointerdown');document.emit('click');assert.equal(score.plays,1);
 document.hidden=true;document.emit('visibilitychange');assert(score.paused);
 document.hidden=false;document.emit('visibilitychange');assert(!score.paused);
 window.emit('pagehide');assert(score.paused)
});
test('user mute and volume survive restarts, a zero slider can be unmuted',()=>{
 const store=new Map(),a=page(store);
 a.volume.value='22';a.volume.emit('input');assert.equal(a.score.volume,.22);
 a.music.emit('click');assert(a.score.paused);
 const b=page(store);b.document.emit('keydown');assert(b.score.paused);
 assert.equal(b.score.volume,.22);b.music.emit('click');assert(!b.score.paused);
 b.volume.value='0';b.volume.emit('input');assert(b.score.paused);
 b.music.emit('click');assert(!b.score.paused&&b.score.volume>0)
});
test('blocked playback offers a retry and keeps the music control usable',async()=>{
 const {score,document,music}=page();
 score.blocked=true;document.emit('click');await new Promise(r=>setImmediate(r));
 assert.equal(music['aria-pressed'],'false');assert(score.paused);
 score.blocked=false;document.emit('click',music);music.emit('click');
 assert(!score.paused);assert.equal(music['aria-pressed'],'true')
});

test('only the active floor plays music and muting persists through a transition',()=>{
 const {score,tidescore,music,document,window}=page();
 document.emit('click');window.oukFloorMusic(true);
 assert(score.paused&&!tidescore.paused);assert.equal(tidescore.plays,1);
 window.oukFloorMusic(true);assert.equal(tidescore.plays,1);
 music.emit('click');window.oukFloorMusic(false);
 assert(tidescore.paused&&score.paused);music.emit('click');
 assert(!score.paused&&tidescore.paused)
});
