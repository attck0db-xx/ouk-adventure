// Pixel panoramas for the second floor. Regenerate from the source root.
const fs=require('node:fs'),{createCanvas}=require('@napi-rs/canvas');
const canvas=createCanvas(480,236),c=canvas.getContext('2d');
let seed=799;
const rnd=max=>Math.floor(max*(seed=seed*16807%2147483647)/2147483647);
function r(x,y,w,h,f){c.fillStyle='#'+f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function oval(x,y,w,h,f){for(let i=-h;i<=h;i++){const v=Math.round(w*Math.sqrt(1-(i/h)**2));r(x-v,y+i,2*v+1,1,f)}}
function line(x,y,a,b,col,d=1){
 const n=Math.max(1,Math.abs(a-x),Math.abs(b-y));
 for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,d,d,col)
}
function gleam(x,y,f='dffff1'){r(x,y-2,1,5,f);r(x-2,y,5,1,f)}
function glow(x,y,w,col){
 const g=c.createRadialGradient(x,y,0,x,y,w);
 g.addColorStop(0,'#'+col+'90');g.addColorStop(1,'#'+col+'00');
 c.fillStyle=g;c.fillRect(x-w,y-w,w*2,w*2)
}
const palettes=[
 ['252052','34367e','3373bd','4dc6d8','9ffdf1','f3ffcf'],
 ['271945','472f7d','7755bd','c285f3','f69ae6','fff3d1'],
 ['152942','194865','217779','45b795','b0f2a1','fff6a1'],
 ['341c46','713156','ad4971','e17881','ffa97d','fff4b9']
];
function mushroom(x,y,h,type=0){
 const pal=palettes[type],w=Math.ceil(.54*h),cap=Math.ceil(.33*h),cy=y-h+cap,a=Math.ceil(h*.13);
 oval(x,y,w*.67,Math.ceil(h*.13),'121b39');
 for(let j=0;j<h-cap;j++){
  const p=x+Math.round(a*.44*Math.sin(j/(h-cap)*4)),b=Math.ceil(a*(.86+Math.max(0,5*(j/(h-cap)-.76))));
  r(p-b,cy+j,2*b+1,1,pal[0]);r(p-b+1,cy+j,2*b-1,1,pal[1]);r(p-b+1,cy+j,b,1,pal[j<h*.4?3:2]);r(p-b+2,cy+j,1,1,pal[4])
 }
 oval(x,cy,w,Math.max(2,Math.ceil(w*.26)),pal[0]);
 oval(x,cy,w-1,Math.max(1,Math.ceil(w*.2)),pal[3]);
 for(let j=-w+3;j<w-1;j+=4)line(x+j,cy+1,x+j*.63,cy+Math.ceil(w*.17),pal[1]);
 for(let j=0;j<cap;j++){
  const b=Math.floor(w*Math.sqrt(1-((cap-1-j)/cap)**2));
  r(x-b,y-h+j,2*b+1,1,pal[0]);r(x-b+1,y-h+j,2*b-1,1,pal[j<cap*.22?4:j<cap*.7?3:2]);r(x-b+1,y-h+j,Math.max(1,b*.3),1,pal[4]);r(x+b*.62,y-h+j,b*.29,1,pal[1])
 }
 r(x-w+1,cy,2*w-1,1,pal[5]);
 for(let j=0;j<h*.18;j++){
  const dx=rnd(w*1.4)-w*.7,dy=Math.round(cap*(.23+Math.abs(dx/w)*.5+rnd(4)/16));
  oval(x+dx,y-h+dy,Math.max(1,rnd(h*.06)),Math.max(1,Math.floor(h*.022)),pal[5])
 }
 glow(x,cy,w*1.5,pal[3])
}
function leaf(x,y){
 const p=palettes[rnd(3)];
 for(let i=-2;i<=2;i++){
  const h=3+rnd(7);
  line(x,y,x+i*3,y-h,p[0],3);line(x+1,y,x+i*3,y-h,p[2],2);r(x+i*3,y-h,2,2,p[4])
 }
}
function backdrop(){
 for(let i=0;i<236;i++)r(0,i,480,1,['100e2b','171335','18183f','1b224d','1b3056','1a4265','1d5370','1c445f','173854','142945'][Math.min(9,Math.floor(i/13))]);
 for(let j=0;j<96;j++){
  let x=rnd(480),h=12+rnd(66),w=3+rnd(12);
  r(x,101-h,w,98,'171941');oval(x+w/2,101-h,w*2,Math.ceil(w*.6),'212457');r(x-w,101-h,w*3,1,'44468d')
 }
 for(let j=0;j<14;j++){
  let x=rnd(480);for(let y=0;y<115;y++)r(x-y*.42,y,3+j%5*4,1,'68f1ff09')
 }
 for(let x=0;x<480;x+=4+rnd(6)){
  const h=4+rnd(11)+Math.pow(Math.abs(240-x)/240,3)*30;
  r(x,0,13,h,'0d102c');
  if(rnd(2)){let len=13+rnd(32);r(x+4,0,1,len,'21455d');for(let y=5;y<len;y+=6)r(x+3,y,3,2,'326484');r(x+4,len,1,3,'6bcde0')}
 }
 for(let i=0;i<350;i++)r(rnd(480),rnd(110),1,1,['e2e2ff','9aa6f3','57b0be'][rnd(3)]);
 for(let j=0;j<22;j++)mushroom(rnd(500)-10,99+rnd(17),20+rnd(42),rnd(3));
 for(let [x,y,h,p] of [[25,113,92,1],[134,99,62,0],[190,89,46,2],[307,97,75,1],[447,107,88,0]])mushroom(x,y,h,p);
 for(let i=0;i<1480;i++){
  const y=102+rnd(134),x=rnd(480);r(x,y,1+rnd(12),1,['1f4b73','2a5d82','233b67','395181','4f91a1'][rnd(5)])
 }
}
function island(){
 for(let j=0;j<3;j++){
  const w=221-j*5,h=74-j*3;
  oval(240,151-j*4,w,h,['0e1431','203254','284766'][j])
 }
 for(let x=28;x<455;x+=7){
  const y=149+Math.round(70*Math.sqrt(1-((x-240)/221)**2));
  r(x,y,6,3+rnd(5),'151838');r(x,y-1,5,2,'306583')
 }
 oval(240,141,214,73,'194051');oval(240,140,211,71,'26616a');
 for(let i=0;i<1420;i++){
  const x=30+rnd(420),y=70+rnd(140);
  if(((x-240)/210)**2+((y-140)/70)**2>1)continue;
  r(x,y,1+rnd(4),1+rnd(2),['347979','337084','255465','2c5065'][rnd(4)])
 }
 const path=[[63,186,126,150],[126,150,84,109],[126,150,244,141],[235,91,244,141],[244,141,371,145],[371,145,393,112],[371,145,369,187],[183,181,225,143]];
 for(let j=0;j<2;j++)for(const [x,y,u,v] of path){
  for(let i=0;i<=25;i++)oval(x+(u-x)*i/25,y+(v-y)*i/25,14-j*3,10-j*2,['315061','42687a'][j])
 }
 for(const [x,y,u,v] of path)for(let i=0;i<9;i++){
  let xx=x+(u-x)*i/9+rnd(5),yy=y+(v-y)*i/9+rnd(5);
  oval(xx,yy,5,2,'33415d');oval(xx,yy-1,5,2,'699096');r(xx-3,yy-3,5,1,'89b0b1')
 }
 for(let i=0;i<68;i++){
  const a=i*Math.PI/34;
  let x=Math.round(240+209*Math.cos(a)),y=Math.round(140+70*Math.sin(a));
  if(i%5===0)mushroom(x,y,10+rnd(18),rnd(3));else leaf(x,y)
 }
 for(let x of [59,178,366])oval(x,184,31,13,'28495a');
 for(let x of [84,235,392]){let y=x===235?88:109;oval(x,y,32,10,'1b254a');oval(x,y-3,30,9,'494e80');oval(x,y-5,29,8,'797ca4');oval(x,y-5,25,7,'363f68')}
 // Ancient mirror and moon gate.
 for(let i=0;i<4;i++){
  const a=12-3*i;line(84-a,83,84,62+i*5,['192044','8e71c5','38b2d1','fcfff3'][i],3);
  line(84+a,83,84,62+i*5,['192044','8e71c5','38b2d1','fcfff3'][i],3);
  line(84-a,83,84,103-i*5,['192044','8e71c5','38b2d1','fcfff3'][i],3);
  line(84+a,83,84,103-i*5,['192044','8e71c5','38b2d1','fcfff3'][i],3)
 }
 glow(85,83,27,'61ddea');
 for(let j=0;j<4;j++)oval(235,62,24-j*3,27-j*3,['171937','a782b6','634e8c','131939'][j]);
 for(let j=0;j<4;j++)r(223-j*4,75+j*3,25+j*8,3,['accad2','725f9f','4f4483','9db7cd'][j]);
 for(let i=-2;i<3;i++){let a=i*.61;gleam(235+21*Math.sin(a),62-24*Math.cos(a),'fff9bd')}
 for(let x of [377,394,386]){
  let y=x===386?100:90;r(x-8,y-15,17,17,'241b3c');r(x-7,y-14,15,15,'975078');r(x-6,y-13,13,13,'edaa73');r(x-5,y-12,11,11,'ad594d');
  line(x-5,y-12,x+4,y-3,'ffcd7f',2);line(x+4,y-12,x-5,y-3,'ffcd7f',2)
 }
 for(let x of [55,70]){r(x,157,4,27,'2b2234');r(x+1,157,2,27,'f6ce87')}
 for(let y=159;y<=182;y+=5)r(57,y,14,2,'da855d');
 for(let i=0;i<5;i++)mushroom(153+i*11,171+rnd(7),17+rnd(12),i%3);
 for(let j=0;j<23;j++){
  let x=rnd(480),y=227+rnd(20);mushroom(x,y,12+rnd(27),rnd(3))
 }
 for(const [x,y,h,p] of [[8,200,70,1],[474,192,61,0],[450,228,51,1],[3,233,54,2]])mushroom(x,y,h,p)
}
backdrop();island();fs.writeFileSync('art/sea.png',canvas.toBuffer('image/png'));
backdrop();
for(let y=0;y<236;y++)r(0,y,480,1,y<94?'0f1134aa':'102649d4');
for(let j=0;j<5;j++){
 c.strokeStyle='#45859d50';c.beginPath();c.ellipse(240,138,53+j*48,24+j*18,0,0,2*Math.PI);c.stroke()
}
for(const x of [4,475])for(let k=0;k<7;k++)mushroom(x,60+k*29,26+rnd(32),k%2);
fs.writeFileSync('art/tidepool.png',canvas.toBuffer('image/png'));
