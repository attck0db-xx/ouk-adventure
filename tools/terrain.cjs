// Development-only pixel tile painter. Run from project root with @napi-rs/canvas.
const {createCanvas}=require('@napi-rs/canvas'), fs=require('node:fs');
let canvas,c,seed;
function begin(s){canvas=createCanvas(480,236);c=canvas.getContext('2d');seed=s;}
function save(n){fs.writeFileSync('art/'+n+'.png',canvas.toBuffer('image/png'))}
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
const n=a=>Math.floor(rand()*a),pick=a=>a[n(a.length)];
function r(x,y,w,h,f){c.fillStyle='#'+f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function e(x,y,a,b,f){for(let i=-b;i<=b;i++){let d=Math.round(a*Math.sqrt(1-(i/b)**2));r(x-d,y+i,d*2+1,1,f)}}
function line(x,y,x2,y2,w,f){
 const m=Math.max(Math.abs(x-x2),Math.abs(y-y2));
 for(let i=0;i<=m;i++)r(x+i*(x2-x)/m,y+i*(y2-y)/m,w,w,f)
}
const lime=['254e45','307356','529a4b','88bd4d','c5dd67','e3ec89'];
const pine=['223e40','285745','31754c','539849','94c350','bfd965'];
const pink=['603e58','9c5360','ce6266','ee9080','ffc4a0','ffefd1'];
const dark=['111d38','142546','1b395b','235775','308697','53c3b1'];
const aqua=['101c37','1d3450','1e4b65','236a79','39998b','70ccb0'];
const twigs=['693523','944929','ba6b39','dd9655','ffca78'];
function leaves(x,y,b,p){
 e(x,y,b,Math.ceil(b*.76),p[0]);
 for(let i=0;i<9;i++){
  let t=i*.7,l=x+Math.cos(t)*b*.66,h=y+Math.sin(t)*b*.55;
  e(l,h,Math.ceil(b*.47),Math.ceil(b*.4),p[0]);
 }
 for(let i=0;i<9;i++){
  let t=i*.7,l=x+Math.cos(t)*b*.66,h=y+Math.sin(t)*b*.55;
  e(l,h,Math.ceil(b*.44)-1,Math.ceil(b*.4)-1,p[1]);
 }
 for(let k=2;k<5;k++){
   let rad=b*(1.18-.17*k);
   e(x-1,y-b*.19*(k-2),Math.ceil(rad),Math.ceil(rad*.74),p[k]);
   for(let i=0;i<b*1.3;i++){
    let a=rand()*6.28, u=rand()*rad;
    e(x-1+Math.cos(a)*u,y-b*.19*(k-2)+Math.sin(a)*u*.76,1+n(4),1+n(3),p[k])
   }
 }
 for(let i=0;i<b*1.5;i++){
   let h=x+n(b*1.6)-b*.8,l=y+n(b)-b*.79;
   let f=p[pick([2,3,4,4,5,5])];r(h,l,n(3)+1,2,f);r(h+2,l-1,2,1,f)
 }
}
function tree(x,y,size,p,z=false){
 const d=z?'12273e':'55924a';
 e(x,y,size,6,d);
 const a=z?['101b32','162b44','233f57','386079']:['423236','704029','935734','c48245'];
 for(const k of [-1,1]){line(x,y-17,x+k*10,y-3,4,a[0]);line(x+1,y-13,x+k*8,y-3,3,a[1])}
 r(x-6,y-30,13,30,a[0]);r(x-4,y-30,9,29,a[1]);r(x-3,y-15,3,13,a[2]);r(x-3,y-9,1,5,a[3]);
 leaves(x,y-size-7,size,p);
 leaves(x+size*.52,y-size+1,Math.ceil(size*.49),p);
 leaves(x-size*.54,y-size,Math.ceil(size*.49),p);
 leaves(x-2,y-size*1.55,Math.ceil(size*.73),p)
}
function lawn(z){
 r(0,0,480,236,z?'235368':'91bd54');
 const colors=z?['21465d','234d63','296372','2b6973']:['84b355','89bd54','a5cc5f','aed164'];
 for(let j=0;j<2200;j++)e(n(480),n(236),n(11)+1,n(5)+1,pick(colors));
 for(let j=0;j<2700;j++){
  let x=n(480),y=n(236),f=pick(z?['387f7c','3b8e81','173955','316377']:['c8de6a','cee574','71a74e','649548']);
  r(x,y,1+n(4),1,f);
  if(rand()<.4){r(x+1,y-1,1,2,f);r(x+3,y-2,1,2,f)}
 }
}
function road(points,width,z=false){
 for(let k=1;k<points.length;k++){
  let [x,y]=points[k-1],[u,v]=points[k],dist=Math.hypot(u-x,v-y);
  for(let i=0;i<=dist;i++){
   let j=x+(u-x)*i/dist,h=y+(v-y)*i/dist;
   e(j,h,width+n(3),Math.ceil(width*.76)+n(3),z?'408184':'e9c67d')
  }
  for(let i=0;i<dist;i++){
   let t=rand(), j=x+(u-x)*t+n(width*2)-width,h=y+(v-y)*t+n(width*1.5)-width*.75;
   r(j,h,n(4)+1,n(2)+1,pick(z?['36707a','528e90','63a399']:['d6ab69','f7db92','fce5a4']))
  }
 }
}
function river(){
 const bank=y=>395+Math.round(11*Math.sin(y/26)+Math.cos(y/7)*2);
 for(let i=0;i<236;i++){
  let j=bank(i),w=30+Math.round(Math.sin(i/10)*4);
  r(j-w-6,i,2*w+12,1,'608e45');r(j-w-4,i,2*w+8,1,'975445');
  r(j-w-2,i,2*w+4,1,'ce9157');r(j-w,i,2*w,1,'69d7c0');r(j-w+3,i,2*w-6,1,'35bcb7');r(j-w+7,i,2*w-14,1,'299eaf');
  for(let a=0;a<3;a++){r(j+n(2*w-10)-w+3,i,1+n(6),1,pick(['58d7c4','8ce6cf','2d8ba5','2eb7b8']))}
 }
 for(let i=0;i<14;i++){
  let x=bank(i*17)+n(32)-16,y=i*17;
  e(x,y,5,3,'1d808d');e(x,y-1,4,2,'85be50');r(x-2,y-2,3,1,'dce666')
  if(i%2===0){e(x+1,y-3,2,2,'fffce4');r(x+1,y-4,1,1,'ff8567')}
 }
 for(let x=380;x<418;x+=2){
  let y=n(6)+37;r(x,0,2,y,'84e3df');r(x,0,1,y-5,pick(['d2fcf1','5ac9d6','ffffff']));e(x,y,4,3,'d4ffff')
 }
}
function fence(x,y,count){
 for(let yy of [y-11,y-5]){r(x,yy,18*count,5,'774637');r(x,yy+1,18*count,2,'e69c53');r(x,yy,18*count,1,'ffd682')}
 for(let i=0;i<=count;i++){
  r(x+i*18-2,y-16,6,19,'633e32');r(x+i*18-1,y-15,4,16,'b87042');
  r(x+i*18-1,y-14,2,15,'e8a65b');r(x+i*18-1,y-16,4,2,'ffe298')
 }
}
function wood(x,y,w,h){
 r(x-2,y-2,w+4,h+4,'533536');
 for(let i=0;i<w;i+=8){
  r(x+i,y,7,h,'a05a38');r(x+i,y,6,h-2,'d88749');r(x+i,y,2,h-2,'ecaa5d');
  r(x+i+2,y+2,2,2,'724331');r(x+i+2,y+h-6,2,2,'724331')
 }
}
function windowPane(x,y,w,h){
 r(x-3,y-3,w+6,h+6,'59382e');r(x-1,y-1,w+2,h+2,'af673d');r(x,y,w,h,'f8923d');
 r(x,y+4,w,h-4,'ffce5f');r(x+1,y+h/2,w-2,h/2-1,'ffeaa3');
 r(x-2,y+h*.51,w+4,2,'874637');r(x+w/2-1,y,2,h,'874637');
 r(x-4,y+h+2,w+8,3,'f0a45a')
}
function cottage(x,y){
 e(x,y,64,9,'568c48');
 y-=5;
 r(x-50,y-43,101,44,'54342f');r(x-47,y-38,94,36,'ffe1a4');
 for(let i=0;i<5;i++)r(x-46,y-7-i*6,93,1,'edbe78')
 for(let i of [-46,43,-15,12]){
  r(x+i,y-35,5,36,'653735');r(x+i+1,y-34,2,32,'b56a3d')
 }
 for(let i of [-36,22])windowPane(x+i,y-24,14,16);
 r(x+24,y-74,13,29,'733e36');r(x+26,y-72,9,22,'dc7a4e');r(x+22,y-76,17,6,'623b39');r(x+23,y-75,15,3,'eead73');
 for(let k=0;k<7;k++){
   let l=x-41-3*k,t=y-69+k*5,w=82+6*k;
   r(l-2,t-2,w+5,10,'692f31');
   for(let h=0;h<w;h+=9){
    r(l+h,t,8,6,pick(['d84431','e55832','ee6736','e45532']));r(l+h,t,6,2,'ff9451');r(l+h,t+5,8,2,'ac3630')
   }
 }
 r(x-61,y-32,123,4,'72362b');r(x-61,y-33,123,2,'ffb056');
 for(let i=-28;i<0;i++){
  let w=i*.94+31;r(x-w,y-28+i,w*2,1,'643130');r(x-w+3,y-28+i,w*2-6,1,'fac178')
 }
 line(x-29,y-29,x,y-59,4,'6b3430');line(x+28,y-29,x,y-59,4,'6b3430');
 line(x-29,y-32,x,y-61,3,'ffb557');line(x+28,y-32,x,y-61,3,'ffb557');
 e(x,y-39,8,8,'80422f');e(x,y-39,6,6,'ebb248');e(x,y-39,4,4,'764532');
 for(let k=-1;k<=1;k+=2){r(x+k*11,y-28,4,29,'713f27')}
 r(x-10,y-24,22,24,'613329');e(x,y-23,10,7,'583027');
 for(let k=-8;k<=8;k+=4)r(x+k,y-23,3,22,'914029');
 windowPane(x-4,y-21,8,7);r(x+6,y-8,3,3,'ffd057');
 for(let k=0;k<3;k++){r(x-14-k*3,y+k*3,30+k*6,4,'884637');r(x-14-k*3,y+k*3,30+k*6,2,'eaa558')}
 for(const side of [-1,1])for(let i=0;i<3;i++)leaves(x+side*(37+i*9),y+2,8,i===1?pink:lime)
}
function flowers(x,y){
 let f=pick(['fff6be','fffceb','ffa074','f88477']);r(x,y,1,4,'477c40');r(x-1,y+2,3,1,'518e42');
 r(x-2,y-1,5,2,f);r(x-1,y-2,2,4,f);r(x,y,1,1,'ec8828')
}
function arch(x,y){
 r(x-22,y-32,44,35,'152945');e(x,y-31,21,18,'1a3145');
 for(let i=0;i<7;i++){r(x-18,y-23+i*4,36,3,'41667a');r(x-17,y-23+i*4,34,1,'799492')}
 for(let j=0;j<13;j++){
   let t=j/12*Math.PI,l=x+Math.cos(t)*24-6,h=y-28-Math.sin(t)*22;
   r(l,h,14,12,'31394b');r(l+2,h+1,10,9,'869477');r(l+2,h+1,10,2,'ccd090')
 }
 for(const i of [-29,18]){
  for(let z=0;z<4;z++) {
   let l=x+i,h=y-22+z*7;r(l-1,h-1,14,8,'394353');r(l,h,12,6,'97a480');r(l+1,h,11,1,'e1d499')
  }
  leaves(x+i+3,y-31,9,pine)
 }
}
function home(){
 begin(91);lawn(false);
 for(let i=0;i<300;i++)flowers(n(480),n(236))
 road([[89,89],[132,113],[233,111],[302,98],[370,109],[467,107]],16)
 road([[264,110],[305,65]],11);road([[323,110],[329,177],[363,177]],9)
 road([[132,119],[130,174],[143,218],[250,227],[305,212],[320,136]],8)
 river();
 for(let i=0;i<17;i++)if(i!==13)tree(i*30,23+n(13),20+n(11),pick([lime,pine,pink]))
 for(let i=0;i<6;i++)tree(7+n(20),55+i*31,23+n(7),pick([lime,pine,pink]));
 for(let i=0;i<5;i++)tree(461+n(20),56+i*38,22+n(6),pick([lime,pine,pink]))
 cottage(90,93);tree(185,65,26,pink);tree(233,52,23,pine);tree(355,71,23,lime);
 arch(303,62);fence(158,88,5);fence(40,140,4)
 wood(347,96,80,25);fence(351,97,4);
 wood(343,166,48,23);
 for(const x of [346,382])for(const h of [167,187]){r(x,h-4,6,9,'54302b');r(x+1,h-5,4,4,'ffc16c')}
 for(let i=0;i<6;i++){
  let x=174+i%3*50,y=156+Math.floor(i/3)*40;
  for(let j=0;j<5;j++) {
   let col=['7e913c','8d4b32','b7633c','d58d50','b56a40'][j]
   r(x-21+j,y-13+j,43-j*2,30-j*2,col);r(x-19+j,y-15+j,39-j*2,34-j*2,col)
  }
  for(let k=0;k<26;k++){let a=x+n(30)-15,b=y+n(20)-10;r(a,b,n(5)+1,1,pick(['854935','cf8448','874e32']))}
 }
 for(let i=0;i<4;i++)tree(6+i*29,227+n(12),22+n(6),pick([lime,pink,pine]))
 for(let i=0;i<35;i++)if(i<10||i>20)leaves(i*14,236+n(9),10+n(11),pick([lime,pine]))
 for(let i=0;i<8;i++)leaves(n(35)+428,110+n(100),9,pine)
 save('farm')
}
function room(){
 begin(72);
 r(0,0,480,236,'331f2b');
 for(let y=0;y<236;y+=10) for(let x=n(60)-60;x<480;x+=60){
  r(x,y,59,9,pick(['a45938','9a5038','a85737','a75c3d']));r(x,y,58,1,'cb7845');
  for(let h=0;h<9;h++)r(x+n(50),y+n(8),1+n(9),1,'8e4735')
 }
 r(0,0,480,81,'4f2a2a')
 for(let x=0;x<480;x+=10){r(x,0,8,73,'763b2e');r(x,1,1,73,'945237')}
 for(let x=0;x<480;x+=80){r(x,0,8,82,'442530');r(x+1,0,4,81,'955537');r(x+1,0,1,81,'c47643')}
 for(let j=0;j<2;j++)for(let i=0;i<5;i++){let x=j?340:25,y=9+i*12;r(x,y,115,12,'331f27');for(let k=0;k<25;k++)r(x+n(106)+3,y+1,2+n(4),10,pick(['fcac4f','c55b42','88a672','62958a','744261']));r(x,y+10,115,2,'b66b44')}
 for(let j of [180,270]) windowPane(j,14,34,44)
 r(220,0,43,63,'362035');r(223,0,37,61,'15505c');r(226,0,31,56,'197476')
 for(let k=0;k<6;k++) {line(227,23+k,241,42+k,2,'ffdb93');line(255,23+k,241,42+k,2,'ffdb93')}
 for(let i=0;i<4;i++) {let f=['452632','f6af58','9d423e','d47a46'][i];r(163+i*3,80,153-i*6,157,f);e(239,156,104-i*3,44-i*2,f)}
 e(239,156,93,36,'952f38');e(239,156,42,33,'dd854a');e(239,156,39,30,'9f3c37')
 for(let i=-1;i<=1;i+=2) {line(239,167,239+i*21,145,4,'e99e5d');line(239,154,239+i*15,140,3,'e89d57')}
 wood(173,78,136,24);r(173,90,136,10,'78342a');r(173,91,136,3,'b76234')
 for(let x of [186,270]){r(x-2,76,16,10,'845032');r(x,74,13,10,'ffe1a1');r(x+2,78,9,1,'985132')}
 r(43,28,94,62,'352031');r(46,31,88,56,'d48243');r(48,33,84,52,'824032')
 for(let i=0;i<8;i++){
  let x=51+i%4*20,y=37+Math.floor(i/4)*24+n(3);
  r(x,y,16,19,'f6ce88');r(x+2,y+4,11,2,'885338');r(x+2,y+10,n(7)+5,1,'ad6740');r(x+7,y,3,3,'ce4032')
 }
 wood(335,79,104,23);
 for(let column of [9,147,319,461]){
  r(column,0,14,136,'331c28');r(column+2,0,10,134,'84432a');r(column+3,0,3,130,'bb7041');
  for(let h of [65,106,124])r(column-2,h,18,5,'56332e');
  r(column+5,47,3,27,'432b30');r(column,51,14,15,'bf5834');r(column+2,53,10,11,'ffe174');r(column+4,55,6,8,'fffecf')
 }
 for(let x of [44,378]){wood(x,174,56,44);r(x-2,211,60,2,'f8ba58');r(x-2,183,60,2,'ffc469')}
 for(let i of [20,128,345,461]){
  e(i,206,12,4,'61342a');r(i-7,187,15,18,'88392b');r(i-6,187,12,16,'ca6332');leaves(i,180,14,pine)
 }
 for(let j=0;j<2;j++)for(let i=0;i<7;i++) {let x=j?452:0; r(x,141+i*14,29,14,'382331');r(x+2,143+i*14,25,10,'683428')}
 save('hall')
}
function shrine(x,y){
 for(let j=0;j<3;j++){e(x,y-j*3,41-j*4,11,'1b3041');e(x,y-j*3-2,40-j*4,10,'4a7380')}
 for(let i=-1;i<=1;i+=2){
  r(x+34*i-4,y-53,10,50,'0c2234');r(x+34*i-2,y-52,5,48,'714144');r(x+34*i-2,y-51,2,46,'a46349');
  leaves(x+34*i,y-44,9,aqua)
 }
 r(x-45,y-55,90,6,'0f1c30');r(x-42,y-54,84,2,'cb7242');r(x-39,y-58,78,3,'4b3345');
 r(x-2,y-50,4,11,'f2b457');
 for(let j=0;j<4;j++){let f=['191e34','885634','da8945','f7bf63'][j];e(x,y-27,16-j,15-j,f);r(x-16+j,y-28,33-j*2,16-j,f);r(x-19+j,y-17,39-j*2,7-j,f)}
 r(x-13,y-25,28,3,'b07340');r(x-18,y-16,36,2,'ffe89a');e(x,y-24,4,4,'634236');r(x-1,y-26,3,5,'fff1ae');e(x,y-8,4,3,'bf6a36')
}
function fungi(x,y,b,f){
 r(x-2,y,5,b,'bae7d6');r(x+2,y,2,b,'4685a6');e(x,y,b,Math.ceil(b*.54),'152843');
 e(x,y-2,b-1,Math.ceil(b*.54),f);r(x-b+1,y,2*b-2,2,'aff2e7');r(x-3,y-5,3,2,'efffee');r(x+2,y-4,1,1,'fff9be')
}
function grove(){
 begin(43);lawn(true);
 for(let i=0;i<16;i++)tree(i*32,54+n(18),25+n(14),pick([aqua,dark]),true);
 for(let i=0;i<14;i++){
  let x=n(480),y=n(45)+30;
  line(x,0,x,y,2,'142235');for(let j=0;j<y;j+=5)e(x+n(5)-2,j,2,3,pick(['276571','44a290']))
 }
 road([[60,195],[120,149],[235,125],[235,81]],15,true);
 road([[65,99],[120,147],[228,129],[312,144],[402,89]],12,true);
 for(let i=0;i<70;i++){let x=n(400)+40,y=n(141)+70; e(x,y,4+n(4),3,'234762');e(x,y-2,4+n(4),2,'558996')}
 for(let i=0;i<11;i++){
   let x=29+n(410),y=n(30)+43;fungi(x,y,n(14)+8,pick(['55dfcc','8187fc','b681fc']))
 }
 shrine(239,80);
 for(let i=-1;i<=1;i++){
  let x=80+i*20,y=74+Math.abs(i)*8;
  e(x,y+14,14,4,'15314f');r(x-7,y-10,15,25,'1e304a');e(x,y-10,7,4,'364f6d');r(x-6,y-10,13,23,'4c7480');
  r(x-5,y-10,3,19,'7da899');e(x+1,y-2,4,5,'24374f');r(x,y-5,2,6,'8efde3');r(x-2,y-3,6,2,'8efde3')
 }
 for(let i=0;i<3;i++) {e(392,79,39-i*5,17-i*2,['142840','dc825b','3a3f60'][i])}
 for(let x of [364,420]){r(x-4,48,9,32,'172239');r(x-3,46,6,10,'fd7354');r(x-2,42,4,12,'ffda79')}
 for(let i=0;i<9;i++){tree(i%2?4:480,53+i*20,24,pick([dark,aqua]),true)}
 for(let i=0;i<24;i++){let x=20*i;leaves(x,237+n(7),15+n(8),pick([dark,aqua]));if(rand()<.6)fungi(x,211+n(20),6+n(6),pick(['5adfd0','8b94ed','d685e8']))}
 for(let i=0;i<4;i++)fungi(140+i*10,160+n(7),7+n(7),'b691ff')
 wood(35,189,40,20);
 save('grove')
}
function arena(){
 begin(12);r(0,0,480,236,'0d2036');
 for(let i=0;i<15;i++){
  let x=i*34;r(x,0,29,40,'193458');r(x+4,0,24,33,'254364');r(x+6,0,22,32,'122842');leaves(x+6,1+n(13),13,dark)
 }
 for(let j=0;j<6;j++){
  let k=j*3,col=['142436','365476','593d49','db9554','493b47','24516b'][j]
  r(k,15+k,480-2*k,220-2*k,col)
 }
 for(let row=0;row<12;row++)for(let i=0;i<16;i++){
  let x=17+i*28,y=31+row*16;r(x,y,27,15,pick(['183651','1e3e56','1d3852']));r(x+1,y+1,24,1,'274663')
 }
 for(let i=0;i<5;i++){
   const b=90-i*17;e(239,124,b*2,b,'325269');e(239,124,b*2-2,b-1,'1b344d')
 }
 for(let x of [7,470])for(let y of [30,120,210]){
   r(x-5,y-12,12,24,'0d1a2e');r(x-3,y-12,8,16,'f5874b');r(x-2,y-10,6,12,'ffdb85')
 }
 save('arena')
}
home();room();grove();arena()
