// Local playback only. Do not start audio before a real interaction.
(()=>{
 const home=document.getElementById('score'),tide=document.getElementById('tidescore');
 let player=home;
 const toggle=document.getElementById('music'),volume=document.getElementById('volume');
 const key='ouk-audio-1';let enabled=true,started=false,blocked=false;
 let level=45;
 try{
   const prev=JSON.parse(localStorage.getItem(key)||'null');
   if(prev&&Number.isFinite(prev.level)&&prev.level>=0&&prev.level<=100){
     level=prev.level;enabled=prev.enabled!==false;
   }
 }catch{}
 function refresh(){
   player.volume=level/100;volume.value=String(level);
   toggle.textContent=blocked?'♫ 播放':enabled?'♫ 开':'♫ 关';
   toggle.title=(enabled?'暂停':'播放')+(player===home?' · 晨露与回声':' · 月下的潮汐');
   toggle.setAttribute('aria-pressed',String(enabled&&!blocked));
 }
 function play(){
   if(!enabled||document.hidden||!started||!player.paused)return;
   blocked=false;refresh();
   const current=player;
   player.play().catch(()=>{if(current===player&&enabled&&!document.hidden&&player.paused){blocked=true;refresh()}});
 }
 function update(){
   blocked=false;started=true;
   if(enabled)play();else player.pause();
   try{localStorage.setItem(key,JSON.stringify({enabled,level}))}catch{}
   refresh()
 }
 function unlock(e){
   if(e.target===toggle||e.target===volume||e.ctrlKey||e.metaKey||e.altKey)return;
   if(!started||blocked){started=true;play()}
 }
 for(const name of ['pointerdown','keydown','click'])document.addEventListener(name,unlock,true);
 toggle.addEventListener('click',()=>{
   enabled=blocked||!enabled;
   if(enabled&&!level)level=45;
   update()
 });
 volume.addEventListener('input',()=>{level=Number(volume.value);enabled=level>0;update()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)player.pause();else play()});
 window.addEventListener('pagehide',()=>player.pause());
 window.addEventListener('pageshow',play);
 window.oukFloorMusic=deep=>{
  const next=deep&&tide?tide:home;
  if(player===next)return;
  player.pause();player=next;blocked=false;refresh();play()
 };
 refresh();
})();
