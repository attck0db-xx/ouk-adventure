const Pixels=(()=>{
const colors={o:'#301d2a',a:'#c55426',b:'#fd8a35',c:'#ffbd63',w:'#fff2cf',p:'#f68a81',h:'#9f4935',d:'#3c3856',l:'#6f7490',t:'#107075',u:'#45b79e',i:'#a2f5ce',j:'#205546',g:'#62aa3d',G:'#badc49',Y:'#ffdf64',y:'#d78927',r:'#bd2b39',R:'#ff5551',k:'#854434',m:'#b16842',n:'#e5a767',v:'#9953ad',V:'#d792f5',B:'#3283c4',W:'#83dffd',P:'#ffb5d4'};
const art={
 jelly:['    oooooo    ','  ooVPPVVVoo  ',' oVWwwVPVWWVo ',' oVPVVVWVWVVo ','oVVPwwPVVVVVVo','oVVoowVVwooVVo','oWWoowPPwooWWo',' oWwwwwwwwwWo ','  oWoWWWWoWo  ',' oWo oWWo oWo ',' oWo oWo  oWo ','  o   oo   o  '],
 ray:['      Y      ','  oo oyoo oo ',' oWWooWWooWWo','oWwiWWwwWWiwWo','oWiuiiiiiiuiWo','oBuiowiiwoiuBo',' oBuowiPwoiBo ','  oBwwwwwwBo  ','   ooWWWWoo   ','     ooio     ','       oo     ','        Yo    '],
 pup:['   oo    oo   ','  oYyo  oyYo  ','  ogGooooGgo  ','   oYGGGGYo   ','  oGGGiGGGGo  ',' oGGuiiiiGGGo ',' oGioowwooiGo ',' oGiowPpwowiGo',' oGwwwkkwwwGo ','  oYwwwwwwYo  ',' oooggGGggooo ','oGGooggGgooGGo',' oooottttoooo ','    oo  oo    '],
 glass:[' ooooooooo ',' oYYYYYYYo ','  oWwwwWo  ','  oBWWWBo  ','   oBYBo   ','    oyo    ','   oBYBo   ','  oBwYwBo  ','  oWYYYW o ',' oYYYYYYYo ',' ooooooooo '],
 compass:['     ooo     ','   ooyYYoo   ','  oyYWWWYYo  ',' oyBWwwRWBoo ',' oYBWwRRWBYo ','oYYBWYRwwBYYo',' oyBWYwwwByo ',' oyBYwwWWByo ','  oyYWBBYYo  ','   ooyYYoo   ','     ooo     '],
fox:[
'   oo       oo  ',
'   obo     obo  ',
'   ocbooooobco  ',
'   obpbbbbbpbo  ',
'   oabccbbbbao  ',
'  oabbbbbbbbbao ',
'  obboowbwoobbo ',
' obwwoowbwoowwbo',
' owwpwwwwwwwpwwo',
'  owwwwoowwwwwo ',
'   oowwwwwwooo  ',
'oo  ottYYYtto   ',
'owo otuyYyuto   ',
'owbotuwtttuto   ',
' obbotttttttoo  ',
'  oaouuuuuuuuo  ',
'   ookkoodkkoo  ',
'    ooo  ooo    '],
rabbit:['    ooo  ooo   ','   owpwoowpwo  ','   owpwoowpwo  ','   owpwoowpwo  ','   owpwwwppwo  ','  owwwwwwwwwwo ','  owwoowwwoowo ',' owwwoowwwoowwo',' owwppwwwwwppwo','  owwwwrrwwwwo ','   oowwwwwwooo '],
cat:['   oo       oo  ','   ovo     ovo  ','   oVvooooovVo  ','   ovPvvvvvPvo  ','   ovvVVVVvvvo  ','  ovvvvvvvvvvvo ','  ovvoovvvoovvo ',' ovwwoovwvoowwvo',' owwppwwwwwppwwo','  owwwwoowwwwwo ','   oowwwwwwooo  '],
otter:['        oooo   ','   ooooogGgo   ','   oGGggogo    ','    oooojoo    ','     ojgGggo   ','   ojgGGGgggo  ','  okogggooogko ','  okmnnnnnnmko ',' ookmnonnonmko ','okoknpwoowpnko ','okmkmnwwwwnmko ',' omkkmowwomkko ','  okmmnwwnmmko ','   okkkkkkkko  ','    ooo  ooo   '],
duck:['      oooo    ','     ogGggo   ','   oooogoooo  ','  ogGGGGGgggo ','  oojjjjjjjoo ','   owwwwwwwwo ','   owoowwowo  ','    owcyyyco  ',' oooowwwywoo  ',' owwwnwwwwwo  ','  owwnwwwwwo  ','   oowwwwoo   ','    oyyoyyo   '],
fire:['    oo     oo ','   oboooooobo ','   opbbbbbbpo ','   obccbbccbo ','  oabbbbbbbbao','  oaboobboobao','  oawwwowwwwao','o  oawwwwwwao ','obooaawwwaao  ','ocboabawaaao  ',' oYboabaaco   ','  ooooccooo   '],
starbun:['   oo   oo  ','  oVVo oVVo ','  oVwo oVwo ','  oVVoooVVo ','  oVVVYVVVo ',' owVVYYYVVwo',' owVVVYVVVwo',' owwoVwVowwo',' owoowwwoowo','  owwwpwwwo ','  oVwwwwwVo ','  oVwwwwVVo ','   ooowooo  '],
deer:['   o  o   o  o','   ocoo   ooco','    oco   oco ','  ooooYoooYooo','  onmomnnnomno','   oomnnnmmmo ','    omonwnomo ','    onowwwono ','   oomwpwpwmo ',' ooonmwwwwwmo ','  onmmoyyyoo  ','  ommmoYYyo   ','   ononoomo   ','   oo oo oo   '],
bell:['      oooo     ','     oyYYyo    ','     ooYYoo    ','    oyYYYYyo   ','   oyYwwYYyyo  ','   oYYwYYYyyo  ','   oYYwYYYyyo  ','   oYYYYYYyyo  ','  oyYYYYYYyyyo ',' oyYYYYYYYYyyyo',' oooooooooooooo','      oYYo     ','       oo      '],
berry:['     oj  o  ','   oogooogo ','   ogGGGgo  ','  oroogooro ',' orRRwRRRRro',' oRwwRRwRRro',' orRRwRRwrro','  orRRRRRro ','  orwRwwrro ','   orrrrro  ','    orrro   ','     ooo    '],
carrot:['        ogo ','      ogogo ','     ogGooo ','    ooogGggo','   obbboooo ','  obccbao   ',' oacbbbo    ',' obbbbo     ','obbcao      ','obbao       ','oao         ','oo          '],
turnip:['    oo  oo ','   ogGoogo ','  ogGggGo  ','   oogggo  ','  oowwwoo  ',' owwwwwwwo ',' owwwwwwno ',' onwwwwnno ','  onnnnno  ','   oonoo   ','     oo    '],
pumpkin:['     ogo    ','   oooogooo ','  oabbaoabao',' oacbccabcbo',' oabbcbabbbo',' oabbbbabbbo',' oabbabaaba o','  oaaaaaaao ','   ooooooo  '],
shroom:['    oooo    ','   oVwVvo   ','  oVVVVwvo  ',' ovwVVVVwvo ',' ovvvvvvvvo ',' oooooooooo ','    owwwo   ','    ownwo   ','    owwwo   ','     ooo    '],
bellflower:['   oooo     ','  owwwwo    ','  owwwwwo   ',' owwwWwwwo  ',' ooowoowoo  ','    Y og    ',' oo  og ooo ',' oggoogoGgo ','  oGGgggoo  ','   ooogo    '],
sprout:['       oooo ',' oooo ogGgo ',' ogGgogGgo  ',' ooggoggo   ','   ojgjo    ','     jo     ','     jo     '],
drop:['     o     ','    oWo    ','   oWWBo   ','  oWWWBo   ',' oWWWWBBo  ',' oWwWWBBo  ',' oBWWBBBo  ','  oBBBBo   ','   oooo    '],
heart:[' ooo   ooo ','orRRo orRRo','owRRRoRRRRo','oRRRRRRRRro','oRRRRRRRrro',' orRRRRrro ','  orRRrro  ','   orrro   ','    oro    ','     o     '],
star:['     o     ','    oYo    ','    oYo    ','ooooYYYoooo','oyYYwwYYYyo',' oyYYYYYyo ','  oyYYYyo  ','  oYYYYYo  ','  oYyoyYo  ','  oyo oyo  ','  oo   oo  '],
shell:['   oooooo    ','  oWPVVVVo   ',' owwVVwVvvo  ',' oPVVooVVvo  ',' oVVoWVovvo  ',' ovVowwovvo  ','  ovVooVVvoo ','   oVvvvvvVo ','   owoYoyYYo ','    oVVo oo  ','     oo      '],
coin:['   ooooo   ','  oyYYYYo  ',' oyYwwwYyo ',' oYYwywYyo ',' oYYwywYyo ',' oYYwywYyo ',' oyYwwwYyo ','  oyYYYyo  ','   ooooo   '],
book:['   oooooooo ','  ohhhhhhhko','  ohwwwYwhko','  ohhhYhhkko','  ohhYYYhkko','  ohhhYhhkko','  ohhhhhhkko','  ooooooooko','  owwwwwwwoo','  oooooooo  '],
bag:['   oooooo   ','  oko  oko  ',' oooyyyyooo ',' omnnnnnnmo ',' onnnnnnnno ',' okkkkkkkko ','ommmoyyommmo','omnnoyyonnmo','omnnnoonnnmo','okkkkkkkkkko',' oooooooooo '],
home:['     oo     ','    oRRo    ','   oRbbRo   ','  oRRbbRRo  ',' oRRbbbbRRo ','oRoooooooRRo','ooowwwwwwooo','  ownkkkwo  ','  ownkkywo  ','  ownkkkwo  ','  oooooooo  '],
sword:['        oooo','       owwWo','      owwWo ','     owwWo  ',' oo owwWo   ',' oYoowWo    ','  oYYWo     ','  okYYoo    ',' okkoYYo    ','oyoo ooo    ','oo          '],
sign:['    oooo   ',' ooonnnooo ',' omnnnnnno ',' ooowooooo ','   oYYo    ','    oyo    ','    ooo    ']
};
function character(kind,cloak){
 let a=art.fox.slice();
 if(kind)a=(kind===1?art.rabbit:art.cat).concat(a.slice(11));
 if(kind===1)a=a.map((s,i)=>i<11?s:'    '+s.slice(4));
 if(cloak)a=a.map(s=>s.replaceAll('t',cloak===1?'r':cloak===2?'v':cloak===4?'B':'y').replaceAll('u',cloak===1?'R':cloak===2?'V':cloak===4?'W':'Y'));
 return a
}
function paint(c,id,x,y,scale=1,flip=false){
 let lines=Array.isArray(id)?id:art[id];if(!lines)return;
 let w=Math.max(...lines.map(s=>s.length));
 let left=Math.round(x-w*scale/2),top=Math.round(y-lines.length*scale);
 lines.forEach((row,j)=>{for(let i=0;i<row.length;i++){
   const f=colors[row[i]];if(!f)continue;
   c.fillStyle=f;c.fillRect(left+scale*(flip?w-i-1:i),top+j*scale,scale,scale)
 }})
}
return {paint,character,art,pets:['otter','duck','fire','starbun','deer','ray','pup']};
})();
if(typeof module!=='undefined')module.exports=Pixels;
