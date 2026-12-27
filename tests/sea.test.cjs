const test=require('node:test'),assert=require('node:assert/strict');
const D=require('../depths'),W=require('../world'),H=require('../life'),M=require('../model'),C=require('../cabin');
function ready(){
 const s=Object.assign(M.fresh(),{registered:true,entered:true,scanned:true,runes:[0,1,0,2]});
 s.items[0]=true;M.solve(s,1);M.collect(s);s.deep.arrived=true;s.map=3;[s.x,s.y]=W.spawn[3];return s
}
const reload=s=>M.valid(JSON.parse(JSON.stringify(s)));
function clear(s,k){
 let outcome;
 for(let i=0;i<32;i++){
  const q=D.snapshot(k,s.deep.moves[k]),hint=k<3?D.hint(k,q.mask):D.route(k,q.p)[0];
  outcome=D.move(s,k,hint);assert(outcome);assert.deepEqual(reload(s),s);
  if(outcome.won)return outcome
 }
 assert.fail('incomplete stage '+k)
}
test('0.3 migration preserves previous companions, relics, farm and hats with E badge',()=>{
 const s=ready();s.map=0;[s.x,s.y]=W.spawn[0];s.friends[4]=true;s.pet=4;s.feed[4]=2;H.furnish(s,15);
 delete s.deep;
 for(const k of ['friends','items','feed','petHats'])s[k]=s[k].slice(0,5);
 const t=reload(s);assert.equal(M.grade(t),'E');assert(!t.deep.arrived);assert.equal(t.pet,4);
 for(const k of ['friends','items','feed','petHats'])assert.deepEqual(t[k].slice(0,5),s[k]);
 assert.deepEqual(s.plots,t.plots);assert.equal(t.petHats[6],-1)
});
for(let i=0;i<3;i++)test('mirror '+(i+1)+' hint reaches the star from every possible layout',()=>{
 const board=D.mirrors[i];
 assert(!board.rocks.some(x=>board.mirrors.includes(x)));
 assert(!D.snapshot(i,[]).won);
 for(let mask=0;mask<2**board.mirrors.length;mask++){
  let m=mask;
  for(let t=0;t<board.mirrors.length&&!D.beam(i,m).won;t++){
   const j=D.hint(i,m);assert(j>=0&&j<board.mirrors.length);m^=1<<j
  }
  assert(D.beam(i,m).won)
 }
});
test('the companion opens gates and cannot push boxes',()=>{
 for(let k=3;k<=5;k++){
  const path=D.route(k,D.spawn(k));assert(path);
  let p=D.spawn(k);
  for(const code of path){
   const q=D.step(k,p,code);if(code>=4)assert.equal(p[2],q[2]);p=q;
   if(p.some(x=>D.boards[k-3][x]==='D'))assert.equal(D.boards[k-3][p[1]],'a')
  }
  assert(D.cleared(k,p));if(k>3)assert(path.some(n=>n>=4))
 }
});
test('a blocked crate can be rewound to its closest solvable position',()=>{
 const s=ready();let moves=s.deep.moves[3];
 for(const code of [0,0])assert(D.move(s,3,code));
 assert.equal(D.route(3,D.snapshot(3,moves).p),null);
 moves.pop();assert(D.route(3,D.snapshot(3,moves).p));assert(clear(s,3).first)
});
test('any three of six lanterns can finish the story, without fighting or 10 quests',()=>{
 let total=0;
 for(let i=0;i<4;i++)for(let j=i+1;j<5;j++)for(let k=j+1;k<6;k++){
  const s=ready(),start=s.coins;
  clear(s,i);clear(s,j);assert(!D.finish(s));clear(s,k);
  assert(!D.boss(s));assert(D.finish(s,k%2));assert(!D.finish(s));assert.equal(s.coins,start+114);
  assert.equal(reload(s).deep.reply,k%2);assert.equal(M.bonus(s),2);
  assert.equal(M.grade(s),'E');total++
 }
 assert.equal(total,20)
});
test('six clears and replays award two companions, finite echoes and no double rewards',()=>{
 const s=ready();for(let i=0;i<6;i++)assert(clear(s,i).first);
 const gold=s.coins;for(let i=5;i>=0;i--)assert(!clear(s,i).first);
 assert.equal(gold,s.coins);assert.equal(s.deep.charges,6);assert.equal(s.deep.echo,6);
 for(let i=0;i<3;i++)assert.equal(D.listen(s),i);
 assert.equal(D.listen(s),null);assert.deepEqual(s.bag,[2,0,0,0,2,2]);
 for(const pet of [5,6]){s.pet=pet;assert(H.furnish(s,16));assert(C.pet(reload(s)))}
});
test('hourglass consumes a grain only for crops still growing, companion and relics stack',()=>{
 const s=ready();clear(s,3);clear(s,0);clear(s,1);D.finish(s);
 assert.equal(D.bloom(s),0);M.tend(s,2);M.tend(s,3);M.water(s,2);
 assert.equal(D.bloom(s),2);assert.equal(D.bloom(s),0);assert.equal(s.deep.charges,2);
 const baseline=H.hook(s,4).half;s.pet=5;assert.equal(H.hook(s,4).half,baseline+5);
 s.pet=6;M.solve(s,2);M.tend(s,2);assert.equal(s.bag[0],3);
 s.items[4]=true;assert.equal(M.bonus(reload(s)),5)
});
test('corrupt saves cannot unlock a floor, grant companions, cloaks, unearned echoes or claim the finale',()=>{
 for(const change of [s=>s.deep.reply=0,s=>s.deep.charges=1,s=>s.deep.echo=1,s=>s.deep.finale=true,s=>s.deep.moves[3]=[99],
  s=>s.deep.moves[0]=[0,1],s=>s.friends[6]=true,s=>s.items[6]=true,s=>s.cloak=4,s=>s.deep.arrived=false]){
  const s=ready();change(s);assert.throws(()=>reload(s))
 }
 const fresh=M.fresh();assert.equal(D.move(fresh,2,0),null);fresh.map=3;assert.throws(()=>reload(fresh))
});
test('both tide modes have a visible dodge path at common refresh rates; standing still loses on standard',()=>{
 for(const hz of [24,30,60,90,120,144])for(const gentle of [true,false])for(const move of [true,false]){
  const s=ready(),b=W.fight(s,gentle);let x=240,warning=false,r;
  for(let i=0;i<20*hz;i++){
   if(b.gap!==null){x=b.gap;warning=true}
   r=W.advance(b,1/hz,move&&Math.abs(x-b.x)>3?x-b.x:0,0,s);if(r)break
  }
  assert(warning);assert(b.wall>=1);
  if(move||!gentle)assert.equal(r,move?'win':'loss')
 }
});
