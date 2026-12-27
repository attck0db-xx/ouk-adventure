// The same adventure state powers the inn, the route map, and the live canvas.
function Inn({get,el,show,win,btn,row,ico,actions,commit,close,toMap,mode,save,stamp,status}){
 const F=Frontier,A=WildArt;
 const s=()=>get(),f=()=>s().camp;
 const wild=()=>f().floor>=0;
 const motion={path:[],dx:0,dy:0,flip:false,auto:false};
 let lastFrame=-1,turns=[],pressed=0;
 const money=()=>'<b class="balance">'+ico('coin',22)+s().coins+'</b>';
 const art=(kind,j=0,food='pot')=>'<canvas class="strip" width="272" height="80" data-scene="'+kind+'" data-guest="'+j+'" data-food="'+food+'" role="img" aria-label="阿比斯岛的像素故事"></canvas>';
 function animate(t,force=false){
  if(!mode()||!force&&Math.floor(t*8)===lastFrame)return;
  lastFrame=Math.floor(t*8);
  for(const el_ of el('dialog').querySelectorAll('[data-scene]')){
   const d=el_.dataset;A.vignette(el_.getContext('2d'),s(),d.scene,t,+d.guest,d.food)
  }
 }
 const resName=id=>id<6?Island.crops[id][0]:F.stock[id-6];
 const resIcon=id=>id<6?Island.crops[id][3]:F.icons[id-6];
 function ingredients(ids){
  return '<div class="pantry">'+F.quantities(ids).map(([id,num])=>{
   const count=F.held(s(),id);
   return '<span class="'+(count>=num?'have':'lack')+'">'+ico(resIcon(id),22)+resName(id)+' '+count+'/'+num+'</span>'
  }).join('')+'</div>'
 }
 function grade(){
  show('permit','食堂的第一把钥匙',art('dinner')+row('bell','<strong>升到 E 级，领取公会的营业许可</strong><em>在花园唤醒古钟，找阿梨交付委托。种花就能完成。</em>')+
   actions(btn('main','跟着任务走','primary')+btn('close','稍后')))
 }
 const signature=id=>'★'.repeat(F.stars(f().cooked[id]));
 const pinned=()=>F.menu(s(),f().pin)[0];
 function memo(){
  const r=pinned();
  if(!r)return '';
  const missing=F.quantities(r.need).filter(([id,n])=>F.held(s(),id)<n).map(([id,n])=>resName(id)+' ×'+(n-F.held(s(),id)));
  return '订单 · '+r.name+'　'+(missing.length?'缺 '+missing.join('、'):'食材已齐 ✓')
 }
 function cupboard(){
  show('cupboard','食材与材料　'+money(),
   '<div class="supplies">'+[...Island.crops.keys(),...F.stock.map((_,i)=>i+6)].map(id=>'<span>'+ico(resIcon(id),27)+resName(id)+' ×'+F.held(s(),id)+'</span>').join('')+'</div>'+
   '<p class="muted">蜜蕨、月藻、雪梨分别在一、二、三层。挖矿或打怪得晶核，摘野菜、寄信或奇遇可得金露。建牧场后每天产两瓶奶。</p>'+
   actions(btn('atlas',wild()?'展开地图':'下潜采集','primary')+btn('guildShop','公会商店')+(wild()?'':btn('construct','扩建')))+
   actions((s().reported?btn('inn',wild()?'查看订单':'去食堂'):'')+(wild()?'':btn('visitRiver','钓鱼'))))
 }
 function book(){
  const a=f();
  show('cookbook','食谱　'+a.cooked.filter(Boolean).length+' / '+F.recipes.length,
   '<div class="lead">同一道菜做满 3、8、15 次各升一星，以后每星多卖 6 金币。红色是缺料。</div>'+
   F.recipes.map(r=>row(r.icon,'<strong>'+r.name+signature(r.id)+'　'+(a.cooked[r.id]?'✓ ×'+a.cooked[r.id]:'')+'</strong>'+ingredients(r.need),
     r.id===15?'雪邮票':r.level>a.builds[0]?'厨房 '+r.level+' 级':r.need.includes(13)&&!a.builds[3]?'建牧场':r.need.includes(10)&&!s().deep.finale?'第三层':r.pay+' 起')).join('')+
   actions(btn('inn','看订单','primary')+btn('cupboard','查库存')))
 }
 function dining(msg=''){
  if(!s().reported){grade();return}
  if(F.queue(s()))commit();
  const a=f(),k=a.builds[0],n=a.orders.filter(o=>o.done).length;
  const focus=a.orders.find(o=>!o.done);
  const special=a.marks.every(Boolean)&&!a.ending;
  show('dining',(wild()?'随身订单':'欧克食堂')+'　'+money(),
   art('dinner',special?-1:focus?.guest??3,special?'pot':F.recipes[focus?.a??0].icon)+
   '<div class="shift"><b>第 '+a.day+' 天 · '+F.festivals[(a.day-1)%3]+'</b><span>'+['草莓','鱼料理','野菜或雪梨'][(a.day-1)%3]+' +12</span><span>已上 '+n+'/'+a.orders.length+' 单</span><b>今日 +'+a.tonight+'</b></div>'+
   (msg?'<p class="lead">'+msg+'</p>':'')+
   (special?row('drake','<strong>最后一位客人 · 归家的热汤</strong><em>窗外的雪停了。</em>',btn('finalDish','招待它','primary')):'')+
   (focus?'':'<p class="lead">打烊啦！回小屋睡一觉，明天会有新客人。</p>')+
   a.orders.map((o,i)=>{
    const opts=F.menu(s(),i),r=opts[0],g=F.guests[o.guest];
    return row(g[1],'<strong>'+(o.done?'✓ ':i===a.pin?'◆ ':'')+g[0]+(o.picky?' <b class="spicy">挑嘴</b>':'')+'</strong>'+
     (o.done?'<em>“下回还要坐这个位置。”</em>':opts.map(r=>r.name+signature(r.id)).join(' / ')+'<em>　'+Math.min(...opts.map(v=>v.pay))+' 金币'+(opts.length===1?'':'起')+'</em>'),
     !o.done?btn('order:'+i,opts.some(o=>o.ready)?wild()?'已备齐':'去上菜':'看缺料',opts.some(o=>o.ready)?'primary':''):'已招待')
   }).join('')+
   '<div class="shift"><b>厨房 Lv.'+k+'</b><span>累计 '+a.served+' 单</span><span>总收入 '+a.income+' 金币</span></div>'+
   actions(btn('cookbook','食谱')+btn('cupboard','仓库')+(wild()?btn('backFarm','回农场','primary'):btn('construct','升级厨房')+btn('bed','睡觉')))+
   (!wild()?actions(btn('atlas','出门找食材','primary')+btn('visitRiver','垂钓')+btn('goFarm','回田里')):''))
 }
 function order(i,msg=''){
  const a=f(),o=a.orders[i],opts=F.menu(s(),i);
  if(!opts.length)return dining();
  const g=F.guests[o.guest],r=opts[0];
  const missing=F.quantities(r.need).filter(([id,n])=>F.held(s(),id)<n).map(v=>v[0]);
  const tips=missing.map(id=>id<6?'田里种'+resName(id):id===12?'浅滩钓鱼':id===13?'牧场产奶':id===14?'摘野菜找金露':F.floors[id-8]+'采'+resName(id));
  show('order',g[0]+(o.picky?' · 挑嘴单':' · 两选一'),
   art('dinner',o.guest,r.icon)+'<p class="quote">“'+(o.picky?g[2]:'今天想吃'+r.name+'，换成'+opts[1].name+'也好。')+'”</p>'+
   opts.map((d,j)=>row(d.icon,'<strong>'+d.name+signature(d.id)+' · '+d.pay+' 金币'+(d.festival?' <em>含节庆 +12</em>':'')+'</strong>'+ingredients(d.need),
     !wild()&&d.ready?btn('plate:'+(i*20+d.id),'上菜','primary'):btn('pin:'+(i*2+j),a.pin===i&&!j?'已跟踪':'跟踪',a.pin===i&&!j?'on':'',a.pin===i&&!j))).join('')+
   '<p class="lead">'+(msg|| (tips.length?'首道缺料 · '+tips.join('，'):wild()?'回家就能开火。':'点上菜会消耗食材并立即收款。'))+'</p>'+
   actions(btn('inn','全部订单')+btn('swapGuest:'+i,'换客 1 次','',o.swap)+(wild()?btn('backFarm','回农场'):btn('atlas','出门采集','primary')))+
   (wild()?'':actions((missing.some(id=>id<6)?btn('plantFor:'+missing.find(id=>id<6),'选种去农田'):'')+(missing.includes(12)?btn('visitRiver','去钓鱼'):'')+(missing.includes(13)?btn('construct','建牧场'):''))))
 }
 function plated(i,id){
  if(mode()!=='order'&&mode()!=='lastGuest')return;
  const a=f(),r=F.serve(s(),i,id);if(!r)return;
  commit('端出'+r.name+'，收入 '+r.pay+' 金币。');
  if(i===-1){
   win('third','第三章 · 雪落在汤碗里',art('home')+'<p>“我寄了三封信，只是想问……今晚还有我的位置吗？”</p>'+row('drake','<strong>彗尾龙住下了。它会帮食堂收小费。</strong><em>热汤收入 180 金币，之后还可继续经营。</em>')+actions(btn('assistants','看看它','primary')+btn('inn','回食堂')));
   return
  }
  const g=F.guests[a.orders[i].guest],up=[3,8,15].includes(a.cooked[id]);
  show('plate','收到 '+r.pay+' 金币',art('dinner',a.orders[i].guest,r.icon)+
   row('heart','<strong>'+g[0]+' · '+r.name+'</strong><em>'+['没想到能在山底吃到春天。','以后还给我留这张小桌子吧。','好烫！……再来一碗！','我把最后一口藏进了梦里。'][a.served%4]+'</em>')+
   (up?row('star','<strong>招牌菜 · '+r.name+signature(id)+'</strong>多了一颗星！从下一份起再加 6 金币。'):'')+
   '<p class="lead">'+(a.orders.every(o=>o.done)?'最后一桌也吃完了，今天营业额 '+a.tonight+' 金币。':'今日收入 '+a.tonight+' 金币 · 累计 '+a.served+' 单')+'</p>'+
   actions(btn('inn','回到食堂','primary')+btn('construct','扩建')+btn('bed','回家休息')))
 }
 function finalDish(){
  const r=F.recipes[15];show('lastGuest','没有地址的明信片',art('ending')+
   '<p class="quote">“好香啊。能不能……让我也尝尝你们家的味道？”</p>'+
   row('pot','<strong>'+r.name+'</strong>'+ingredients(r.need),wild()?btn('backFarm','先回家'):btn('plate:315','端给它','primary',!F.enough(s(),r.need)))+
   actions(btn('inn','返回')+btn('atlas','找雪梨')+(wild()?'':btn('visitRiver','钓鱼')+btn('plantFor:1','种胡萝卜'))))
 }
 function workshop(msg=''){
  if(!s().reported){grade();return}
  const a=f();
  show('craft','公会工坊　'+money(),'<p class="lead">'+(msg?msg+'<br>':'')+'已招待 '+a.served+' 单 · 原木 '+a.stock[0]+' · 铁矿 '+a.stock[1]+' · 晶核 '+a.stock[5]+'</p>'+
   F.builds.map((label,i)=>{
    const lv=a.builds[i],p=F.plans[i][lv];
    const hint=['多一桌，解锁新菜，每单多 5 金币','野外每击伤害 +2','体力上限 +6，生命上限 +2','建成与此后每天各得 2 瓶鲜奶'][i];
    return row(['pot','sword','home','milk'][i],'<strong>'+label+' · '+[lv+' 级',F.weapons[lv],lv+' 阶',lv?'已建':'未建'][i]+'</strong>'+
     (p?'<em>'+hint+'</em><div>'+(p[0]?p[0]+' 单 · ':'')+p[1]+' 金币 · 木 '+p[2]+' 铁 '+p[3]+(p[4]?' 晶核 '+p[4]:'')+'</div>':'<em>已完成所有升级</em>'),
     p?btn('improve:'+i,i===3?'建造':'升级','primary',!F.canBuild(s(),i)):'✓')
   }).join('')+actions(btn('inn','食堂')+btn('guildShop','公会商店')+btn('atlas','下潜','primary')))
 }
 function shop(msg=''){
  const a=f();
  if(!s().registered){show('permit','领取公会证',art('bell')+'<p>先去公会前台登记，领证后就能买球、抽卡。</p>'+actions(btn('checkin','前往登记','primary')));return}
  show('guildShop','公会商店　'+money(),'<p class="lead">'+(msg||'球越好，捕捉率越高。每次投掷会消耗一颗球。')+'</p>'+
    F.balls.map(([name,price,b,ic],i)=>row(ic,'<strong>'+name+' ×'+a.balls[i]+'</strong><em>'+(b?'成功率 +'+b+' 个百分点':'基础捕捉率')+'</em>',btn('orbBuy:'+i,price+' 金币','',s().coins<price))).join('')+
    actions(btn('deck','星邮抽卡','primary')+btn('assistants','助手图鉴')+(wild()?btn('close','继续探索'):btn('construct','工坊'))))
 }
 function drawShop(prize){
  show('deck','星邮卡包　'+money(),(prize?'<div class="rewardCard grade'+prize.k+'">'+ico(F.prizes[prize.k][2],58)+'<b>'+F.prizes[prize.k][0]+' · '+prize.reward+'</b></div>':'')+
    F.prizes.map(([name,info,ic],k)=>row(ic,'<strong>'+name+'</strong><em>'+info+'</em>',[60,28,10,2][k]+'%')).join('')+
    '<p class="muted">仅用游戏金币。连续 9 次未得史诗或传说，第 10 次史诗 98%、传说 2%。当前 '+f().pity+' / 9。完成第三章也能结识彗尾龙。</p>'+
    actions(btn('pull','抽一张 · 75 金币','primary',s().coins<75)+btn('guildShop','返回商店')))
 }
 function pals(msg=''){
  const a=f();
  show('assistants','野外助手　'+a.levels.filter(Boolean).length+' / 7',
   '<p class="lead">'+(msg||'与原有伙伴一起同行。点击助手查看升级材料。')+'</p>'+
   F.pals.map(([name,icon,level,job],i)=>{
    const lv=a.levels[i];
    return row(icon,'<strong>'+name+'　'+(lv?'Lv.'+lv:'未结识')+'</strong><em>'+job+' · '+(i===6?'雪山来信 / 抽卡':F.floors[i>>1]+' · 野生 Lv.'+level)+'</em>',
     lv?btn('pal:'+i,a.mate===i?'同行中':'培养',a.mate===i?'on':''):'')
   }).join('')+actions(btn('atlas','找精灵')+btn('guildShop','买球')))
 }
 function pal(i,msg=''){
  const lv=f().levels[i],cost=F.training(f(),i),p=F.pals[i];if(!lv)return;
  const rate=i===1?lv*4:i===6?lv*6:lv;
  show('pal',p[0]+' · Lv.'+lv,art('wild',i)+
    '<p class="lead">'+(msg||p[3]+'　'+(i===4?'−':'+')+rate+(i===1?' 个百分点':''))+'</p>'+
    (cost?'<strong>升到 '+(lv+1)+' 级所需</strong>'+ingredients(cost):'已达最高等级')+
    actions(btn('assistants','图鉴')+btn('follow:'+i,f().mate===i?'同行中':'带上它','',f().mate===i)+(cost?btn('train:'+i,'消耗材料升级','primary',!F.enough(s(),cost)):''))
  )
 }
 function reset(){motion.path=[];motion.dx=motion.dy=pressed=0;motion.auto=false}
 function atlas(){
  const a=f();
  if(wild()){chart();return}
  show('atlas','家园升降梯　·　第 '+a.day+' 天',
   '<div class="shift"><b>体力 '+a.energy+'/'+F.maxEnergy(a)+'</b><span>生命 '+a.hp+'</span><span>心神 '+a.san+'</span>'+money()+'</div>'+
   (F.weary(a)?'<p class="lead">先回小屋睡一觉，再出门吧。</p>':'')+
   F.floors.map((name,k)=>{
    const ok=F.open(s(),k);
    return row(['fern','kelp','pear'][k],'<strong>'+(k+1)+'F　'+name+'　'+(ok?F.percent(a,k)+'%':'等待探险')+'</strong>'+
      '<em>'+(ok?F.herbs[k]+' · '+(a.marks[k]?'已收雪邮票':'东边有一座雪邮筒'):['加入白鸦公会','唤醒古钟并交付','在第二层月门寄出回信'][k])+'</em>',
      ok?btn('out:'+k,'去探索','primary',F.weary(a)):btn(['checkin','oldGrove','sea'][k],'去解锁','subtle',k===2&&!s().reported))
   }).join('')+
   '<p class="muted">走 16 格扣 1 体力。采集与战斗另计，停留、读信和解谜都免费。睡醒后野外会刷新。</p>'+
   actions((a.event>=0?btn('find','上次奇遇','on'):'')+btn('post','雪山来信 '+a.marks.filter(Boolean).length+'/3')+btn('bed','回家睡觉')+btn('guildShop','补给'))+
   '<h3 class="oldGate">剧情据点 · 可自由往返</h3>'+actions(btn('oldGrove','垂根花园','',!s().registered)+btn('sea','荧光菌海','',!s().reported)))
 }
 function post(){
  const a=f(),n=a.marks.filter(Boolean).length;
  show('post','第三章　雪落在汤碗里',art(a.ending?'home':'mail')+
   '<p class="quote">'+(a.ending?'“我以后能每天都来吗？”':n===3?'门铃轻响。小小的脚印一直通向食堂。':'“你家门口的那盏灯，雪天也会亮吗？”')+'</p>'+
   F.floors.map((name,k)=>row(a.marks[k]?'letter':'sign','<strong>'+name+' · '+(a.marks[k]?'已寄达':'寻一只红邮筒')+'</strong><em>'+
     (a.marks[k]?['邮票上粘着一颗胡萝卜籽。','邮票上有一道鱼尾拍过的水痕。','纸角留下了小小的雪梨印。'][k]:['越过两条河，再往东南走。','从东侧河岸向东北走。','过了第二条河，往最东边的北坡走。'][k])+'</em>')).join('')+
    actions((n===3&&!a.ending?btn('finalDish','煮一碗热汤','primary'):'')+btn('atlas',wild()?'查看地图':'去探险')+btn('close','收好')))
 }
 function leaveFarm(text){
  reset();f().floor=-1;f().pos=F.origin;toMap(0);commit(text||'回到家了。行囊里的收获都带了回来。')
 }
 function bed(){
  const a=f(),left=a.orders.filter(o=>!o.done).length;
  show('bed','第 '+a.day+' 天 · 收工',art('night')+
   '<p class="lead">今日收入 '+a.tonight+' 金币　'+(left?'还有 '+left+' 桌未招待，睡醒会换客。':'明天会有新的客人。')+'</p>'+
   '<p>体力、生命、心神回满。浇过水的作物成熟，林地资源与精灵刷新。'+(a.builds[3]?'牧场送来鲜奶 ×2。':'')+'</p>'+
   actions(btn('sleep','睡到明天','primary')+btn('close','等一等')))
 }
 function nextDay(){
  if(mode()!=='bed')return;
  leaveFarm();
  if(!F.sleep(s()))return;
  commit('第 '+f().day+' 天 · '+F.festivals[(f().day-1)%3]+'。体力回满，野外刷新。'+(f().builds[3]?' 收到 2 瓶鲜奶。':''));
 }
 function tired(msg){
  const a=f(),cause=!a.hp?'生命耗尽':!a.san?'心神耗尽':'体力耗尽';
  leaveFarm(cause+'，伙伴带你回到了家。');
  show('tired',cause+' · 已安全回家',art('night')+'<p>'+(msg||'土豆替你背回了行囊。')+'　所有收获都保留了。</p>'+
   actions(btn('bed','去睡觉','primary')+(s().reported?btn('inn','先开店'):'')+(a.event>=0?btn('find','看奇遇'):'')+btn('close','留在家里')))
 }
 function depart(k){
  if(!F.enter(s(),k))return;
  reset();close();const a=f(),first=!a.seenIntro;a.seenIntro=true;
  commit('点击资源走过去互动。走向雾中探索，地图右上角可展开。');
  if(first)show('outdoors','沿着雾里的脚印',art('wild',0)+
   '<p class="lead">点击发光的树、矿石和食材。粉点是精灵，红点是怪物。</p>'+
   '<p>每层最东边都有一只红邮筒。走路和行动会消耗体力，停下就能慢慢想。</p>'+
   actions(btn('close','出发！','primary')+btn('chart','展开地图')))
 }
 function chart(){
  const a=f(),k=a.floor,m=F.maps[k];
  if(k<0)return atlas();
  const list=m.nodes.filter(n=>a.seen[k][n.p]==='1'&&F.available(a,k,n)).sort((u,v)=>F.path(k,a.pos,u.p).length-F.path(k,a.pos,v.p).length);
  const left=list.filter((n,i)=>list.findIndex(t=>A.kind(t,k)===A.kind(n,k))===i);
  show('chart',F.floors[k]+'　'+F.percent(a,k)+'%',
    '<canvas id="survey" width="524" height="308" aria-label="已探索地图，白色为你，点击可前往已发现位置"></canvas>'+
    '<p class="muted">点击亮区前往，或选最近的已发现地点。全图奖励金露 ×3。'+(a.charted[k]?'已领取 ✓':'')+'</p>'+
    '<div class="waypoints">'+left.map(n=>btn('walkTo:'+n.p,ico(A.icon(n,k),24)+A.kind(n,k),'subtle')).join('')+'</div>'+
    actions(btn('close','继续走','primary')+btn('post','雪邮票')+btn('backFarm','回家')));
  const map=el('survey');A.minimap(map.getContext('2d'),a,k,4,4,12);
  map.onpointerdown=e=>{
   const q=map.getBoundingClientRect();
   const x=Math.floor(((e.clientX-q.left)*524/q.width-4)/12),y=Math.floor(((e.clientY-q.top)*308/q.height-4)/12);
   if(x>=0&&y>=0&&x<F.cols&&y<F.rows)walkTo(F.at(x,y),true)
  }
 }
 function walkTo(p,known=false){
  const a=f(),k=a.floor;
  if(!wild()||!F.pass(k,p)||known&&a.seen[k][p]!=='1')return;
  const n=F.maps[k].byPos.get(p);
  close();motion.auto=!!n&&F.available(a,k,n)&&a.seen[k][p]==='1';
  motion.path=F.path(k,a.pos,p);
  if(!motion.path.length&&motion.auto)inspect()
 }
 function point({x,y}){
  if(x>380&&y<63){chart();return}
  const a=f(),col=F.x(a.pos)+Math.round((x-240+motion.dx)/A.T),r=F.y(a.pos)+Math.round((y-118+motion.dy)/A.T);
  if(col<0||r<0||col>=F.cols||r>=F.rows)return;
  let p=F.at(col,r),k=a.floor;
  const target=F.maps[k].nodes.find(n=>n.p===p+F.cols&&a.seen[k][n.p]==='1'&&F.available(a,k,n));
  if(target&&(y-118+motion.dy)-(r-F.y(a.pos))*A.T>6&&!F.maps[k].byPos.has(p))p=target.p;
  if(F.pass(k,p))walkTo(p);
  else status('这里过不去，沿河岸寻找木桥。')
 }
 function nearest(){
  const a=f(),k=a.floor;
  return F.maps[k].nodes.filter(n=>F.available(a,k,n)&&a.seen[k][n.p]==='1')
   .sort((u,v)=>Math.hypot(F.x(u.p)-F.x(a.pos),F.y(u.p)-F.y(a.pos))-Math.hypot(F.x(v.p)-F.x(a.pos),F.y(v.p)-F.y(a.pos)))[0]
 }
 function tick(dt,h,v){
  const a=f(),k=a.floor;
  if(!wild())return;
  const shrink=n=>Math.sign(n)*Math.max(0,Math.abs(n)-dt*187);
  motion.dx=shrink(motion.dx);motion.dy=shrink(motion.dy);
  if(motion.dx||motion.dy)return;
  if(h||v){motion.path=[];motion.auto=false}
  if(!motion.path.length&&motion.auto){motion.auto=false;inspect();return}
  let next;
  if(h||v){
   const options=[h?a.pos+h:-1,v?a.pos+v*F.cols:-1];
   if(pressed++%2)options.reverse();next=options.find(n=>F.pass(k,n))
  }else next=motion.path.shift();
  if(next===undefined)return;
  const old=a.pos,charted=a.charted[k];
  if(!F.move(a,next)){reset();return}
  motion.dx=(F.x(old)-F.x(next))*A.T;motion.dy=(F.y(old)-F.y(next))*A.T;
  if(motion.dx)motion.flip=motion.dx>0;
  if(F.weary(a)){tired();return}
  if(!charted&&a.charted[k])status('绘完了'+F.floors[k]+'的地图！金露 ×3 已入库。');
  save();
  updateHud()
 }
 function updateHud(){
  const a=f(),k=a.floor,n=nearest(),here=F.here(a),can=here&&F.available(a,k,here);
  const anchor=el('campStats');
  if(anchor)anchor.textContent='♥ '+a.hp+'　◆ 心神 '+a.san+'　⚡ '+a.energy+'/'+F.maxEnergy(a)+'　·　'+(16-a.steps)+' 格后 −1';
  const cue=el('campCue');
  if(cue)cue.textContent=can?A.kind(here,k)+'　·　按 E 互动':n?'最近 · '+A.kind(n,k)+'　'+(F.x(n.p)>F.x(a.pos)?'东':F.x(n.p)<F.x(a.pos)?'西':'')+(F.y(n.p)>F.y(a.pos)?'南':F.y(n.p)<F.y(a.pos)?'北':''):'走进浓雾，寻找新地点';
  const place=el('place');place.textContent=(k+1)+'F '+F.floors[k]+'　'+F.percent(a,k)+'%';
 }
 function panel(){
  const a=f();
  el('nav').innerHTML=btn('chart',ico('compass')+'地图')+btn('cupboard',ico('bag')+'背包')+btn('assistants',ico('nut')+'助手')+btn('guildShop',ico('orb')+'补给')+(s().reported?btn('inn',ico('pot')+'订单'):'')+btn('backFarm',ico('home')+'回家');
  el('page').innerHTML='<div class="banner">'+ico('me',44)+'<div class="info"><h2 id="campCue"></h2><p>'+(memo()||'粉点是精灵，红点是怪物。走到光点上按 E。')+'</p></div><div class="tools">'+
    (a.event>=0?btn('find','奇遇！','on'):btn('post','雪邮票 '+a.marks.filter(Boolean).length+'/3'))+
    btn('inspect','就近互动 E','primary')+'</div></div>';
  el('campBar').innerHTML='<div id="campStats"></div>';
  el('quest').innerHTML='<span>◆ 第 '+a.day+' 天</span><strong>'+F.weapons[a.builds[1]]+'　·　'+(a.mate<0?'可捕捉助手':F.pals[a.mate][0]+' Lv.'+a.levels[a.mate])+'</strong><em>展开地图 ›</em>';
  el('keyhint').textContent='点击行走 / 方向键　 E 互动　 M 展开地图　 Esc 停下';
  stamp(el('nav'));stamp(el('page'));updateHud()
 }
 function inspect(msg=''){
  if(!wild())return;
  reset();const a=f(),k=a.floor,n=F.here(a);
  if(!n||!F.available(a,k,n)){
   const t=nearest();
   if(t)walkTo(t.p,true);else status('前方的雾还没有散，继续走走吧。');
   return
  }
  const id=n.kind,cost=F.cost(n);
  if(cost>a.energy){
   show('short','体力不足','<p>还需 '+(cost-a.energy)+' 点体力。找回响泉，或回家睡觉。</p>'+actions(btn('bed','回去睡觉','primary')+btn('close','继续走')));return
  }
  if(n.type==='pet'){
   const pal=F.pals[id];
   show('catchPet',pal[0]+' · 野生 Lv.'+pal[2],art('wild',id)+
    '<p class="lead">'+(msg|| (a.levels[id]?'重逢可以获得晶核 ×2。':'助手能力 · '+pal[3]))+' 每投一次花 1 体力。</p>'+
    F.balls.map(([name,,,ic],j)=>row(ic,'<strong>'+name+' ×'+a.balls[j]+'</strong><em>成功率 '+F.chance(a,id,j)+'%</em>',btn('toss:'+j,'投掷','primary',!a.balls[j]))).join('')+
    actions(btn('guildShop','去买球')+btn('close','放它走')));return
  }
  if(n.type==='foe'){turns=[];duel();return}
  const info={lamp:'结霜的邮筒里夹着一张写满爪印的纸。',tree:'取得原木，能扩建厨房和家园。',herb:'装进厨房，偶尔能发现一滴金露。',ore:'开采铁矿 · 心神 −1，有机会挖出晶核。',spring:'体力 +4　生命 +4　心神 +5'};
  show('gather',A.kind(n,k),(n.type==='lamp'?art('lamp'):'')+row(A.icon(n,k),'<strong>'+info[n.type]+'</strong><em>消耗 '+cost+' 体力 · 剩余 '+a.energy+'</em>')+
    actions(btn('harvestWild',({lamp:'寄回家',tree:'砍树',ore:'挖矿',spring:'喝泉水',herb:'采摘'})[n.type],'primary')+btn('close','稍后')))
 }
 function duel(){
  const a=f(),n=F.here(a),id=n.kind,r=F.duel(a,id,turns);
  if(!r.foe||!r.hp||!r.san){settle(turns);return}
  const atk=F.strike(a,id,turns.length,0),guard=F.strike(a,id,turns.length,1);
  show('skirmish',F.minions[id]+' · Lv.'+(id+1),art('duel',id)+
    '<div class="shift"><b>你 ♥ '+r.hp+'　心神 '+r.san+'</b><strong>对方 ♥ '+r.foe+'</strong></div>'+
    '<p class="lead">'+(atk.heavy?'重击预警！格挡反击可无伤。':'它在试探。格挡会额外耗 1 心神。')+'</p>'+
    '<p class="muted">你先出手，击败对方可免受反击。整场花费 3 体力。离开会结算已打回合。</p>'+
    actions(btn('hit:0','出击 '+atk.dealt+'　受伤 '+(r.foe<=atk.dealt?0:atk.loss),'primary')+btn('hit:1','格挡反击 '+guard.dealt)+btn('endDuel','撤离')),false)
 }
 function settle(arg){
  const a=f(),r=F.interact(s(),arg);if(!r)return;turns=[];
  close();reset();
  if(F.weary(a)){tired(r.message);return}
  commit(r.message);
  if(r.type==='lamp'){post();return}
  if(r.type==='pet'){
   if(!r.success){inspect(r.message);return}
   show('gotPet','它接住了你的球！',art('wild',F.here(a).kind)+
    '<p class="lead">'+r.message+'</p>'+actions(btn('assistants','查看助手')+btn('close','继续走','primary')));return
  }
  if(r.rare){eventPage(r.message);return}
  if(r.type==='foe'&&r.success)win('wonField',r.message,actions(btn('close','继续走','primary')+btn('backFarm','带战利品回家')))
 }
 function eventPage(text=''){
  const a=f(),k=a.event;
  if(k<0)return;
  show('find','奇遇 · '+['树缝里的小太阳','被退回的包裹','矿坑里的歌'][k],art('event',k)+
    (text?'<p class="lead">'+text+'</p>':'')+'<p>'+['蜂群给最甜的一滴蜜裹上了树叶。','包裹在发抖，里面响起海浪声。','晶核亮了两次，仿佛在回应谁。'][k]+' 一张画纸从旁边滑落。</p>'+
    actions(btn('resolve:0',['收下金露','捡起潮光球','取走两颗晶核'][k],'primary')+btn('resolve:1',a.memories?'顺着画找铁矿':'拾起画册')))
 }
 function handle(act,i){
  const a=f();
  switch(act){
   case 'inn':dining();break;
   case 'cookbook':book();break;
   case 'cupboard':cupboard();break;
   case 'order':order(i);break;
   case 'plate':plated(i===315?-1:Math.floor(i/20),i%20);break;
   case 'pin':{
    const j=i>>1,o=a.orders[j];if(!o||o.done)return true;
    if(i%2&&o.b!==-1)[o.a,o.b]=[o.b,o.a];a.pin=j;commit(memo());order(j,'跟踪中 · '+memo());break
   }
   case 'swapGuest':if(F.swap(s(),i)){commit();order(i,'已经换了一位客人。')}break;
   case 'finalDish':if(a.marks.every(Boolean)&&!a.ending)finalDish();break;
   case 'plantFor':s().crop=i;leaveFarm('选中了'+Island.crops[i][0]+' · 点击空地播种。');break;
   case 'goFarm':case 'backFarm':leaveFarm();break;
   case 'construct':workshop();break;
   case 'improve':if(F.build(s(),i)){commit();workshop(F.builds[i]+'升级完成！')}break;
   case 'guildShop':shop();break;
   case 'orbBuy':if(F.buy(s(),i)){commit();shop('买到了'+F.balls[i][0]+' ×1')}break;
   case 'deck':drawShop();break;
   case 'pull':{const prize=F.draw(s());if(prize){commit();drawShop(prize)}break}
   case 'assistants':pals();break;
   case 'pal':pal(i);break;
   case 'follow':if(a.levels[i]){a.mate=i;commit();pals(F.pals[i][0]+' 出发啦！')}break;
   case 'train':if(F.train(s(),i)){commit();pal(i,'升级成功！')}break;
   case 'atlas':atlas();break;
   case 'oldGrove':toMap(2);break;
   case 'bed':bed();break;
   case 'sleep':nextDay();break;
   case 'post':post();break;
   case 'out':depart(i);break;
   case 'chart':chart();break;
   case 'walkTo':walkTo(i,true);break;
   case 'inspect':inspect();break;
   case 'toss':if(mode()==='catchPet')settle(i);break;
   case 'harvestWild':if(mode()==='gather')settle();break;
   case 'hit':if(mode()==='skirmish'){turns.push(i);duel()}break;
   case 'endDuel':if(!turns.length)close();else settle(turns);break;
   case 'find':eventPage();break;
   case 'resolve':{
    const t=F.resolve(s(),i);if(t){close();commit(t);
     show('foundTrail',t,row('star','下次外出，树根下也许还有别的秘密。')+actions((a.memories?btn('cards','玩回忆翻牌'):'')+btn('close','继续','primary')))}
    break
   }
   default:return false
  }
  return true
 }
 return {inCombat:()=>turns.length>0,handle,animate,art,panel,point,tick,wild,memo,reset,draw:(c,t)=>A.scene(c,s(),t,motion)}
}
