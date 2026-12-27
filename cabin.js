// All art here is drawn on a native pixel grid, both in the room and in the shop.
const Cabin=(()=>{
 const P=typeof module==='undefined'?Pixels:require('./sprites.js');
 const H=typeof module==='undefined'?Life:require('./life.js');
 const hats={
  12:['     rY    ','   oooooo  ','  oYYycYyo ','  orRRrrro ','oyYYYYYYyyo'],
  13:[' oo   oo ','oPRo oPPo','opRRYRRro',' orroorro'],
  14:['    Y    ',' Yooyooy ',' oyYwYYo ',' oYYrYYo ','  ooooo  '],
  15:['   ooo   ','oogGgo  o','ogGgjogGo',' oojjgoo ','   oo    '],
  16:[' ooo ooo ','oRPooopRo','orpRYRpRo',' ooR Roo '],
  17:['   w  w   ',' woYogYoP ','gYwGggGgYo','oggooGgoo ']
 };
 function dress(lines,id){
  const hat=hats[id];if(!hat)return lines;
  const width=Math.max(...lines.map(r=>r.length)),x=Math.floor((width-hat[0].length)/2);
  const rows=[' '.repeat(width),' '.repeat(width),...lines.map(r=>r.padEnd(width))];
  for(let y=0;y<hat.length;y++){
    const a=[...rows[y]];
    for(let k=0;k<hat[y].length;k++)if(hat[y][k]!==' ')a[k+x]=hat[y][k];
    rows[y]=a.join('')
  }
  return rows
 }
 const hero=s=>dress(P.character(s.race,s.cloak),s.placed[6]);
 const pet=s=>dress(P.art[P.pets[s.pet]],s.petHats[s.pet]);
 // Six silhouettes, with unique markings for each entry in the fish journal.
 const shapes=[
 ['       oo','      o22o     o','   ooo113ooo  o1o',' oo221111111oo12o','o21ow13221111122o','o11oo11113331o13o',' owwww33wwwoo o3o','  oooowwooo    o','      oo'],
 ['      oooo','     o2222o  oo','    o111111oo1o','  oo22133111o2o',' o21ow11321111o','o111oo11331112o',' oww11113211o3o','  oowwww331oo3o','    ooooooo  oo','      o33o','       oo'],
 ['       oooo','     oo1211oo','    o21212211o','   o221111121oo o','  o21ow1111111oo2o','  o11oo1133111322o',' oo1wwwwww111o oo','  owwowowowwwo','   owwwwwwwwo','    oowwwwoo','      oooo'],
 ['            oo','         ooo1o    o','    ooooo1111ooo o2o',' ooo222211133111o12o','o11o111133111111112o',' owwwwwwwwww333oo13o','  ooooooooooooo  o3o','        o33o      o','         oo'],
 ['        oo','       o22o     oo','   oooo2111ooo o2o',' oo22133111311o12o','o21ow111113311122o','o11oo111332211112o',' owww11221133oo12o','  oooowwww11o  o13o','     ooo331o    oo3o','        o3o       o','         oo'],
 ['          oo','         o22o','       oo212o','     oo2211o      o','   oo2213111oo   o2o',' oo21ow1211111ooo12o','o1111oo111133111112o',' owww1113111ooo oo3o','   ooww11222o     o','     oo11311o','       oo1111o','         o333o','          ooo']
 ];
 const fish=H.fish.map((f,i)=>{
  const base=shapes[[0,1,2,3,4,0,3,5,2,0,1,4,4,5,0][i]];
  return base.map((r,y)=>r.replace(/[123]/g,(n,x)=>f.palette[(n==='1'&&x>6&&(x*3+y+i)%7===0)?1:n-1]))
 });
 function paintFish(c,id,x,y,scale=1,flip=false){
  if(id<0)return;P.paint(c,fish[id],x,y,scale,flip)
 }
 function space(c){
  function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function box(x,y,w,h,col,border='#402536'){
   r(x+1,y,w-2,h,border);r(x,y+1,w,h-2,border);r(x+1,y+1,w-2,h-2,col)
  }
  function glint(x,y,col='#fff3a6'){r(x-1,y,3,1,col);r(x,y-1,1,3,col);r(x,y,1,1,'#fffbea')}
  function bush(x,y,col,shade){
   r(x-6,y-2,13,5,shade);r(x-4,y-4,8,5,shade);r(x-2,y-6,4,4,col);
   r(x-5,y-3,5,3,col);r(x+2,y-3,4,2,col)
  }
  function panel(x,y,w,h){box(x,y,w,h,'#985338');r(x+2,y+1,w-4,2,'#fac579');r(x+1,y+h-2,w-2,1,'#703738')}
  return {r,box,glint,bush,panel}
 }
 function scene(c,s,time=0){
  const {r,box,glint,bush,panel}=space(c),[table,chair,rug,bed,lamp,wall]=s.placed;
  const t=Math.floor(time*1.8)%2;
  c.imageSmoothingEnabled=false;
  // Cedar cabin. Floor boards and a papered back wall.
  r(0,0,240,112,'#472639');r(3,4,234,62,'#e4a15e');
  for(let x=6;x<236;x+=12){
   r(x,4,1,47,'#d99255');r(x+1,4,1,48,'#edb16c');
   for(let y=10;y<51;y+=12){r(x+5,y,3,1,'#ffe096');r(x+6,y-1,1,3,'#ffd287')}
  }
  panel(1,49,238,15);r(3,54,234,7,'#804333');
  for(let x=6;x<238;x+=10)r(x,54,2,7,'#a75c38');
  for(let y=64;y<112;y+=8){
   const i=(y-64)/8;r(2,y,236,7,i%2?'#cb7845':'#d9864c');r(2,y,236,1,'#f09c56');r(2,y+7,236,1,'#884336');
   for(let j=-1;j<7;j++){
    const x=9+j*42+(i%3)*14;
    if(x>=3&&x<237){r(x,y,1,7,'#934c39');r(x+2,y+2,1,1,'#984235')}
    if(x>=-4&&x<204){r(x+8,y+4,10,1,'#BB653D');r(x+22,y+2,7,1,'#ed9453')}
   }
  }
  for(const x of [1,77,158,231])panel(x,0,8,65);
  panel(1,0,238,7);r(1,7,238,2,'#64333555');
  // View onto the island and open linen curtains.
  panel(89,10,65,38);r(92,13,59,31,'#79ced3');r(92,24,59,9,'#aff0d7');r(92,33,59,11,'#588d62');
  r(115,20,11,3,'#fff5c2');r(117,18,5,3,'#fff5c2');r(135,15,5,5,'#fff1ae');
  for(let x=97;x<152;x+=8)bush(x,32+Math.floor(4*Math.sin(x)),'#8dcc61','#468e63');
  r(104,37,40,7,'#61c2c3');r(114,39,5,1,'#e3faca');r(131,41,8,1,'#e3faca');
  r(120,12,3,34,'#9a583b');r(91,26,60,2,'#9a583b');
  for(let i=0;i<29;i++){
   const w=5+Math.floor(Math.abs(i-19)*.44);
   for(let x of [89,154-w]){r(x,13+i,w,1,'#26605c');r(x+2,13+i,w-4,1,'#3b9582');r(x+2,13+i,2,1,'#88cc9f')}
  }
  panel(86,45,71,5);panel(87,9,69,4);
  for(const x of [88,147])r(x,31,9,3,'#ffbc55');
  // The mounted postcard changes with discoveries in the memory grove.
  panel(16,14,29,23);
  const card=s.wallCard;
  r(19,17,23,17,['#77b7c9','#f58b80','#394975'][card]||'#6ca489');
  if(card===-1)P.paint(c,'sprout',30,30);
  else if(card===0){r(19,26,23,8,'#e49a36');r(32,19,4,4,'#fff4ad');for(let i=20;i<41;i+=3)r(i,24+i%3,1,5,'#fff19f')}
  else if(card===1){r(19,28,23,6,'#38868d');r(26,27,10,2,'#85403a');for(let i=0;i<6;i++)r(30,21+i,i+1,1,'#fff1c9')}
  else {for(let i=0;i<22;i++)r(i+19,20+3*Math.sin(i*.32),1,5,'#47cfa9');glint(32,27);glint(22,18)}
  // A fish tank comes with the house.
  panel(14,61,55,15);panel(12,59,59,5);
  for(const x of [17,42]){panel(x,64,24,10);r(x+10,67,4,2,'#ffd36e')}
  box(16,39,51,21,'#186578');r(18,41,47,15,'#3d9fa5');r(18,41,47,2,'#92e4c3');
  for(let x=18;x<63;x+=4)r(x,56-(x%3),4,2+x%3,'#ebb56c');
  for(let x of [21,25,58,61]){r(x,49+x%4,1,7,'#19565e');r(x-1,48+x%4,3,4,'#7ed073')}
  for(let k=0;k<4;k++)r(21+k*12,43+(k*5+12-Math.floor(time*4)%12)%12,1,1,'#e5ffed');
  paintFish(c,s.displayFish,41+10*Math.sin(time),55-t,1,Math.cos(time)>0);
  r(17,39,49,2,'#372b38');r(18,42,2,12,'#edffdd88');
  // Keepsakes from the garden live in dedicated spots, independent of the shop.
  if(s.tales[0]){P.paint(c,'shroom',99,45);glint(95,36+t)}
  if(s.tales[1]){box(139,36,10,8,'#96e2f0');glint(144,40);r(139,44,10,2,'#824138')}
  if(s.tales[2]){r(61,5,1,13,'#704334');P.paint(c,'star',61,25+t);glint(55,22-t)}
  if(s.deep.finale){
   if(s.deep.reply===0){P.paint(c,'berry',110,45);glint(114,32+t,'#93fff9')}
   else for(const x of [108,115]){box(x-2,38,5,7,'#9bfff4');glint(x,37+t,'#b5edff')}
  }
  if(wall>=0){
   panel(174,34,48,5);
   if(wall===10){
    for(let i=0;i<9;i++){
     const h=9+i%4*2;box(176+i*4,34-h,5,h,['#329586','#cb5140','#e49d44','#66416a'][i%4]);r(177+i*4,29,3,1,'#ffe4a2')
    }
   }else for(let x of [183,198,212]){
    box(x-4,27,9,7,'#e2764c');bush(x,25,'#9ecb59','#276957');
    for(let j=0;j<4;j++)r(x+4+j%2,29+j*3,3,4,'#3a8151');glint(x,23)
   }
  }
  if(rug>=0){
   const color=rug===4?'#297e77':'#994563';
   box(59,77,125,28,color);r(61,79,121,24,'#ffe1a2');r(63,81,117,20,color);
   for(let i=79;i<104;i+=3){r(56,i,3,1,'#ffe5ab');r(184,i,3,1,'#ffe5ab')}
   for(let i=67;i<181;i+=11){glint(i,84);glint(i,98)}
  }
  if(chair>=0){
   box(72,64,25,25,'#713934');box(74,65,21,15,chair===2?'#cd7c40':'#c64259');
   for(const x of [74,91])panel(x,84,4,10);
   box(71,79,27,8,chair===2?'#f3b259':'#f67e82');r(73,80,23,2,'#ffcf8c');
   if(chair===3)P.paint(c,'heart',84,77);else for(let x of [78,84,90])r(x,68,2,9,'#8c4732')
  }
  if(lamp>=0){
   r(207,51,5,28,'#66363b');box(200,76,20,5,'#925139');
   box(202,50,15,11,'#ffce64');r(204,53,11,6,'#fff6b7');
   if(lamp===8){box(196,45,27,10,'#cd3e3a');box(201,42,17,6,'#f35a43');for(let i=0;i<3;i++)r(200+i*8,49-i%2*4,3,3,'#ffe8a4')}
   else {bush(209,49,'#7ba849','#29645c');glint(199,56+t);glint(220,47-t);glint(218,60+t)}
  }
  if(bed>=0){box(150,84,38,15,bed===6?'#b26639':'#8397c6');box(152,83,34,11,bed===6?'#f7c55f':'#eef1ec');r(157,87,24,4,bed===6?'#d99248':'#b5d8eb')}
  r(159,89,21,3,'#422b3a66');P.paint(c,pet(s),169,91-t,2);
  r(108,84,25,3,'#422b3a66');P.paint(c,hero(s),121,86-t,2);
  if(table>=0){
   for(const x of [101,138])panel(x,90,5,10);
   box(97,83,50,11,table===0?'#b56834':'#397488');r(99,84,46,6,table===0?'#f3b666':'#85d5ca');r(100,84,44,1,'#ffebc2');
   box(107,79,6,7,'#faf4cf');r(113,80,2,4,'#fff1ba');r(129,85,12,2,'#fff7db');P.paint(c,'berry',135,86)
  }
  for(let i=0;i<2;i++)glint(51+i*10,24+4*i+t,'#fff6a5');
 }
 return {hero,pet,fish,paintFish,scene}
})();
if(typeof module!=='undefined')module.exports=Cabin;
