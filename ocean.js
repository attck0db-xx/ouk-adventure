// The moon post office: two independent puzzle trails and an optional encounter.
function Ocean({get,show,win,btn,ico,row,actions,commit,burst,close,go,toMap,startFight,mode}){
 const D=Depths;
 let k=0,who=0;
 const unlocked=()=>get().reported;
 const letters=[
  '“我叫露米。信送到你手上那天，天花板上长出了一颗红色的小星星。它闻起来好甜。”',
  '“原来它叫草莓！我试着把一盏灯挂在菌伞下。你那边的窗台上，有没有亮起一点蓝光？”',
  '“第三层来了一张没有地址的明信片。纸上有雪。等你准备好，我们一起去找寄信的人吧。”'
 ];
 function guide(){
  const s=get(),d=s.deep,n=D.count(s);
  if(d.finale&&n===6){
   if(d.echo)return ['compass','六盏灯都亮了','回响池里还有露米的留言。','pool','听回响'];
   return ['compass','第二章 · 邮路已恢复','可以重读回信，或去潮汐试炼收集披风。','gate','重读回信']
  }
  if(n>=3&&!d.finale)return ['bell','把回信送回天空','月门已经打开。去中央石门，找出草莓挂在天上的原因。','gate','寄回信'];
  const mirror=d.done.slice(0,3).filter(Boolean).length<=d.done.slice(3).filter(Boolean).length;
  return [mirror?'glass':'pup',d.finale?'寻回剩余的灯 · '+n+'/6':'点亮邮路 · '+n+'/3',
   d.finale?'补完六关可以在回响池听齐三封留言。':'任选三关。转动左边的镜子，或去右边和伙伴一起推箱。',
   mirror?'mirror':'cargo',mirror?'去折光镜':'去浮箱台']
 }
 function intro(){
  const s=get();
  if(!unlocked()){
   show('locked','第二层 · 荧光菌海','<p>修好垂根花园的古钟，再向阿梨交付委托。拿到 E 级徽章就能下潜。</p>'+actions(btn('main','跟随当前任务','primary')));return
  }
  if(s.deep.arrived){enter();return}
  show('envelope','第二章 · 倒悬的星星','<canvas class="strip" width="272" height="80" data-scene="tide" data-guest="0" data-food="berry"></canvas>'+
   '<p class="quote">“你家种的草莓，为什么挂在我的星空里？”<br>—— 月门信差 · 露米</p>'+
   actions(btn('dive','沿根须下潜','primary')+btn('close','等一等')))
 }
 function enter(){
  const s=get();if(!unlocked())return;
  const fresh=!s.deep.arrived;
  s.deep.arrived=true;if(s.map!==3)toMap(3);else close();
  if(fresh)show('arrival','荧光菌海 · 第一次下潜',
   row('ray','<strong>灯月鳐轻轻碰了碰你。</strong><em>在这里，地表的记忆会变成天空中的星光。</em>')+
   '<p>邮局的六盏引路灯散落在菌海。任选三关，月门就能重新寄信。每次点亮两盏灯，都能在回响池听到一段留言。</p>'+
   actions(btn('go:mirror','转动光镜','primary')+btn('go:cargo','伙伴推箱')+btn('close','先逛一逛')))
 }
 function log(){
  const s=get(),d=s.deep,n=D.count(s);
  show('deepLog','第二章 · 倒悬的星星',
   row('star','<strong>邮路亮灯 '+n+'/6</strong><em>任意三关可寄信，每关首通 +18 金币和 1 粒时砂。</em>')+
   row('glass','<strong>回响池 · '+d.echo+' 道回响</strong><em>两道回响换一封留言和两株作物。</em>',btn('go:pool','前往'))+
   row('compass','<strong>月门 · '+(d.finale?'已寄信':n>=3?'已开启':'还差 '+(3-n)+' 盏灯')+'</strong>',btn('go:gate','前往'))+
   row('sword','<strong>潮汐水母 · 可选</strong><em>'+(D.boss(s)?'已获得潮蓝披风。':'不影响剧情与遗物。')+'</em>',btn('go:jelly','前往'))+
   actions(btn('go:mirror','折光镜','primary')+btn('go:cargo','浮箱台')+btn('go:garden','返回第一层')))
 }
 function list(base){
  const d=get().deep,light=base===0;
  show('trail',light?'折光镜 · 月光邮路':'浮箱台 · 搬灯小队',
   '<p>'+(light?'点击斜镜，让左侧的光抵达金星。':'你推木箱，伙伴帮你开门。把木箱送到金色星格。')+'没有倒计时，进度会自动保存。</p>'+
   D.names.slice(base,base+3).map((n,i)=>{
    const j=i+base,h=d.moves[j].length;
    return row(d.done[j]?'star':light?'glass':'pup','<strong>'+(i+1)+' · '+n+'</strong><em>'+(h?'已走 '+h+' 步':d.done[j]?'已点亮':'首通 +18 金币、时砂 × 1')+'</em>',
     btn('stage:'+j,h?'继续':d.done[j]?'重玩':'开始',d.done[j]?'subtle':'primary'))
   }).join('')+actions(btn('go:'+(light?'cargo':'mirror'),light?'换推箱':'换光镜')+btn('go:gate','去月门')))
 }
 function paint(message='',cue=-1){
  const s=get(),moves=s.deep.moves[k],snap=D.snapshot(k,moves),light=k<3;
  const tile=(i,classes,action,content,title)=>'<button class="reef '+classes+'" aria-label="'+title+'，第'+(Math.floor(i/7)+1)+'行第'+(i%7+1)+'列" title="'+title+'" '+(action?'data-a="'+action+'"':'disabled')+'>'+content+'</button>';
  let cells='',swap='',pad='';
  if(light){
   const b=D.mirrors[k];
   for(let i=0;i<35;i++){
    const j=b.mirrors.indexOf(i),source=b.start===i,end=b.end===i,rock=b.rocks.includes(i);
    const symbol=source?'▶':end?'★':rock?'◆':j>=0?(snap.mask>>j&1?'╱':'╲'):'';
    const rays=snap.path.filter(v=>v.i===i).map(v=>'<i class="ray d'+((v.enter+2)%4)+'"></i>'+(!rock?'<i class="ray d'+v.d+'"></i>':'')).join('');
    cells+=tile(i,(j>=0?'prism':source?'source':end?'goal':rock?'block':'')+(j>=0&&cue===j?' cue':''),j>=0?'mirrorTurn:'+j:'',rays+'<b>'+symbol+'</b>',j>=0?'旋转镜片':end?'星灯':source?'光源':rock?'紫晶':'光路')
   }
  }else{
   const b=D.boards[k-3],p=snap.p,open=b[p[1]]==='a';
   swap='<div class="swap">'+btn('unit:0',ico('me',26)+'我 · 推箱',who===0?'on':'')+btn('unit:1',ico('buddy',26)+'伙伴 · 踩板',who===1?'on':'')+'</div>';
   for(let i=0;i<35;i++){
    const j=p.indexOf(i),ch=b[i],d=[0,1,2,3].find(dir=>D.adj(p[who],dir)===i&&D.step(k,p,4*who+dir));
    const floor=ch==='#'?'block':ch==='a'?'plate':ch==='D'?(open?'open':'door'):ch==='X'?'goal':'';
    const symbol=j===0?ico('me',34):j===1?ico('buddy',32):j===2?'<b class="crate">✕</b>':({a:'◎',D:open?'开':'门',X:'★'})[ch]||'';
    const cueHere=cue>=0&&D.adj(p[who],cue%4)===i;
    cells+=tile(i,floor+(who===j?' selected':'')+(d!==undefined?' reach':'')+(cueHere?' cue':''),j>=0&&j<2?'unit:'+j:d===undefined?'':'stepBox:'+d,symbol,j>=0?['你','伙伴','木箱'][j]:({a:'踏板',D:open?'门已开':'关着的门',X:'目标','#':'岩壁'})[ch]||'空地')
   }
   pad='<div class="pad">'+[3,2,0,1].map(d=>btn('stepBox:'+d,'→↓←↑'[d],'',!D.step(k,p,who*4+d))).join('')+'</div>'
  }
  show('seaPuzzle',(light?'折光镜':'浮箱台')+'　'+(k%3+1)+'/3 · '+D.names[k],
    '<p class="bridge-lead">'+D.clues[k]+'</p>'+swap+'<div class="maze oceanGrid">'+cells+'</div>'+
    '<div class="lead" role="status">'+(message||(light?'点击蓝色镜片，金线是当前光路。':'当前移动'+(who?'伙伴':'你')+'。点亮边格或按方向键，空格换人。'))+'</div>'+pad+
    actions(btn('seaUndo','撤销','',!moves.length)+btn('seaReset','重置')+btn('seaHint','下一步提示','primary')+btn('trail:'+(light?0:3),'选关'))+
    '<small>已走 '+moves.length+' 步 · 随时可以离开</small>')
 }
 function progress(code){
  const s=get(),out=D.move(s,k,code);
  if(!out){paint(s.deep.moves[k].length>=512?'步数已满，请撤销或重置。':'这里走不通。试着切换伙伴。');return}
  if(!out.won){
   if(k>=3){
    const p=D.snapshot(k,s.deep.moves[k]).p;
    if(who===1&&D.boards[k-3][p[1]]==='a')who=0;
    if(!D.route(k,p)){commit();paint('箱子卡住了。可以撤销，或点提示退回能解开的位置。');return}
   }
   commit();paint();return
  }
  const n=D.count(s),canSend=n>=3&&!s.deep.finale;
  burst();commit('月光邮路 · '+n+'/6 盏灯亮起。');
  win('seaWin',D.names[k]+' · '+out.size+' 步',
    '<p>'+(out.first?'获得 18 金币、1 粒时砂和 1 道回响。':'又一次点亮了这盏灯。')+'邮路 '+n+'/6。</p>'+
    (out.met?row(Pixels.pets[out.pet],'<strong>'+Island.pets[out.pet][0]+' 成为了你的伙伴！</strong><em>'+Island.pets[out.pet][2]+'</em>',btn('joinSea:'+out.pet,'同行')):'')+
    (out.first&&n===1?row('glass','<strong>回声沙漏</strong><em>回农场点「催熟」，1 粒时砂可催熟整片田。</em>'):'')+
    actions((canSend?btn('go:gate','去寄回信','primary'):'')+(k%3!==2?btn('stage:'+(k+1),'下一关',canSend?'':'primary'):'')+(s.deep.echo>=2?btn('go:pool','听回响'):'')+btn('close','回菌海')))
 }
 function hint(){
  const moves=get().deep.moves[k],state=D.snapshot(k,moves);
  if(k<3){paint('请旋转金框标出的镜片。',D.hint(k,state.mask));return}
  const path=D.route(k,state.p);
  if(!path){
   const copy=moves.slice();do{copy.pop()}while(copy.length&&!D.route(k,D.snapshot(k,copy).p));
   moves.length=copy.length;commit();paint('已退回最近可解的位置。再点一次提示继续。');return
  }
  const code=path[0];who=code>>2;paint('已选中'+(who?'伙伴':'你')+'，向'+'右下左上'[code%4]+'走一格。',code)
 }
 function pool(){
  const s=get(),d=s.deep,read=(D.count(s)-d.echo)/2;
  show('pool','回响池 · 远方来信',row('shell','<strong>存有 '+d.echo+' 道回响</strong><em>每点亮一盏新灯就会留下一道回响。两道可以听一封信。</em>')+
    letters.map((line,i)=>read>i?'<blockquote>'+line+'</blockquote>':'').join('')+
    actions((read<3?btn('listen','听下一封信','primary',d.echo<2):'')+btn('deepLog','查看邮路')+btn('close','回菌海')))
 }
 function gate(){
  const s=get(),n=D.count(s);
  if(n<3){show('gate','月门 · 还差 '+(3-n)+' 盏灯','<p>“楼上的人，你能听见我吗？”门后有一双小爪子，轻轻敲了三下。</p>'+
   actions(btn('go:mirror','去折光镜')+btn('go:cargo','去浮箱台')));return}
  if(s.deep.finale){ending(false);return}
  show('gate','寄一封会发光的信',
   '<p>月门打开了。信差露米摊开一张透明的邮纸。你把手掌按上去，纸上竟然浮现出晨露农场的田埂。</p>'+
   '<p>“你想让我看见哪段记忆？”</p>'+actions(btn('sendSea:0','和土豆种下的第一颗草莓','primary')+btn('sendSea:1','和伙伴一起点亮的灯')))
 }
 function ending(fresh){
  const s=get(),echo=s.deep.reply===1?'一对小灯从水里飞了起来。露米伸出爪子，两颗星正好落在掌心。':'一颗草莓在天空中慢慢变红。露米踮脚够到它，咬了一口，笑得眯起了眼睛。';
  const text='<p>'+echo+'</p><blockquote>“原来楼上的每一段记忆，都会在我们的夜空里变成一颗星。”</blockquote>'+
    '<p>回到家时，你在窗台上也发现了一点蓝光。窗外飘过一片雪花。岛上明明还是夏天。</p>'+
    row('compass','<strong>逆潮罗盘'+(fresh?'　+60 金币':'')+'</strong><em>出售作物每株额外 +2 金币，与金穗钱袋叠加。</em>')+
    actions(btn('post','第三章 · 雪山来信','primary')+btn('visitHouse','回家看星光')+btn('deepLog','继续探险')+btn('close','留在菌海'));
  if(fresh)win('endSea','第二章 · 倒悬的星星',text);else show('endSea','重读 · 倒悬的星星',text)
 }
 function boss(){
  const d=get().deep;
  show('jelly','可选试炼 · 潮汐水母',row('jelly','<strong>潮水会从上方漫下来。</strong><em>沿着薄荷色的缺口移动，躲开粉色水珠。水母会向你刚才的位置发射追波。</em>')+
   '<p>首次获胜解锁潮蓝披风和 45 金币。撤退没有损失。轻松和标准奖励相同。</p>'+
   '<p class="muted">'+d.record.map((v,i)=>(i?'标准':'轻松')+'最佳 '+(v?(v/100).toFixed(2)+' 秒':'未完成')).join('　')+'</p>'+
   actions(btn('tideFight:0','轻松','primary')+btn('tideFight:1','标准')+btn('close','离开')))
 }
 function battleEnd(result,gentle,time){
  const s=get();
  if(result==='retreat'){commit('海潮退去。随时可以再挑战。');return}
  if(result==='loss'){
   show('tideLost','灯月鳐接住了你','<p>先向浅绿色缺口靠近，再横向避开粉色水珠。可以按 K 闪避、R 喝药。</p>'+
    actions(btn('tideFight:0','轻松再试','primary')+btn('tideFight:1','再战标准')+btn('close','回菌海')));return
  }
  const fresh=!D.boss(s),i=gentle?0:1,t=Math.ceil(time*100);
  if(fresh)s.coins+=45;s.deep.record[i]=Math.min(s.deep.record[i]||t,t);
  commit('潮汐试炼完成！');
  win('seaBossWin','潮汐水母 · '+(gentle?'轻松':'标准')+' · '+(t/100).toFixed(2)+' 秒',
   row('jelly',fresh?'获得 45 金币，解锁潮蓝披风！':'最佳纪录 '+(s.deep.record[i]/100).toFixed(2)+' 秒')+
   actions(btn('profile','换披风','primary')+btn('go:jelly','再挑战')+btn('close','回菌海')))
 }
 function handle(a,i){
  const s=get();
  if(a==='sea'){intro();return true}
  if(a==='dive'){enter();return true}
  if(a==='hourglass'){
   if(!s.items[5])return true;
   if(s.map!==0)toMap(0);
   show('glass','回声沙漏 · 剩余 '+s.deep.charges+' 粒时砂','<p>消耗 1 粒时砂，所有未成熟的作物立即长成，未浇水的也可以。</p>'+
    actions(btn('ripen','现在催熟','primary',!s.deep.charges||!s.plots.some(p=>p&&(!p.end||p.end>Date.now())))+btn('close','回农场')));return true
  }
  if(a==='ripen'&&mode()==='glass'){const n=D.bloom(s);close();if(n){burst();commit('沙漏生效 · '+n+' 块田的作物成熟了。')}return true}
  if(s.map!==3)return false;
  switch(a){
   case 'mirror':list(0);break;
   case 'cargo':list(3);break;
   case 'trail':list(i);break;
   case 'stage':k=i;who=0;paint();break;
   case 'unit':who=i;paint();break;
   case 'mirrorTurn':progress(i);break;
   case 'stepBox':progress(who*4+i);break;
   case 'seaHint':hint();break;
   case 'seaUndo':{
    const m=s.deep.moves[k].pop();if(k>=3&&m!==undefined)who=m>>2;commit();paint();break
   }
   case 'seaReset':s.deep.moves[k]=[];who=0;commit();paint();break;
   case 'joinSea':if(s.friends[i]){s.pet=i;commit(Island.pets[i][0]+' 和你一起出发了。');close()}break;
   case 'pool':pool();break;
   case 'listen':{
    const n=D.listen(s);if(n===null)break;
    const crop=Island.crops[[0,4,5][n]];
    commit('收到了来自回响的 '+crop[0]+' × 2。');
    show('heard','露米的留言 · '+(n+1)+'/3','<blockquote>'+letters[n]+'</blockquote>'+row(crop[3],crop[0]+' × 2 已放进背包。')+actions(btn('go:pool','回回响池')+btn('close','收好信件','primary')));break
   }
   case 'gate':gate();break;
   case 'sendSea':if(D.finish(s,i)){burst();commit('回信送达！逆潮罗盘已生效。');ending(true)}break;
   case 'deepLog':log();break;
   case 'jelly':boss();break;
   case 'tideFight':startFight(i===0);break;
   default:return false
  }
  return true
 }
 function key(code){
  if(k<3)return false;
  if(code==='Space'){handle('unit',1-who);return true}
  const d=[['ArrowRight','KeyD'],['ArrowDown','KeyS'],['ArrowLeft','KeyA'],['ArrowUp','KeyW']].findIndex(a=>a.includes(code));
  if(d>=0)handle('stepBox',d);
  return d>=0
 }
 return {handle,guide,key,log,battleEnd}
}
