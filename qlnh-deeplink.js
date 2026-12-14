/* V69.2 — Single same-origin dispatcher for notifications, shared links and history. */
(()=>{'use strict';
 const validId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,130}$/.test(id);
 const base=new URL('./',location.href);
 const normalize=raw=>{try{const u=new URL(raw,location.href);return u.origin===location.origin&&(u.pathname===base.pathname||u.pathname===base.pathname+'index.html')?u:null;}catch(_){return null;}};
 const branch=v=>v==='ChiDoan'||v==='ChiHoi';
 function resolve(raw){const u=normalize(raw);if(!u)return null;const q=u.searchParams;
  const one=(key,page)=>validId(q.get(key))?{page,extra:{[key]:q.get(key)}}:null;
  if(q.has('support69'))return one('support69','support69');
  if(q.get('supportView')==='new')return {page:'support69',extra:{supportView:'new'}};
  if(q.has('v64pub'))return one('v64pub','notificationCenter');
  for(const key of ['v40-inbox','birthday'])if(q.get(key)==='1')return {page:'notificationCenter',extra:{[key]:'1'}};
  if(q.has('attendance'))return one('attendance','attendance');
  if(q.has('qlnh_doc')){const r=one('qlnh_doc','documents');if(r&&q.get('qlnh_preview')==='1')r.extra.qlnh_preview='1';return r;}
  if(q.has('qlnh_exam'))return one('qlnh_exam','exams');
  if(['documents','exams'].includes(q.get('v17')))return {page:q.get('v17'),extra:{v17:q.get('v17')}};
  if(q.has('news'))return /^TIN_[A-Z0-9_-]{6,80}$/.test(q.get('news'))?one('news','newsDetail'):null;
  for(const key of ['activity','series'])if(q.has(key))return one(key,'activities');
  for(const key of ['vote','congress','proposal','results'])if(q.has(key)){const b=q.get(key);if(!branch(b))return null;const extra={[key]:b};if(key==='results'&&validId(q.get('run')))extra.run=q.get('run');return {page:b==='ChiHoi'?'hoi':'doan',extra};}
  if(q.get('fundTab')==='ledger'){const extra={fundTab:'ledger'};if(/^20\d{2}-20\d{2}$/.test(q.get('fundYear')||''))extra.fundYear=q.get('fundYear');return {page:'funds',extra};}
  if(q.has('fund'))return q.get('fund')==='1'?{page:'funds',extra:{}}:one('fund','funds');
  for(const key of ['khao-sat','eng39'])if(q.has(key)){const id=q.get(key);return id==='1'?{page:'eng39',extra:{}}:validId(id)?{page:'eng39',extra:{'khao-sat':id}}:null;}
  if(u.hash.startsWith('#qlnh-page-')){const page=u.hash.slice(11);if(document.getElementById(page)?.classList.contains('page')&&!['newsDetail','voteStandalone','ballot'].includes(page))return {page,extra:{}};}
  return null;
 }
 function allowed(route){return route&&(!window.QLNH_STUDENT||!window.QLNH_ACL_PAGE||window.QLNH_ACL_PAGE(route.page))&&(!window.QLNH_GUEST||['home','class','doan','hoi','news','newsDetail','notices','games'].includes(route.page));}
 async function dispatch(route,restore){if(!route||!allowed(route))return false;const {page,extra}=route;const q=extra;
  if(restore){if(window.nav(page,false,{restore:true})===false)return false;}
  else if(window.QLNH_ROUTE.open(page,extra)===false)return false;
  // A newer click/pop must win over delayed API responses. Individual renderers guard their own fetches.
  const href=location.href,owner=window.QLNH?.authToken;
  const current=()=>href===location.href&&owner===window.QLNH?.authToken;
  if(q.activity||q.series||q.vote||q.congress||q.proposal||q.results){return !!(await window.QLNH_V692_LEGACY_OPEN?.());}
  if(q.attendance&&window.QLNH_ATTENDANCE_OPEN){await window.QLNH_ATTENDANCE_OPEN(q.attendance);return true;}
  if(q.qlnh_doc&&window.QLNH_V192_OPEN_DOC){await window.QLNH_V192_OPEN_DOC(q.qlnh_doc,{preview:q.qlnh_preview==='1'});return true;}
  if(q.qlnh_exam&&window.QLNH_V192_FOCUS_EXAM){await window.QLNH_V192_FOCUS_EXAM(q.qlnh_exam);return true;}
  return true;
 }
 window.QLNH_V692_RESOLVE=resolve;
 window.QLNH_V192_HANDLE_URL=async raw=>{const u=normalize(raw||location.href);if(!u||u.href!==location.href)return false;const route=resolve(u.href);if(!route)return false;
  // Never open a private route during unauthenticated startup.
  if(!window.QLNH?.authToken){if(!window.QLNH_GUEST)return false;if(!allowed(route)){window.QLNH_GUEST_REQUIRE_LOGIN?.(route.page);return true;}}
  return dispatch(route,true);
 };
 window.QLNH_V192_OPEN_NOTIFICATION=async raw=>{const route=resolve(raw);if(!route||!window.QLNH?.authToken||window.QLNH_GUEST)return false;return dispatch(route,false);};
 // app.js alone owns popstate. No navigation via location.assign()/reload here.
})();
