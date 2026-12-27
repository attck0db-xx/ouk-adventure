const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../model.js'),H=require('../life.js'),A=require('../adventure.js'),C=require('../cabin.js');
const roundtrip=s=>M.valid(JSON.parse(JSON.stringify(s)));
const fixed=()=>0;
const garden=()=>Object.assign(M.fresh(),{registered:true,entered:true,scanned:true,runes:[0,1,2,1],items:[true,false,false,false,false]});
test('legacy saves keep prior catches and the duck without inventing species',()=>{
 const s=M.fresh();s.fish=9;s.friends[1]=true;s.pet=1;
 for(const key of Object.keys(H.fresh()))delete s[key];
 const restored=roundtrip(s);
 assert.equal(H.count(restored),0);assert.equal(restored.displayFish,-1);
 assert(restored.friends[1]);assert.equal(restored.fish,9);assert.equal(restored.pet,1);
 const line=H.hook(restored,0);H.reel(restored,line,line.center);
 assert.equal(restored.fish,10);assert.equal(H.count(restored),1);
 assert.deepEqual(roundtrip(restored),restored)
});
test('all 15 species obtainable in three successful catches per water, recorded exactly once per line',()=>{
 const s=M.fresh();let gold=s.coins;
 for(const w of H.waters){
  for(let k=0;k<3;k++){
   const line=H.hook(s,w.tier,fixed);
   const result=H.reel(s,line,line.center,()=>.9999999);
   assert(result.first);assert(result.record);assert.equal(result.length,H.fish[result.id].high);
   assert.equal(H.reel(s,line,line.center),null);gold+=w.price+5;
   assert.equal(s.coins,gold);assert.equal(s.friends[1],s.fish>=2);
   assert.deepEqual(roundtrip(s),s)
  }
  const line=H.hook(s,w.tier,fixed),again=H.reel(s,line,line.center,fixed);
  assert(!again.first&&!again.record);gold+=w.price;
  assert.equal(s.longest[line.id],H.fish[line.id].high)
 }
 assert.equal(H.count(s),15);assert.equal(s.coins,gold);assert.equal(s.displayFish,0);
 assert(H.put(s,14));assert.equal(roundtrip(s).displayFish,14)
});
test('increasing difficulty still leaves reachable hits at 24, 30, 60 and 144 fps',()=>{
 for(const [n,w] of H.waters.entries()){
  if(n>0){assert(w.width<H.waters[n-1].width);assert(w.period<H.waters[n-1].period)}
  for(const fps of [24,30,60,144])for(const slowReel of [false,true])for(let b=0;b<37;b++){
   const s=M.fresh();s.slowReel=slowReel;
   const line=H.hook(s,n,()=>b/37);
   assert.equal(line.period,w.period*(slowReel?1.8:1));
   let frames=0;
   for(let i=0;i<fps*line.period/2000;i++)if(H.hit(line,H.floatAt(line,1000*i/fps)))frames++;
   assert(frames>=3);if(n===0)assert(H.hit(line,H.floatAt(line,90000)))
  }
 }
});
test('a miss costs nothing and cannot pay out on a second press',()=>{
 const s=M.fresh(),before=structuredClone(s),line=H.hook(s,4);
 assert(!H.reel(s,line,0));assert(!H.reel(s,line,line.center));assert.deepEqual(s,before)
});
test('cabin previews never spend coins, all items can be removed and re-equipped at no cost',()=>{
 const s=M.fresh();s.coins=2500;
 for(const item of H.goods){
  const old=structuredClone(s),preview=H.preview(s,item.id);
  assert.deepEqual(s,old);assert.equal(H.equipped(preview,item.slot),item.id);
  assert(H.furnish(s,item.id));assert.deepEqual(roundtrip(s),s);
  assert(H.remove(s,item.id));assert.equal(H.equipped(s,item.slot),-1);
  assert(H.furnish(s,item.id));assert.equal(s.coins,old.coins-item.price)
 }
 assert.equal(s.owned.filter(Boolean).length,18);
 assert.equal(s.placed[0],1);assert.equal(s.placed[1],3)
});
test('separate pet outfits share ownership and show up on the walking sprites',()=>{
 const s=M.fresh();s.coins=100;const initial=C.pet(s),hero=C.hero(s);
 H.furnish(s,15);H.furnish(s,12);const paid=s.coins;const first=C.pet(s);
 assert.notDeepEqual(initial,first);assert.notDeepEqual(hero,C.hero(s));
 s.friends[1]=true;s.pet=1;assert.equal(H.equipped(s,7),-1);H.furnish(s,15);
 assert.equal(s.coins,paid);H.furnish(s,16);s.pet=0;
 assert.deepEqual(C.pet(roundtrip(s)),first);assert.equal(s.petHats[1],16)
});
test('invalid or unaffordable purchases and unknown fish cannot change the save',()=>{
 const s=M.fresh();s.coins=0;const before=structuredClone(s);
 for(const id of [-1,0,1.5,100]){assert(!H.furnish(s,id));assert(!H.remove(s,id));assert(!H.put(s,id))}
 assert.deepEqual(s,before)
});
test('malformed collection entries, unowned or mismatched furnishings and impossible rewards are rejected',()=>{
 const edits=[s=>s.longest[0]=30,s=>s.catches[0]=1,s=>s.displayFish=0,s=>s.placed[0]=1,
  s=>{s.owned[1]=true;s.placed[2]=1},s=>s.slowReel=1,s=>s.petHats[0]=12,
  s=>s.wallCard=0,s=>s.postcards=[true],s=>s.tales[1]=true,s=>s.pendingTale=0,s=>s.owned=[]];
 for(const edit of edits){const s=M.fresh();edit(s);assert.throws(()=>roundtrip(s))}
});
test('three untimed decks finish only after every pair, cards reward once and never add fish',()=>{
 const s=M.fresh();let gold=s.coins;
 for(let k=0;k<3;k++){
  const d=A.spread(()=>.999,k);assert.equal(d.faces.length,(3+k)*2);
  for(let j=0;j<d.faces.length;j+=2){
   assert.equal(A.flip(d,j),'first');assert.equal(A.flip(d,j+1),j===d.faces.length-2?'done':'match');
   assert.equal(A.flip(d,j),'skip')
  }
  assert.equal(d.turns,k+3);assert(!H.frame(s,k));
  gold+=H.cards[k][2];assert(H.winCard(s,k));assert.equal(H.winCard(s,k),0);
  assert.equal(s.coins,gold);assert.equal(s.wallCard,k)
 }
 assert(H.frame(s,0));assert.equal(roundtrip(s).wallCard,0);assert.equal(s.fish,0)
});
test('encounters persist between visits, support free and crop paths, and cannot be farmed twice',()=>{
 assert.equal(H.discover(M.fresh()),-1);let s=garden(),gold=s.coins;
 for(const k of [0,1,2]){
  assert.equal(H.discover(s,fixed),k);s=roundtrip(s);assert.equal(H.discover(s,()=>.99),k);
  assert.equal(H.helpOut(s,true),null);
  if(k!==1)s.bag[H.tales[k][3]]=1;
  const result=H.helpOut(s,k!==1);gold+=k===1?10:30;
  assert.equal(result.id,k);assert.equal(s.bag[H.tales[k][3]],0);assert.equal(s.coins,gold);
  assert(!H.helpOut(s,false))
 }
 assert.equal(H.discover(s),-1);assert(roundtrip(s).tales.every(Boolean))
});
