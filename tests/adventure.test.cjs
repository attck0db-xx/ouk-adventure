const test=require('node:test'),assert=require('node:assert/strict');
const L=require('../adventure.js'),M=require('../model.js'),W=require('../world.js');
for(const b of L.boards)test('A complete hint path for '+b.title,()=>{
 const path=L.path(b,L.start(b));assert(path.length>0);
 let p=L.start(b);
 for(const [who,dir] of path){p=L.step(b,p,who,dir);assert.ok(p)}
 assert(L.done(b,p))
});
test('every reachable puzzle position has an escape and a solution',()=>{
 for(const board of L.boards){
  const q=[L.start(board)],keys=new Set(q.map(p=>p.join()));
  for(const p of q){
   for(let k=0;k<8;k++){
    const next=L.step(board,p,k>>2,k%4);if(!next)continue;
    // A reverse move exists, hence a return path to start then goal.
    assert.deepEqual(L.step(board,next,k>>2,3-k%4),p);
    if(!keys.has(next.join())){keys.add(next.join());q.push(next)}
   }
  }
  assert(q.some(p=>L.done(board,p)))
 }
});
test('adventure memory cards are untimed, the same card cannot be used twice',()=>{
 const deck=L.spread(()=>.999);
 assert.equal(L.flip(deck,0),'first');assert.equal(L.flip(deck,0),'skip');
 assert.equal(L.flip(deck,2),'miss');assert.deepEqual(deck.shown,[0,2]);
 assert.equal(L.flip(deck,2),'first');assert.equal(L.flip(deck,3),'match')
});
test('0.1 saves keep old inventory, farm, medals and completed quests',()=>{
 const s=M.fresh();s.registered=true;s.entered=true;s.grown[4]=true;s.feed[0]=3;s.bag[0]=6;
 M.collect(s);
 for(const key of ['moves','intro','gentleBest','lights','focus'])delete s[key];
 const next=M.valid(JSON.parse(JSON.stringify(s)));assert(next.intro);assert.equal(next.lights,0);
 for(const key in s)assert.deepEqual(next[key],s[key])
});
test('plot preview, growing countdown, mass watering and bonus harvest',()=>{
 const s=M.fresh();s.crop=3;assert.equal(M.field(s,3).name,'南瓜');
 M.tend(s,3,1000);s.crop=1;M.tend(s,4,1000);assert.equal(M.field(s,3).state,'dry');
 assert.equal(M.field(s,3).name,'南瓜');assert.equal(M.field(s,2).name,'胡萝卜');
 s.items[1]=true;M.water(s,-1,1000);assert.equal(M.field(s,3,2000).label,'26秒');assert(s.plots[4].end);
 assert.equal(M.field(s,3,28000).state,'ready');s.items[3]=true;M.tend(s,3,28000);assert.equal(s.bag[3],2)
});
test('standard battle can be beaten by lateral movement across refresh rates',()=>{
 for(const fps of [24,30,60,90,120,144])for(const gentle of [true,false]){
  let s=M.fresh(),b=W.fight(s,gentle),r,warning=false;
  for(let i=0;i<20*fps;i++){
    const dx=Math.sign(Math.cos(i/fps*1.5));
    r=W.advance(b,1/fps,dx,0,s);if(b.warning)warning=true;
    if(r)break
  }
  assert(warning);assert.equal(r,'win');assert(b.hp>0)
 }
});
