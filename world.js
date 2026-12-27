const World=(()=>{
 const maps=['晨露农场','白鸦公会','垂根花园','荧光菌海'];
 const rows=[
 [['house','小屋',89,99],['garden','垂根花园',303,72],['guild','白鸦公会',384,111],['pond','垂钓',360,178],...Array.from({length:6},(_,i)=>['p'+i,'农田',174+i%3*50,156+Math.floor(i/3)*40])],
 [['jobs','委托板',90,106],['clerk','登记处',239,110],['sell','收购商',385,110],['farm','回农场',72,192],['garden','去花园',408,192]],
 [['stones','回响石阵',80,105],['bell','无声古钟',239,90],['boss','双灯渡口',392,96],['farm','回农场',58,196],['herb','星菇丛',154,177],['friend','林间精灵',317,175]],
 [['garden','回花园',63,184],['mirror','折光镜',84,109],['gate','月门',235,92],['cargo','浮箱台',393,111],['pool','回响池',181,180],['jelly','潮汐试炼',369,185]]
 ];
 const spots=rows.map(a=>a.map(([id,name,x,y])=>({id,name,x,y})));
 const spawn=[[224,111],[240,163],[202,151],[240,154]];
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function walk(m,x,y){
   if(m===0)return x>=49&&y<=221&&(
    (x>=110&&x<=350&&y>=97&&!(x<126&&y>145))||
    (x>=59&&x<=141&&y>=97&&y<134)||
    (x>=264&&x<=336&&y>=67)||
    (x>=342&&x<=416&&y>=100&&y<=121)||
    (x>330&&x<389&&y>=169&&y<187));
   if(m===1)return x>40&&x<440&&y>101&&y<211;
   if(m===2)return x>42&&x<438&&y>=87&&y<208&&!(x<105&&y<96);
   if(m===3)return ((x-240)/219)**2+((y-141)/79)**2<=1;
   return false;
 }
 // Small four-way search for click-to-walk, so a direct click can also cross a bridge.
 function path(m,a,b){
   const key=(x,y)=>x+500*y;
   const start={x:Math.round(a.x/4)*4,y:Math.round(a.y/4)*4};
   const q=[start],seen=new Set([key(start.x,start.y)]);
   let best=start;
   for(let i=0;i<q.length;i++){
     const t=q[i];if(dist(t,b)<dist(best,b))best=t;
     if(dist(best,b)<3)break;
     for(const pair of [[4,0],[0,4],[-4,0],[0,-4]]){
       let x=t.x+pair[0],y=t.y+pair[1],k=key(x,y);
       if(seen.has(k)||!walk(m,x,y))continue;
       q.push({x,y,prev:t});seen.add(k)
     }
   }
   let out=[];while(best.prev){out.push({x:best.x,y:best.y});best=best.prev}return out.reverse();
 }
 function move(m,p,dx,dy){if(walk(m,p.x+dx,p.y))p.x+=dx;if(walk(m,p.x,p.y+dy))p.y+=dy}
 function fight(s,gentle=false) {
   let max=(gentle?7:5)+Number(s.pet===4)+Number(Boolean(s.items[3]));
   return {sea:s.map===3,gap:null,nextWall:1.6,wall:0,accumulator:0,gentle,warning:null,x:240,y:188,dx:1,dy:0,hp:max,max,inv:0,dash:0,cool:0,time:0,heroCD:0,shot:.8,wave:0,
    enemy:{x:240,y:68,hp:s.map===3?108:84},bullets:[],arrows:[],potions:2,hit:0}
 }
 function dodge(b){if(b.cool<=0){b.cool=b.gentle?.88:1.15;b.inv=Math.max(b.inv,b.gentle?.58:.4);b.dash=.14;return true}}
 function heal(b){if(b.potions&&b.hp<b.max){b.hp=Math.min(b.hp+2,b.max);b.potions--;return true}}
 function update(b,dt,dx,dy,s){
   const len=Math.hypot(dx,dy),e=b.enemy;
   b.time+=dt;b.inv-=dt;b.cool-=dt;b.dash-=dt;b.heroCD-=dt;b.hit-=dt;
   if(len>.01){b.dx=dx/len;b.dy=dy/len}
   const speed=(b.dash>0?278:len>.01?106:0)*dt;
   b.x=Math.max(24,Math.min(456,b.x+speed*b.dx));b.y=Math.max(42,Math.min(212,b.y+speed*b.dy));
   e.x=240+82*Math.sin(b.time*.76);e.y=69+10*Math.sin(b.time*1.3);
   if(b.heroCD<=0){
    b.heroCD=.385;
    const a=Math.atan2(e.y-b.y,e.x-b.x);
    b.arrows.push({x:b.x,y:b.y,vx:Math.cos(a)*252,vy:Math.sin(a)*252});
   }
   const phase=e.hp>52?1:e.hp>25?2:3;
   if(b.sea){
     // The mint lane marks the same gap that the approaching row leaves clear.
     if(b.gap===null&&b.nextWall-b.time<1.1){
       b.gap=[220,330,192,124,251,360,232][b.wall%7]
     }
     if(b.time>=b.nextWall){
       for(let x=15;x<=465;x+=12){
        if(Math.abs(x-b.gap)<=(b.gentle?56:43))continue;
        b.bullets.push({x,y:38,vx:0,vy:b.gentle?127:113+phase*4,tide:true})
       }
       b.nextWall=b.time+(b.gentle?3.48:2.75)-phase*.12;b.wall++;b.gap=null
     }
     if(!b.warning&&b.shot-b.time<.6)b.warning={x:b.x,y:b.y,triple:!b.gentle&&phase===3};
     if(b.time>=b.shot){
      const aim=Math.atan2(b.warning.y-e.y,b.warning.x-e.x);
      for(const offset of b.warning.triple?[-.23,0,.23]:[0]){
       const a=aim+offset;
       b.bullets.push({x:e.x,y:e.y,vx:125*Math.cos(a),vy:125*Math.sin(a),fast:true})
      }
      if(b.wave%2===1){
       for(let i=-3;i<=3;i++){
        const a=Math.PI/2+i*.37+Math.sin(b.time)*.25;
        b.bullets.push({x:e.x,y:e.y,vx:70*Math.cos(a),vy:70*Math.sin(a)})
       }
      }
      b.shot=b.time+(b.gentle?2.35:1.75)-phase*.12;b.wave++;b.warning=null
     }
   }else{
   if(b.time>=b.shot){
     const m=b.gentle?7+phase*2:12+phase*3,angle=b.wave*.44,skip=b.wave%m;
     for(let i=0;i<m;i++){
       if(i===skip||i===(skip+1)%m)continue;
       let a=i*2*Math.PI/m+angle;
       b.bullets.push({x:e.x,y:e.y,vx:(36+phase*8)*Math.cos(a),vy:(36+phase*8)*Math.sin(a)})
     }
     if(b.warning){
       const a=Math.atan2(b.warning.y-e.y,b.warning.x-e.x);
       for(let offset of b.warning.triple?[-.23,0,.23]:[0])b.bullets.push({x:e.x,y:e.y,vx:93*Math.cos(a+offset),vy:93*Math.sin(a+offset),fast:true})
     }
     b.shot=b.time+(b.gentle?1.83:1.45)-.19*phase;b.wave++;b.warning=null;
   }
   // Lock the aimed shot half a second before firing so players can walk away.
   if(!b.warning && b.shot-b.time<.48 && (phase>=2||b.wave%2)){
     b.warning={x:b.x,y:b.y,triple:phase===3&&!b.gentle};
   }
   }
   let damaged=false;
   function hurt(){if(b.inv<=0){b.hp--;b.inv=b.gentle?1.65:1.18;damaged=true}}
   if(dist(b,e)<19)hurt();
   function step(p,rate=1){p.x+=p.vx*dt*rate;p.y+=p.vy*dt*rate;return p.x>8&&p.x<472&&p.y>20&&p.y<232}
   b.bullets=b.bullets.filter(p=>{if(!step(p,b.gentle?.68:1))return false;if(dist(p,b)<(b.gentle?5:6)){hurt();return false}return true});
   b.arrows=b.arrows.filter(p=>{
    const angle=Math.atan2(e.y-p.y,e.x-p.x);
    p.vx=252*Math.cos(angle);p.vy=252*Math.sin(angle);
    if(!step(p))return false;
    if(dist(p,e)<18){e.hp=Math.max(0,e.hp-(s.pet===2?4:3));b.hit=.1;return false}
    return true
   });
   return b.hp<=0?'loss':e.hp<=0?'win':damaged?'hurt':'';
 }
 // Simulation is independent of display refresh rate.
 function advance(b,dt,dx,dy,s){
   const quantum=1/60;
   b.accumulator+=Math.min(.1,dt);
   while(b.accumulator>=quantum-1e-10){
     b.accumulator-=quantum;
     const r=update(b,quantum,dx,dy,s);
     if(r==='win'||r==='loss')return r;
   }
   return ''
 }
 return {maps,spots,spawn,dist,walk,move,path,fight,update,advance,dodge,heal};
})();
if(typeof module!=='undefined')module.exports=World;
