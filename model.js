// Persisted state is deliberately separate from transient UI, movement and combat.
const Island = (() => {
  const home=typeof module==='undefined'?Life:require('./life.js');
  const fieldwork=typeof module==='undefined'?Frontier:require('./frontier.js');
  const sea=typeof module==='undefined'?Depths:require('./depths.js');
  const crops = [
    ['草莓',18,6,'berry'],['胡萝卜',12,4,'carrot'],['白萝卜',20,7,'turnip'],
    ['南瓜',36,14,'pumpkin'],['星菇',42,16,'shroom'],['银铃花',24,10,'bellflower']
  ];
  const pets = [
    ['苔团獭','土豆喜欢偷吃草莓。它能让作物提早成熟。','生长时间缩短 25%',0,'牧场的老朋友'],
    ['荷叶鸭','头顶的荷叶能为刚发芽的种子储水。','播种后自动浇水',2,'钓到两条鱼'],
    ['炭尾猫','尾巴的火星会点燃你的箭矢。','弓箭伤害 +1',3,'在垂根花园喂它南瓜'],
    ['星耳兔','垂下耳朵，连石头的声音也能听见。','解谜时显示下一枚符文',4,'在垂根花园喂它星菇'],
    ['铃角鹿','铜铃响起时会替你挡下一次伤害。','挑战时生命 +1',5,'修复古钟后在花园喂它银铃花'],
    ['灯月鳐','把月光留给迷路的鱼。','钓鱼绿区加宽 10 个百分点',4,'首次点亮任一折光镜'],
    ['苔灯犬','它在箱子里听见了种子发芽的声音。','收获时每块田额外 +1 株',0,'首次解开任一浮箱机关']
  ];
  const items = [
    ['借声海螺','在回响石阵点「海螺提示」，下一枚正确符文会发光。','shell','调查无声古钟'],
    ['云雨石','浇一块地，雨水会洒遍全部旱地。也可以在农场点「唤雨」。','drop','献上银铃花'],
    ['星纹镜','开启古钟下的密匣，解锁新花色的披风。','star','破解回响石阵'],
    ['守树之心','每次收获多得 1 株作物。挑战守卫时多一颗心。','heart','走通双灯渡口，或击败守卫'],
    ['金穗钱袋','出售任意作物时，每件多得 3 枚金币。','coin','打开古钟下的密匣'],
    ['回声沙漏','在农场消耗 1 粒时砂，立刻催熟全部未成熟作物。每关首通获得 1 粒。','glass','完成任意一关菌海解谜'],
    ['逆潮罗盘','每次卖出作物，额外获得 2 金币。与金穗钱袋叠加。','compass','在月门寄出回信']
  ];
  const paths=['园丁','学者','守卫'];
  const jobs=[
    ['初探花园','登记后进入垂根花园',s=>s.entered,20],
    ['沉默的铜钟','调查花园中央的古钟',s=>s.scanned,30],
    ['失声的归途','用任意一种方法唤醒古钟',s=>s.route>=0,50],
    ['田间初收','累计收获 3 株作物',s=>s.harvest>=3,20],
    ['溪边常客','钓到 2 条鱼',s=>s.fish>=2,20],
    ['林间友人','与 3 只精灵结伴',s=>s.friends.filter(Boolean).length>=3,30],
    ['遗物研究','发现 3 件遗物',s=>s.items.filter(Boolean).length>=3,30],
    ['一地六色','收获全部 6 种作物',s=>s.grown.every(Boolean),40],
    ['三重和鸣','献花、解石阵，再通关双灯渡口或守卫战',s=>s.items.slice(1,4).every(Boolean),40],
    ['满载而归','累计出售 5 株作物',s=>s.sold>=5,20]
  ];
  const fresh = () => ({
    ...home.fresh(),camp:fieldwork.fresh(),deep:sea.fresh(),format:1, intro:false, focus:-1, lights:0, moves:[], gentleBest:0, name:'小欧',race:0,cloak:0,coins:36,map:0,x:222,y:112,
    gift:false,registered:false,entered:false,scanned:false,route:-1,reported:false,
    runes:[], plots:Array.from({length:6},(_,i)=>i<2?{kind:i,end:1}:null),
    crop:0,bag:[0,0,0,0,0,0],grown:Array(6).fill(false),fish:0,sold:0,harvest:0,
    pet:0,friends:[true,false,false,false,false,false,false],items:Array(7).fill(false),
    claimed:Array(10).fill(false),feed:[0,0,0,0,0,0,0],best:0,
    note:'白鸦公会的邀请函到了。过桥去登记，或先收点草莓吧！'
  });
  function xp(s){return jobs.reduce((n,j,i)=>n+(s.claimed[i]?j[3]:0),0)}
  function grade(s){return !s.reported?'F':xp(s)>=200?'D':'E'}
  function collect(s) {
    if(!s.registered)return [];
    const earned=[];
    jobs.forEach(([name,,ready],i)=>{
      if(!s.claimed[i]&&ready(s)){s.claimed[i]=true;earned.push(name);s.coins+=10}
    });
    if(s.route>=0)s.reported=true;
    return earned;
  }
  function solve(s,which) {
    if(!s.scanned||!Number.isInteger(which)||which<0||which>=paths.length||s.items[which+1])return false;
    if(which===0){if(!s.bag[5])return false;s.bag[5]--}
    s.items[which+1]=true;
    if(s.route===-1)s.route=which;
    return true;
  }
  function water(s,i,time=Date.now()){
    s.plots.forEach((p,k)=>{
      if(p && !p.end && (i===k || s.items[1]))
        p.end=time+crops[p.kind][1]*(s.pet===0 ? 750 : 1000);
    });
  }
  function bonus(s){return (s.items[4]?3:0)+(s.items[6]?2:0)}
  function tend(s,i,now=Date.now()) {
    const p=s.plots[i];
    if(!p) {
      if(s.crop===5&&!s.scanned)return '调查古钟后可获得银铃花种子。';
      s.plots[i]={kind:s.crop,end:0};
      if(s.pet===1)water(s,i,now);
      return '种下了'+crops[s.crop][0]+(s.pet===1?'，荷叶鸭已经帮你浇水。':'，再互动一次浇水。');
    }
    if(!p.end){
      const count=s.plots.filter(q=>q&&!q.end).length;
      water(s,i,now);
      return s.items[1]?'云雨石生效 · 一次浇好了 '+count+' 块田！':'浇好水了！可以去别处逛逛，离开游戏也会生长。'
    }
    if(p.end>now)return '还需 '+Math.ceil((p.end-now)/1000)+' 秒成熟。';
    s.plots[i]=null;s.harvest++;s.grown[p.kind]=true;const n=1+Number(s.items[3])+Number(s.pet===6);s.bag[p.kind]+=n;
    return '收获了'+crops[p.kind][0]+' × '+n+'。'+(s.items[3]?'守树之心 +1。':'')+(s.pet===6?'苔灯犬 +1。':'');
  }
  function field(s,i,time=Date.now()){
    const p=s.plots[i],kind=p?p.kind:s.crop;
    const rest=p?.end?Math.ceil((p.end-time)/1000):0;
    const state=!p?'empty':!p.end?'dry':rest>0?'growing':'ready';
    const label=({empty:'播种',dry:'浇水',growing:rest+'秒',ready:'收获'})[state];
    return {kind,name:crops[kind][0],icon:crops[kind][3],label,state};
  }
  function valid(input) {
    const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
    const arr=(a,l,fn)=>Array.isArray(a)&&a.length===l&&a.every(fn);
    const bool=x=>typeof x==='boolean';
    if(!input||input.format!==1)throw Error('版本不兼容');
    const s=fresh();
    // Extend the old format additively. Missing new fields are normal in 0.1 and 0.2 exports.
    const legacy=input.camp===undefined;
    input={...home.fresh(),camp:fieldwork.fresh(),deep:sea.fresh(),intro:!!input.registered,focus:-1,lights:0,moves:[],gentleBest:0,...input};
    if(legacy){
      input.camp.memories=!!input.postcards?.some(Boolean);
    }
    for(const [name,extra] of [['items',false],['friends',false],['feed',0],['petHats',-1]]){
      if(Array.isArray(input[name])&&input[name].length===5)input[name]=[...input[name],extra,extra]
    }
    for(const k of Object.keys(s)){
      if(typeof input[k]!==typeof s[k])throw Error('字段缺失');
      s[k]=input[k];
    }
    if(!(s.name.trim()&&s.name.length<=20&&s.note.length<512&&
      int(s.focus,-1,2)&&int(s.lights,0,3)&&int(s.gentleBest,0,1e12)&&
      Array.isArray(s.moves)&&s.moves.length<=1024&&s.moves.every(n=>int(n,0,7))&&
      (s.lights===0||s.scanned)&&(s.lights!==3||s.items[3])&&
      int(s.race,0,2)&&int(s.cloak,0,4)&&int(s.map,0,3)&&int(s.route,-1,2)&&int(s.crop,0,5)&&
      int(s.pet,0,6)&&Number.isFinite(s.x)&&s.x>=0&&s.x<=480&&Number.isFinite(s.y)&&s.y>=0&&s.y<=236&&
      ['coins','harvest','fish','sold','best'].every(k=>int(s[k],0,1e12))&&
      arr(s.plots,6,p=>p===null||(p&&int(p.kind,0,5)&&int(p.end,0,9e15)))&&
      arr(s.items,7,bool)&&arr(s.friends,7,bool)&&s.friends[0]&&s.friends[s.pet]&&arr(s.claimed,10,bool)&&
      arr(s.grown,6,bool)&&arr(s.bag,6,x=>int(x,0,1e12))&&arr(s.feed,7,x=>int(x,0,1e12))&&
      arr(s.runes,s.scanned?4:0,x=>int(x,0,2))&&
      (!s.scanned||s.items[0]&&s.entered)&&(!s.entered||s.registered)&&home.valid(s)&&sea.valid(s)&&fieldwork.valid(s)&&
      (s.route<0?!s.reported:s.scanned&&s.items[s.route+1])&&(!s.reported||s.claimed[2])&&
      (s.map!==2||s.registered)&&s.claimed.every((c,i)=>!c||jobs[i][2](s))
    ))throw Error('存档格式不正确');
    return s;
  }
  return {fresh,crops,pets,paths,items,jobs,collect,grade,xp,solve,water,tend,field,bonus,valid};
})();
if(typeof module!=='undefined')module.exports=Island;
