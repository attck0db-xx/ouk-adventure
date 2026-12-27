// Catalog IDs are stable save-file keys. Lengths are stored in millimetres.
const Life=(()=>{
 const waters=[
  ['浅滩','入门',38,3650,8],['芦苇湾','轻松',32,3150,12],
  ['月影潭','进阶',25,2920,18],['飞瀑口','困难',20,2610,26],['星落渊','传说',16,2350,40]
 ].map(([name,level,width,period,price],tier)=>({tier,name,level,width,period,price}));
 const fish=[
  ['蜜橘鳉',36,75,'bca','背上的小斑点像一粒橘子糖。'],
  ['薄荷鲫',95,213,'uiB','在浅水里追逐叶子的影子。'],
  ['草莓团鲀',58,110,'RPp','听见脚步声就会鼓成一团。'],
  ['苇叶梭',158,317,'gGj','长得很像一片漂走的苇叶。'],
  ['风铃鳍',127,259,'WwB','尾鳍展开时会卷出两圈水纹。'],
  ['杏花鲤',194,402,'Pwr','每年春天都游回同一棵杏树下。'],
  ['暮星鳗',286,525,'vVd','游过的水面会留下淡紫微光。'],
  ['月牙蝶',162,293,'Ywy','半月形的长鳍能接住月光。'],
  ['水晶鲀',86,174,'iWB','睡觉的时候，身体像透明的玻璃球。'],
  ['火纹鳟',330,648,'Rba','越靠近瀑布，身上的火纹就越亮。'],
  ['雷羽鲷',265,578,'BYd','背鳍上的闪电花纹每条都不同。'],
  ['深涧锦鲤',448,813,'wRh','头顶有一块小小的红印。'],
  ['银河龙鱼',602,1099,'VWi','星光顺着鳞片，一直流向尾尖。'],
  ['日冕鳐',510,921,'Ybr','日出时会张开像太阳一样的双翼。'],
  ['归钟鲸',906,1650,'BWv','听到古钟时，会用长长的回声回答。']
 ].map(([name,low,high,palette,story],id)=>({id,name,low,high,palette,story,tier:Math.floor(id/3)}));
 const slots=['桌子','椅子','地毯','精灵窝','落地灯','墙面','我的头饰','精灵头饰'];
 const goods=[
  ['榛木茶桌',0,18],['海盐蓝桌',0,42],
  ['小橡木椅',1,12],['莓果软椅',1,35],
  ['薄荷编毯',2,24],['晚霞星毯',2,48],
  ['草编小窝',3,16],['云朵软垫',3,36],
  ['红菇夜灯',4,28],['萤火花灯',4,58],
  ['松木书架',5,32],['垂藤花架',5,40],
  ['麦穗草帽',6,20],['樱桃蝴蝶结',6,26],['星辰王冠',6,80],
  ['嫩芽小帽',7,14],['莓果礼结',7,22],['铃兰花冠',7,56]
 ].map(([name,slot,price],id)=>({name,slot,price,id}));
 const tales=[
  ['会哭的蘑菇','shroom','小蘑菇躲在树根底下，泪珠打湿了耳朵。它指着一根系得太紧的藤蔓。',0,'帮它解开藤蔓','蘑菇抖了抖耳朵，留下一盏会发光的孢子灯。','孢子灯'],
  ['送错季节的雪','starbun','一只星耳兔抱着一团快要化掉的雪。它答应送给没见过冬天的朋友。',1,'陪它走树荫小路','雪团平安送到了。星耳兔送你一颗永远不会融化的雪球。','初雪水晶球'],
  ['迷路的萤火','star','一群萤火虫在枯井边绕圈。井底传出很轻的回声，像一群孩子在找妈妈。',3,'用海螺替它们引路','微光沿树根排成了一条路。最后一只萤火虫送给你一颗星。','萤火吊星']
 ];
 const cards=[
  ['风吹麦浪','一只小雀藏起了秋天的风。找齐三对图案，把风放回麦田。',12],
  ['晚霞帆船','寄信的水手把小船折进晚霞。让四对图案重新相遇。',18],
  ['北境极光','雪夜里有五对星星走散了。把它们送回同一片天空。',24]
 ];
 const fresh=()=>({
  catches:fish.map(()=>0),longest:fish.map(()=>0),displayFish:-1,slowReel:false,
  owned:goods.map(()=>false),placed:Array(7).fill(-1),petHats:Array(7).fill(-1),
  postcards:cards.map(()=>false),wallCard:-1,tales:tales.map(()=>false),pendingTale:-1
 });
 const inRange=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
 function valid(s){
  const arr=(a,n,test)=>Array.isArray(a)&&a.length===n&&a.every(test);
  const worn=(id,slot)=>id===-1||inRange(id,goods.length)&&s.owned[id]&&goods[id].slot===slot;
  const bool=v=>typeof v==='boolean';
  return arr(s.catches,fish.length,v=>inRange(v,1e12+1))&&s.catches.reduce((a,b)=>a+b,0)<=s.fish&&
    arr(s.longest,fish.length,(v,i)=>s.catches[i]===0?v===0:Number.isInteger(v)&&v>=fish[i].low&&v<=fish[i].high)&&
    (s.displayFish===-1||inRange(s.displayFish,fish.length)&&s.catches[s.displayFish]>0)&&bool(s.slowReel)&&
    arr(s.owned,goods.length,bool)&&arr(s.placed,7,worn)&&arr(s.petHats,7,(v,i)=>worn(v,7)&&(v===-1||s.friends[i]))&&
    arr(s.tales,tales.length,bool)&&(s.pendingTale===-1||inRange(s.pendingTale,tales.length)&&!s.tales[s.pendingTale])&&
    (s.scanned||s.pendingTale===-1&&!s.tales.some(Boolean))&&
    arr(s.postcards,cards.length,bool)&&(s.wallCard===-1||inRange(s.wallCard,cards.length)&&s.postcards[s.wallCard])
 }
 const count=s=>s.catches.filter(Boolean).length;
 const cm=length=>(length/10).toFixed(1)+' cm';
 function hook(s,tier,random=Math.random){
  const water=waters[tier],pool=fish.filter(f=>f.tier===tier);
  const undiscovered=pool.filter(f=>!s.catches[f.id]);
  const pick=undiscovered.length?undiscovered:pool;
  const id=pick[Math.floor(random()*pick.length)].id;
  return {id,center:32+Math.floor(random()*37),half:water.width/2+(s.pet===5?5:0),
   period:water.period*(s.slowReel?1.8:1),assist:tier===0,finished:false}
 }
 function floatAt(line,ms){
  // A shallow-water bite waits at the centre of the target until the player reels.
  const t=Math.max(0,ms)/line.period;
  const pos=50-47*Math.cos(t*Math.PI*2);
  return line.assist&&(t>=.5||pos>=line.center)?line.center:pos
 }
 const hit=(line,x)=>Math.abs(line.center-x)<=line.half;
 function reel(s,line,x,random=Math.random){
  if(line.finished)return null;
  line.finished=true;
  if(!hit(line,x))return null;
  const id=line.id,f=fish[id],first=!s.catches[id],length=f.low+Math.floor(random()*(f.high-f.low+1));
  const record=length>s.longest[id],pay=waters[f.tier].price+(first?5:0);
  s.camp.stock[6]++;s.fish++;s.catches[id]++;s.coins+=pay;
  if(record)s.longest[id]=length;
  if(s.displayFish===-1)s.displayFish=id;
  const met=s.fish>=2&&!s.friends[1];
  if(met){s.friends[1]=true;s.pet=1}
  return {id,length,pay,first,record,met}
 }
 function put(s,id){
  if(!inRange(id,fish.length)||!s.catches[id])return false;
  s.displayFish=id;return true
 }
 function equipped(s,slot){return slot===7?s.petHats[s.pet]:s.placed[slot]}
 function wear(s,slot,id){
  if(slot===7)s.petHats[s.pet]=id;
  else s.placed[slot]=id;
 }
 // A preview never mutates the save or the balance.
 function preview(s,id){
  const copy={...s,placed:s.placed.slice(),petHats:s.petHats.slice()};
  if(inRange(id,goods.length))wear(copy,goods[id].slot,id);
  return copy
 }
 function furnish(s,id){
  if(!inRange(id,goods.length))return false;
  const item=goods[id],price=s.owned[id]?0:item.price;
  if(s.coins<price)return false;
  s.coins-=price;s.owned[id]=true;
  wear(s,item.slot,id);return true
 }
 function remove(s,id){
  if(!inRange(id,goods.length)||equipped(s,goods[id].slot)!==id)return false;
  wear(s,goods[id].slot,-1);return true
 }
 function frame(s,id){
  if(!inRange(id,cards.length)||!s.postcards[id])return false;
  s.wallCard=id;return true
 }
 function winCard(s,id){
  if(!inRange(id,cards.length)||s.postcards[id])return 0;
  s.coins+=cards[id][2];s.postcards[id]=true;s.wallCard=id;return cards[id][2]
 }
 function discover(s,random=Math.random){
  if(!s.scanned)return -1;
  if(s.pendingTale!==-1)return s.pendingTale;
  const ids=tales.map((_,i)=>i).filter(i=>!s.tales[i]);
  if(ids.length)s.pendingTale=ids[Math.floor(random()*ids.length)];
  return s.pendingTale
 }
 function helpOut(s,gift){
  const id=s.pendingTale;
  if(!s.scanned||!inRange(id,tales.length)||s.tales[id])return null;
  const crop=tales[id][3];
  if(gift&&!s.bag[crop])return null;
  if(gift)s.bag[crop]--;
  s.tales[id]=true;s.pendingTale=-1;
  const pay=gift?30:10;s.coins+=pay;return {id,pay}
 }
 return {tales,discover,helpOut,waters,fish,slots,goods,cards,fresh,valid,count,cm,hook,floatAt,hit,reel,put,
         equipped,preview,furnish,remove,frame,winCard}
})();
if(typeof module!=='undefined')module.exports=Life;
