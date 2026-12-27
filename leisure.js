// The river, cabin and memory grove share the main game's modal and save lifecycle.
function Leisure(ui){
 const {get,el,show,win,btn,row,ico,actions,commit,burst,mode,go,toMap}=ui;
 const L=Life,C=Cabin,M=Island;
 let tier=0,line=null,start=0,pos=3,room=null,album=0,deck=null,group=0,selection=-1;
 function reset(){
  tier=album=group=0;room=deck=line=null;selection=-1
 }
 const fishIcon=(id,size=46)=>ico('fish'+id,size);
 const marks=t=>'★'.repeat(t+1);
 const tabs=(list,active,action)=>'<div class="switches">'+list.map((n,i)=>btn(action+':'+i,n,i===active?'on':'')).join('')+'</div>';
 function visit(point){
  if(get().map!==0||get().camp.floor>=0)toMap(0);
  go(point)
 }
 function river(){
  const s=get(),n=L.count(s);
  show('fishing','晨露溪 · 选择钓点',
   '<div class="between">'+btn('album','鱼类手册 '+n+'/15','subtle')+
   btn('slow',s.slowReel?'✓ 慢速已开':'开启慢速',s.slowReel?'on subtle':'subtle')+'</div>'+
   '<p class="lead">浮标进入绿区时提竿。浅滩会停住等你，其他钓点会来回游动。每处优先遇到新鱼。</p>'+
   '<div class="waters">'+L.waters.map(w=>{
    const k=w.tier,seen=s.catches.slice(k*3,k*3+3).filter(Boolean).length;
    return btn('fish:'+k,fishIcon(k*3,44)+'<span><b>'+w.name+'</b>　'+w.level+'<small>'+marks(k)+'　'+w.price+' 金币起</small></span><span class="far">'+seen+'/3　抛竿 ›</span>',k===tier?'on':'')
   }).join('')+'</div><p class="muted">累计 '+s.fish+' 条 · '+(s.friends[1]?'荷叶鸭已入队':'再钓 '+Math.max(1,2-s.fish)+' 条就能认识荷叶鸭')+' · 新鱼种额外 +5 金币</p>')
 }
 function cast(k){
  const s=get();tier=k;line=L.hook(s,k);pos=3;
  const w=L.waters[k],f=L.fish[line.id];
  show('fish',w.name+' · '+w.level+(s.pet===5?' · 月鳐加宽':'')+(s.slowReel?' · 慢速':''),
   '<div class="waterpic"><span class="shoal">'+fishIcon(line.id,82)+'</span></div>'+
   '<p class="between"><strong>'+marks(k)+'　'+(s.catches[line.id]?f.name:'未收录的鱼')+'</strong><small>绿区宽度 '+(line.half*2)+'%</small></p>'+
   '<div id="rail"><div style="left:'+(line.center-line.half)+'%;width:'+(line.half*2)+'%"></div><b id="float" style="left:3%"></b></div>'+
   '<div id="biteMsg" role="status" class="bite">'+(k===0?'到绿区会停住，等你提竿。':'让红白浮标游进绿区，可等下一趟。')+'</div>'+
   actions(btn('cast','提竿　空格','primary reel')+btn('fishMenu','换钓点')));
  start=performance.now()
 }
 function tick(t){
  if(mode()==='fish'){
   pos=L.floatAt(line,performance.now()-start);
   el('float').style.left=pos+'%';
   const ok=L.hit(line,pos),m=el('biteMsg');
   m.classList.toggle('biting',ok);
   const msg=ok?'咬钩啦！现在提竿':line.assist?'到绿区会停住，等你提竿。':'让红白浮标游进绿区，可等下一趟。';
   if(m.textContent!==msg)m.textContent=msg
  }else if(mode()==='cabin'&&room){
   const frame=Math.floor(t*10);
   if(frame!==room.frame){room.frame=frame;C.scene(room.ctx,room.state,t)}
  }
 }
 function reel(){
  if(mode()!=='fish'||!line||line.finished)return;
  const s=get(),result=L.reel(s,line,pos);
  if(!result){
   show('escaped','鱼游走了','<p>没有损失。看准浮标的中心，等它和绿区重合再提竿。</p>'+
    actions(btn('fish:'+tier,'再抛一竿','primary')+(!s.slowReel?btn('easyFish','慢速再试'):'')+btn('fishMenu','换钓点')));
   return
  }
  const {id,first,length,record,pay,met}=result,f=L.fish[id],complete=first&&L.count(s)===L.fish.length;
  burst();commit(f.name+' · '+L.cm(length)+'，渔行奖励 '+pay+' 金币。'+(met?'荷叶鸭成为了你的伙伴！':''));
  show('caught',complete?'全鱼种收集完成！':first?'手册点亮新鱼种！':'钓到了一条'+f.name+'！',
   '<div class="waterpic">'+fishIcon(id,98)+'</div>'+
   '<h2 class="between">'+f.name+'　'+L.cm(length)+'<span>+'+pay+' 金币</span></h2>'+
   '<p>'+f.story+'　厨房鲜鱼 +1（共 '+s.camp.stock[6]+'）</p><div class="lead">'+(record?'刷新纪录！':'最大尺寸 '+L.cm(s.longest[id]))+'　已钓 '+s.catches[id]+' 条　·　手册 '+L.count(s)+'/15</div>'+
   (met?row('duck','<strong>新伙伴 · 荷叶鸭</strong><em>已跟随你，播种后会自动浇水。</em>'):'')+
   actions(btn('fish:'+tier,'再抛一竿','primary')+btn('fishMenu','换钓点')+btn('album:'+tier,'看手册'))+
   actions(btn('mount:'+id,s.displayFish===id?'已在鱼缸 · 去看看':'放进小屋鱼缸')+btn('close','回农场')))
 }
 function book(k=album){
  const s=get();album=k;
  const old=s.fish-s.catches.reduce((a,b)=>a+b,0);
  show('album','鱼类手册 · '+L.count(s)+' / 15',
    '<div class="between"><strong>累计钓到 '+s.fish+' 条</strong><small>'+(old?'含旧版未分类 '+old+' 条':'每种都能在小屋展示')+'</small></div>'+
    tabs(L.waters.map(w=>w.name),k,'album')+
    '<p class="muted">'+marks(k)+'　'+L.waters[k].level+'　·　收集 '+s.catches.slice(k*3,k*3+3).filter(Boolean).length+'/3</p>'+
    L.fish.filter(f=>f.tier===k).map(f=>{
     const i=f.id,n=s.catches[i];
     return '<div class="slot specimen">'+(n?fishIcon(i,68):'<span class="shadow">'+fishIcon(i,68)+'</span>')+
     '<div class="info"><strong>'+(n?f.name:'未发现')+'</strong><em>'+(n?'共 '+n+' 条 · 最大 '+L.cm(s.longest[i]):'去'+L.waters[k].name+'寻找')+'</em><em>'+f.story+'</em></div>'+
     (n?btn('mount:'+i,s.displayFish===i?'展示中':'放入鱼缸','subtle',s.displayFish===i):'')+'</div>'
    }).join('')+actions(btn('visitRiver:'+k,'去'+L.waters[k].name+'钓鱼','primary')+btn('visitHouse','去小屋')))
 }
 const groups=['我的小屋','家具','我的头饰','精灵头饰','收藏'];
 const category=item=>item.slot<6?1:item.slot===6?2:3;
 function cabin(g=0,id=-1,note=''){
  group=g;selection=id;
  const s=get(),item=L.goods[id],trial=item&&L.equipped(s,item.slot)!==id;
  let content='';
  if(!g)content='<p class="lead">'+(note||'点「家具」预览布置。桌椅、地毯各有固定位置，买过的物品可以免费换回。')+'</p>'+
    actions(btn('room:1','道具商城','primary')+btn('profile','换外表')+btn('room:4','布置收藏')+btn('bed','睡到明天')+btn('construct','扩建家园'))+
    '<p class="muted">已拥有 '+s.owned.filter(Boolean).length+' / '+L.goods.length+' 件 · '+(s.displayFish>=0?'鱼缸里是'+L.fish[s.displayFish].name:'鱼缸还空着，去河边提一竿吧。')+'</p>';
  else if(g===4){
   content='<div class="slot">'+(s.displayFish>=0?fishIcon(s.displayFish,53):ico('drop',43))+'<div class="info"><strong>溪水鱼缸</strong><em>'+(s.displayFish>=0?L.fish[s.displayFish].name:'钓到第一条鱼就会入住')+'</em></div>'+btn('album','换展示鱼','subtle')+'</div>'+
    L.cards.map(([name],i)=>row('star','<strong>'+name+'</strong><em>'+(s.postcards[i]?'回忆明信片':'通关回忆翻牌第 '+(i+1)+' 关获得')+'</em>',
     s.postcards[i]?btn('frame:'+i,s.wallCard===i?'展示中':'挂上墙','subtle',s.wallCard===i):btn('cards','去探险','subtle'))).join('')+
    (s.scanned?row('sprout','花园纪念品　'+s.tales.filter(Boolean).length+'/3',btn('tale','花园奇遇','subtle')):'')+
    actions(btn('visitRiver','去钓鱼')+btn('cards','回忆翻牌'))
  }else{
   const list=L.goods.filter(item=>category(item)===g);
   if(item){
    const active=!trial,owned=s.owned[id],shortage=!owned&&item.price>s.coins;
    content='<div class="shelf"><div class="info"><strong>'+item.name+' · '+L.slots[item.slot]+'</strong><small>'+
      (note|| (active?'使用中 · 收起后仍然保留':owned?'正在预览 · 已拥有':shortage?'还差 '+(item.price-s.coins)+' 金币':'预览中 · 暂未扣款'))+'</small></div>'+
      btn(active?'putAway':'furnish',active?'收起':owned?'使用':item.price+' 金币购买','primary',shortage)+'</div>'
   }else content='<p class="lead">'+(note|| (g===3?'为'+M.pets[s.pet][0]+'挑头饰。每只精灵可以分别佩戴。':'先点选预览，再确认购买。同类摆件可以免费换回。'))+'</p>';
   content+='<div class="shopgrid">'+list.map(it=>{
    const on=L.equipped(s,it.slot)===it.id;
    return btn('try:'+it.id,it.name+'<small>'+(on?'✓ 使用中':s.owned[it.id]?'已拥有':it.price+' 金币')+'</small>',it.id===id?'on':'')
   }).join('')+'</div>'
  }
  show('cabin','晨露小屋　·　'+s.coins+' 金币',
   '<div class="interior"><canvas id="living" width="240" height="112" role="img" aria-label="小屋内的你、同行精灵和当前摆设"></canvas>'+
   (trial?'<b>预览 · '+item.name+'</b>':'')+'</div>'+tabs(groups,g,'room')+content);
  room={ctx:el('living').getContext('2d'),state:trial?L.preview(s,id):s,frame:-1};
  C.scene(room.ctx,room.state)
 }
 function tale(){
  const s=get();if(!s.scanned)return;
  const id=L.discover(s);
  if(id<0){
   show('tales','树根下的纪念品',L.tales.map(([name,icon,,,,,gift])=>row(icon,'<strong>'+name+'</strong><em>'+gift+' · 已搬进小屋</em>')).join('')+
     actions(btn('visitHouse','回家看看','primary')+btn('close','继续探险')));
   return
  }
  commit();
  const [name,icon,text,crop,assist]=L.tales[id],fruit=M.crops[crop][0];
  show('tale','花园奇遇 · '+name,'<div class="postcard">'+ico(icon,65)+'<p>'+text+'</p></div>'+
   '<p class="lead">两种办法都能把纪念品带回小屋。也可以等收获后再来。</p>'+
   actions(btn('aid:0',assist+'　+10 金币','primary'))+
   actions(btn('aid:1','送 1 株'+fruit+'　+30 金币（有 '+s.bag[crop]+'）','',!s.bag[crop])+btn('close','稍后再来')))
 }
 function cards(){
  const s=get();
  if(!s.camp.memories){
   show('lostBook','一册被风吹散的画','<p>外出伐木、采矿或打怪，遇到奇遇时选「拾起画册」，就能和信使玩翻牌。</p>'+actions(btn('atlas','找画册','primary')));return
  }
  show('cards','花园奇遇 · 回忆翻牌',
   '<p>信使把三张风景画剪碎了。找齐一关里的全部对子，就能把这张明信片挂到小屋。没有倒计时。</p>'+
   L.cards.map(([title,,pay],i)=>row(s.postcards[i]?'star':'book','<strong>'+(i+1)+' · '+title+'</strong><em>'+(3+i)+' 对　·　'+(s.postcards[i]?'已收藏':'首次 +'+pay+' 金币')+'</em>',btn('round:'+i,s.postcards[i]?'重玩':'翻牌','subtle'))).join('')+
   actions(btn('visitHouse','去小屋')+btn('close','继续探险','primary')))
 }
 function pairs(msg=''){
  const n=deck.faces.length;
  show('pairs','回忆翻牌 · '+L.cards[deck.level][0],'<p>'+L.cards[deck.level][1]+'</p>'+
   '<div class="memory" style="grid-template-columns:repeat('+n/2+',1fr)">'+deck.faces.map((id,i)=>{
    const done=deck.pairs.includes(i),seen=done||deck.shown.includes(i);
    return btn('flip:'+i,seen?ico(id,48):'<b>?</b>',done?'paired':seen?'face':'back',done)
   }).join('')+'</div><p class="lead">'+(msg||'翻两张牌，寻找相同图案。')+'</p><div class="between">已找到 '+deck.pairs.length/2+'/'+n/2+' 对　·　'+deck.turns+' 次'+btn('cards','选关','subtle')+'</div>')
 }
 function flip(i){
  if(mode()!=='pairs')return;
  const result=Lantern.flip(deck,i);
  if(result==='done'){
   const k=deck.level,pay=L.winCard(get(),k);
   burst();commit('回忆翻牌 · '+L.cards[k][0]+' 完成！');
   win('cardWin','回忆翻牌 · '+L.cards[k][0],'<p>你用了 '+deck.turns+' 次翻牌，找齐了 '+(3+k)+' 对图案。</p>'+
    row('star',pay?'获得明信片和 '+pay+' 金币，画已挂在小屋里！':'再次收集到完整的回忆。')+
    actions((k<2?btn('round:'+(k+1),'下一关','primary'):btn('cards','选关'))+btn('visitHouse','回家看画')+btn('close','继续探险')));
   return
  }
  if(result!=='skip')pairs(result==='match'?'配对成功！继续找下一对。':result==='miss'?'记住这两张的位置，点任意新牌继续。':'再选一张。')
 }
 function handle(act,i){
  const s=get();
  switch(act){
   case 'visitHouse':visit('house');break;
   case 'visitRiver':if(L.waters[i])tier=i;visit('pond');break;
   case 'fishMenu':river();break;
   case 'fish':if(L.waters[i])cast(i);break;
   case 'cast':reel();break;
   case 'slow':case 'easyFish':
    s.slowReel=act==='easyFish'||!s.slowReel;commit();
    if(act==='slow')river();else cast(tier);break;
   case 'album':book(L.waters[i]?i:mode()==='fishing'?tier:album);break;
   case 'mount':
    if(L.put(s,i)){commit('鱼缸正在展示'+L.fish[i].name+'。');visit('house')}break;
   case 'room':cabin(i);break;
   case 'try':if(L.goods[i])cabin(category(L.goods[i]),i);break;
   case 'furnish':case 'putAway':{
    const id=selection,it=L.goods[id];if(mode()!=='cabin'||!it)break;
    const paid=!s.owned[id];
    if(act==='furnish'?L.furnish(s,id):L.remove(s,id)){
     const msg=act==='putAway'?'已收起，随时可以再用':paid?'已购买并使用，花费 '+it.price+' 金币':'已经换好啦！';
     commit(it.name+' · '+msg);cabin(group,act==='putAway'?-1:id,msg)
    }
    break
   }
   case 'frame':if(L.frame(s,i)){commit();cabin(4)}break;
   case 'tale':
    if(!s.scanned)break;
    if(s.map!==2||s.camp.floor>=0)toMap(2);
    tale();break;
   case 'aid':{
    if(mode()!=='tale')break;
    const result=L.helpOut(s,i===1);if(!result)break;
    const [name,icon,,,,text,gift]=L.tales[result.id];
    burst();commit(gift+' 已经放进小屋。');
    win('foundGift',name,'<p>'+text+'</p>'+row(icon,gift+'　+'+result.pay+' 金币')+
     actions(btn('visitHouse','回家看看','primary')+btn('tale',s.tales.every(Boolean)?'看纪念品':'再走走')+btn('close','继续探险')));
    break
   }
   case 'cards':cards();break;
   case 'round':if(L.cards[i]){deck=Lantern.spread(Math.random,i);pairs()}break;
   case 'flip':flip(i);break;
   default:return false
  }
  return true
 }
 return {river,cabin,handle,tick,reset}
}
