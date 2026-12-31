/* Same-origin integration, no tokens sent to parent or child. */
(()=>{'use strict';const games=['cangua','sacmau'],name=location.pathname.split('/').filter(Boolean).findLast?.(v=>games.includes(v))||games.find(v=>location.pathname.includes('/'+v+'/'));if(!name)return;
const query=new URLSearchParams(location.search),themes=['civic','teacher','christmas','newyear','lunar'];
if(window===parent){const u=new URL('../',location.href),room=query.get('room');if(/^[A-HJ-NP-Z2-9]{6}$/.test(room||''))u.searchParams.set('room',room);u.hash='qlnh-game-'+name;location.replace(u.href);return;}
if(query.get('embedded')!=='1')return;
let sameOrigin=false;try{sameOrigin=parent.location.origin===location.origin}catch{}if(!sameOrigin)return;
const root=document.documentElement;root.dataset.qlnhEmbedded='1';root.dataset.theme=themes.includes(query.get('theme'))?query.get('theme'):'civic';root.dataset.game=name;
window.QLNH_V76_ROOM_ACTIVE=()=>['roomPanel','playPanel','waiting','game','endPanel','result'].some(id=>{const el=document.getElementById(id);return el&&!el.hidden&&getComputedStyle(el).display!=='none'});
window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.type==='qlnh-v76-theme'&&themes.includes(e.data.theme))root.dataset.theme=e.data.theme;});
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;try{const u=new URL(a.href);const main=new URL('../',location.href);if(u.origin===location.origin&&(u.pathname===main.pathname||u.pathname===main.pathname+'index.html'))a.target='_top';}catch{}},true);
window.addEventListener('DOMContentLoaded',()=>{const main=document.querySelector('main'),header=document.querySelector('header');if(!main)return;let last=0;const report=()=>{const height=Math.ceil(main.getBoundingClientRect().bottom+(window.scrollY||0)+16);if(height!==last){last=height;parent.postMessage({type:'qlnh-v76-height',height},location.origin);}};new ResizeObserver(report).observe(main);if(header)new ResizeObserver(report).observe(header);document.fonts?.ready.then(report);report();});
})();
