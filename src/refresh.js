/* refresh.js - copy of the REFRESH V1 feature from Teams Update 97.
   Lives inside the block's main script. It needs these from that script:
   root (the Teams shadow root), q(id) (root.getElementById), gL() (true when signed in).
   Soft refresh never reloads the page, so nobody is signed out.
   Bump TEAMS_VER whenever a higher update number is published. */
const TEAMS_VER=97;
let rfBusy=false,rfHiddenAt=0,rfVerAt=0,rfPill=null;
function rfVisible(el){return !!(el&&!el.hidden&&!el.disabled&&el.getClientRects().length);}
async function softRefresh(){
 if(rfBusy)return;rfBusy=true;
 try{
  try{document.dispatchEvent(new Event('visibilitychange'));}catch{}
  try{root.dispatchEvent(new CustomEvent('essynce-soft-refresh'));}catch{}
  const yr=q('ywRefresh');if(rfVisible(yr))yr.click();
  const mains=root.querySelectorAll('#hub .main button');let n=0;
  for(const b of mains){if(n>=3)break;if(/^refresh\b/i.test((b.textContent||'').trim())&&rfVisible(b)&&b!==yr){b.click();n++;}}
  await new Promise(r=>setTimeout(r,1100));
 }catch{}
 rfBusy=false;
}
function rfStyle(){
 if(document.getElementById('etRfStyle'))return;
 const st=document.createElement('style');st.id='etRfStyle';
 st.textContent='.etRf{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2147482100;padding:8px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.8);background:var(--et-glass,rgba(250,249,255,.94));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 8px 26px rgba(36,63,95,.22);color:#2d4760;font:600 12px system-ui,-apple-system,sans-serif;opacity:0;pointer-events:none;transform:translate(-50%,-30px);transition:opacity .2s ease,transform .2s ease}.etRf[data-on]{opacity:1}@media (prefers-reduced-motion:reduce){.etRf{transition:none}}';
 document.head.append(st);
}
function rfShow(text,y){
 rfStyle();
 if(!rfPill){rfPill=document.createElement('div');rfPill.className='etRf';rfPill.setAttribute('role','status');rfPill.setAttribute('aria-live','polite');document.body.append(rfPill);}
 rfPill.textContent=text;rfPill.setAttribute('data-on','1');rfPill.style.transform='translate(-50%,'+Math.round(y)+'px)';
}
function rfHide(){if(rfPill){rfPill.removeAttribute('data-on');rfPill.style.transform='translate(-50%,-30px)';}}
function rfScroller(path){
 for(const n of path){
  if(!(n instanceof HTMLElement))continue;
  if(n===document.body||n===document.documentElement)break;
  const cs=getComputedStyle(n);
  if((cs.overflowY==='auto'||cs.overflowY==='scroll')&&n.scrollHeight>n.clientHeight+1)return n;
 }
 return null;
}
function rfBlocked(path){
 for(const n of path){
  if(!(n instanceof Element))continue;
  const t=n.tagName;
  if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT'||t==='IFRAME'||t==='DIALOG'||t==='SUMMARY')return true;
  if(n.hasAttribute&&(n.hasAttribute('data-teams-chat-dock')||n.hasAttribute('popover')))return true;
  if(n.classList&&(n.classList.contains('menuPanel')||n.classList.contains('rtTray')))return true;
 }
 return false;
}
let rfY=0,rfX=0,rfOn=false,rfSc=null,rfPull=0,rfDecided=false;
root.addEventListener('touchstart',e=>{
 rfOn=false;rfPull=0;rfDecided=false;
 if(e.touches.length!==1||rfBusy||!gL())return;
 if(document.querySelector('dialog[open]'))return;
 const path=e.composedPath();
 if(rfBlocked(path))return;
 rfSc=rfScroller(path);
 if(rfSc&&rfSc.scrollTop>0)return;
 if(!rfSc&&(window.scrollY||0)>0)return;
 rfY=e.touches[0].clientY;rfX=e.touches[0].clientX;rfOn=true;
},{passive:true});
root.addEventListener('touchmove',e=>{
 if(!rfOn)return;
 const dy=e.touches[0].clientY-rfY,dx=e.touches[0].clientX-rfX;
 if(!rfDecided){
  if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){rfOn=false;return;}
  if(dy<-6){rfOn=false;return;}
  if(Math.abs(dy)<10)return;
  rfDecided=true;
 }
 if(rfSc&&rfSc.scrollTop>0){rfOn=false;rfHide();return;}
 rfPull=Math.max(0,Math.min(dy*.5,90));
 if(rfPull>4)rfShow(rfPull>=60?'Release to refresh':'Pull to refresh',-30+rfPull*.8);
},{passive:true});
const rfEnd=async()=>{
 if(!rfOn)return;
 rfOn=false;
 if(rfPull>=60){rfShow('Refreshing',14);await softRefresh();rfShow('Up to date',14);setTimeout(rfHide,900);}
 else rfHide();
 rfPull=0;
};
root.addEventListener('touchend',rfEnd,{passive:true});
root.addEventListener('touchcancel',()=>{rfOn=false;rfPull=0;rfHide();},{passive:true});

