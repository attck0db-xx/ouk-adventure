// Puzzle state contains only persistent moves. All beam segments and moving pieces are derived.
const Depths=(()=>{
 const names=['借一束月光','两次折返','光的潮汐','送灯上岸','隔水相助','守住回声'];
 const clues=['点击斜镜旋转，照亮右边的星灯。','光要绕过紫晶。试着从下方靠近星灯。','让光穿过中间的空隙，再沿下边折返。',
  '走到木箱后面，把箱子推到金色星格。','伙伴踩住蓝色踏板，门打开后由你推箱。','让伙伴先去蓝色踏板。你要绕到箱子下方。'];
 // A cell index is x + 7*y. Directions follow the clockwise order.
 const mirrors=[
  {start:21,end:13,mirrors:[23,9,18],rocks:[24,25,17,19,20]},
  {start:7,end:20,mirrors:[9,23,26,19,12,15],rocks:[10,11,17,18,14,28,32]},
  {start:14,end:6,mirrors:[15,1,4,25,26,5,10,22],rocks:[9,16,17,20,23,24,28,31]}
 ];
 const boards=[
  ['#######','#.....#','#.H.B.#','#P..X.#','#######'],
  ['#######','#P.a..#','###.###','#H.BDX#','#######'],
  ['##..X##','#.##D##','#.H.B.#','#..#..#','#P.a..#']
 ].map(rows=>rows.join(''));
 const adj=(cell,d)=>{
  const next=cell+[1,7,-1,-7][d];
  if(next<0||next>=35||d===0&&cell%7===6||d===2&&cell%7===0)return -1;
  return next
 };
 function beam(k,mask){
  const b=mirrors[k],path=[],seen=new Set();
  let i=b.start,d=0,won=false;
  while(i>=0&&!seen.has(i*4+d)){
   seen.add(i*4+d);
   const j=b.mirrors.indexOf(i),enter=d;
   if(j>=0)d^=(mask>>j&1)?3:1;
   path.push({i,enter,d});
   if(i===b.end){won=true;break}
   if(b.rocks.includes(i))break;
   i=adj(i,d)
  }
  return {path,won}
 }
 const goals=mirrors.map((b,k)=>Array.from({length:1<<b.mirrors.length},(_,i)=>i).filter(m=>beam(k,m).won));
 const bits=n=>n===0?0:1+bits(n&(n-1));
 function hint(k,m){
  const diffs=goals[k].map(g=>g^m).sort((a,b)=>bits(a)-bits(b));
  return mirrors[k].mirrors.findIndex((_,i)=>(diffs[0]>>i)&1)
 }
 function spawn(k){const b=boards[k-3];return [...'HPB'].map(c=>b.indexOf(c))}
 function step(k,p,code){
  const b=boards[k-3],who=code>>2,d=code%4,to=adj(p[who],d);
  if(to<0||b[to]==='#'||to===p[1-who])return null;
  const q=p.slice();q[who]=to;
  if(to===p[2]){
   if(who===1)return null;
   const box=adj(to,d);
   if(box<0||b[box]==='#'||box===p[1])return null;
   q[2]=box
  }
  if(b[q[1]]!=='a'&&q.some(v=>b[v]==='D'))return null;
  return q
 }
 const cleared=(k,p)=>boards[k-3][p[2]]==='X';
 function route(k,start){
  const encode=p=>p[0]+35*(p[1]+35*p[2]);
  const queue=[{p:start,path:[]}],seen=new Set([encode(start)]);
  for(let n=0;n<queue.length;n++){
   const {p,path}=queue[n];
   if(cleared(k,p))return path;
   for(let code=0;code<8;code++){
    const q=step(k,p,code);if(!q||seen.has(encode(q)))continue;
    seen.add(encode(q));queue.push({p:q,path:[...path,code]})
   }
  }
  return null
 }
 const layout=[0,3,12];
 function snapshot(k,moves){
  if(k<3){
   const mask=moves.reduce((v,i)=>v^(1<<i),layout[k]);
   return {mask,...beam(k,mask)}
  }
  let p=spawn(k);
  for(const move of moves){p=step(k,p,move);if(!p)return null}
  return {p,won:cleared(k,p)}
 }
 const fresh=()=>({arrived:false,done:names.map(()=>false),moves:names.map(()=>[]),
  finale:false,reply:-1,charges:0,record:[0,0],echo:0});
 const count=s=>s.deep.done.filter(Boolean).length;
 const boss=s=>s.deep.record.some(Boolean);
 function valid(s){
  const a=s.deep;
  if(!a||![a.arrived,a.finale].every(x=>typeof x==='boolean')||!Number.isInteger(a.charges)||a.charges<0||
   !Array.isArray(a.record)||a.record.length!==2||!a.record.every(x=>Number.isInteger(x)&&x>=0&&x<=1e9)||
   !Number.isInteger(a.echo)||a.echo<0||a.echo>6||!Array.isArray(a.done)||a.done.length!==6||!a.done.every(x=>typeof x==='boolean')||
   !Array.isArray(a.moves)||a.moves.length!==6)return false;
  if((a.finale?![0,1].includes(a.reply):a.reply!==-1)||(a.arrived&&!s.reported)||(!a.arrived&&(s.map===3||a.echo||count(s)||boss(s)||a.moves.some(m=>m?.length)))||
     a.echo>count(s)||(count(s)-a.echo)%2!==0||a.charges>count(s)||a.finale&&count(s)<3||s.friends[5]!==a.done.slice(0,3).some(Boolean)||
     s.friends[6]!==a.done.slice(3).some(Boolean)||s.items[5]!==!!count(s)||s.items[6]!==a.finale||
     s.cloak===4&&!boss(s))return false;
  return a.moves.every((m,k)=>Array.isArray(m)&&m.length<=512&&m.every(x=>Number.isInteger(x)&&x>=0&&x<(k<3?mirrors[k].mirrors.length:8))&&snapshot(k,m)?.won===false)
 }
 function move(s,k,code){
  const a=s.deep;
  if(!a.arrived||!Number.isInteger(k)||k<0||k>=6||!Number.isInteger(code)||code<0||code>=(k<3?mirrors[k].mirrors.length:8))return null;
  const moves=a.moves[k];if(moves.length>=512)return null;
  const next=snapshot(k,[...moves,code]);if(!next)return null;
  if(!next.won){moves.push(code);return {won:false}}
  const first=!a.done[k],size=moves.length+1,pet=k<3?5:6,met=!s.friends[pet];
  a.moves[k]=[];
  if(first){
   a.done[k]=true;s.friends[pet]=true;a.charges++;s.items[5]=true;a.echo++;s.coins+=18
  }
  return {won:true,first,met,pet,size}
 }
 function listen(s){
  if(s.deep.echo<2)return null;
  const n=(count(s)-s.deep.echo)/2;
  s.deep.echo-=2;s.bag[[0,4,5][n]]+=2;
  return n
 }
 function finish(s,reply=0){
  if(![0,1].includes(reply)||!s.deep.arrived||count(s)<3||s.deep.finale)return false;
  s.deep.finale=true;s.deep.reply=reply;s.items[6]=true;s.coins+=60;return true
 }
 function bloom(s,now=Date.now()){
  const plants=s.plots.filter(p=>p&&(!p.end||p.end>now));
  if(!plants.length||!s.deep.charges)return 0;
  for(const p of plants)p.end=1;
  s.deep.charges--;return plants.length
 }
 return {fresh,valid,mirrors,boards,goals,layout,names,clues,beam,hint,adj,step,spawn,route,cleared,snapshot,move,finish,count,boss,bloom,listen}
})();
if(typeof module!=='undefined')module.exports=Depths;
