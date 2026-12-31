/* Public config only. No student session reads or writes. */
(()=>{'use strict';const root=document.documentElement;
const SNAPSHOT='qlnh_season_public_v67',TTL=300000;
function snapshot(){try{const x=JSON.parse(localStorage.getItem(SNAPSHOT)||'null');return x&&x.schema===1&&x.parts&&typeof x.parts==='object'?x:{schema:1,parts:{}};}catch(_){return {schema:1,parts:{}};}}
function readPart(name){const e=snapshot().parts[name],age=e&&Date.now()-e.savedAt;return e&&Number.isFinite(e.savedAt)&&age>=0&&age<TTL&&e.value&&typeof e.value==='object'?e.value:null;}
function writePart(name,value){try{const x=snapshot();x.parts[name]={savedAt:Date.now(),value};localStorage.setItem(SNAPSHOT,JSON.stringify(x));}catch(_){}}
const profile=(mobile)=>({snow:true,lights:true,santa:true,lodge:true,snowman:true,stockings:true,fire:true,tree:true,gifts:true,countdown:true,density:mobile?24:64,bulbs:mobile?13:32,duration:mobile?4:7});const defaults={mode:'off',start:'2026-11-21T00:00',end:'2026-12-25T23:59',title:'Merry Christmas',wish:'Giáng sinh ấm áp — Gắn kết yêu thương.',revision:0,music:false,desktop:profile(false),mobile:profile(true)};const bounded=(x,min,max,def)=>Number.isFinite(+x)?Math.max(min,Math.min(max,+x)):def;function safe(input){const x=input&&typeof input==='object'?input:{};let v={...defaults,mode:['on','off','auto'].includes(x.mode)?x.mode:defaults.mode};for(const k of ['start','end'])if(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x[k]||''))v[k]=x[k];for(const k of ['title','wish'])if(typeof x[k]==='string'&&x[k].trim())v[k]=x[k].slice(0,180);v.music=x.music===true;v.revision=bounded(x.revision,0,Number.MAX_SAFE_INTEGER,0);for(const n of ['desktop','mobile']){let p=defaults[n],a=x[n]||{},o={...p};for(const k of Object.keys(p))if(typeof p[k]==='boolean'&&typeof a[k]==='boolean')o[k]=a[k];o.density=Math.round(bounded(a.density,0,n==='mobile'?40:100,p.density));o.bulbs=Math.round(bounded(a.bulbs,0,n==='mobile'?20:40,p.bulbs));o.duration=bounded(a.duration,3,12,p.duration);v[n]=o;}return v;}function active(v,now=Date.now()){return v.mode==='on'||v.mode==='auto'&&now>=Date.parse(v.start+':00+07:00')&&now<=Date.parse(v.end+':59+07:00');}let cfg=safe(readPart('christmas'));let teacher=false,manager=null,serverBase=0,monoBase=0;let pending=true,committed=null,liveManager=false,initial=new Set(['teacher','christmas']);function acceptManager(x,cache=true){if(!x||!['legacy','manual','auto'].includes(x.mode)||!['default','teacher','christmas','newyear','lunar'].includes(x.selected)||!Number.isFinite(x.serverNow)||!Number.isSafeInteger(x.revision)||!x.teacher||!x.christmas)return;if(manager&&liveManager&&(x.revision<manager.revision||(x.revision===manager.revision&&x.serverNow<manager.serverNow)))return;manager=x;if(cache){liveManager=true;serverBase=x.serverNow;monoBase=performance.now();writePart('manager',x)}}acceptManager(readPart('manager'),false);const demo=new URLSearchParams(location.search).get('previewTheme');
const visualThemes=['default','teacher','christmas','newyear','lunar'],HANDOFF='qlnh_theme_reload_v75_2_4',HANDOFF_TTL=120000;
let handoff=null,basicFallback=false,liveLegacyChristmas=false,liveLegacyTeacher=false,legacyChristmasReady=!!readPart('christmas'),legacyTeacherReady=!!readPart('teacher');
try{const h=JSON.parse(sessionStorage.getItem(HANDOFF)||'null');sessionStorage.removeItem(HANDOFF);if(h&&visualThemes.includes(h.theme)&&Number.isFinite(h.at)&&Date.now()-h.at>=0&&Date.now()-h.at<HANDOFF_TTL)handoff=h.theme;}catch(_){}
function rememberForReload(){if(!committed||visualThemes.includes(demo)||basicFallback)return;try{sessionStorage.setItem(HANDOFF,JSON.stringify({theme:committed,at:Date.now()}));}catch(_){}}
function themeUnavailable(){if(pending)window.QLNH_STARTUP?.themeUnavailable();}
function haveConfig(){return !!manager||!!handoff||visualThemes.includes(demo)||(legacyChristmasReady&&legacyTeacherReady);}

function resolve(){if(visualThemes.includes(demo))return demo;if(handoff&&!liveManager&&!(liveLegacyChristmas&&liveLegacyTeacher&&!manager))return handoff;if(!manager)return active(cfg)?'christmas':teacher?'teacher':'default';if(manager.mode==='manual')return manager.selected;const now=serverBase?serverBase+performance.now()-monoBase:Date.now();const test=x=>manager.mode==='auto'?x.mode!=='off'&&now>=Date.parse(x.start+':00+07:00')&&now<=Date.parse(x.end+':59+07:00'):active(x,now);return manager.mode!=='legacy'&&manager.lunar&&test(manager.lunar)?'lunar':manager.mode!=='legacy'&&manager.newyear&&test(manager.newyear)?'newyear':test(manager.christmas)?'christmas':test(manager.teacher)?'teacher':'default';}
// The only runtime entry point that may select a whole-page theme.
const bundles={christmas:'./theme-christmas.bundle.js?v=67.0.0',newyear:'./theme-newyear.bundle.js?v=75.2-startup.1',lunar:'./theme-lunar.bundle.js?v=74.3.0'};
const loaded=new Set(),loads=new Map(),prepared=new Set(),preparing=new Map();let target=null,generation=0,signature='',domReady=false,configReady=false,publicStatus='initial',publicError=null,fetching=null,lastFetch=0,waiting=-1;
function ensureBundle(name){
 if(!bundles[name]||loaded.has(name))return Promise.resolve();
 if(loads.has(name))return loads.get(name);
 const work=new Promise((ok,bad)=>{const script=document.createElement('script');let done=false;const finish=error=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(error){script.remove();bad(error);}else{loaded.add(name);ok();}};const timer=setTimeout(()=>finish(Error('Theme resource timeout: '+name)),4500);script.async=true;script.onload=()=>finish();script.onerror=()=>finish(Error('Theme resource unavailable: '+name));script.src=bundles[name];document.head.appendChild(script);});
 loads.set(name,work);work.then(()=>loads.delete(name),()=>loads.delete(name));return work;
}
function updateDiag(){const d=window.QLNH_CHRISTMAS_DIAGNOSTICS;if(d){d.configStatus=publicStatus;d.revision=cfg.revision;d.active=committed==='christmas';if(publicError)d.lastError=publicError;}}
function classes(selected){root.classList.toggle('login75',selected==='default');root.classList.toggle('theme-lunar',selected==='lunar');root.classList.toggle('theme-newyear',selected==='newyear');root.classList.toggle('theme-christmas',selected==='christmas');root.classList.toggle('theme-2011',selected==='teacher');root.classList.toggle('theme-civic-heritage',selected==='default');}
function commit(selected){
 const on=selected==='christmas',teacherOn=selected==='teacher';
 // Apply classes and dispatch in one synchronous task, after the bundle is ready.
 classes(selected);
 committed=selected;pending=false;
 const pageColor=selected==='lunar'?'#8E171C':selected==='newyear'?'#F6F5F1':on?'#fffefc':teacherOn?'#F1C6D7':'#8B1425';
 if(!window.QLNH_STARTUP?.active){const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=pageColor;}
 const icon=document.querySelector('link[rel=icon]');if(icon){const href=on?'./christmas-icon.svg':teacherOn?'./icon-2011-192.png':'./icon-192.png';if(icon.getAttribute('href')!==href)icon.setAttribute('href',href);icon.setAttribute('type',on?'image/svg+xml':'image/png');}
 const touch=document.querySelector('link[rel=apple-touch-icon]');if(touch){const href=teacherOn?'./icon-2011-180.png':'./icon-180.png';if(touch.getAttribute('href')!==href)touch.setAttribute('href',href);}
 const next=JSON.stringify([selected,cfg]);if(signature!==next){signature=next;window.dispatchEvent(new CustomEvent('qlnh:season',{detail:{christmas:on,theme:selected,config:cfg}}));}
 const photo=document.querySelector('#home .hero-photo img[data-qlnh-default-src]');if(photo){if(selected==='default'&&photo.parentElement.getClientRects().length){if(!photo.hasAttribute('src')){photo.style.removeProperty('display');photo.src=photo.dataset.qlnhDefaultSrc;}}else photo.removeAttribute('src');}
 root.classList.remove('qlnh-theme-preload');clearTimeout(visualDeadline);updateDiag();window.QLNH_STARTUP?.themeReady(selected,pageColor);
}
// Prepare before committing; retain the previous theme during a later switch.
function boundedWait(work,ms){
 return new Promise(resolve=>{const timer=setTimeout(resolve,ms);Promise.resolve(work).then(()=>{clearTimeout(timer);resolve();},()=>{clearTimeout(timer);resolve();});});
}
function prepareTheme(name){
 if(!bundles[name]||prepared.has(name))return Promise.resolve();
 if(preparing.has(name))return preparing.get(name);
 const work=ensureBundle(name).then(async()=>{
   if(name==='newyear'&&typeof window.QLNH_NY_PREPARE_STARTUP==='function'){
     await boundedWait(window.QLNH_NY_PREPARE_STARTUP(),2500);
   }
   prepared.add(name);
 });
 preparing.set(name,work);
 work.then(()=>preparing.delete(name),()=>preparing.delete(name));
 return work;
}
function apply(){
 if(!domReady||!configReady||basicFallback)return;
 const selected=resolve();window.QLNH_STARTUP?.select(selected);if(target!==selected){target=selected;generation++;}
 const seq=generation;
 if(!bundles[selected]||prepared.has(selected)){commit(selected);return;}
 if(waiting===seq)return;
 waiting=seq;
 prepareTheme(selected).then(()=>{
   if(seq!==generation||resolve()!==selected)return;
   waiting=-1;commit(selected);
 }).catch(error=>{
   if(seq!==generation)return;
   waiting=-1;console.warn('[QLNH season]',error.message);
   if(pending)themeUnavailable();
 });
}
function complete(name){initial.delete(name);if(!initial.size){configReady=haveConfig();clearTimeout(bootDeadline);if(configReady)apply();else themeUnavailable();}}
const bootDeadline=setTimeout(()=>{configReady=haveConfig();if(configReady)apply();else themeUnavailable();},6800);
// Do not commit a wrong default on a timer. Keep the single intro and offer explicit recovery.
const visualDeadline=setTimeout(()=>{if(pending)themeUnavailable();},9500);
function useBasicTheme(){basicFallback=true;handoff=null;generation++;target=null;waiting=-1;clearTimeout(bootDeadline);commit('default');}
function setConfig(v,cache=true){acceptManager(v?.themeManager,cache);cfg=safe(v);if(cache){writePart('christmas',cfg);legacyChristmasReady=true;liveLegacyChristmas=true;}if(haveConfig()){configReady=true;clearTimeout(bootDeadline);}apply();}
async function refreshPublic(){
 if(fetching)return fetching;const gateway=String(window.QLNH_GATEWAY_URL||'').replace(/\/+$/,'');lastFetch=Date.now();
 if(!/^https:\/\//.test(gateway)){publicStatus='missing-gateway';complete('christmas');updateDiag();return;}
 publicStatus='loading';updateDiag();const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6000);
 fetching=(async()=>{try{const r=await fetch(gateway+'/api/guest/data?action=christmas',{credentials:'omit',cache:'no-store',signal:ctrl.signal});if(!r.ok)throw Error('Christmas API HTTP '+r.status);const x=await r.json();if(x.success!==true)throw Error('Invalid configuration');setConfig(x);publicStatus='ok';publicError=null;}catch(e){publicStatus='cached-or-default';publicError=String(e.message||e);console.warn('[QLNH season] Public configuration unavailable:',publicError);}finally{clearTimeout(timer);fetching=null;complete('christmas');updateDiag();}})();return fetching;
}
function start(){if(domReady)return;domReady=true;if(['default','lunar','teacher','christmas','newyear'].includes(demo)){const exit=document.createElement('button');exit.textContent='Xem trước · Thoát';exit.style.cssText='position:fixed;bottom:12px;right:12px;z-index:2147483646;background:#234f41;color:white;padding:12px;border-radius:12px';exit.onclick=()=>{const u=new URL(location.href);u.searchParams.delete('previewTheme');location.replace(u)};document.body.append(exit)}refreshPublic();apply();document.addEventListener('visibilitychange',()=>{if(!document.hidden){apply();refreshPublic();}});setInterval(()=>{if(document.hidden)return;apply();const period=committed==='lunar'?60000:15000;if(Date.now()-lastFetch>=period)refreshPublic();},15000);}
window.QLNH_SEASON={version:'75.2.4',rememberForReload,useBasicTheme,safe,active,defaults,get config(){return cfg},get christmas(){return committed==='christmas'},get theme(){return committed||'default'},get pending(){return pending},get now(){return serverBase?serverBase+performance.now()-monoBase:Date.now()},get publicStatus(){return publicStatus},complete,cacheTeacher(value){legacyTeacherReady=true;liveLegacyTeacher=true;writePart('teacher',{mode:value.mode,start:value.start,end:value.end});},setTeacher(on,snapshot){teacher=!!on;acceptManager(snapshot);if(haveConfig())configReady=true;apply();},setConfig,refresh:apply};
const td={mode:'auto',start:'2026-11-13T00:00',end:'2026-11-20T23:59'},tc=readPart('teacher');
const teacherBoot=tc&&['on','off','auto'].includes(tc.mode)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(tc.start||'')&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(tc.end||'')?tc:td;
window.QLNH_THEME2011_BOOT=teacherBoot;teacher=active(teacherBoot);
if(haveConfig())configReady=true;
if(configReady)window.QLNH_STARTUP?.select(resolve());
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
