'use strict';
(()=>{
const $=id=>document.getElementById(id),W=World,M=Island,P=Pixels,cv=$('world'),c=cv.getContext('2d');
c.imageSmoothingEnabled=false;
const scenes=['farm','hall','grove','sea','arena','tidepool'].map(name=>{
 const img=new Image();img.src='art/'+name+'.png';
 img.onerror=()=>{$('status').textContent='地图加载失败。请先解压整个文件夹，再打开游戏。'};
 return img;
});
const KEY='ouk-island-v1';
let returning=false;
let s=M.fresh(), backupUsed=false,storageOK=true,foreign=false;
try{
 const raw=localStorage.getItem(KEY);
 if(raw)try{const stored=JSON.parse(raw);returning=(stored.camp===undefined||stored.deep===undefined)&&!!(stored.registered||stored.intro);s=M.valid(stored)}catch{
   backupUsed=true;s=M.valid(JSON.parse(localStorage.getItem(KEY+'bak')));
 }
}catch{storageOK=false}
if(!W.walk(s.map,s.x,s.y))[s.x,s.y]=W.spawn[s.map];
let tab=0,mode='',fight=null,held=new Set(),trail=[],target=null,cursor=null,facing=false,clock=0,step=false;
let buddy={x:s.x-20,y:s.y},promptNear='',riddle=[],evFx=[],lastMove=0;
const labels=['行动','背包','伙伴','公会','遗物','探险'],tabIcons=['home','bag','otter','book','shell','star'],glyphs=['☽','◆','✦'];
const esc=t=>String(t).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const btn=(a,t,cl='',off=false)=>'<button type="button" data-a="'+a+'" class="'+cl+'" '+(off?'disabled':'')+'>'+t+'</button>';
const ico=(name,size=24)=>'<canvas class="icon" data-icon="'+name+'" width="22" height="22" style="width:'+size+'px;height:'+size+'px"></canvas>';
const hero=()=>Cabin.hero(s);
const actions=html=>'<div class="actions">'+html+'</div>';
const row=(icon,text,right='')=>'<div class="slot">'+ico(icon,34)+'<div class="info">'+text+'</div>'+right+'</div>';
const banner=(icon,title,text,buttons)=>'<div class="banner">'+ico(icon,54)+'<div class="info"><h2>'+title+'</h2><p>'+text+'</p></div><div class="tools">'+buttons+'</div></div>';
function stamp(root){
 root.querySelectorAll('[data-icon]').forEach(el=>{
  const id=el.dataset.icon,art=id==='me'?hero():id==='buddy'?Cabin.pet(s):id.startsWith('fish')?Cabin.fish[+id.slice(4)]:id.startsWith('race')?P.character(+id[4],s.cloak):id;
  const lines=Array.isArray(art)?art:P.art[art],ctx=el.getContext('2d');
  ctx.clearRect(0,0,22,22);
  P.paint(ctx,lines,11,Math.floor((22+lines.length)/2))
 })
}
function save(){
 if(foreign)return;
 try{
  let previous=localStorage.getItem(KEY);
  if(previous&&!backupUsed&&storageOK)localStorage.setItem(KEY+'bak',previous);
  localStorage.setItem(KEY,JSON.stringify(s));storageOK=true;backupUsed=false;
  $('saved').textContent='✓ 已保存';
 }catch{$('saved').textContent='请导出备份';storageOK=false}
}
window.addEventListener('storage',e=>{
 if(e.key!==KEY||e.newValue===JSON.stringify(s))return;
 foreign=true;
 show('duplicate','其他窗口更新了存档','<p>为防止两个窗口互相覆盖，本页已暂停。请关闭多余的游戏窗口，再重新加载最新进度。</p>'+actions(btn('reload','读取最新进度','primary')),false)
});
function status(t){s.note=t;$('status').textContent=t}
function commit(t){if(t)status(t);save();render()}
function stop(){inn.reset();trail=[];target=null;cursor=null;held.clear()}
function show(id,title,content,allowClose=true){
 if(mode==='opening'&&!s.intro&&!foreign){s.intro=true;save()}
 const scroll=(id==='bridge'||id==='seaPuzzle')&&mode===id?$('dialog').scrollTop:0;
 stop();mode=id;$('dialog').classList.toggle('wide',id==='bridge'||id==='seaPuzzle');
 $('dialog').classList.toggle('cabin',id==='cabin');
 $('dialog').classList.toggle('victory',false);$('layer').hidden=false;
 $('dialog').innerHTML='<div class="bar"><h2 id="caption">'+title+'</h2>'+(allowClose?btn('close','×','close'):'')+'</div>'+content;
 $('dialog').classList.toggle('inn',['dining','order','chart','atlas','cupboard','craft','plate','post','cookbook','assistants','guildShop','deck'].includes(id));
 stamp($('dialog'));$('dialog').scrollTop=scroll;inn.animate(clock,true);
}
function win(id,name,body){
 show(id,'恭喜你，通关啦！',
   '<div class="crown">'+ico('star',32)+ico('me',58)+ico('bell',48)+ico('buddy',54)+ico('star',32)+'</div>'+
   '<div class="winName">'+name+'</div>'+body);
 $('dialog').classList.toggle('victory',true)
}
const inn=Inn({get:()=>s,el:$,show,win,btn,row,ico,actions,commit,close,toMap,mode:()=>mode,save,stamp,status});
const leisure=Leisure({get:()=>s,el:$,show,win,btn,row,ico,actions,commit,burst,mode:()=>mode,go,toMap});
const ocean=Ocean({get:()=>s,show,win,btn,ico,row,actions,commit,burst,close,go,toMap,startFight:beginFight,mode:()=>mode});
function close(){
 if(foreign)return;
 if(mode==='skirmish'&&inn.inCombat()){inn.handle('endDuel');return}
 if(mode==='opening'&&!s.intro){s.intro=true;save()}
 mode='';$('layer').hidden=true;$('dialog').innerHTML='';stop()
}
function burst(x=s.x,y=s.y){
 for(let i=0;i<16;i++)evFx.push({x,y:y-12,dx:Math.random()*56-28,dy:-Math.random()*55,life:.45+Math.random()*.45});
}
function toMap(m){
 if(m===3&&(!s.reported||!s.deep.arrived))return;
 if(m===2&&!s.registered){show('pass','新人的第一趟下潜','<p>先到白鸦公会领取冒险证。前台会登记你的名字，并送你一枚白鸦木章。</p>'+actions(btn('registerHere','前往白鸦公会','primary')+btn('close','稍后')));return}
 close();tab=0;evFx=[];s.camp.floor=-1;s.camp.pos=Frontier.origin;s.map=m;[s.x,s.y]=W.spawn[m];buddy={x:s.x-20,y:s.y+2};
 let t=['河岸传来水声。点击田地就能耕种，点击小屋可以布置家具、给自己和伙伴换装。','接待员在中间。调查左侧公告板，查看全部委托。','那口古钟沉默了好久，树心守卫还守在原地。','荧光菌海 · 点亮三盏引路灯，去月门给露米回信。'][m];
 if(m===2&&!s.entered){s.entered=true;t='土豆竖起耳朵。钟明明没响，石缝里怎么有人在哼歌？'}
 if(m===3&&s.deep.finale)t='露米收到了回信。你可以补完邮路，或去右下角挑战水母。';
 if(m===2&&s.route>=0)t='风吹过树梢。古钟又响了，林间精灵顺着灯光回到渡口。';
 commit(t)
}
function welcomeBack(){
  show('returning','欢迎回岛，'+esc(s.name),inn.art('dinner')+
   '<p>'+(s.reported?'店门口排起了队。看一眼今天的菜单，再决定去哪里。':'先去花园唤醒古钟，回公会交付就能开食堂。')+'</p>'+
   actions((s.reported?btn('inn','看看订单','primary'):btn('main','继续任务','primary'))+btn('atlas','家园升降梯')+btn('close','自由行动'))+
   actions(btn('sea','荧光菌海')+btn('visitRiver','去钓鱼')))
}
function opening(){
 show('opening','第一章　失声的归途',inn.art('start')+
   '<p class="quote">土豆叼来一封湿漉漉的信。<br>“钟声停了。地下的小家伙找不到家了。”</p>'+
   actions(btn('intro','跟土豆去公会','primary')+btn('wander','先逛农场')+btn('save','导入旧存档'))+
   '<p class="muted">点金色地名或绿色按钮，土豆会带路。右上角可关音乐。</p>')
}
function guide(){
 if(s.map===0&&s.reported&&s.camp.marks.every(Boolean)&&!s.camp.ending)return ['drake','雪山的客人','食堂门口多了一串爪印。','finalDish','招待它'];
 if(s.map===0&&s.reported&&(s.focus<0||s.items[s.focus+1])){
  const a=s.camp;
  if(a.orders.length&&a.orders.every(o=>o.done))return ['home','今日已打烊 · +'+a.tonight+' 金币','明天有新客人。也可以趁有体力去野外走走。','bed','睡到明天'];
  return ['pot','欧克食堂 · 第 '+a.day+' 天',a.orders.length?'今日进账 '+a.tonight+' · 已接待 '+a.orders.filter(o=>o.done).length+' / '+a.orders.length+' 桌':'先看看客人想吃什么，再准备食材。','inn','看订单']
 }
 if(s.map===3)return ocean.guide();
 const hall=()=>s.map===1?'clerk':s.map===0?'guild':'homeward';
 const ready=M.jobs.some((j,i)=>!s.claimed[i]&&j[2](s));
 if(!s.registered)return s.map===1?['book','在前台登记','长耳朵的接待员在正中间。告诉她你的名字。','clerk','登记入会']:['book','土豆捎来的信','去右边的木桥。点击金色地名或绿色按钮就能自动走过去。','guild','过桥去公会'];
 if(!s.scanned)return s.map===2?['bell','找回失踪的钟声','树根下挂着一口古钟。走近它，看看土豆发现了什么。','bell','调查古钟']:['sprout','带土豆第一次下潜','进入垂根花园，找一口长满青苔的钟。','garden','进入花园'];
 if(s.focus>=0&&!s.items[s.focus+1]){
  if(s.focus===0){
   if(s.bag[5])return ['bellflower','把花系在钟舌上','背包里已有银铃花，去垂根花园中央献花。',s.map===2?'bell':'garden',s.map===2?'献上银铃花':'前往花园'];
   if(s.map!==0)return ['bellflower','让一朵花代替钟舌','去农场，选一块空地种下银铃花。','farm','回农场'];
   let k=s.plots.findIndex(p=>p?.kind===5&&p.end&&p.end<=Date.now());
   if(k<0)k=s.plots.findIndex(p=>p?.kind===5);
   if(k<0)k=s.plots.findIndex(p=>!p);
   if(k<0)k=s.plots.findIndex(p=>p.end&&p.end<=Date.now());
   if(k<0)k=0;
   const tile='p'+k,field=M.field(s,k);
   if(!s.plots[k])return ['bellflower','种一朵银铃花','绿按钮会自动选好种子。点击空地前，先看地块上的预览。',tile,'种银铃花'];
   const other=field.kind!==5;
   if(field.state==='dry')return ['drop','给'+field.name+'浇水','点击带水滴的地块。浇水后才会开始生长。',tile,'浇水'];
   if(field.state==='ready')return [field.icon,other?'腾一块空地':'花开了！','点击收获，把'+field.name+'装进背包。',tile,'收获'+field.name];
   return [field.icon,'等'+field.name+'长大','还需 '+field.label+'。可以去浅滩钓鱼，作物会继续生长。','pond','去钓鱼'];
  }
  const stone=s.focus===1;
  return [stone?'shell':'star',stone?'把声音倒着送回去':'两盏灯，一条路',stone?'在花园左侧的石阵里，用海螺提示找回钟声。':'走到花园右侧。可以慢慢解谜，也可以挑战守卫。',s.map===2?(stone?'stones':'boss'):'garden',s.map===2?(stone?'去石阵':'去渡口'):'去花园']
 }
 if(s.route<0)return ['bell','你想怎样让古钟响起来？','种花、解石阵或走双灯渡口。三条路都能不打怪通关。','choices','选择路线'];
 if(!s.reported||ready)return ['book',s.reported?'有委托待结算':'听见了！回家的钟声','回到公会前台，领取经验、金币和徽章。',hall(),s.map===1?'提交委托':'返回公会'];
 if(s.claimed.every(Boolean))return ['star','白鸦来信 · 寄往地表','十份委托，一封从下层送来的信。','letter','拆开信件'];
 if(!s.items[1]||!s.items[2]||!s.items[3])return ['shell','还有路没走过','补完其他路线能带回新遗物，既有职称会保留。','choices','选一条路'];
 if(!s.items[4])return ['star','钟下的秘密','星纹镜里映出了一把小锁。去古钟下打开密匣。','chest','开启密匣'];
 return ['book','公会的十份委托','已交付 '+s.claimed.filter(Boolean).length+' / 10 份。点手册中的「前往」找缺少的收集品。','jobs','查看委托']
}
function phase(){
 if(s.map===3)return '第二章';
 return !s.registered?'1 入会':!s.scanned?'2 调查':s.route<0?'3 唤钟':!s.reported?'4 交付':'自由探索'
}
function journal(){
 if(inn.wild()){inn.handle('chart');return}
 if(s.map===3){ocean.log();return}
 const stages=[
  [s.registered,'过桥入会','在白鸦公会正中的前台登记。'],
  [s.scanned,'初探垂根花园','在花园中央调查古钟，拾取借声海螺。'],
  [s.route>=0,'唤醒古钟','任选一种办法。即使不打守卫也能收集全部遗物。'],
  [s.reported,'回公会交付','向阿梨汇报，领取 E 级青铜徽章。'],
  [s.claimed.every(Boolean),'一封迟到的信','完成十份委托，读到来自下一层的消息。']
 ];
 show('journal','冒险日志 · 失声的归途',stages.map(([yes,h,t])=>row(yes?'star':'book','<strong>'+h+'</strong><em>'+t+'</em>',yes?'✓':'')).join('')+
 '<p class="lead">下一步　'+guide()[2]+'</p>'+actions(btn('main',guide()[4],'primary')+(s.scanned?btn('choices','花园路线'):'')+btn('jobs','委托板')+btn('sea','荧光菌海')+btn('post','雪山来信')))
}
let plotSignature='',guideSignature='';
function drawPlots(force=false){
 const root=$('plots');root.hidden=s.map!==0||!!fight;
 if(root.hidden)return;
 const fields=s.plots.map((_,i)=>M.field(s,i));
 const hint=guide()[3];
 const signature=fields.map(f=>f.kind+f.label).join('/')+hint;
 if(signature===plotSignature&&!force)return;
 plotSignature=signature;
 for(const [i,f] of fields.entries()){
  const pt=W.spots[0][4+i];
  let el=$('soil'+i);
  if(!el){
   el=document.createElement('button');el.id='soil'+i;el.dataset.a='go:p'+i;
   el.style.left=pt.x/4.8+'%';el.style.top=(pt.y+10)/2.36+'%';root.appendChild(el)
  }
  const title=(f.state==='empty'?'准备播种 · ':'')+f.name+'　'+f.label;
  if(el.title!==title){
   el.title=title;el.setAttribute('aria-label','第 '+(i+1)+' 块地 '+title);
   el.innerHTML=ico(f.icon,19)+'<span>'+f.name+'</span><b>'+f.label+'</b>';stamp(el)
  }
  el.className='crop-tag '+f.state+(hint===pt.id?' active':'')
 }
}
function refreshGuide(){
 if(mode||fight||inn.wild()||s.map!==0)return;
 drawPlots();
 const sig=guide().join();
 if(sig!==guideSignature){if(tab===0)render();else questButton()}
}
function cropsMenu(){
 const dry=s.plots.filter(p=>p&&!p.end).length;
 return (s.items[1]?btn('rain',ico('drop',21)+'唤雨'+(dry?' ×'+dry:''),'subtle',!dry):'')
}
function questButton(){
 const g=guide(),root=$('quest');
 root.hidden=!!fight;
 if(fight)return;
 root.innerHTML='<span>◆ '+phase()+'</span><strong>'+(s.map===3?'倒悬的星星 · '+Depths.count(s)+'/6 盏灯':tab===0?(s.reported?'阿比斯岛 · 白鸦委托 '+s.claimed.filter(Boolean).length+'/10':'第一章 · 失声的归途'):g[1])+'</strong><em>查看引导 ›</em>';
 if(s.reported&&s.map===0)root.innerHTML='<span>◆ 第 '+s.camp.day+' 天</span><strong>体力 '+s.camp.energy+' / '+Frontier.maxEnergy(s.camp)+'　·　'+(inn.memo()||'雪邮票 '+s.camp.marks.filter(Boolean).length+'/3')+'</strong><em>冒险日志 ›</em>';
 guideSignature=g.join()
}

function tags(){
 const extras=s.map===0?[['atlas','升降梯',51,12],['bed','睡觉',10,25]]:s.map===1?[['guildShop','公会商店',69,67],['construct','工坊',30,67]]:s.map===2||s.map===3?[['atlas','野外探索',51,92]]:[];
 const next=guide()[3];
 $('tags').innerHTML=W.spots[s.map].filter(t=>!/^p\d$/.test(t.id)).map(t=>{
  let offset={mirror:44,cargo:44,gate:60,jelly:40,pool:34,pond:23,house:26,garden:s.map===0?30:12,guild:13,clerk:48,friend:33,boss:41,herb:28,jobs:30,sell:42,bell:58,stones:46}[t.id]||13;
  let label=t.id==='bell'&&s.route>=0?'回响古钟':t.name;
  return '<button class="tag '+(t.id===next?'next':'')+'" data-a="go:'+t.id+'" data-spot="'+t.id+'" style="left:'+t.x/4.8+'%;top:'+Math.max(8,(t.y-offset)/2.36)+'%">'+(t.id===next?'◆ ':'')+label+'</button>'
 }).join('');
 if(s.map===0&&s.reported)extras.push(['inn','欧克食堂',39,30]);
 $('tags').innerHTML+=extras.map(([id,name,l,t])=>'<button class="tag aux '+(id==='inn'?'next':'')+'" data-a="'+id+'" style="left:'+l+'%;top:'+t+'%">'+name+'</button>').join('');
 promptNear=''
}
function render(){
 const b=!!fight,out=inn.wild();window.oukFloorMusic(out?s.camp.floor!==0:s.map===3);
 $('campBar').hidden=!out;$('quest').hidden=b;$('plots').hidden=out;
 if(!out){questButton();drawPlots(true)}

 $('tags').hidden=b||out;$('fightHud').hidden=!b;$('nav').hidden=b;
 document.querySelectorAll('.hud').forEach(el=>el.hidden=b||out&&el.classList.contains('finance'));
 $('place').textContent=W.maps[s.map];$('gold').textContent=s.coins;
 $('status').textContent=storageOK?s.note:'本机存档不可用，请用右上角「存档」导出备份。';
 $('keyhint').textContent=b?'WASD 移动　 K / 空格 闪避　 R 恢复　 Esc 暂停':'方向键 / WASD 移动　 E 互动　 空格快捷行动　 Esc 返回';
 if(out){inn.panel();return}
 if(b){
  $('foe').textContent=fight.sea?'潮汐水母':'树心守卫';
  $('health').max=fight.sea?108:84;
  $('page').innerHTML='<div class="battle">'+ico('sword',44)+'<div><h2>'+(fight.sea?'潮汐试炼':'树心试炼')+' · '+(fight.gentle?'轻松':'标准')+'</h2><p>自动射击 · '+(fight.sea?'穿过绿色缺口':'离开橙色瞄准线')+'</p></div>'+btn('dash','K　闪避','primary')+btn('heal','R　恢复')+btn('retreat','撤离')+'</div>';
  $('status').textContent=(s.items[3]?'守树之心 +1 生命　':'')+'脚边白点是受击中心。点击地面移动，K 闪避，R 恢复。';
  stamp($('page'));return
 }
 tags();
 $('nav').innerHTML=[0,5,1,2,3,4].map(i=>btn('tab:'+i,ico(tabIcons[i],24)+labels[i],i===tab?'on':'')).join('')+btn('inn',ico('pot',24)+'食堂');
 let page='';
 if(tab===0){
   let [ic,h,t,,go]=guide();
   page=banner(ic,h,t,btn('main',go+' ›','primary')+(s.map===0?btn('seed',ico(M.crops[s.crop][3])+M.crops[s.crop][0]+' ▾')+cropsMenu()+(s.deep.charges?btn('hourglass','催熟 ×'+s.deep.charges,'subtle'):''):s.map===3?btn('visitHouse','回小屋'):btn('go:farm','回农场'))+(s.map===3?btn('deepLog','第二章日志','subtle'):s.scanned&&guide()[3]!=='choices'?btn('choices','探险路线','subtle'):''))
 }
 if(tab===1)page='<div class="between"><b>收成 · 点击切换种子</b>'+btn('album','鱼类手册 '+Life.count(s)+'/15','subtle')+btn('cupboard','食材与材料','subtle')+btn('seed','种子袋','subtle')+'</div><div class="items">'+M.crops.map((a,i)=>btn('seed:'+i,ico(a[3],26)+a[0]+' ×'+s.bag[i],i===s.crop?'on':'',i===5&&!s.scanned)).join('')+'</div>';
 if(tab===2)page=banner('buddy',M.pets[s.pet][0]+'　'+('♥'.repeat(Math.min(5,1+s.feed[s.pet]))),M.pets[s.pet][2],btn('petmenu','切换伙伴 '+s.friends.filter(Boolean).length+'/7','primary')+btn('feed','喂食')+btn('assistants','野外助手')+btn('visitHouse','小屋商城','subtle'));
 if(tab===3)page=banner('me',esc(s.name)+'　'+(s.registered?M.grade(s)+'级 · '+(s.reported?M.paths[s.route]:'见习冒险家'):'尚未登记'),'公会经验 '+M.xp(s)+'　完成 '+s.claimed.filter(Boolean).length+' / 10 份委托',btn('jobs','冒险手册','primary')+btn('profile','角色外观')+btn('guildShop','商店抽卡')+btn('construct','工坊')+btn('checkin','去前台'));
 if(tab===4)page=banner('shell','古代遗物　'+s.items.filter(Boolean).length+' / 7',s.items.some(Boolean)?'已获得 · '+M.items.filter((_,i)=>s.items[i]).map(a=>a[0]).join('、'):'调查花园古钟，找到第一件遗物。',btn('relics','看效果','primary')+btn('choices','探险路线'));
 if(tab===5){
   const [icon,,,,call]=guide();
   page=s.map===3?banner('glass','第二层 · 荧光菌海','引路灯 '+Depths.count(s)+'/6　回响 '+s.deep.echo+' 道<br>试炼可选，收集三盏灯即可回信。',
    btn('atlas','升降梯','primary')+btn('deepLog','第二章日志')+btn('go:mirror','折光镜')+btn('go:cargo','浮箱台')+btn('go:jelly','潮汐试炼','subtle')+btn('go:garden','回花园','subtle')):
   s.scanned?banner('bell','第一层 · 垂根花园','双灯迷径 '+s.lights+'/3　·　'+(s.route<0?'古钟等待唤醒':'古钟已修复')+'<br>第二层 · '+(s.reported?'荧光菌海已开放':'交付古钟任务后开放'),
    btn('atlas','升降梯','primary')+btn('sea','荧光菌海')+btn('visit','去渡口')+btn('visitecho','回响石阵')+btn('choices','全部路线','subtle')+(s.camp.memories?btn('cards','回忆翻牌','subtle'):'')+(s.pendingTale!==-1||s.tales.some(Boolean)?btn('tale','纪念品','subtle'):'')):
    banner(icon,'第一层 · 垂根花园',s.registered?'先调查古钟，再选择种花、石阵或双灯渡口。':'先加入白鸦公会，拿到冒险证就能下潜。',btn('main',call+' ›','primary')+btn('journal','查看引导')+btn('atlas','升降梯'));
 }
 $('page').innerHTML=page;stamp($('page'));stamp($('nav'))
}
function register(){
 if(!s.registered){
  show('enroll','白鸦公会 · 新人登记','<p>「每片叶子、每次发现，都值得写进手册。」</p><p>请留下冒险家的名字。外观和名字随时可以在公会页修改。</p><input id="person" maxlength="10" aria-label="冒险家名字" value="'+esc(s.name)+'">'+actions(btn('join','领取 F 级冒险证','primary')+btn('close','等一等')));return
 }
 let earned=M.jobs.filter((j,i)=>!s.claimed[i]&&j[2](s)),points=earned.reduce((n,t)=>n+t[3],0);
 show('front','公会前台 · '+M.grade(s)+' 级','<p>欢迎回来，'+esc(s.name)+'。'+(earned.length?'已有 '+earned.length+' 份委托可以结算。':'新的发现会自动记入手册。')+'</p>'+earned.map(j=>row('book',j[0],'+'+j[3]+' 经验')).join('')+
 actions((earned.length?btn('turnin','领取 '+points+' 经验 · '+earned.length*10+' 金币','primary'):'')+btn('jobs','查委托')+btn('go:garden','去花园')))
}
function jobs(){
 show('jobs','白鸦委托 · '+M.xp(s)+' 经验','<p class="muted">无需手动接取。完成归途并交付后升 E 级，累计 200 经验升 D 级。每份报酬含 10 金币。</p>'+
 M.jobs.map(([n,d,p,x],i)=>row(s.claimed[i]?'star':'book','<strong>'+n+'</strong><em>'+d+'</em>',s.claimed[i]?'已交付':p(s)?btn('checkin','交付','subtle'):btn('track:'+i,'前往 · '+x,'subtle'))).join('')+actions(btn('checkin','前往公会前台','primary')))
}
function menuProfile(){
 show('profile','冒险家外观','<div class="row">'+ico('me',60)+'<input id="person" maxlength="10" aria-label="名字" value="'+esc(s.name)+'"></div><p>种族</p>'+actions(['狐族','兔族','猫族'].map((t,i)=>btn('race:'+i,ico('race'+i,30)+t,s.race===i?'on':'')).join(''))+'<p>披风</p>'+actions(['松石绿','珊瑚红','星辉紫','白鸦金','潮蓝'].map((t,i)=>btn('cape:'+i,t,s.cloak===i?'on':'',i===2&&!s.items[2]||i===3&&M.grade(s)!=='D'||i===4&&!Depths.boss(s))).join(''))+'<p class="muted">破解回响石阵获得星纹镜，可解锁星辉紫。晋升 D 级可穿白鸦金披风。击败潮汐水母解锁潮蓝。</p>'+actions(btn('apply','保存形象','primary')))
}
function choices(){
 if(!s.scanned){show('intro','沉默的铜钟','<p>完成公会登记后，进入垂根花园。调查中央的铜钟，找回失去的声音。</p>'+actions(btn('main','前往目标','primary')));return}
 const what=['农场种花，献给古钟。奖励云雨石。','用海螺解开石阵。奖励星纹镜。','双灯合作谜题或守卫战。奖励守树之心。'];
 show('routes',s.route<0?'一口钟，三条路':'回响仍在继续','<p>第一次修好古钟会留下一个职称，随时能补玩其他路线。全程可以不战斗。</p>'+
 M.paths.map((n,i)=>row(['bellflower','shell','sword'][i],'<strong>'+n+'</strong><em>'+what[i]+'</em>',btn('route:'+i,s.items[i+1]?(i===2?'重访':'已完成'):'前往',i===2?'primary':'',i!==2&&s.items[i+1]))).join('')+
 (s.items[2]&&!s.items[4]?actions(btn('chest','用星纹镜打开密匣','primary')):'')+(s.route>=0?actions(btn('checkin','回公会','primary')):''))
}
function got(which,detail=''){
 if(!M.solve(s,which)){status('还需要一朵银铃花。');return}
 s.focus=-1;burst();
 const t=M.items[which+1];
 commit('取得「'+t[0]+'」！'+(s.reported?'可以继续自由探索。':'回公会找接待员领取奖励。'));
 win('reward',detail||['银铃花 · 古钟重新响起','回响石阵 · 逆向回响','树心试炼'][which],row(t[2],'<strong>'+t[0]+'</strong>'+t[1])+'<p>职称 · '+M.paths[s.route]+'</p>'+actions(btn('checkin','回公会交付','primary')+(which===1&&!s.items[4]?btn('chest','用镜子找密匣'):'')+btn('close','继续探索')))
}
function stones(message=''){
 if(!s.scanned){go('bell');return}
 if(s.items[2]&&riddle.length===0)status('这段记忆已经修复。可以用海螺再演奏一次。');
 let next=s.runes[3-riddle.length];
 show('puzzle','借声海螺 · 逆向回响','<p>钟声从深处倒着传回来。请把这串符文<strong>从右往左</strong>敲一遍。</p><div class="runes">'+s.runes.map(v=>'<span>'+glyphs[v]+'</span>').join('')+'</div><p>'+ (message||'已敲响　'+(riddle.map(v=>glyphs[v]).join('　')||'…'))+'</p><div class="runes">'+glyphs.map((g,i)=>btn('rune:'+i,'<span>'+g+'</span>',(echoHint||s.pet===3)&&next===i?'on':'')).join('')+'</div><small>还需 '+(4-riddle.length)+' 声 · '+(echoHint?'海螺正在指引你':'不限时')+'</small>'+actions(btn('hint',ico('shell')+'海螺提示','primary')+btn('undoNote','退一声','',!riddle.length)));
}
function sayFriends(){
 show('wild','林间来客','<p>把背包中的农作物分给它们，就能带它们回家。灰色按钮表示缺少食物或未满足条件。</p>'+
 [2,3,4].map(i=>{let a=M.pets[i],j=a[3];return row(P.pets[i],'<strong>'+a[0]+'</strong><em>'+a[4]+'</em>',s.friends[i]?'已结伴':btn('tame:'+i,'送'+M.crops[j][0],'',!s.bag[j]||(i===4&&s.route<0))) }).join('')+actions(btn('go:farm','回农场耕种')))
}
function seedMenu(){
 show('seeds','选择种子','<p>种子可以重复使用。点击空地播种，再点一次浇水。成长时间按现实秒数计算。</p>'+M.crops.map(([name,time,price,ic],i)=>row(ic,'<strong>'+name+(s.grown[i]?' ✓':'')+'</strong><em>'+time+' 秒 · 售价 '+(price+M.bonus(s))+' 金币</em>',btn('seed:'+i,i===5&&!s.scanned?'调查古钟':i===s.crop?'已选':'选择',i===s.crop?'on':'',i===5&&!s.scanned))).join(''));
}
function interact(id){
 if(fight||mode)return;
 stop();
 if(/^p[0-5]$/.test(id)){let i=+id[1];const before=s.harvest;const t=M.tend(s,i);if(s.harvest>before)burst();commit(t);return}
 switch(id){
 case 'mirror':case 'cargo':case 'gate':case 'pool':case 'jelly':ocean.handle(id);break;
 case 'house':leisure.cabin();break;
 case 'farm':case 'guild':case 'garden':toMap({farm:0,guild:1,garden:2}[id]);break;
 case 'clerk':register();break;
 case 'jobs':jobs();break;
 case 'sell':{
   const value=s.bag.reduce((x,q,i)=>x+q*(M.crops[i][2]+M.bonus(s)),0);
   show('sell','晨露收购站','<p>整批售出可获得 '+value+' 枚金币。'+(M.bonus(s)?'遗物加成，每株多 '+M.bonus(s)+' 金币。':'银铃花可以留作献花。')+'</p>'+s.bag.map((q,i)=>q?row(M.crops[i][3],M.crops[i][0]+' × '+q,btn('sell:'+i,'售出 1 株')):'').join('')+actions(btn('all','全部售出','primary',!value)+btn('shop','公会补给')));break
 }
 case 'pond':leisure.river();break;
 case 'bell':
   if(!s.scanned){
    s.scanned=true;s.items[0]=true;s.runes=Array.from({length:4},()=>Math.floor(Math.random()*3));if(s.runes.every(n=>n===s.runes[0]))s.runes[3]=(s.runes[0]+1)%3;s.crop=5;
    burst();commit('捡到了借声海螺和银铃花种子！');
    show('found','钟底有一枚海螺',inn.art('bell')+'<p>「有人系上鲜花，有人倒放钟声，还有两个小家伙，隔着一条暗河给彼此点灯。」</p>'+row('shell','获得　借声海螺')+row('bellflower','解锁　银铃花种子')+actions(btn('choices','查看三种方法','primary')));return
   }
   if(s.bag[5]&&!s.items[1]){
    show('flower','银铃花在风中摇曳','<p>把一朵银铃花系在钟舌上，让风替你敲响它吗？</p>'+actions(btn('offer','献上一朵','primary')+btn('choices','其他方法')));return
   }
   choices();break;
 case 'stones':riddle=[];echoHint=false;stones();break;
 case 'boss':
  if(!s.scanned){go('bell');return}
  dock();break;
 case 'herb':
  if(!s.gift){s.bag[4]++;s.gift=true;burst();commit('从发光蘑菇丛里捡到星菇 × 1。可以喂给星耳兔。')}
  else status('蘑菇丛里只剩微光了。你可以在自家农场种更多星菇。');break;
 case 'friend':sayFriends();break
 }
}
const L=Lantern;
let crossing=null,echoHint=false;
function dock(){
 show('dock','双灯渡口 · 守卫的约定',
   '<div class="postcard">'+ico('buddy',62)+'<p>“我守着这座桥，已经很久没见过两盏灯一起亮了。帮我点亮它们，或是陪我练练身手？”</p></div>'+
   row('star','<strong>双灯迷径 · 不限时</strong><em>你和伙伴轮流走，点亮两盏灯。已通关 '+s.lights+'/3。</em>',btn('bridge',s.lights===3?'从头玩':s.lights||s.moves.length?'继续解谜':'去解谜','primary'))+
   (s.lights?actions(L.boards.slice(0,s.lights).map((b,i)=>btn('replay:'+i,'重玩 '+(i+1)+' · '+b.title,'subtle')).join('')):'')+
   row('sword','<strong>树心守卫 · 可选</strong><em>实时弹幕，有轻松和标准两种难度。</em>',btn('battleMenu','去挑战'))+
   '<p class="muted">走完三关或赢一场挑战都能得到守树之心。两条路共享奖励。</p>'+actions(btn('choices','换条路线')+btn('close','稍后再来')))
}
function beginBridge(level=s.lights===3?0:s.lights){
 const b=L.boards[level],steps=s.lights===level?s.moves.slice():[];
 let p=L.start(b),history=[];
 for(const code of steps){
  const next=L.step(b,p,Math.floor(code/4),code%4);if(!next||L.done(b,next)){p=L.start(b);history=[];break}
  history.push({p,code});p=next;
 }
 let who=history.length?Math.floor(history[history.length-1].code/4):0;
 if(history.length&&('ab'.includes(b.tiles[p[who]])||b.tiles[p[who]]===(who===0?'X':'Y')))who=1-who;
 crossing={b,level,p,history,who};drawBoard()
}
function rememberMoves(){
 if(crossing.level===s.lights){
  s.moves=crossing.history.map(h=>h.code);
  save()
 }
}
function drawBoard(message='',hint=null){
 const {b,p,level,who,history}=crossing;
 const names=['你','伙伴'],figures=['me','buddy'];
 const icons={a:'①',b:'②',g:'☀',w:'≈',X:'☀',Y:'≈',A:'①',B:'②'};
 let layout='';
 for(const [i,ch] of [...b.tiles].entries()){
  const at=p.indexOf(i),gate=ch==='A'||ch==='B',opened=gate&&L.open(b,p,ch);
  const can=[0,1,2,3].find(d=>L.adjacent(b,p,who,d)===i&&L.step(b,p,who,d));
  const type=ch==='#'?'rock':gate?(opened?'gate unlocked':'gate'):ch==='a'||ch==='b'?'plate':
    ch==='X'?'sun goal':ch==='Y'?'pool goal':ch==='g'?'sun':ch==='w'?'pool':'floor';
  const title=at>=0?names[at]:({X:'你的金灯',Y:'伙伴的蓝灯',g:'金桥，只能自己走',w:'水桥，只能伙伴走',a:'踩住打开门①',b:'踩住打开门②',A:opened?'门①已开':'门①未开',B:opened?'门②已开':'门②未开','#':'岩石'})[ch]||'石板';
  const symbol=at>=0?ico(figures[at],34):ch==='#'?'':gate?(opened?'开':'门')+icons[ch]:icons[ch]||'';
  const cue=hint&&i===L.adjacent(b,p,hint[0],hint[1]);
  const sub=at>=0&&'XYabAB'.includes(ch)?'<i>'+icons[ch]+'</i>':'';
  layout+='<button data-a="cell:'+i+'" title="'+title+'" aria-label="'+title+'，第'+(Math.floor(i/7)+1)+'行第'+(i%7+1)+'列" class="tile '+type+(at===who?' choosing':'')+(can!==undefined?' reachable':'')+(cue?' cue':'')+'">'+symbol+sub+'</button>'
 }
 const act=who===0?'你':'伙伴';
 const prompt=message||('现在移动'+act+'。点亮边格，或用方向键。');
 show('bridge','双灯迷径　'+(level+1)+'/3 · '+b.title,
  '<p class="bridge-lead">'+b.clue+'</p><div class="swap">'+
  btn('swap:0',ico('me',30)+'我 → 金灯 ☀',who===0?'on':'')+btn('swap:1',ico(figures[1],30)+'伙伴 → 蓝灯 ≈',who===1?'on':'')+
  '</div><div class="maze">'+layout+'</div><div class="lead" aria-live="polite">'+prompt+'</div>'+
  '<div class="pad">'+['↑','←','→','↓'].map((sym,d)=>btn('walk:'+d,sym,'',!L.step(b,p,who,d))).join('')+'</div>'+
  actions(btn('undo','撤销','',!history.length)+btn('again','重置')+btn('tip','下一步提示','primary'))+
  '<p class="muted">点头像或按空格切换 · 不限时 · '+history.length+' 步</p>')
}
function advance(who,dir){
 const q=crossing,{b,p,level}=q,next=L.step(b,p,who,dir);
 if(!next){drawBoard('这边过不去。换伙伴试试，或点「下一步提示」。');return}
 if(q.history.length>=1024){drawBoard('这局的步数记满了，请撤销或重置本关。');return}
 q.history.push({p,code:who*4+dir});q.p=next;
 if(!L.done(b,next)){
  if(b.tiles[next[who]]===(who===0?'X':'Y')||'ab'.includes(b.tiles[next[who]]))q.who=1-who;
  rememberMoves();drawBoard();return
 }
 const fresh=s.lights===level;
 if(fresh){s.lights++;s.moves=[];s.coins+=8}
 if(s.lights===3&&level===2&&!s.items[3]){
  close();got(2,'双灯迷径 · 3/3 隔岸相望 · +8 金币');return
 }
 commit('双灯齐明 · '+b.title+(fresh?'　获得 8 金币。':'　再次点亮了小路。'));
 win('light','双灯迷径 · '+(level+1)+'/3　'+b.title,row('bell','<strong>'+b.title+' · '+q.history.length+' 步</strong>'+(fresh?'获得 8 金币。':'已点亮过这对灯。'))+
   '<p>'+['暗河对岸，另一对灯也晃动了一下。','伙伴叼来一枚树叶，上面画着两道门。','微光沿着树根，一路游回了你的农田。'][level]+'</p>'+
   actions((level<2?btn('nextlevel','下一关','primary'):'')+btn('close','回花园')))
}
function puzzleAction(act,i){
 const q=crossing;
 switch(act){
 case 'bridge':beginBridge();break;
 case 'replay':if(i>=0&&i<s.lights)beginBridge(i);break;
 case 'nextlevel':beginBridge(q.level+1);break;
 case 'swap':q.who=i;drawBoard();break;
 case 'walk':advance(q.who,i);break;
 case 'cell':{
   const at=q.p.indexOf(i);if(at!==-1){q.who=at;drawBoard();return}
   const dir=[0,1,2,3].find(d=>L.adjacent(q.b,q.p,q.who,d)===i);
   if(dir===undefined)drawBoard('每次走一格。点你旁边带亮边的格子。');else advance(q.who,dir);break
 }
 case 'again':q.history=[];q.p=L.start(q.b);q.who=0;rememberMoves();drawBoard();break;
 case 'undo':{
   const last=q.history.pop();if(last){q.p=last.p;q.who=Math.floor(last.code/4);rememberMoves()}drawBoard();break
 }
 case 'tip':{
   const path=L.path(q.b,q.p);
   if(!path?.length){drawBoard('退回上一步或重新开始这一关。');break}
   const [unit,d]=path[0];q.who=unit;drawBoard('已选中'+(unit?'伙伴':'你')+'，向'+'上左右下'[d]+'走一格。点金色亮格。',path[0]);break
 }
 }
}
function go(id){
 close();let z=W.spots[s.map].find(a=>a.id===id);
 if(!z)return;
 if(W.dist(s,z)<17){interact(id);return}
 target=z;trail=W.path(s.map,s,z);cursor=z;
}
function beginFight(gentle=false){
 close();fight=W.fight(s,gentle);evFx=[];render()
}
function endFight(result){
 let t=fight.time,gentle=fight.gentle,sea=fight.sea;
 fight=null;stop();render();
 if(sea){ocean.battleEnd(result,gentle,t);return}
 if(result==='win'){
  const field=gentle?'gentleBest':'best';s[field]=s[field]?Math.min(s[field],Math.ceil(t*100)):Math.ceil(t*100);
  const record='树心守卫 · '+(gentle?'轻松':'标准')+' · '+(Math.ceil(t*100)/100).toFixed(2)+' 秒';
  if(!s.items[3]){got(2,record);return}
  commit('守卫向你致意！'+(gentle?'轻松':'标准')+'最佳成绩 '+(s[field]/100).toFixed(2)+' 秒。');
  win('battleWin',record,row('sword','个人最佳 '+(s[field]/100).toFixed(2)+' 秒')+
   actions(btn('battleMenu','再挑战一次','primary')+btn('close','回花园')))
 } else if(result==='loss'){
  show('lost','树心守卫接住了你','<p>你和伙伴都安全回来了，物品没有丢失。试试横向移动，快被包围时朝空隙闪避。</p>'+actions(btn('bridge','改走双灯渡口','primary')+btn('gentle','轻松再战')+btn('fight','标准')+btn('close','离开')))
 }else status('你离开了试炼场。随时可以再挑战。')
}
function pause(){
 if(!fight||foreign)return;
 show('paused','试炼已暂停', (fight.sea?'<p>提前走进薄荷色缺口，注意水母发射的追波。</p>':'<p>蓝色和橙色光球都会造成伤害。点击地图走位，或用方向键移动。</p>')+actions(btn('close','继续','primary')+btn('retreat','撤离')),false)
}
function openSaves(){
 show('save','旅途存档','<p>'+esc(s.name)+' · '+(inn.wild()?Frontier.floors[s.camp.floor]:W.maps[s.map])+' · '+M.grade(s)+' 级</p><p>游戏在当前浏览器自动保存。换设备、卸载扩展、更换文件位置或更新版本前，请先导出一份备份。</p><p class="muted">导入前会校验存档并请你确认。直接打开的网页版与扩展版各用各的存档。</p>'+actions(btn('export','导出存档','primary')+btn('import','导入备份'))+actions(btn('reset','重新开始','danger')))
}
function help(){
 show('help','岛上手册',row('bell','<strong>第一章 · 唤钟</strong>公会登记 → 花园调查古钟 → 任选一条路线 → 回公会交付。种花就能通关。')+
  row('pot','<strong>E 级 · 开店</strong>点食堂跟踪订单。种菜、垂钓或下潜找食材。睡觉会更换客人，浇过的地也会成熟。')+
  row('ray','<strong>第二章 · 回信</strong>在荧光菌海任选三关，去月门回信，解锁雪灯山脊。两个首领都可跳过。')+
  row('letter','<strong>第三章 · 雪山客人</strong>升降梯选层，找三座红邮筒。采集、对战有机会遇到奇遇。')+
  '<p class="muted">点地图行走，或 WASD / 方向键移动。E 互动，M 看野外地图，Esc 返回。战斗试炼 K 闪避，R 回复。冒险前记得买球。</p>'+
  actions(btn('atlas','升降梯','primary')+(inn.wild()?btn('backFarm','回家'):btn('journal','主线日志')+btn('opening','重读来信'))))
}
let pending;
$('file').onchange=async e=>{
 let file=e.target.files[0];e.target.value='';if(!file||foreign)return;
 try{
  if(file.size>256000)throw Error('文件太大');
  const decoded=JSON.parse(await file.text());
  const input=M.valid(decoded);
  if(!W.walk(input.map,input.x,input.y))throw Error('存档位置无效');
  if(mode!=='save')return;
  pending=input;
  show('import','确认导入？','<p>即将使用 '+esc(input.name)+' 在'+(input.camp.floor>=0?Frontier.floors[input.camp.floor]:W.maps[input.map])+'的记录替换当前进度。请先确保已备份当前存档。</p>'+actions(btn('accept','确认替换','danger')+btn('close','取消')))
 }catch{show('error','无法导入','<p>未找到有效的 0.1 至 0.5 版存档，原有进度已保留。</p>'+actions(btn('save','返回')))}
};
function action(a){
 if(foreign){if(a==='reload')location.reload();return}
 const [act,v]=a.split(':'),i=Number(v);
 if(fight){
  if(act==='dash'){W.dodge(fight);return}
  if(act==='heal'){W.heal(fight);return}
  if(act==='retreat'){close();endFight('retreat');return}
  if(act==='pause'){pause();return}
  if(act!=='close')return
 }
 if(inn.handle(act,i))return;
 if(inn.wild()&&act==='journal'){inn.handle('chart');return}
 if(inn.wild()&&act==='main'){inn.handle('inspect');return}
 if(ocean.handle(act,i)||leisure.handle(act,i))return;
 switch(act){
 case 'close':close();break;
 case 'tab':tab=i;render();break;
 case 'help':help();break;
 case 'go':go(v);break;
 case 'journal':journal();break;
 case 'opening':opening();break;
 case 'intro':close();go('guild');break;
 case 'wander':close();break;
 case 'visit':case 'visitecho':
   if(!s.scanned){action('main');break}
   {const route=act==='visit'?2:1;
    if(!s.items[route+1]){s.focus=route;commit()}
    if(s.map!==2)toMap(2);
    go(route===2?'boss':'stones');break
   }
 case 'track':{
  if(!s.registered){action('checkin');break}
  if(i<3){
    if(M.jobs[i][2](s)){action('checkin');break}
    action('main');break
  }
  if(i===6||i===8){if(s.scanned)choices();else action('main');break}
  const dest={3:[0,'field'],4:[0,'pond'],5:[2,'friend'],7:[0,'field'],9:[1,'sell']}[i];
  close();if(s.map!==dest[0])toMap(dest[0]);
  if(dest[1]==='field'){
    tab=0;render();status('点空地播种、再点浇水。种过的种类会在种子袋里打勾。');seedMenu()
  }else if(!mode)go(dest[1]);
  break
 }
 case 'rain':{
   const dry=s.plots.filter(p=>p&&!p.end).length;
   if(s.items[1]&&dry){M.water(s,-1);burst();commit('云雨石生效 · 为 '+dry+' 块田同时浇水。')}
   break
 }
 case 'hint':echoHint=true;stones('海螺亮了。按绿色边框提示的符文。');break;
 case 'undoNote':riddle.pop();stones();break;
 case 'bridge':case 'replay':case 'swap':case 'walk':case 'undo':case 'again':case 'nextlevel':case 'cell':case 'tip':puzzleAction(act,i);break;
 case 'battleMenu':
  show('boss','可选 · 树心守卫','<p>伙伴会自动射击。用鼠标点地面或方向键移动，离开橙线。K 或空格闪避，R 喝药。</p><p>轻松模式多两颗心，光球更慢、更少。两种难度的奖励相同。'+(s.items[3]?'守树之心再加一颗心。':'')+'</p>'+
  actions(btn('gentle','轻松模式','primary')+btn('fight','标准模式')+btn('bridge','去解谜')));break;
 case 'gentle':beginFight(true);break;
 case 'registerHere':toMap(1);go('clerk');break;
 case 'checkin':if(s.map!==1)toMap(1);go('clerk');break;
 case 'main':{
   const id=guide()[3];if(['inn','bed','finalDish'].includes(id)){inn.handle(id);break}if(tab!==0){tab=0;render()}
   if(id==='choices'){choices();break}
   if(id==='homeward'){action('checkin');break}
   if(id==='chest'||id==='jobs'){action(id);break}
   if(id==='letter'){show('letter','第一章 · 一封寄往地表的信','<p>这封信夹在你那十份委托之间。纸张微微发潮，边缘长着一圈银铃花。</p><p>「钟响了。谢谢你，我们已经听见了。」</p><p>「还有一件事。你说你住在最上层，可我抬头看了好久，明明看见你种的草莓挂在星空下面。」</p><p class="muted">寄件处 · 荧光菌海　　第一章 · 完</p>'+actions(btn('sea','追寻来信','primary')+btn('close','留在岛上')));return}if(/^p[0-5]$/.test(id)&&s.focus===0){s.crop=5;render()}
   go(id);break
 }
 case 'choices':choices();break;
 case 'route':
   if(s.items[i+1]&&i===2){if(s.map!==2)toMap(2);go('boss');break}
   s.focus=i;tab=0;commit();
   if(i===0&&!s.bag[5]){s.crop=5;if(s.map!==0)toMap(0);close();tab=0;commit('已选银铃花。点空地播种，再点一次浇水。可以多种一朵送给铃角鹿。');return}
   if(s.map!==2)toMap(2);go(['bell','stones','boss'][i]);break;
 case 'offer':close();got(0);break;
 case 'chest':
  if(s.map!==2)toMap(2);
  if(W.dist(s,W.spots[2][1])>20){go('bell');return}
  if(!s.items[4]&&s.items[2]){close();s.items[4]=true;burst();commit('星纹镜照亮了古钟下的密匣。获得金穗钱袋，卖出的每株作物多得 3 金币！')}break;
 case 'seed':
  if(v===undefined){seedMenu();return}
  if(i===5&&!s.scanned)return;
  s.crop=i;close();commit('选中'+M.crops[i][0]+'种子。点空地播种，再点一次浇水。');break;
 case 'jobs':jobs();break;
 case 'join':
  s.name=$('person').value.trim()||s.name;s.registered=true;close();burst();commit('领取 F 级冒险证！去垂根花园调查古钟。');
  show('story','阿梨递给你一枚木章',inn.art('bell')+'<p class="quote">“去树根下看看吧。昨夜，有人在钟里答了我一声。”</p>'+actions(btn('main','去垂根花园','primary')+btn('close','先留在这里')));break;
 case 'turnin':{
   const before=M.grade(s),earned=M.collect(s),after=M.grade(s);close();burst();commit('交付了 '+earned.length+' 份委托，收到了 '+earned.length*10+' 枚金币。');
   if(earned.length&&s.claimed.every(Boolean)){win('result','第一章 · 失声的归途　10/10',row('book','获得 '+earned.length*10+' 金币。公会经验 '+M.xp(s)+'。有一封信在等你。')+actions(btn('main','拆开信件','primary')+btn('close','稍后再看')));break}
   show('result',before===after?'委托完成':'晋升 '+after+' 级！',row('me','<strong>'+esc(s.name)+' · '+(s.reported?M.paths[s.route]:'见习冒险家')+'</strong>公会经验 '+M.xp(s))+
    '<p>'+ (after==='F'?'让古钟重新响起，领取首个职称。':after==='E'?'这是你的第一枚青铜徽章。继续完成委托，累计 200 经验可升到 D 级。':'正式冒险家，白鸦金披风已解锁！在公会页修改外观。交付全部十份委托可拆开一封来信。')+'</p>'+
    actions((s.reported?btn('inn','开食堂','primary')+btn('sea','前往第二层'):'')+btn('jobs','查看手册')+btn('go:farm','带伙伴回家')));break
 }
 case 'profile':menuProfile();break;
 case 'apply':case 'race':case 'cape':
  s.name=$('person').value.trim()||s.name;
  if(act==='race')s.race=i;if(act==='cape')s.cloak=i;
  commit('冒险家的新形象已保存。');if(act==='apply')close();else menuProfile();break;
 case 'relics':
  show('relics','遗物 · 不用装备',M.items.map(([name,info,id,hint],j)=>row(s.items[j]?id:'book','<strong>'+name+'</strong><em>'+(s.items[j]?info:hint)+'</em>',s.items[j]?btn('use:'+j,['听回响','去农场',s.items[4]?'换披风':'找密匣','去收获','去卖菜','催熟','去卖菜'][j],'subtle'):'')).join('')+actions(btn('choices','探险路线','primary')));break;
 case 'use':
  if(i===0){if(s.map!==2)toMap(2);go('stones')}
  if(i===1||i===3){toMap(0);status(i===1?'云雨石 · 有旱地时点「唤雨」，也可直接点一块旱地。':'守树之心 · 收获时，每块田自动多得一株。')}
  if(i===2){if(s.items[4])menuProfile();else action('chest')}
  if(i===5){ocean.handle('hourglass')}
  if(i===4||i===6){if(s.map!==1)toMap(1);go('sell')}
  break;
 case 'petmenu':
  show('pets','伙伴图鉴',M.pets.map(([n,d,info,,hint],j)=>row(P.pets[j],'<strong>'+n+'</strong><em>'+(s.friends[j]?info:hint)+'</em>',s.friends[j]?btn('pet:'+j,j===s.pet?'同行中':'同行',j===s.pet?'on':''):'')).join(''));break;
 case 'pet':s.pet=i;close();commit(M.pets[i][0]+'加进了队伍。'+M.pets[i][2]);break;
 case 'feed':{
  const k=M.pets[s.pet][3];if(s.feed[s.pet]>=4){status('已经是满好感了。小家伙正蹭着你的手。');return}
  if(!s.bag[k]){status('这位伙伴最喜欢'+M.crops[k][0]+'，背包里暂时没有。');return}
  s.bag[k]--;s.feed[s.pet]++;burst(buddy.x,buddy.y);commit('它开心地吃掉了'+M.crops[k][0]+'，好感度 +1。');break
 }
 case 'tame':{
  const k=M.pets[i][3];if(!s.bag[k]||s.friends[i]||(i===4&&s.route<0))return;
  s.bag[k]--;s.friends[i]=true;s.pet=i;close();burst();commit('新伙伴 '+M.pets[i][0]+'！'+M.pets[i][2]);break
 }
 case 'rune':
  if(i!==s.runes[3-riddle.length]){stones('这一拍没对上，已保留前面的音。试试海螺提示。');return}
  riddle.push(i);if(riddle.length===4){close();if(s.items[2]){burst();win('echoWin','回响石阵 · 逆向回响','<p>回响又一次穿过花园。</p>'+actions(btn('visitecho','再来一次')+btn('close','继续探险','primary')))}else got(1)}else stones();break;
 case 'sell':case 'all':{
  let total=0;
  for(let j=0;j<6;j++){
   const count=act==='all'?s.bag[j]:j===i&&s.bag[j]?1:0;
   s.bag[j]-=count;s.sold+=count;total+=count*(M.crops[j][2]+M.bonus(s));
  }
  s.coins+=total;close();commit('卖出作物，收入 '+total+' 枚金币。'+(M.bonus(s)?'含遗物加成，每株 +'+M.bonus(s)+'。':''));interact('sell');break
 }
 case 'shop':show('shop','公会补给','<p>每份 20 金币。给伙伴带点心，也可以自己种。</p>'+M.crops.slice(0,5).map((a,k)=>row(a[3],a[0],btn('buy:'+k,'买 1 份','',s.coins<20))).join(''));break;
 case 'buy':if(s.coins>=20){s.coins-=20;s.bag[i]++;close();commit('买到了'+M.crops[i][0]+' × 1。')}break;
 case 'fight':beginFight();break;
 case 'save':openSaves();break;
 case 'export':{
  const a=document.createElement('a');a.download='ouk-save-'+new Date().toISOString().slice(0,10)+'.json';
  a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);break
 }
 case 'import':$('file').click();break;
 case 'reset':show('reset','确认清空当前进度？','<p>建议先导出存档。确认后会从晨露农场重新开始。</p>'+actions(btn('clear','清空并重来','danger')+btn('close','取消')));break;
 case 'accept':case 'clear':close();s=act==='accept'?pending:M.fresh();tab=0;leisure.reset();buddy={x:s.x-20,y:s.y};commit();if(!s.intro)opening();else if(s.registered&&!inn.wild())welcomeBack();break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(b&&(!mode||$('dialog').contains(b)))action(b.dataset.a);
 if(e.target===$('layer')&&!fight)close()
});
$('help').onclick=()=>fight?pause():help();$('backup').onclick=()=>fight?pause():openSaves();
$('expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{status('当前窗口不支持全屏，可使用浏览器菜单中的全屏。')}
};
document.addEventListener('fullscreenchange',()=>$('expand').textContent=document.fullscreenElement?'退出全屏':'全屏');
function nearest(){
 let z=W.spots[s.map].reduce((best,a)=>W.dist(a,s)<W.dist(best,s)?a:best);
 return W.dist(z,s)<(z.id.startsWith('p')?24:29)?z:null
}
function point(e){
 let q=cv.getBoundingClientRect();return {x:(e.clientX-q.left)*480/q.width,y:(e.clientY-q.top)*236/q.height}
}
cv.onpointerdown=e=>{
 if(mode)return;
 const p=point(e);
 if(inn.wild()){inn.point(p);return}
 if(fight){cursor=p;cv.setPointerCapture?.(e.pointerId);return}
 let z=W.spots[s.map].find(t=>/^p\d$/.test(t.id)?Math.abs(t.x-p.x)<24&&Math.abs(t.y-p.y)<19:Math.abs(t.x-p.x)<26&&p.y<t.y+12&&p.y>t.y-53);
 if(z){go(z.id);return}
 stop();trail=W.path(s.map,s,p);cursor=p
};
cv.onpointermove=e=>{if(fight&&e.buttons===1&&!mode)cursor=point(e)};
const dirs=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'];
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||foreign||e.target===$('volume')&&e.code.startsWith('Arrow'))return;
 const k=e.code;
 if(k==='Escape'){e.preventDefault();if(e.repeat)return;if(fight){if(mode)close();else pause()}else if(mode)close();else{stop();tab=0;render()}return}
 if(mode){
  if(e.target.tagName==='INPUT')return;
  if(mode==='seaPuzzle'){if(k==='Space'||dirs.includes(k)){e.preventDefault();if(!e.repeat)ocean.key(k)}return}
  if(mode==='bridge'){
   const dir=[['ArrowUp','KeyW'],['ArrowLeft','KeyA'],['ArrowRight','KeyD'],['ArrowDown','KeyS']].findIndex(d=>d.includes(k));
   if(dir!==-1||k==='Space'){e.preventDefault();if(!e.repeat){if(k==='Space')puzzleAction('swap',1-crossing.who);else advance(crossing.who,dir)}}
   return
  }
  if(mode==='fish'&&k==='Space'){e.preventDefault();if(!e.repeat)action('cast')}
  return
 }
 if(inn.wild()&&['KeyE','KeyM','Space'].includes(k)){e.preventDefault();if(!e.repeat)inn.handle(k==='KeyM'?'chart':'inspect');return}
 if(dirs.includes(k)){e.preventDefault();held.add(k);trail=[];target=null;cursor=null;return}
 if(k==='Space')e.preventDefault();
 if(e.repeat)return;
 if(fight){if(['Space','KeyK'].includes(k))W.dodge(fight);if(k==='KeyR')W.heal(fight);return}
 if(k==='Space')action('main');
 if(k==='KeyE'){const t=nearest();if(t)interact(t.id);else status('再靠近一点，或直接点地点名称。')}
});
document.addEventListener('keyup',e=>held.delete(e.code));
function leave(){stop();if(fight&&!mode)pause();if(!foreign&&storageOK)save()}
window.addEventListener('blur',leave);window.addEventListener('pagehide',leave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
function update(dt){
 clock+=dt;
 leisure.tick(clock);inn.animate(clock);
 if(mode)return;
 const pressed=(a,b)=>Number(held.has(a)||held.has(b));
 let x=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),y=pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp');
 if(inn.wild()){inn.tick(dt,x,y);return}
 if(fight){
  if(cursor&&W.dist(fight,cursor)>4){x=cursor.x-fight.x;y=cursor.y-fight.y}
  const result=W.advance(fight,dt,x,y,s);if(result==='win'||result==='loss')endFight(result);
  return
 }
 let a=s.x,b=s.y;
 if(trail.length){
  let remaining=dt*139;
  while(trail.length&&remaining>0){
   let t=trail[0],d=W.dist(t,s);
   if(d<=remaining){s.x=t.x;s.y=t.y;trail.shift();remaining-=d}
   else{s.x+=(t.x-s.x)*remaining/d;s.y+=(t.y-s.y)*remaining/d;remaining=0}
  }
  if(!trail.length){const t=target;target=null;cursor=null;if(t&&W.dist(t,s)<18){step=false;interact(t.id);return}}
 }else if(x||y){let v=dt*97/Math.hypot(x,y);W.move(s.map,s,x*v,y*v)}
 step=Math.abs(a-s.x)+Math.abs(b-s.y)>.05;
 if(Math.abs(s.x-a)>.01)facing=s.x<a;
 if(step)lastMove=clock;
 if(lastMove&&clock-lastMove>.5){lastMove=0;save()}
 let dist=W.dist(s,buddy);if(dist>20){let f=Math.min(dt*7,(dist-20)/dist);buddy.x+=(s.x-buddy.x)*f;buddy.y+=(s.y-buddy.y)*f}
 const near=nearest()?.id||'-';
 if(near!==promptNear){
  promptNear=near;$('tags').querySelectorAll('.tag').forEach(el=>el.classList.toggle('near',el.dataset.spot===near))
 }
}
const spriteCache=new Map();
function sprite(id,x,y,scale=1,mirror=false){
 const key=Array.isArray(id)?id.join('/'):id;
 if(!spriteCache.has(key)){
  const v=document.createElement('canvas');v.width=v.height=24;
  P.paint(v.getContext('2d'),id,12,24);
  spriteCache.set(key,v)
 }
 c.save();c.translate(Math.round(x),Math.round(y));if(mirror)c.scale(-1,1);
 let d=Math.round(24*scale);c.drawImage(spriteCache.get(key),-Math.round(d/2),-d,d,d);c.restore()
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(Math.round(x),Math.round(y),w,h,0,0,Math.PI*2);c.fill()}
function sparkle(x,y,f){rect(x-2,y,5,1,f);rect(x,y-2,1,5,f);rect(x,y,1,1,'#ffffda')}
function float(t){return Math.round(Math.sin(clock*3+t)*1.25)}
function soil(){
 let i=0;
 for(let p of s.plots){
  const {x,y}=W.spots[0][4+i];i++;
  if(!p){
    for(let l=-1;l<=1;l++){rect(x-14,y+l*7,29,1,'#864528');rect(x-14,y+l*7+1,28,1,'#d4844d')}
    continue
  }
  const ready=p.end>0&&p.end<=Date.now();
  for(let n=0;n<3;n++){
   let j=x+[-10,9,0][n],b=y+[2,3,12][n];
   oval(j,b,6,2,'#5f302981');
   sprite(ready?M.crops[p.kind][3]:'sprout',j,b,ready?1.28:1);
  }
  if(!p.end)sprite('drop',x,y-11+float(i),.9);
  if(ready)sparkle(x+12,y-11+float(i),'#fff7ac');
  if(p.end&&!ready){let n=Math.max(0,Math.min(1,1-(p.end-Date.now())/(M.crops[p.kind][1]*1000)));
   rect(x-14,y-17,29,5,'#432838');rect(x-13,y-16,Math.round(27*n),3,'#b7ea5f')}
 }
}
function guardian(x,y,z,hurt=false){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(z,z);
 oval(0,9,17,4,'#001d3180');
 const brown='#593437',tan=hurt?'#fff2ca':'#c97744',leaf=hurt?'#fff0c5':'#3c9068';
 for(let d of [-1,1]){
  rect(d*12-3,-9,7,18,brown);rect(d*12-2,-8,5,12,tan);
  rect(d*10-2,-21,6,12,brown);rect(d*10-1,-22,4,10,'#edac53');
  rect(d*14-1,-22,3,6,'#fabb51');rect(d*12-2,-18,5,2,'#fabb51');
 }
 rect(-11,-14,23,22,'#362539');rect(-9,-12,19,18,tan);
 rect(-7,-8,15,9,brown);rect(-5,-6,3,5,'#fff18c');rect(3,-6,3,5,'#fff18c');
 for(let i=-2;i<=2;i++){let h=-15+Math.abs(i)*2;oval(i*6,h,6,5,'#172c37');oval(i*6,h-2,5,5,leaf);rect(i*6-3,h-6,5,3,'#98d465')}
 sprite('bell',0,10,.7);c.restore()
}
function drawSea(t){
 const n=Depths.count(s);
 for(let i=0;i<48;i++){
  const x=(i*129.4+Math.sin(t*.47+i)*9)%480,y=(i*71+240-t*6%240)%240;
  if(i%7===0)sparkle(x,y,'#a8fdfa');else rect(x,y,1,2,'#c4fff8')
 }
 for(let i=0;i<6;i++){
  const a=i*1.05+t*.27,x=235+Math.sin(a)*20,y=62+Math.cos(a)*20;
  oval(x,y,3,3,'#20174a');oval(x,y,2,2,s.deep.done[i]?'#ffe38f':'#85669d')
 }
 if(n>=3)sprite('compass',235,70+float(3),1.5);
 sprite('jelly',369,175+float(0)*2,2.2);
 sprite('ray',151,161+float(0),1.35);sprite('pup',420,140+float(2),1.35,true);
 if(s.deep.echo>=2)sprite('shell',182,161+float(1),1.4)
}
function renderField(){
 const t=clock;
 if(s.map===3){drawSea(t)}else if(s.map===0){
   soil();sprite('bell',90,62,.83);
   if(s.reported){
    sprite('tent',187,95,2.7);
    if(s.camp.builds[3]){sprite('seal',86,165+float(1),1.45);sprite('milk',100,164)}
    for(let i=0;i<s.camp.builds[2];i++)sprite('star',79+i*11,38+float(i),.89)
   }
   for(let k=0;k<9;k++){let x=393+Math.sin(k*77)*11,y=(k*47+t*10)%232;if(y>94&&y<127)continue;rect(x,y,5,1,'#d4fff3')}
   for(let i=0;i<14;i++){let x=(i*117+clock*7)%480,y=(i*71+clock*9)%236;rect(x+Math.sin(i+t)*4,y,2,2,'#ffcfad')}
   if(s.fish<2)sprite('duck',406,161+float(3),1.2,true);
 }else if(s.map===1){
   sprite(P.character(1,2),239,85+float(4),1.52);
   sprite(P.character(2,1),386,86+float(3),1.45);
   sprite('book',266,86,1.18);sprite('coin',363,88);sprite('bag',411,87,1.3);
   sprite('home',72,198,1.3);sprite('sprout',408,198,1.3);
 }else{
   for(let i=0;i<42;i++){
    let x=(i*237+Math.sin(i+t)*5)%476,y=(i*71+t*2)%230;
    if(Math.cos(t+i)>.55)sparkle(x,y,'#e7ef87');else rect(x,y,2,1,'#86d7bb');
   }
   if(s.route>=0){
    for(let j=0;j<3;j++){c.strokeStyle='#fff5aa77';c.beginPath();c.ellipse(239,75,18+((t*12+j*10)%30),6+((t*4+j*3)%10),0,0,6.29);c.stroke()}
   }
   const next=[2,3,4].find(i=>!s.friends[i])??4;
   sprite(P.pets[next],317,172+float(1),1.65,true);
   guardian(392,83+float(4),1);
 }
 if(cursor&&trail.length){c.strokeStyle='#ffe896';c.beginPath();c.ellipse(cursor.x,cursor.y,6,3,0,0,6.3);c.stroke()}
 oval(buddy.x,buddy.y,10,3,'#301d3677');sprite(Cabin.pet(s),buddy.x,buddy.y+float(1),1.58,buddy.x>s.x);
 oval(s.x,s.y,11,3,'#301d3677');sprite(hero(),s.x,s.y-(step?Math.abs(Math.round(Math.sin(t*16)*3)):float(0)*.6),2,facing);
 if(tab===0&&!step&&!trail.length&&s.map===0&&!s.registered) {
   let x=s.x,y=s.y-44+float(1);
   rect(x-4,y,9,3,'#452536');rect(x-2,y+2,5,3,'#452536');rect(x-3,y+1,7,1,'#ffef68');rect(x-1,y+2,3,2,'#ffef68')
 }
 evFx=evFx.filter(p=>p.life>0);
 for(const p of evFx){rect(p.x,p.y,2,2,p.life>.2?'#fff4ac':'#efad47')}
}
function renderFight(b){
 const e=b.enemy;
 if(b.sea){
  if(b.gap!==null){
   const w=b.gentle?56:43;
   rect(b.gap-w,35,w*2,182,'#59ffc42b');
   for(let x of [b.gap-w,b.gap+w])for(let y=39;y<218;y+=9)rect(x,y,1,4,'#91ffc8');
   for(let x=15;x<=465;x+=16)if(Math.abs(x-b.gap)>w)rect(x,42,4,4,'#ff839d');
  }
  sprite('jelly',e.x,e.y+21,b.hit>0?3:3.45)
 }else guardian(e.x,e.y+6,1.55,b.hit>0);
 if(b.warning){
  c.save();c.setLineDash([4,4]);c.strokeStyle='#ffc266';c.lineWidth=1;
  for(const a of b.warning.triple?[-.23,0,.23]:[0]){
   let angle=Math.atan2(b.warning.y-e.y,b.warning.x-e.x)+a;
   c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+510*Math.cos(angle),e.y+510*Math.sin(angle));c.stroke()
  }
  c.restore()
 }
 if(b.inv<=0||Math.floor(clock*14)%2===0)sprite(hero(),b.x,b.y+8,1.12,b.dx<0);
 oval(b.x,b.y,3.5,3.5,'#042339');oval(b.x,b.y,2.5,2.5,'#ffffff');
 for(let a of b.arrows)rect(a.x-1,a.y-3,3,6,'#fffdbb');
 for(let p of b.bullets){
  oval(p.x,p.y,5,5,'#091736');oval(p.x,p.y,4,4,p.fast?'#fc6e49':p.tide?'#ff79ad':'#4ce6e8');rect(p.x-1,p.y-2,2,3,'#fff')
 }
 $('lives').textContent='♥'.repeat(b.hp)+'♡'.repeat(b.max-b.hp);$('health').value=e.hp;
 const dash=$('page').querySelector('[data-a="dash"]'),heal=$('page').querySelector('[data-a="heal"]');
 dash.textContent=b.cool>0?b.cool.toFixed(1)+' s':'K　闪避';heal.textContent='R　恢复 ×'+b.potions;
}
let last=0;
function loop(now){
 const dt=Math.min(.045,(now-last)*.001);last=now;
 update(dt);
 for(const p of evFx){p.x+=dt*p.dx;p.y+=dt*p.dy;p.dy+=dt*76;p.life-=dt}
 if(inn.wild()){inn.draw(c,clock);requestAnimationFrame(loop);return}
 const img=scenes[fight?(fight.sea?5:4):s.map];if(img.complete&&img.naturalWidth>0)c.drawImage(img,0,0);
 if(fight)renderFight(fight);else renderField();
 requestAnimationFrame(loop)
}
$('hingeIcon').innerHTML=ico('bell',22);stamp($('hingeIcon'));$('money').innerHTML=ico('coin',21);stamp($('money'));
render();setInterval(refreshGuide,250);
if(!s.intro)opening();else if(returning){save();welcomeBack()}
if(backupUsed&&storageOK)status('上次存档异常，已恢复上一份有效进度。');
requestAnimationFrame(loop);
})();
