const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../model.js'),W=require('../world.js');
const json=s=>M.valid(JSON.parse(JSON.stringify(s)));
function ready(){
 return Object.assign(M.fresh(),{registered:true,entered:true,scanned:true,runes:[0,1,1,2],items:[true,false,false,false,false]})
}
test('all 3 solutions yield E at turn-in, only first title persists',()=>{
 for(let i=0;i<3;i++){
  let s=ready();assert.equal(M.solve(s,0),false);s.bag[5]=1;
  assert.equal(M.solve(s,i),true);s=json(s);assert.equal(M.grade(s),'F');
  assert.equal(M.collect(s).length,3);assert.equal(M.grade(s),'E');assert.equal(M.xp(s),100);
  const g=s.coins;assert.deepEqual(M.collect(s),[]);assert.equal(s.coins,g);
  for(let k=0;k<3;k++)assert.equal(M.solve(s,k),k!==i);
  assert.equal(json(s).route,i)
 }
});
test('D can be earned without combat, even after pre-enrollment farming',()=>{
 let s=M.fresh();for(let i=0;i<2;i++)M.tend(s,i);assert.deepEqual(M.collect(s),[]);
 s={...ready(),harvest:s.harvest,bag:s.bag,grown:s.grown};
 for(let i=2;i<6;i++){s.crop=i;M.tend(s,i,12345);M.tend(s,i,12346);s=json(s);M.tend(s,i,90000)}
 assert.equal(s.harvest,6);s.fish=2;s.friends[1]=s.friends[3]=true;
 M.solve(s,0);M.solve(s,1);M.collect(s);assert.equal(M.grade(json(s)),'D');assert(!s.items[3]);
});
test('water, offline time & planting traits',()=>{
 let s=M.fresh();M.tend(s,2,100);M.tend(s,2,200);
 assert.equal(s.plots[2].end,13700);M.tend(s,2,13000);assert.equal(s.bag[0],0);
 s=json(s);M.tend(s,2,16700);assert.equal(s.bag[0],1);
 s.items[1]=true;M.tend(s,3);M.tend(s,4);M.tend(s,3,1000);assert.equal(s.plots[4].end,14500);
 s.friends[1]=true;s.pet=1;M.tend(s,5,1234);assert.equal(s.plots[5].end,19234)
});
test('imports reject bad versions, indices & incomplete inventories',()=>{
 for(const bad of [{format:3},{map:4},{bag:[2,1]},{feed:[-1,0,0,0,0]},{x:NaN},{plots:[]},{pet:4},{claimed:Array(10).fill(true)},{scanned:true},{route:1}])
  assert.throws(()=>M.valid({...M.fresh(),...bad}));
 assert.deepEqual(json(M.fresh()),M.fresh())
});
test('all pairs of action points reachable on each map',()=>{
 W.spots.forEach((items,m)=>{
  for(const a of [...items,{x:W.spawn[m][0],y:W.spawn[m][1]}])for(const b of items){
    let path=W.path(m,a,b);assert(W.dist(path.at(-1)||a,b)<4);assert(path.every(p=>W.walk(m,p.x,p.y)));
  }
 })
});
test('active player can win, standing still can lose; cooldown and potion limits',()=>{
 const s=ready(),b=W.fight(s);assert(W.dodge(b));assert(!W.dodge(b));assert(!W.heal(b));b.hp=1;assert(W.heal(b));assert(W.heal(b));assert(!W.heal(b));
 for(const active of [true,false]){
  let f=W.fight(s),result='';
  for(let i=0;i<1200;i++){
   let dx=active?Math.cos(i/41):0;
   if(active&&i%100===0)W.dodge(f);
   if(active&&f.hp<=2)W.heal(f);
   result=W.update(f,1/60,dx,0,s);if(result==='win'||result==='loss')break;
  }
  assert.equal(result,active?'win':'loss');
 }
})
