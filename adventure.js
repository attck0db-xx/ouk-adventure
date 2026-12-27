// A simultaneous switch puzzle played one move at a time. H and P mark starts.
// g/w are exclusive paths, a/b open A/B while pressed, X/Y are the two goals.
const Lantern = (() => {
  const boards = [
    {title:'向阳而行',clue:'你走金色光桥，伙伴走蓝色水桥。两盏灯都要点亮。',rows:[
      'H..#..X',
      '##.g.##',
      '...#...',
      '##.w.##',
      'P..#..Y']},
    {title:'留一盏灯',clue:'请伙伴先踩住下方的 ①，等你穿过同号门，再让它离开。',rows:[
      'H.g#..X',
      '.#.A.##',
      '.#.#...',
      '.###.#.',
      'P.a.w.Y']},
    {title:'隔岸相望',clue:'伙伴替你开 ①，你再去右边踩住 ②，替它开门。',rows:[
      'H.g#..X',
      '.#.A.#.',
      '.#g#.#b',
      '.#.#.#.',
      'P.aBw.Y']}
  ].map(b=>({...b,width:b.rows[0].length,tiles:b.rows.join('')}));
  const moves=['up','left','right','down'];
  function start(b){return [b.tiles.indexOf('H'),b.tiles.indexOf('P')]}
  function done(b,p){return b.tiles[p[0]]==='X'&&b.tiles[p[1]]==='Y'}
  function open(b,p,gate){return p.some(i=>b.tiles[i]===gate.toLowerCase())}
  function adjacent(b,p,who,dir){
    const from=p[who],col=from%b.width;
    if((dir===1&&col===0)||(dir===2&&col===b.width-1))return -1;
    return from+[-b.width,-1,1,b.width][dir]
  }
  function step(b,p,who,dir){
    const t=adjacent(b,p,who,dir),ch=b.tiles[t];
    if(!ch||ch==='#'||t===p[1-who]||ch===(who===0?'w':'g'))return null;
    const next=p.slice();next[who]=t;
    for(const i of next){
      const gate=b.tiles[i];
      if((gate==='A'||gate==='B')&&!open(b,next,gate))return null;
    }
    return next
  }
  // Breadth-first search gives a legal next step from the actual, possibly detoured position.
  function path(b,p){
    const q=[{p,steps:[]}],seen=new Set([p.join()]);
    for(let k=0;k<q.length;k++){
      const cur=q[k];if(done(b,cur.p))return cur.steps;
      for(let who=0;who<2;who++)for(let dir=0;dir<4;dir++){
        const to=step(b,cur.p,who,dir);
        if(to&&!seen.has(to.join())){
          seen.add(to.join());q.push({p:to,steps:[...cur.steps,[who,dir]]});
        }
      }
    }
    return null
  }
  function spread(random=Math.random,level=0){
    const faces=['berry','shell','star','shroom','bell'].slice(0,3+level).flatMap(id=>[id,id]);
    for(let i=faces.length-1;i>0;i--){let k=Math.floor(random()*(i+1));[faces[i],faces[k]]=[faces[k],faces[i]]}
    return {faces,shown:[],pairs:[],level,turns:0}
  }
  function flip(f,i){
    if(!Number.isInteger(i)||i<0||i>=f.faces.length||f.pairs.includes(i))return 'skip';
    if(f.shown.length===2)f.shown=[];
    if(f.shown.includes(i))return 'skip';
    f.shown.push(i);
    if(f.shown.length<2)return 'first';
    f.turns++;
    if(f.faces[i]!==f.faces[f.shown[0]])return 'miss';
    f.pairs.push(...f.shown);f.shown=[];return f.pairs.length===f.faces.length?'done':'match'
  }
  return {boards,start,done,step,path,adjacent,open,moves,spread,flip}
})();
if(typeof module!=='undefined')module.exports=Lantern;
