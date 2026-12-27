// Persistent rules for the inn, wilderness and guild. No clock runs during menus or puzzles.
const Frontier=(()=>{
 const cols=43,rows=25,size=cols*rows,at=(x,y)=>x+y*cols,origin=at(5,12);
 const x=i=>i%cols,y=i=>Math.floor(i/cols);
 const floors=['垂根林地','荧潮湿地','雪灯山脊'],herbs=['蜜蕨','月藻','雪梨'];
 const stock=['原木','铁矿','蜜蕨','月藻','雪梨','晶核','鲜鱼','鲜奶','金露'];
 const icons=['logs','ore','fern','kelp','pear','gem','fish0','milk','honey'];
 const pals=[
  ['栗刺球','nut',1,'伐木多得原木',0],['叶面鸮','owl',3,'捕捉率提高',1],
  ['水灯螺','snail',2,'采集多得食材',2],['墨巾企鹅','auk',4,'挖矿多得铁矿',3],
  ['云团海豹','seal',4,'减少遭遇战伤害',4],['霜翅蛾','moth',5,'增加每次攻击',5],
  ['彗尾龙','drake',6,'每单额外金币',0]
 ];
 const balls=[['苔果球',12,0,'orb'],['潮光球',32,22,'orb2'],['星愿球',65,43,'orb3']];
 const minions=['刺果怪','毒帽菇','浪花怪','雾铠蟹','冰牙兽','冻角王'];
 const guests=[
  ['栗子船长','nut','多放一颗草莓，留给桅杆上的小鸟。',0],
  ['月亮蜗牛','snail','加一撮蜜蕨。我要带着森林的味道回海里。',8],
  ['戴围巾的鱼贩','auk','还得加一条鱼，鱼尾留给我。',12],
  ['云朵妈妈','seal','给碗里加根胡萝卜，好让孩子知道雪人的鼻子长在哪儿。',1],
  ['蘑菇学者','owl','多放一朵星菇，别把星星煮掉。',4],
  ['失眠的雪花','moth','想多闻一朵银铃花的香。',5]
 ];
 // Ingredient IDs 0..5 reference the farm bag. 6 onwards reference stock.
 const recipes=[
  ['莓果布丁',1,32,'berry',[0,0]],['田园小锅',1,34,'pot',[1,2]],
  ['萝卜烤鱼',1,42,'fish1',[12,1]],['林间蜜酱',1,47,'fern',[8,0]],
  ['南瓜浓汤',2,65,'pumpkin',[3,1,8]],['星菇鱼煲',2,75,'shroom',[4,12,8]],
  ['月影饭团',2,68,'kelp',[9,2,12]],['铃花凉茶',2,58,'bellflower',[5,9]],
  ['双溪鱼排',3,104,'fish5',[12,12,9,8]],['森林奶冻',3,96,'milk',[13,4,0]],
  ['金露南瓜派',3,108,'honey',[14,3,2]],['月下花盅',3,99,'pot',[9,5,4,8]],
  ['雪梨冰沙',4,136,'pear',[10,13,0]],['雪夜鱼宴',4,158,'fish14',[10,9,12,12]],
  ['三色山野锅',4,179,'pot',[8,9,10,14,3]],['归家的热汤',1,180,'pot',[10,12,1]]
 ].map(([name,level,pay,icon,need],id)=>({name,level,pay,icon,need,id}));
 const weapons=['白蜡木剑','岩铁刀','潮音刃','星霜剑','晨曦双刃'];
 const plans=[
  [null,[3,80,4,2,0],[10,230,8,6,2],[22,500,12,10,4]],
  [[0,55,2,3,0],[0,140,4,6,1],[0,300,6,10,3],[0,550,8,14,5]],
  [[0,75,6,1,0],[0,200,10,4,2],[0,380,16,8,3]],
  [[0,125,8,3,0]]
 ];
 const builds=['厨房','武器','小屋','牧场'];
 const prizes=[['普通','原木 ×4 或铁矿 ×3','logs'],['稀有','金露 ×2 或晶核 ×3','honey'],['史诗','武器升一阶，满阶换晶核 ×8','sword'],['传说','彗尾龙，重逢送金露 ×5','drake']];
 const festivals=['莓果野餐','渔人之夜','山野集会'];
 const int=(n,a=0,b=1e12)=>Number.isSafeInteger(n)&&a<=n&&n<=b;
 const arr=(v,n,test)=>Array.isArray(v)&&v.length===n&&v.every(test);
 const bool=v=>typeof v==='boolean';
 const zero=n=>Array(n).fill(0);
 const fresh=()=>({
  day:1,hp:10,san:10,energy:24,steps:0,floor:-1,pos:origin,stock:zero(9),balls:[4,1,0],
  seen:floors.map(()=>''),spent:floors.map(()=>[]),levels:zero(7),mate:-1,attempts:zero(7),
  builds:[1,0,0,0],served:0,income:0,tonight:0,orders:[],pin:-1,cooked:zero(16),
  rolls:0,pity:0,wins:0,event:-1,finds:0,memories:false,marks:[false,false,false],ending:false,
  charted:[false,false,false],seenIntro:false
 });
 const open=(s,k)=>!![s.registered,s.reported,s.deep.finale][k];
 const maxEnergy=f=>24+6*f.builds[2];
 const maxHp=f=>10+2*f.builds[2];
 const weary=f=>!f.energy||!f.hp||!f.san;
 const held=(s,id)=>id<6?s.bag[id]:s.camp.stock[id-6];
 function add(s,id,n){if(id<6)s.bag[id]+=n;else s.camp.stock[id-6]+=n}
 const quantities=list=>[...new Set(list)].map(id=>[id,list.filter(i=>i===id).length]);
 const enough=(s,list)=>quantities(list).every(([id,n])=>held(s,id)>=n);
 const perk=(f,j)=>f.mate===j?f.levels[j]:0;
 const eligible=(s,r)=>r.id!==15&&r.level<=s.camp.builds[0]&&(!r.need.includes(13)||s.camp.builds[3])&&(!r.need.includes(10)||open(s,2));
 function booking(s,i,swap=false){
  const f=s.camp,d=f.day-1,j=i+(swap?7:0),k=f.builds[0];
  const pool=recipes.filter(r=>eligible(s,r));
  const guest=(j+2*d+Math.floor(d/3))%guests.length;
  const special=i>=2&&(i===k+1||(i+d)%3===0);
  let a=pool[(d*5+j*3+Math.floor(d/3))%pool.length].id;
  // Always offer an easy farm dish, a seafood dish and a local specialty.
  if(!swap){
   if(i===0)a=d%2;
   if(i===1||i===2){
    const choices=(i===1?[2,5,6,8,13]:[3,4,7,11,14]).filter(id=>eligible(s,recipes[id]));
    a=choices[d%choices.length]
   }
   if(i>=3){
    const top=pool.at(-1).level,best=pool.filter(r=>r.level===top);
    a=best[(i+d-3)%best.length].id
   }
  }else if(a===f.orders[i].a)a=pool[(pool.findIndex(r=>r.id===a)+1)%pool.length].id;
  let b=pool[(d*7+j+2)%pool.length].id;
  if(i===0&&!swap)b=1-a;
  if(a===b)b=pool[(pool.findIndex(r=>r.id===a)+1)%pool.length].id;
  return {guest,a,b:special?-1:b,picky:special,done:false,swap}
 }
 function queue(s){
  const f=s.camp;
  if(!s.reported||f.orders.length)return false;
  f.orders=Array.from({length:f.builds[0]+2},(_,i)=>booking(s,i));f.pin=0;return true
 }
 function stars(count){return Number(count>=3)+Number(count>=8)+Number(count>=15)}
 function menu(s,i){
  const f=s.camp,o=f.orders[i];
  if(!o||o.done)return [];
  return [o.a,o.b].filter(id=>id>=0).map(id=>{
   const r=recipes[id],need=o.picky?[...r.need,guests[o.guest][3]]:r.need;
   const festival=need.some(n=>[[0],[12],[8,9,10]][(f.day-1)%3].includes(n));
   const pay=r.pay+(o.picky?32:0)+(festival?12:0)+5*f.builds[0]+perk(f,6)*6+6*stars(f.cooked[id]);
   return {...r,need,pay,festival,ready:enough(s,need)}
  })
 }
 function serve(s,i,id){
  const f=s.camp,final=i===-1;
  if(!s.reported||f.floor!==-1)return;
  let r;
  if(final){
   if(id!==15||!f.marks.every(Boolean)||f.ending||!enough(s,recipes[15].need))return;
   r=recipes[15];f.ending=true;befriend(f,6)
  }else{
   r=menu(s,i).find(a=>a.id===id&&a.ready);if(!r)return;
   f.orders[i].done=true;
  }
  for(const n of r.need)add(s,n,-1);
  f.served++;f.tonight+=r.pay;f.income+=r.pay;s.coins+=r.pay;f.cooked[id]++;
  if(f.pin===i)f.pin=f.orders.findIndex(o=>!o.done);
  return r
 }
 function swap(s,i){
  const f=s.camp,o=f.orders[i];
  if(!o||o.swap||o.done)return false;
  f.orders[i]=booking(s,i,true);return true
 }
 function sleep(s){
  const f=s.camp;if(f.floor!==-1||s.map!==0)return false;
  f.day++;f.steps=f.tonight=0;f.san=10;f.hp=maxHp(f);f.energy=maxEnergy(f);
  f.orders=[];f.pin=-1;f.spent=floors.map(()=>[]);f.attempts=zero(7);
  if(f.builds[3])f.stock[7]+=2;
  for(const p of s.plots)if(p?.end)p.end=1;
  queue(s);return true
 }
 function canBuild(s,i){
  const f=s.camp,p=plans[i]?.[f.builds[i]];
  if(!p||!s.reported||f.floor!==-1)return false;
  return [f.served,s.coins,f.stock[0],f.stock[1],f.stock[5]].every((v,j)=>v>=p[j])
 }
 function build(s,i){
  if(!canBuild(s,i))return false;
  const f=s.camp,[,cost,wood,ore,gem]=plans[i][f.builds[i]++];
  s.coins-=cost;f.stock[0]-=wood;f.stock[1]-=ore;f.stock[5]-=gem;
  if(i===0&&f.orders.length){const n=f.orders.length;f.orders.push(booking(s,n));if(f.pin<0)f.pin=n}
  if(i===2){f.hp+=2;f.energy+=6}
  if(i===3)f.stock[7]+=2;
  return true
 }
 function buy(s,k){
  if(!s.registered||!int(k,0,2)||!balls[k]||s.coins<balls[k][1])return false;
  s.coins-=balls[k][1];s.camp.balls[k]++;return true
 }
 function befriend(f,id){
  if(f.levels[id]){f.stock[8]+=5;return}
  f.levels[id]=1;f.mate=id
 }
 function draw(s,rng=Math.random){
  if(!s.registered||s.coins<75)return;
  const f=s.camp,n=rng()*100,k=n>=98?3:n>=88||f.pity>=9?2:n>=60?1:0;
  s.coins-=75;f.rolls++;f.pity=k>=2?0:f.pity+1;
  let reward;
  if(k===3){reward=f.levels[6]?'金露 ×5':'彗尾龙加入队伍';befriend(f,6)}
  else if(k===2&&f.builds[1]<4)reward=weapons[++f.builds[1]];
  else{
   const [id,num]=k===2?[5,8]:k===1?(rng()<.5?[8,2]:[5,3]):(rng()<.5?[0,4]:[1,3]);
   f.stock[id]+=num;reward=stock[id]+' ×'+num
  }
  return {k,reward}
 }
 function training(f,i){
  const lv=f.levels[i];
  return !lv||lv===5?null:[pals[i][4],...Array(lv).fill(i%2?7:6),...Array(lv-1).fill(11)]
 }
 function train(s,i){
  const f=s.camp,cost=training(f,i);
  if(!int(i,0,6)||!cost||!enough(s,cost))return false;
  for(const id of cost)add(s,id,-1);f.levels[i]++;return true
 }
 // A fixed route per biome keeps learned shortcuts useful. All bridges lead somewhere.
 const places=[
  ['tree',3,10],['herb',7,11],['ore',6,15],['pet',9,13],['foe',10,8],['herb',3,17],['tree',11,17],
  ['tree',4,5],['ore',10,3],['pet',6,2],['tree',7,21],['herb',12,22],['foe',3,21],
  ['herb',17,4],['tree',22,3],['foe',25,6],['pet',19,8],['ore',23,9],['tree',18,12],
  ['spring',21,14],['foe',25,15],['ore',16,17],['pet',21,19],['ore',26,21],['herb',16,22],
  ['herb',32,3],['pet',38,4],['ore',34,6],['foe',38,9],['tree',32,10],['herb',35,13],
  ['foe',32,17],['tree',38,17],['ore',34,21],['lamp',39,21]
 ];
 function make(k){
  const cells=zero(size).map((_,p)=>{
   const a=x(p),b=y(p);
   if(!a||!b||a===cols-1||b===rows-1)return '#';
   if(a===13||a===14)return [[6,17],[4,14,21],[9,20]][k].includes(b)?'=':'~';
   if(a===28||a===29)return [[5,12,20],[8,17],[4,14,22]][k].includes(b)?'=':'~';
   if((b===[9,11,7][k]&&a>=16&&a<26&&a!==23)||(b===[15,12,10][k]&&a>=32&&a<=39&&a!==35)||
    (b===6+k&&a>4&&a<=10&&a!==7)||(a===8&&b>=15&&b<=19&&b!==17)||
    ((a*83+b*17+k*11)%71===3))return '#';
   return '.'
  });
  let pet=0,foe=0;
  const nodes=places.map(([type,a,b],id)=>{
   // The second and third layers have their own landmarks and crossings.
   if(a>14&&k)b=k===1?24-b:(b+7)%23+1;
   const p=at(a,b);cells[p]='.';
   return {p,type,id,kind:type==='pet'?k*2+(pet++%2):type==='foe'?k*2+(foe++%2):k}
  });
  cells[origin]='.';
  return {cells,nodes,byPos:new Map(nodes.map(n=>[n.p,n])),land:cells.filter(c=>'.='.includes(c)).length}
 }
 const maps=floors.map((_,k)=>make(k));
 const pass=(k,p)=>int(p,0,size-1)&&['.','='].includes(maps[k]?.cells[p]);
 function path(k,start,end){
  if(!pass(k,start)||!pass(k,end))return [];
  const prev=new Int16Array(size).fill(-1),q=[start];prev[start]=start;
  for(let j=0;j<q.length&&prev[end]<0;j++){
   const p=q[j];
   for(const n of [p-1,p+1,p-cols,p+cols]){
    if(prev[n]!==-1||!pass(k,n))continue;
    prev[n]=p;q.push(n)
   }
  }
  if(prev[end]<0)return [];
  const route=[];for(let p=end;p!==start;p=prev[p])route.push(p);
  return route.reverse()
 }
 function reveal(f){
  const a=x(f.pos),b=y(f.pos),k=f.floor;
  const bits=(f.seen[k]||'0'.repeat(size)).split('');
  for(let j=-4;j<=4;j++)for(let i=-5;i<=5;i++){
   if(i*i+j*j>25||!int(a+i,0,cols-1)||!int(b+j,0,rows-1))continue;
   bits[at(a+i,b+j)]='1'
  }
  f.seen[k]=bits.join('')
 }
 function percent(f,k){
  if(!f.seen[k])return 0;
  let n=0;for(let p=0;p<size;p++)if(f.seen[k][p]==='1'&&pass(k,p))n++;
  return Math.floor(n*100/maps[k].land)
 }
 function enter(s,k){
  const f=s.camp;if(!int(k,0,2)||!open(s,k)||f.floor!==-1||weary(f))return false;
  f.floor=k;f.pos=origin;reveal(f);return true
 }
 function move(f,p){
  if(weary(f)||!pass(f.floor,p)||![1,cols].includes(Math.abs(f.pos-p)))return false;
  f.pos=p;reveal(f);f.steps++;
  if(f.steps===16){f.steps=0;f.energy--}
  if(!f.charted[f.floor]&&percent(f,f.floor)===100){f.charted[f.floor]=true;f.stock[8]+=3}
  return true
 }
 const available=(f,k,n)=>n.type==='lamp'?!f.marks[k]:!f.spent[k].includes(n.id);
 const here=f=>maps[f.floor]?.byPos.get(f.pos);
 const cost=n=>({tree:2,ore:2,herb:1,foe:3,pet:1,spring:0,lamp:0})[n.type];
 const chance=(f,id,b)=>Math.min(98,85-pals[id][2]*13+balls[b][2]+perk(f,1)*4+f.attempts[id]*7);
 const foeHP=id=>4+id*2;
 const heavyTurn=(id,t)=>(id+t)%3===1;
 function strike(f,id,t,stance){
  const damage=3+f.builds[1]*2+perk(f,5);
  const heavy=heavyTurn(id,t);
  const dealt=stance?Math.ceil(damage/2):damage;
  const loss=stance?0:Math.max(1,1+Math.floor(id/2)+(heavy?3:0)-perk(f,4));
  return {dealt,loss,heavy}
 }
 // Evaluate a turn history against immutable stats, then settle once at victory or retreat.
 function duel(f,id,turns){
  let foe=foeHP(id),hp=f.hp,san=f.san;
  for(const [t,guard] of turns.entries()){
   if(!hp||!foe||!san||![0,1].includes(guard))return null;
   const {dealt,loss}=strike(f,id,t,guard);
   foe=Math.max(0,foe-dealt);
   if(foe){
    hp=Math.max(0,hp-loss);
    if(guard&&!heavyTurn(id,t))san=Math.max(0,san-1)
   }
  }
  return {foe,hp,san}
 }
 function interact(s,arg,rng=Math.random){
  const f=s.camp,k=f.floor,n=here(f);
  if(!n||!available(f,k,n)||weary(f)||f.energy<cost(n))return;
  const {type,kind:id}=n;
  let message='',success=true,rare=false;
  if(type==='pet'){
   if(!int(arg,0,2)||!f.balls[arg])return;
   const caught=rng()*100<chance(f,id,arg);
   f.balls[arg]--;
   if(!caught){
    f.attempts[id]=Math.min(12,f.attempts[id]+1);
    success=false;message='它挣脱了。再试一次更容易！'
   }else{
    if(f.levels[id]){f.stock[5]+=2;message='老朋友送来晶核 ×2'}
    else{befriend(f,id);message=pals[id][0]+' 成为野外助手！'}
   }
  }else if(type==='foe'){
   if(!Array.isArray(arg)||!arg.length||arg.length>16)return;
   const result=duel(f,id,arg);
   if(!result)return;
   f.hp=result.hp;f.san=result.san;
   if(result.foe){message=weary(f)?'伙伴把你背了回来。':'已撤出战斗。';success=false}
   else{
    const pay=15+id*7;f.wins++;f.stock[5]+=1+k;s.coins+=pay;
    message='击退'+minions[id]+' · 晶核 ×'+(k+1)+'　+'+pay+' 金币'
   }
  }else if(type==='lamp'){
   f.marks[k]=true;f.stock[8]++;message='拾到一枚雪邮票 · 金露 ×1'
  }else if(type==='spring'){
   f.hp=Math.min(maxHp(f),f.hp+4);f.san=Math.min(10,f.san+5);f.energy=Math.min(maxEnergy(f),f.energy+4);
   message='回响泉 · 生命 +4　心神 +5　体力 +4'
  }else{
   const j=type==='tree'?0:type==='ore'?1:k+2;
   const num=2+perk(f,type==='tree'?0:type==='ore'?3:2);
   f.stock[j]+=num;message=stock[j]+' ×'+num;
   if(type==='ore'){
    f.san=Math.max(0,f.san-1);
    if(rng()<.4||k===2){f.stock[5]++;message+='　晶核 ×1'}
   }
   if(type==='herb'&&rng()<.18){f.stock[8]++;message+='　金露 ×1'}
  }
  f.energy-=cost(n);
  if(success&&type!=='lamp')f.spent[k].push(n.id);
  if(success&&['ore','foe','tree'].includes(type)&&f.event<0){
   f.finds++;
   if(f.finds>=4||rng()<.26){f.event=Math.floor(rng()*3);f.finds=0;rare=true}
  }
  return {type,success,message,rare}
 }
 function resolve(s,j){
  const f=s.camp,k=f.event;
  if(k<0||![0,1].includes(j))return;
  f.event=-1;let text;
  if(!j){
   if(k===0){f.stock[8]++;text='金露 ×1'}
   if(k===1){f.balls[1]++;text='潮光球 ×1'}
   if(k===2){f.stock[5]+=2;text='晶核 ×2'}
  }else{
   if(!f.memories){f.memories=true;text='拾到画册 · 开启回忆翻牌'}
   else{f.stock[1]+=3;text='铁矿 ×3'}
  }
  return text
 }
 function valid(s){
  const f=s.camp;
  if(!f||!arr(f.builds,4,(v,j)=>int(v,j===0?1:0,plans[j].length))||
   !int(f.day,1)||!['served','income','tonight','wins','rolls'].every(n=>int(f[n]))||f.tonight>f.income||
   !int(f.hp,0,maxHp(f))||!int(f.energy,0,maxEnergy(f))||!int(f.san,0,10)||!int(f.steps,0,15)||
   !int(f.floor,-1,2)||!int(f.pos,0,size-1)||!int(f.event,-1,2)||!int(f.finds,0,3)||!int(f.pity,0,9)||
   !arr(f.stock,9,v=>int(v))||!arr(f.balls,3,v=>int(v))||!arr(f.cooked,16,v=>int(v))||
   f.served!==f.cooked.reduce((a,b)=>a+b,0)||!arr(f.marks,3,bool)||!arr(f.charted,3,bool)||
   ![f.ending,f.memories,f.seenIntro].every(bool)||!arr(f.levels,7,v=>int(v,0,5))||!int(f.mate,-1,6)||
   (f.mate>=0&&!f.levels[f.mate])||!arr(f.attempts,7,v=>int(v,0,12))||
   !arr(f.seen,3,(v,k)=>typeof v==='string'&&(v===''||(open(s,k)&&v.length===size&&/^[01]+$/.test(v))))||
   !arr(f.spent,3,(v,k)=>Array.isArray(v)&&v.length<=places.length&&new Set(v).size===v.length&&v.every(j=>int(j,0,places.length-1)&&f.seen[k][maps[k].nodes[j].p]==='1'))||
   (f.floor>=0&&(!open(s,f.floor)||weary(f)||!pass(f.floor,f.pos)||f.seen[f.floor][f.pos]!=='1'))||
   f.marks.some((v,k)=>v&&(!open(s,k)||f.seen[k][maps[k].nodes.at(-1).p]!=='1'))||
   f.cooked[15]!==Number(f.ending)||f.ending&&(!f.marks.every(Boolean)||!f.levels[6])||
   f.charted.some((v,k)=>v&&percent(f,k)!==100)||
   !Array.isArray(f.orders)||!int(f.pin,-1,f.orders.length-1)||f.pin>=0&&f.orders[f.pin].done||
   f.orders.length&&(!s.reported||f.orders.length!==f.builds[0]+2)||
   !f.orders.every(o=>o&&int(o.guest,0,5)&&[o.swap,o.done,o.picky].every(bool)&&int(o.a,0,14)&&eligible(s,recipes[o.a])&&
     (o.picky?o.b===-1:int(o.b,0,14)&&o.a!==o.b&&eligible(s,recipes[o.b]))))return false;
  return true
 }
 return {cols,rows,size,at,x,y,origin,floors,herbs,stock,icons,pals,balls,minions,guests,recipes,weapons,plans,builds,prizes,festivals,
  fresh,open,maxEnergy,maxHp,weary,held,quantities,enough,perk,eligible,queue,stars,menu,serve,swap,sleep,canBuild,build,buy,draw,training,train,
  maps,pass,path,percent,enter,move,available,here,cost,chance,foeHP,heavyTurn,strike,duel,interact,resolve,valid}
})();
if(typeof module!=='undefined')module.exports=Frontier;
