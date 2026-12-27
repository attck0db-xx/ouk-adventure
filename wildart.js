// Small, original sprite sheets and hand-drawn pixel scenery. The static ground is cached.
const WildArt=(()=>{
 const P=Pixels,F=Frontier;
 const sheet={
 logs:'   ooo/  oknno/ oomnyo /okmkoo oo/omnkmoomno/ ooomnykno/   okmnnyo/    ooooo',
 ore:'     oo/   ooWBo/  olWBBoo/ odliBoWo/odlBoiloBo/ oBllBddo/  oooooo',
 fern:'     ooo/  ooogGo/ ogGGgo/  oojo oo/ oo joGGo/ogGoGggo/ oogojo/   ojo',
 kelp:' o  o   o/owooto oio/ouooio oto/oto ouoio/ oiootoio/  otoiuo/   ouuo/   ooo',
 pear:'    oo oo/   okoGgo/   owWo/  oWwWBo/ oWwwwWBo/owwwwwWBo/owwWWWBo/ oooooo',
 gem:'    ooo/   owVvo/  owPVvvo/ oPPVVvvo/ oVVvvvo/  ovvdo/   ooo',
 milk:'   oooo/  oRRRRo/   oWWo/  owwWWo/ owwwwwWo/ oRRRRRRo/ owwwwwWo/  oooooo',
 honey:'  oooooo/  omnmmo/   oYYo/  owYYyo/ owYYYybo/ owwYYybo/ oybbyabo/  oooooo',
 orb:'  ooooo/ oGwwGgo/oGGGGgGgo/oggoooggo/oooyYyooo/owwooowno/ owwwwno/  ooooo',
 pot:'   o   o/  ow  ow/  o o  o/    oo/ oooYYooo/omnnnnnnmo/oodddlddoo/ odlllodo/  oddddo/   oooo',
 nut:'     oo/   ooggo/  omnnnooo/ omnnmmmkko/omnnmmmmmmko/oooooooooooo/onwwoowwoono/onnwowwwowno/ onwpwwpwnno/  omnnnnmmo/  oo oo oo',
 owl:'oo       oo/ogo ooo ogo/oGGGgGgGGGo/ogGwwgwwGgo/ogwowYwowgo/ojwwwYwwwjo/ojggwwwggjo/ oggwwwggo/  ogGGGgo/  oYo oYo',
 snail:'   oo     oo/  oPPo   oYYo/  oPPo   oYYo/   oPo oooYo/  ooPoooVVvo/ oPwwPWoVwVvo/ oPowoPoVvPvo/ oPPwwPovVVvo/  oPPPPPPooo/   ooooooo',
 auk:'    ooooo/  ooBWWWBo/  oBWWBBBBo/  oBwwwwBBo/  owoYYowBo/  orRRRRRRo/ oBroowwoRBo/ oBrowwwwRBo/  oBwwwwwBo/   oBBBBBo/   oYYoYYo',
 seal:'      ooo/   ooowwWoo/  owwwWwwwWo/ owwwwwwwwWWo/ owowwwwwowWo/owwppowwoppWWo/oWwwwwwwwwwWWo/ oWWwwwwwwwWo/ oWoooWWoooWo/ oo   oo   oo',
 moth:'  o      o/   oo  oo/ oo ovoo oo/oWPooYYooPWo/oVPPooooPPVo/ovPwoYyowPvo/ oVPoYYoPVo/  oooYyooo/  oWoYYoWo/   ooYYoo/    ooo',
 drake:' o       o/ oYo   oYo/ oBYoooYBo/ oBWWWWBBo   o/owWYWYWWBBo oYo/oWowwowoWBo oYo/oWPwwwPPWBo oBo/ oBBwYYwBo ooBo/ ooBwwwwBBBWBo/  oBWwwWBBoo/   oo  oo',
 imp:'  o     o/ oRo   oRo/ orRoooRro/ orRRRRRro/orRoooooRro/oRaYoooYaRo/oraoooooaro/ orRwwwRro/  orrRrro/ oo  o  oo',
 tree:'       oo/     ooGGo/   ooGGwGgo/  ogGgGGgggo/   oggggjjo/ ooGGggggggoo/ogGGgGGggggggo/ojgggggggggjjo/ ojggjjgjjjjo/   oojkkjoo/     omno/    ookkoo',
 tent:'      oo/     oRRo/   ooRwRRo/  oRRwwRwRo/ oRRwwRRwwRo/orRwwRRwwRRro/oooooooyooooo/ okwwwwwwwko/ okowyoyowko/ omnnnnnnnmo/ ookokkkokoo',
 letter:'oooooooooooo/owwwwwwwwwwo/onwwwwwwwwno/ownwwwwwwnwo/owwnoRRonwwo/owwworRowwwo/ownwwwwwwnwo/onwwwwwwwwno/oooooooooooo'
 };
 for(const [k,v] of Object.entries(sheet))P.art[k]=v.split('/');
 const tint=(name,map)=>P.art[name].map(r=>[...r].map(c=>map[c]||c).join(''));
 P.art.orb2=tint('orb',{G:'W',g:'B'});P.art.orb3=tint('orb',{G:'P',g:'v'});
 [{},{r:'k',R:'b'},{r:'t',R:'u'},{r:'B',R:'W'},{r:'v',R:'V'},{r:'d',R:'l'}].forEach((color,i)=>P.art['imp'+i]=tint('imp',color));
 const palettes=[
  ['#83ae58','#9fc55b','#497b4c','#ffe9a2','#9d713f','#1d5251','#254f34','#50894a','#87b344','#c3dd64','#4b9987','#85d6b1','#e7b458'],
  ['#335081','#3e6e93','#27385d','#91f3ef','#784c98','#19204a','#202049','#584596','#af70cd','#ebaeff','#183e75','#56b8c8','#8addf5'],
  ['#b9dfea','#e5f3ed','#8cbccf','#ffffd1','#949ab2','#536399','#274265','#42778a','#8cc8d4','#ecffff','#497aa0','#a3ffff','#fa9f76']
 ];
 const T=26,cache=[];
 const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
 function ellipse(c,x,y,w,h,color){
  for(let i=-h;i<=h;i++){
   const n=Math.round(w*Math.sqrt(1-i*i/(h*h)));
   rect(c,x-n,y+i,n*2+1,1,color)
  }
 }
 function tree(c,x,y,k,a=1){
  const p=palettes[k],r=(i,j,w,h,col)=>rect(c,x+i,y+j,w,h,col);
  ellipse(c,x,y,15,5,'#14244355');r(-5,-22,11,22,'#352835');r(-3,-19,7,18,'#794333');r(1,-16,2,14,'#b67843');
  if(k===1){
   r(-3,-19,7,18,'#9792d4');r(1,-16,2,14,'#fff6e4');
   ellipse(c,x,y-19,17,6,p[6]);ellipse(c,x,y-21,16,5,'#ec9bdc');ellipse(c,x,y-25,15,9,p[7]);
   ellipse(c,x,y-27,14,8,p[8]);ellipse(c,x-4,y-29,7,4,p[9]);
   r(-7,-32,5,3,'#fffad8');r(3,-28,4,4,'#ffdef4');r(6,-22,2,2,'#ffe7ee');return
  }
  for(const [dx,dy,w] of [[-7,-18,10],[7,-19,11],[1,-28,12],[-4,-25,9]]){
   ellipse(c,x+dx,y+dy,w,w-1,p[6]);ellipse(c,x+dx,y+dy-2,w-1,w-2,p[7]);
   ellipse(c,x+dx-1,y+dy-4,w-3,w-4,p[8]);ellipse(c,x+dx-3,y+dy-6,w-5,w-6,p[9])
  }
  if(k===2){r(-11,-25,22,3,'#f8ffff');r(-6,-35,9,4,'#f8ffff')}
  else if(a){r(-12,-24,3,3,'#ffb14a');r(6,-19,3,3,'#ff8739')}
 }
 function ground(k){
  if(cache[k])return cache[k];
  const canvas=document.createElement('canvas');canvas.width=F.cols*T;canvas.height=F.rows*T;
  const c=canvas.getContext('2d'),p=palettes[k],m=F.maps[k];
  let seed=7929+47*k;
  function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  for(let j=0;j<F.size;j++){
   const a=F.x(j)*T,b=F.y(j)*T,t=m.cells[j],wet=t==='~'||t==='=';
   rect(c,a,b,T,T,wet?p[10]:p[0]);
   if(!wet){
    for(let l=0;l<4;l++)ellipse(c,a+rand(T),b+rand(T),4+rand(11),3+rand(5),p[1]+'65');
    for(let l=0;l<22;l++){
     const u=a+rand(25),v=b+rand(25);
     rect(c,u,v,rand(3)+1,1,l%3?p[1]:p[2]+'80');
     if(l<3){rect(c,u,v-1,1,2,p[2]);rect(c,u+2,v-2,1,2,p[2])}
    }
    if(rand(4)===0){
     for(let q=0;q<3;q++){
      const u=a+rand(15),v=b+rand(17);
      rect(c,u,v+1,2,3,p[2]);rect(c,u-1,v,4,2,q%2?p[3]:p[12]);rect(c,u,v-1,2,2,'#ffffe9')
     }
    }
   }else{
    for(let l=0;l<10;l++)rect(c,a+rand(21),b+rand(25),4+rand(4),1,p[11]+'95');
    for(const d of [-1,1])if(!['~','='].includes(m.cells[j+d])){
     const u=a+(d===-1?0:22);rect(c,u,b,4,T,p[5]);rect(c,u+1,b,2,T,p[4])
    }
    if(t==='='){
     rect(c,a,b,T,T,'#4b3544');
     for(let l=0;l<5;l++){rect(c,a+1+l*5,b+2,4,22,'#c98956');rect(c,a+1+l*5,b+3,1,19,'#ffce7b')}
     for(const l of [0,23])rect(c,a,b+l,T,2,'#f7bf69')
    }
   }
  }
  for(let j=0;j<F.size;j++){
   const a=F.x(j)*T+13,b=F.y(j)*T+22;
   if(m.cells[j]==='#')tree(c,a,b,k,0);
   if(j===F.origin)P.paint(c,'tent',a,b,2)
  }
  cache[k]=canvas;return canvas
 }
 const icon=(n,k)=>({tree:'tree',herb:F.icons[2+k],ore:'ore',spring:'drop',pet:F.pals[n.kind]?.[1],foe:'imp'+n.kind,lamp:'letter'})[n.type];
 const kind=(n,k)=>({tree:'伐木',herb:F.herbs[k],ore:'采铁矿',spring:'回响泉',pet:F.pals[n.kind]?.[0],foe:F.minions[n.kind],lamp:'雪邮筒'})[n.type];
 function cam(pos){
  return [F.x(pos)*T+13-240,F.y(pos)*T+13-118]
 }
 const mark={tree:'#a7e762',ore:'#80c6ff',herb:'#f4e876',pet:'#ff9ecb',foe:'#ff6969',spring:'#55ffe4',lamp:'#fff0ad'};
 function minimap(c,f,k,X,Y,z){
  const m=F.maps[k],seen=f.seen[k];
  rect(c,X-3,Y-3,z*F.cols+6,z*F.rows+6,'#1c2132');
  rect(c,X-2,Y-2,z*F.cols+4,z*F.rows+4,'#eac676');
  rect(c,X-1,Y-1,z*F.cols+2,z*F.rows+2,'#18253b');
  for(let j=0;j<F.size;j++){
   if(seen[j]!=='1')continue;
   const a=F.x(j)*z+X,b=F.y(j)*z+Y,n=m.byPos.get(j);
   rect(c,a,b,z,z,({'.':'#688e72','#':'#355863','~':'#3e7da6','=':'#bb9151'})[m.cells[j]]);
   if(n&&F.available(f,k,n)&&z>3)P.paint(c,icon(n,k),a+z/2,b+z);
   else if(n&&F.available(f,k,n))rect(c,a,b,z,z,mark[n.type])
  }
  if(f.floor===k){
   const a=F.x(f.pos)*z+X,b=F.y(f.pos)*z+Y;
   rect(c,a-1,b-1,z+2,z+2,'#282133');rect(c,a,b,z,z,'#fffad9');
   if(z>4)P.paint(c,'fox',a+z/2,b+z)
  }
 }
 function scene(c,s,t,motion){
  const f=s.camp,k=f.floor,m=F.maps[k],p=palettes[k],seen=f.seen[k];
  const [u,v]=cam(f.pos),dx=Math.round(motion.dx),dy=Math.round(motion.dy);
  const left=u+dx,top=v+dy,actorX=240,actorY=118;
  rect(c,0,0,480,236,p[5]);c.drawImage(ground(k),-left,-top);
  const stamp=(name,a,b,z=2,flip=false)=>P.paint(c,name,Math.round(a),Math.round(b),z,flip);
  for(const n of m.nodes){
   const a=F.x(n.p)*T+13-left,b=F.y(n.p)*T+21-top;
   if(a<-22||a>502||b<-4||b>280||seen[n.p]!=='1')continue;
   if(!F.available(f,k,n)){
    if(n.type==='lamp')stamp('bell',a,b);
    else if(n.type==='tree'){rect(c,a-5,b-5,10,6,'#754631');ellipse(c,a,b-5,5,2,'#dda351')}
    continue
   }
   const hop=Math.round(1.8*Math.sin(3*t+n.id));
   ellipse(c,a,b,11,3,'#19263770');
   if(n.type==='tree')tree(c,a,b,k);
   else if(n.type==='lamp'){
    rect(c,a-3,b-20,6,19,'#653545');rect(c,a-12,b-25,24,17,'#9e3b40');stamp('letter',a,b-11);stamp('star',a,b-26+hop,1)
   }else stamp(icon(n,k),a,b+(['pet','foe','spring'].includes(n.type)?hop:0));
   if(n.type==='foe'||n.type==='pet'){
    const col=n.type==='foe'?'#ff5b58':'#ffaaeb';
    rect(c,a-3,b-30+hop,7,6,'#302238');rect(c,a-2,b-29+hop,5,4,col);
    if(n.type==='foe')rect(c,a,b-29+hop,1,3,'#fff1af')
   }else if(n.type!=='lamp'){
    const yy=b-(n.type==='tree'?38:20)+hop;rect(c,a+7,yy,7,1,'#fff6a8');rect(c,a+10,yy-3,1,7,'#fff6a8')
   }
  }
  for(let j=-1;j<=F.rows;j++)for(let i=-1;i<=F.cols;i++){
   const a=i*T-left,b=j*T-top;
   if(i<0||j<0||i>=F.cols||j>=F.rows||a<-26||a>480||b<-26||b>236)continue;
   const id=F.at(i,j),dist=Math.hypot(i-F.x(f.pos),j-F.y(f.pos));
   if(seen[id]!=='1'){
    rect(c,a,b,T,T,p[5]);
    for(let z=0;z<4;z++)ellipse(c,a+6+z%2*12,b+7+Math.floor(z/2)*12,9,8,p[6]+'66');
    if((id*13)%7<2)rect(c,a+11,b+13,3,1,p[9]+'55')
   }else{
    if(dist>5)rect(c,a,b,T,T,'#0a18367a');
    if(m.cells[id]==='~')rect(c,a+7+Math.sin(t+id)*6,b+12+Math.sin(t*2+id)*4,7,1,'#b8fff9')
   }
  }
  for(const i of motion.path)if(seen[i]==='1')rect(c,F.x(i)*T+12-left,F.y(i)*T+12-top,4,4,'#ffec9b');
  const flip=motion.flip,hop=dx||dy?Math.round(Math.sin(t*32)*2):0;
  ellipse(c,actorX,actorY+9,12,3,'#17243477');
  stamp(Cabin.pet(s),actorX+(flip?26:-26),actorY+8+Math.round(Math.sin(t*4)),1,flip);
  if(f.mate>=0)stamp(F.pals[f.mate][1],actorX+(flip?39:-39),actorY-2+Math.round(Math.sin(t*4)),1,flip);
  stamp(Cabin.hero(s),actorX,actorY+9+hop,2,flip);
  for(let i=0;i<52;i++){
   const a=(i*137+Math.sin(i+t*.6)*7+480)%480,b=(i*113+t*(k===2?12:3))%236;
   rect(c,a,b,i%3?1:2,i%3?1:2,i%2?p[9]:'#ffefa2')
  }
  minimap(c,f,k,386,8,2)
 }
 function vignette(c,s,kind,t=0,guest=0,food='pot'){
  const f=s.camp,w=272,h=80;
  const box=(a,b,u,v,col)=>rect(c,a,b,u,v,col);
  const put=(id,a,b,z=2,flip=false)=>P.paint(c,id,a,b,z,flip);
  const bob=Math.round(Math.sin(t*3));
  const stars=(winter=false)=>{
   for(let i=0;i<6;i++)box(0,i*14,w,14,['#1b2144','#273061','#3c548a','#6869a7','#a27ca2','#ebad90'][i]);
   for(let i=0;i<42;i++){
    const u=(i*67.45)%272,v=(i*13.2+(winter?t*7:0))%72;
    box(u,v,1+i%2,1+i%2,i%2?'#fff5cb':'#a5ddd9')
   }
   ellipse(c,211,22,13,13,'#ffe9a4');ellipse(c,206,18,12,12,'#354678')
  };
  if(kind==='dinner'||kind==='home'){
   box(0,0,w,h,'#67363d');
   for(let i=0;i<9;i++){
    box(0,i*9,w,8,i%2?'#975043':'#a75f48');
    box((i*37)%155,i*9,2,8,'#784332')
   }
   for(let a of [7,193]){
    box(a,5,70,45,'#422837');box(a+3,8,64,39,'#335488');
    for(let i=0;i<12;i++)box(a+6+i*17%56,11+(i*7)%31,2,2,'#bee6fb');
    for(let i=0;i<3;i++){
     box(a+6+i*22,8,3,39,'#814141');box(a+6+i*22,9,1,37,'#e39958')
    }
    box(a,26,69,3,'#bd7745');box(a-3,47,76,4,'#d7854a');
    for(let i=0;i<6;i++){
     box(a-1+i*12,2,12,10,i%2?'#e65045':'#ffda96');ellipse(c,a+5+i*12,11,5,3,i%2?'#e65045':'#ffda96')
    }
   }
   for(let a of [84,177]){
    box(a,0,2,16,'#3d2931');ellipse(c,a+1,18,11,10,'#fdab5145');ellipse(c,a+1,18,6,7,'#f79a35');
    ellipse(c,a+1,18,4,5,'#ffe494')
   }
   box(102,10,58,22,'#5b3832');box(104,12,54,18,'#2d5245');
   for(let i=0;i<f.builds[0];i++)put('star',131+(i-(f.builds[0]-1)/2)*12,26,1);
   put(Cabin.hero(s),128,63+bob,2);put(Cabin.pet(s),99,59,1);
   if(kind==='dinner')put(guest>=0?F.guests[guest][1]:'drake',51,59+bob,3);
   else put('drake',51,59+bob,3);
   put(f.mate>=0?F.pals[f.mate][1]:'duck',221,59-bob);
   box(0,56,w,24,'#562e36');box(0,58,w,14,'#ffbd72');box(0,64,w,7,'#e99653');box(0,73,w,3,'#b15a3d');
   for(let a of [40,117,207]){ellipse(c,a+6,63,15,4,'#a85643');ellipse(c,a+6,62,13,3,'#fff4cf')}
   put(food,46,63,1);put('pot',122,64,2);put('berry',213,63,1);
   for(let i=0;i<3;i++)box(117+i*5+Math.sin(t*3+i)*1.5,37-(i*4+t*7)%8,2,4,'#fff5caa8');
   if(kind==='home')put('heart',72,34-bob,1);
   return
  }
  const winter=['snow','ending','mail','lamp'].includes(kind),k=winter?2:kind==='tide'?1:0;
  stars(winter);const p=palettes[k];
  for(let i=0;i<12;i++)ellipse(c,i*25,66+Math.sin(i)*4,28,17,p[6]);
  box(0,59,w,22,p[0]);
  for(let i=0;i<58;i++)box(i*47%270,61+i*7%19,4,1,p[1]);
  for(const [u,v] of [[5,56],[23,64],[245,58],[266,68],[40,54],[228,52]])tree(c,u,v,k);
  put(Cabin.hero(s),89,69+bob,2);put(Cabin.pet(s),64,69);
  if(kind==='duel'){put('imp'+guest,187,65-bob,3,true);put('sword',115,61,2);return}
  if(kind==='night'){put('home',157,66,4);put('star',137,21+bob,1);return}
  if(kind==='start'){put('otter',175,67-bob,2);put('letter',151,59+bob,2);put('berry',198,68);return}
  if(kind==='bell'){put('bell',172,51+bob,3);put('shell',151,69);return}
  if(kind==='tide'){put('ray',183,49+bob);put('berry',123,25+bob);put('star',148,17,1);return}
  if(kind==='wild'){put(F.pals[guest][1],177,66-bob,3);put('heart',155,36+bob,1);return}
  if(kind==='event'){put(['honey','orb2','gem'][guest],177,64-bob,3);put('book',126,69);return}
  put('drake',178,67-bob,3);
  for(let i=0;i<3;i++)put(f.marks[i]?'star':'letter',126+18*i,23+(i===1?-7:0)+bob,1);
  put(kind==='ending'?'pot':'pear',131,68,2)
 }
 return {scene,vignette,icon,kind,minimap,T}
})();