async function rfLatestVersion(){
 const r=await fetch(location.origin+location.pathname,{cache:'no-store',credentials:'omit',headers:{Accept:'text/html'}});
 if(!r.ok||!r.body)return 0;
 const rd=r.body.getReader(),dec=new TextDecoder();let buf='',seen=0;
 try{while(seen<2600000){const {done,value}=await rd.read();if(done)break;seen+=value.length;buf+=dec.decode(value,{stream:true});const m=/TEAMS ALL-IN-ONE UPDATE (\d{2,4})/.exec(buf);if(m)return +m[1];if(buf.length>400000)buf=buf.slice(-1000);}}finally{try{await rd.cancel();}catch{}}
 return 0;
}
let rfUpdShown=false;
async function rfCheckVersion(force){
 try{
  if(rfUpdShown||document.hidden||!gL())return;
  if(!force&&Date.now()-rfVerAt<30*60*1000)return;
  rfVerAt=Date.now();
  const v=await rfLatestVersion();
  if(!(v>TEAMS_VER))return;
  rfUpdShown=true;
  const st=document.createElement('style');
  st.textContent='.etUpd{position:fixed;left:16px;right:16px;bottom:calc(84px + env(safe-area-inset-bottom,0px));max-width:360px;margin:0 auto;padding:14px 16px;border-radius:20px;border:1px solid rgba(255,255,255,.75);background:var(--et-glass,rgba(250,249,255,.94));-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:0 14px 44px rgba(36,63,95,.25);color:#2d4760;font:14px/1.5 system-ui,-apple-system,sans-serif;z-index:2147482050}.etUpd b{display:block;font-size:15px}.etUpd p{margin:2px 0 10px;font-size:13px;opacity:.85}.etUpd .row{display:flex;gap:8px}.etUpd button{min-height:40px;padding:8px 18px;border-radius:999px;border:1px solid rgba(255,255,255,.8);background:rgba(255,255,255,.7);color:#1f3a52;font:600 13px system-ui;cursor:pointer}.etUpd button.go{background:linear-gradient(160deg,#35546f,#2b4258);color:#fff;border-color:#2b4258}';
  const el=document.createElement('div');el.className='etUpd';el.setAttribute('role','region');el.setAttribute('aria-label','Update ready');
  const t=document.createElement('b');t.textContent='A new version is ready';
  const p=document.createElement('p');p.textContent='Update when you are at a good stopping point.';
  const row=document.createElement('div');row.className='row';
  const go=document.createElement('button');go.type='button';go.className='go';go.textContent='Update now';
  const no=document.createElement('button');no.type='button';no.textContent='Later';
  go.onclick=()=>{location.reload();};
  no.onclick=()=>{try{el.remove();st.remove();}catch{}};
  row.append(go,no);el.append(t,p,row);document.head.append(st);document.body.append(el);
 }catch{}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){rfHiddenAt=Date.now();return;}
 const away=rfHiddenAt?Date.now()-rfHiddenAt:0;rfHiddenAt=0;
 if(away>10*60*1000){setTimeout(()=>{void softRefresh();void rfCheckVersion(true);},600);}
 else if(away>60*1000){void rfCheckVersion(false);}
});
setInterval(()=>{void rfCheckVersion(false);},10*60*1000);
setTimeout(()=>{void rfCheckVersion(false);},45000);
