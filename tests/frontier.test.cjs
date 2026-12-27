const test=require('node:test'),assert=require('node:assert/strict');
const F=require('../frontier'),M=require('../model'),L=require('../life'),D=require('../depths');
const reload=s=>M.valid(JSON.parse(JSON.stringify(s)));
function ready(snow=false){
 const s=M.fresh();Object.assign(s,{intro:true,registered:true,entered:true,scanned:true,runes:[0,1,0,1]});
 s.items[0]=true;M.solve(s,1);M.collect(s);
 if(snow){
  s.deep.arrived=true;
  for(let k=0;k<3;k++)for(let n=0;n<12&&!s.deep.done[k];n++)D.move(s,k,D.hint(k,D.snapshot(k,s.deep.moves[k]).mask));
  assert(D.finish(s,0))
 }
 return reload(s)
}
function walk(s,to){
 const a=s.camp;
 for(const p of F.path(a.floor,a.pos,to))assert(F.move(a,p));
 assert.equal(a.pos,to)
}
function home(s){s.camp.floor=-1;s.camp.pos=F.origin}
test('0.4 migration retains every stored field; recorded fish and achievements cannot be spent',()=>{
 const s=ready(true);const line=L.hook(s,4,()=>0);L.reel(s,line,line.center);s.postcards[1]=true;
 delete s.camp;const migrated=reload(s);
 assert.equal(migrated.camp.stock[6],0);assert(migrated.camp.memories);
 for(const key of Object.keys(s))assert.deepEqual(s[key],migrated[key]);
 assert(F.queue(migrated));migrated.bag[1]=1;
 const line2=L.hook(migrated,0);L.reel(migrated,line2,line2.center);
 assert(F.serve(migrated,1,2));assert.equal(migrated.fish,2);assert.equal(L.count(migrated),2);assert.equal(reload(migrated).camp.stock[6],0)
});
test('orders are atomic, respect the extra request, and a paid table stays closed on reload',()=>{
 const s=ready(),a=s.camp;assert(F.queue(s));assert(!F.queue(s));
 const r=F.menu(s,2)[0];assert(a.orders[2].picky);assert.equal(F.menu(s,2).length,1);
 assert.deepEqual(r.need,[8,0,12]);s.bag[0]=a.stock[2]=1;
 const old=structuredClone(s);assert(!F.serve(s,2,3));assert.deepEqual(s,old);
 a.stock[6]=1;const pay=F.serve(s,2,3).pay;
 assert.equal(pay,96);assert.equal(a.stock[6]+a.stock[2]+s.bag[0],0);
 assert.equal(s.coins,old.coins+96);assert(!F.serve(reload(s),2,3));assert(!F.swap(s,2));
 assert(F.swap(s,0));assert(!F.swap(s,0));assert(!F.serve(s,0,15));
});
test('no unavailable dish in 1,920 days across all kitchen, dairy and snow combinations',()=>{
 const seen=new Set();
 for(const snow of [false,true])for(const ranch of [0,1])for(const lv of [1,2,3,4]){
  const s=ready(snow),a=s.camp;
  a.builds=[lv,0,0,ranch];s.bag.fill(9999);a.stock.fill(9999);
  for(let day=1;day<=120;day++){
   assert(F.sleep(s));assert.equal(a.orders.length,lv+2);
   for(const [i,o] of a.orders.entries()){
    const menu=F.menu(s,i);assert(menu.length===(o.picky?1:2));
    for(const r of menu){assert(F.eligible(s,r));assert(r.ready);seen.add(r.id)}
    if((i+day)%3===0)assert(F.swap(s,i));
    assert(F.serve(s,i,F.menu(s,i)[0].id))
   }
   assert.equal(a.pin,-1);assert(F.valid(s));
   if(day%15===0)reload(s)
  }
 }
 assert.equal(seen.size,15)
});
test('a full season of player progression consumes all upgrade inputs, stops at max, grants milk and seats',()=>{
 const s=ready(true),a=s.camp;s.bag.fill(500);a.stock.fill(500);s.coins=5000;
 F.queue(s);assert(!F.build(s,0));assert(F.build(s,3));assert.equal(a.stock[7],502);
 for(let day=0;day<10;day++){
  for(let i=0;i<a.orders.length;i++){
   const r=F.menu(s,i)[0];assert(F.serve(s,i,r.id));
   if(F.canBuild(s,0)){assert(F.build(s,0));assert.equal(a.orders.length,a.builds[0]+2)}
  }
  assert(F.sleep(s));reload(s)
 }
 assert.equal(a.builds[0],4);assert(a.served>=22);
 for(let i=1;i<3;i++)while(F.canBuild(s,i)){
  const n=a.builds[i],gold=s.coins,ore=a.stock[1];assert(F.build(s,i));assert.equal(s.coins,gold-F.plans[i][n][1]);assert.equal(a.stock[1],ore-F.plans[i][n][3])
 }
 for(let i=0;i<4;i++)assert(!F.build(s,i));
 assert.deepEqual(a.builds,[4,4,3,1]);assert.equal(F.maxEnergy(a),42);assert.equal(F.maxHp(a),16);reload(s)
});
test('locked routes are refused. All walkable tiles, crossings, springs and letters are reachable',()=>{
 const fresh=M.fresh();assert(!F.queue(fresh));assert(!F.enter(fresh,0));assert(!F.enter(ready(),2));
 for(let k=0;k<3;k++){
  const s=ready(true);assert(F.enter(s,k));const a=s.camp;
  assert(F.percent(a,k)>0&&F.percent(a,k)<12);
  const m=F.maps[k],seen=new Set([F.origin]),q=[F.origin];
  for(const n of q)for(const z of [n-1,n+1,n-F.cols,n+F.cols])if(!seen.has(z)&&F.pass(k,z)){seen.add(z);q.push(z)}
  assert.equal(seen.size,m.land);assert.equal(m.nodes.length,m.byPos.size);
  for(const n of m.nodes){assert(seen.has(n.p));assert(F.path(k,F.origin,n.p).length)}
  assert(!F.move(a,F.at(32,13)));const pos=a.pos;
  assert(!F.enter(s,k));assert.equal(pos,a.pos);reload(s)
 }
});
test('the complete story route takes no draws and no fights. The soup and dragon are awarded once',()=>{
 const s=ready(true),a=s.camp;
 for(let k=0;k<3;k++){
  assert(F.enter(s,k));const m=F.maps[k];
  if(k===2){walk(s,m.nodes[1].p);assert(F.interact(s));assert.equal(a.stock[4],2)}
  walk(s,m.nodes.find(n=>n.type==='lamp').p);assert(F.interact(s));assert(!F.interact(s));reload(s);home(s)
 }
 assert(!F.serve(s,-1,15));s.bag[1]=1;const line=L.hook(s,0);L.reel(s,line,line.center);
 assert(F.serve(s,-1,15));assert(a.ending);assert(!F.serve(s,-1,15));assert.equal(a.wins+a.rolls,0);assert.equal(a.levels[6],1);
 assert.equal(a.stock[6],0);assert.equal(a.stock[4],1);assert.equal(a.mate,6);reload(s)
});
test('fatigue persists after leaving, no reroll on re-entry, sleep clears depletion but preserves fog progress',()=>{
 const s=ready(),a=s.camp;F.enter(s,0);const tree=F.maps[0].nodes[0];walk(s,tree.p);
 assert(F.interact(s));assert(!F.interact(s));assert.equal(a.energy,22);home(s);assert(F.enter(s,0));
 walk(s,tree.p);assert(!F.interact(s));const old=a.seen[0];
 while(!F.weary(a))assert(F.move(a,a.pos===tree.p?a.pos+1:tree.p));
 home(s);assert(!F.enter(s,0));s.plots[2]={kind:3,end:500};s.plots[3]={kind:2,end:0};F.sleep(s);
 assert.equal(a.spent[0].length,0);assert.equal(a.energy,24);assert.equal(s.plots[2].end,1);assert.equal(s.plots[3].end,0);
 assert([...old].every((v,i)=>v==='0'||a.seen[0][i]==='1'));reload(s)
});
test('three ball grades, resistance, helper leveling and wood bonus',()=>{
 const s=ready(),a=s.camp;F.enter(s,0);const tree=F.maps[0].nodes[0];
 walk(s,F.maps[0].nodes[3].p);assert.equal(F.here(a).kind,0);
 for(let i=0;i<6;i++){
  assert(F.chance(a,i,0)<F.chance(a,i,1));assert(F.chance(a,i,1)<=F.chance(a,i,2));
  for(let j=0;j<6;j++)if(F.pals[i][2]>F.pals[j][2])assert(F.chance(a,i,0)<F.chance(a,j,0))
 }
 assert(!F.interact(s,2));assert.equal(a.energy,24);
 assert(!F.interact(s,0,()=>.999).success);assert.equal(a.balls[0],3);assert.equal(a.attempts[0],1);
 assert(F.interact(s,1,()=>0).success);assert(!F.interact(s,0));assert.equal(a.mate,0);
 assert(!F.train(s,0));s.bag[0]=4;a.stock[0]=1;assert(F.train(s,0));assert.equal(a.stock[0],0);
 walk(s,tree.p);F.interact(s);assert.equal(a.stock[0],4);reload(s)
});
test('six enemies can be beaten at base strength with smart guarding. Retreat and damage are honored',()=>{
 for(let id=0;id<6;id++){
  const s=ready(true),a=s.camp;F.enter(s,id>>1);
  const target=F.maps[a.floor].nodes.find(n=>n.type==='foe'&&n.kind===id);
  walk(s,target.p);const turns=[];let r;
  do{
   turns.push(F.heavyTurn(id,turns.length)?1:0);
   r=F.duel(a,id,turns);
   if(!r.hp||!r.san){
    turns.length=0;
    do{turns.push(1);r=F.duel(a,id,turns)}while(r.foe)
   }
  }while(r.foe);
  assert(F.interact(s,turns,()=>.9).success);assert(!F.interact(s,turns));assert.equal(a.wins,1);reload(s)
 }
 const s=ready(),a=s.camp;F.enter(s,0);walk(s,F.maps[0].nodes[4].p);
 assert(!F.interact(s,[0]).success);assert.equal(a.hp,9);assert.equal(a.wins,0);assert(!F.interact(s,[0,0,0]));reload(s)
});
test('a discovery within four actions saves the choice. Collecting the album does not force a game',()=>{
 const s=ready(),a=s.camp;F.enter(s,0);
 for(let n of [0,2,6,7]){walk(s,F.maps[0].nodes[n].p);F.interact(s,undefined,()=>.99)}
 assert.equal(a.event,2);assert.equal(reload(s).camp.event,2);assert(!a.memories);assert(F.resolve(s,1));assert(a.memories);assert(!F.resolve(s,0))
});
test('coin-only draws include hard pity and unique helpers; no overdrafts',()=>{
 const s=ready(),a=s.camp;s.coins=0;assert(!F.draw(s));assert(!F.buy(s,1));s.coins=1200;
 for(let i=0;i<9;i++)assert.equal(F.draw(s,()=>.01).k,0);
 assert.equal(F.draw(s,()=>.01).k,2);assert.equal(a.builds[1],1);assert.equal(a.pity,0);
 assert.equal(F.draw(s,()=>.6).k,1);assert.equal(F.draw(s,()=>.98).k,3);assert.equal(a.mate,6);
 F.draw(s,()=>.999);assert.equal(a.stock[8],5);
 assert.equal(s.coins,1200-13*75);assert(F.buy(s,1));assert.equal(a.balls[1],2);reload(s)
});
test('invalid fog, stock, orders, positions, assistants and energy are rejected',()=>{
 for(const bad of [{floor:2},{floor:0},{energy:70},{pity:10},{hp:-1},{stock:['<b>']},{stock:Array(9).fill(-1)},
  {orders:[{}]},{seen:['1','','']},{attempts:[0]},{mate:4},{cooked:[]},{spent:[[99],[],[]]},{ending:true}]){
  const s=ready();Object.assign(s.camp,bad);assert.throws(()=>reload(s))
 }
});
test('three recipe milestones are permanent and affect the following plate, not the triggering one',()=>{
 const s=ready(),f=s.camp;F.queue(s);s.bag[0]=100;
 const r=()=>F.menu(s,0).find(v=>v.id===0);
 for(let i=0;i<16;i++){
  const before=r().pay,stars=[3,8,15].filter(n=>i>=n).length;
  assert.equal(before,37+(i%3===0?12:0)+6*stars);
  assert.equal(F.serve(s,0,0).pay,before);
  F.sleep(s);reload(s)
 }
 assert.equal(F.stars(f.cooked[0]),3)
});
