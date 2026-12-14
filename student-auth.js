/* LỚP 2505QLNH V15 – student login, remember device, first-time password reset. */
(()=>{'use strict';
 const API=String(window.QLNH_GATEWAY_URL||'').replace(/\/+$/,'');
 const KEY='qlnh_student_session_v15';const GUEST_PREF='qlnh_guest_preference_v16_3';
 const $=x=>document.getElementById(x);const gate=$('studentAuthGate'),msg=$('studentAuthMessage');
 const loginForm=$('studentLoginForm'),changeForm=$('studentPasswordForm');
 const btn=$('studentLogoutBtn');
 let token='',me=null,baseLoaded=false,privateLoaded=false,restoring=false,pendingTarget=null,aclPollBusy=false;
 const pagePerm={class:'class',doan:'doan',hoi:'hoi',activities:'activities',attendance:'attendance',ballot:'ballot',voteStandalone:'ballot',news:'news',notices:'news',newsDetail:'news',pushPrefs:'notifications',notificationCenter:'notifications',exams:'exams',documents:'documents',funds:'funds'};
 window.QLNH_ACL_HAS=k=>!me||!Array.isArray(me.allowed)||me.allowed.includes(k);
 window.QLNH_ACL_PAGE=page=>!pagePerm[page]||window.QLNH_ACL_HAS(pagePerm[page]);
 function applyAcl(){for(const n of document.querySelectorAll('[data-page]')){const deny=!window.QLNH_ACL_PAGE(n.dataset.page);n.classList.toggle('qlnh-acl-hidden',deny);}for(const [id,perm] of [['homeEvents','activities'],['homeNotices','news'],['v17Upcoming','exams']]){const n=$(id);if(n)n.classList.toggle('qlnh-acl-hidden',!window.QLNH_ACL_HAS(perm));}}
 const accessSig=x=>JSON.stringify(Array.isArray(x?.allowed)?[...x.allowed].sort():null);
 async function checkAcl(){if(!token||!me||me.mustChange||document.hidden||aclPollBusy)return;aclPollBusy=true;try{const next=(await request('/api/me')).student;if(next&&accessSig(next)!==accessSig(me)){location.reload();}}catch(e){if(e.status===401){token='';me=null;storageDrop();location.reload();}}finally{aclPollBusy=false;}}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkAcl();});setInterval(checkAcl,45000);
 window.addEventListener('qlnh-acl-denied',checkAcl);
 window.QLNH_GUEST=false;
 const loadStatus=$('studentAuthLoadingStatus'),loadActions=$('studentAuthLoadingActions');
 function say(v,error=false){msg.textContent=v;msg.style.color=error?'#B42318':'#485268';}
 function storageGet(){try{return localStorage.getItem(KEY)||'';}catch(e){return ''}}
 function storageSet(t){try{localStorage.setItem(KEY,t)}catch(e){say('Trình duyệt đang chặn ghi nhớ, lần sau có thể phải đăng nhập lại.',true)}}
 function storageDrop(){try{localStorage.removeItem(KEY)}catch(e){}}
 const inFlightReads=new Map();
 function request(path,opts={}){const method=String(opts.method||'GET').toUpperCase(),credential=opts.credential===undefined?token:opts.credential;const read=/^\/api\/(?:me$|fund$|v17\/(?:docs|exams|reports)(?:\?|$)|eng39\/list$|v26\/data$|notification-state$|(?:guest\/)?data\?action=(?:publicData|newsList|newsDetail|notificationFeed|attendanceMine)(?:&|$))/.test(path);if(method!=='GET'){inFlightReads.clear();const work=requestRaw(path,opts);const done=()=>inFlightReads.clear();work.then(done,done);return work;}if(!read||opts.signal||opts.data!==undefined)return requestRaw(path,opts);const key=JSON.stringify([credential,path]);let work=inFlightReads.get(key);if(!work){work=requestRaw(path,opts);inFlightReads.set(key,work);const done=()=>{if(inFlightReads.get(key)===work)inFlightReads.delete(key);};work.then(done,done);}return work.then(x=>JSON.parse(JSON.stringify(x)));}
 async function requestRaw(path,opts={}){
   if(!/^https:\/\//.test(API)||API.includes('REPLACE-WITH'))throw Error('Chưa cấu hình cổng đăng nhập sinh viên trong student-auth-config.js');
   const {method='GET',data,credential=token,signal}=opts;
   const headers={};if(data!==undefined)headers['content-type']='application/json';if(credential)headers.authorization='Bearer '+credential;
   let response;try{response=await fetch(API+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),cache:'no-store',credentials:'omit',signal});}catch(e){throw Error('Không thể kết nối máy chủ. Kiểm tra mạng và địa chỉ Worker.');}
   const json=await response.json().catch(()=>({message:'Phản hồi máy chủ không hợp lệ'}));
   if(!response.ok){if(response.status===403&&credential&&/Không được cấp quyền|không được cấp quyền/i.test(String(json.message||'')))window.dispatchEvent(new Event('qlnh-acl-denied'));const err=new Error(json.message||'Yêu cầu thất bại');err.status=response.status;throw err;}
   if(method!=='GET'&&!path.startsWith('/api/project-one/'))window.QLNH_P69_DIRTY?.();
   return json;
 }
 window.QLNH={
   request,
   get authToken(){return token},
   get student(){return me},
   async data(action,params={}){const q=new URLSearchParams({action});for(const [k,v] of Object.entries(params))q.set(k,String(v));return request((window.QLNH_GUEST?'/api/guest/data?':'/api/data?')+q,{credential:window.QLNH_GUEST?'':token})},
   async write(action,payload={}){if(window.QLNH_GUEST){requestStudentLogin('activities');throw Error('Vui lòng đăng nhập để sử dụng chức năng này');}return request('/api/write',{method:'POST',data:{...payload,action}})},
   async uploadAttendancePhoto(payload={}){if(window.QLNH_GUEST||!token){requestStudentLogin('attendance');throw Error('Vui lòng đăng nhập để điểm danh');}return request('/api/attendance/photo',{method:'POST',data:payload})}
 };
  // V60: opt-in general usage. No page names, clicks, key values or device identifiers sent.
 let v60Pref=null,v60Last=0,v60Busy=false,v60Owner='',v60Epoch=0;
 const v60SafePages=new Set(['home','news','newsDetail','notices','documents','class','doan','hoi']);
 function v60Eligible(){return token&&me&&!me.mustChange&&!window.QLNH_GUEST&&!document.hidden&&v60SafePages.has(document.body.getAttribute('data-current-page')||document.querySelector('.page.current')?.id||'');}
 async function v60Sample(){if(!v60Eligible()||!v60Pref?.enabled||!v60Pref?.allowed||v60Busy||Date.now()-v60Last<900000)return;v60Last=Date.now();v60Busy=true;const owner=token,epoch=v60Epoch;try{await request('/api/v60/sample',{method:'POST',data:{},credential:owner});}catch(_){}finally{if(epoch===v60Epoch)v60Busy=false;}}
 function v60Clear(){v60Epoch++;v60Pref=null;v60Last=0;v60Busy=false;v60Owner='';for(const id of ['v60Privacy','v611Consent'])$(id)?.remove();}
 const v611Text=()=>`Website lớp xin phép ghi nhận số lượt sử dụng ước tính, ngày hoạt động và mẫu hoạt động (tối đa một mẫu mỗi 15 phút) gắn với tài khoản sinh viên. Admin chính có thể xem số liệu tổng hợp theo ngày trong tối đa ${v60Pref?.retention||30} ngày. Không ghi nội dung, vị trí, trang riêng tư hoặc thông tin thiết bị trong thống kê cá nhân. Việc từ chối không ảnh hưởng đến quyền sử dụng website. Thống kê chung website được quản lý riêng. Bạn có thể thay đổi lựa chọn trong menu Quyền riêng tư bất cứ lúc nào.`;
 async function v60Init(){
   v60Clear();const epoch=v60Epoch,owner=token;if(!owner||!me||me.mustChange)return;v60Owner=owner;
   try{
    const r=await request('/api/v60/preferences',{method:'POST',data:{},credential:owner});if(epoch!==v60Epoch||token!==owner)return;v60Pref=r;
    const current=()=>epoch===v60Epoch&&token===owner;const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
    let saving=false,dialog=null;const status=el('p');status.setAttribute('role','status');const b=el('button');b.type='button';b.style.cssText='padding:8px;white-space:normal;';
    const draw=()=>{status.textContent=(v60Pref.allowed?'Đã đồng ý.':v60Pref.chosen===true?'Đã từ chối.':'Chưa lựa chọn.')+(v60Pref.enabled?'':' Admin đang tắt thu thập.');b.textContent=v60Pref.allowed?'Rút lại đồng ý và xóa số liệu của tôi':'Đồng ý thống kê';b.disabled=saving||(!v60Pref.enabled&&!v60Pref.allowed);};
    async function save(allowed){if(saving||!current())return false;saving=true;draw();try{const z=await request('/api/v60/consent',{method:'POST',data:{allowed},credential:owner});if(!current())return false;if(z.allowed!==allowed)throw Error('Phản hồi không hợp lệ');v60Pref.allowed=z.allowed;v60Pref.chosen=true;if(allowed)v60Sample();else v60Last=0;return true;}catch(_){return false;}finally{saving=false;if(current())draw();}}
    function popup(){
     if(!current()||!v60Pref.enabled||v60Pref.chosen!==false||$('v611Consent'))return;
     dialog=el('dialog');dialog.id='v611Consent';dialog.setAttribute('aria-labelledby','v611ConsentTitle');dialog.setAttribute('aria-describedby','v611ConsentText');
     const tag=el('div','LỚP 2505QLNH · QUYỀN RIÊNG TƯ');tag.className='v611-label';const title=el('h2','Cho phép thống kê sử dụng?');title.id='v611ConsentTitle';const text=el('p',v611Text());text.id='v611ConsentText';const message=el('p');message.className='v611-message';message.setAttribute('role','status');const actions=el('div');actions.className='v611-actions';
     const no=el('button','Không đồng ý'),yes=el('button','Đồng ý');no.type=yes.type='button';no.className='v611-choice';yes.className='v611-choice';
     const later=el('button','Để sau');later.type='button';later.className='v611-later';
     function dismiss(){if(dialog?.open)dialog.close();dialog?.remove();dialog=null;}
     async function pick(value){if(saving)return;no.disabled=yes.disabled=later.disabled=true;message.textContent='Đang lưu lựa chọn…';const ok=await save(value);if(!current()||!dialog)return;if(ok){dismiss();return;}message.textContent='Chưa lưu được lựa chọn. Vui lòng thử lại hoặc chọn Để sau.';no.disabled=yes.disabled=later.disabled=false;}
     no.onclick=()=>void pick(false);yes.onclick=()=>void pick(true);later.onclick=dismiss;dialog.addEventListener('cancel',e=>{e.preventDefault();if(!saving)dismiss();});
     actions.append(no,yes);dialog.append(tag,title,text,message,actions,later);document.body.append(dialog);if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    }
    const footer=document.querySelector('.drawerFooter');if(footer){const d=el('details');d.id='v60Privacy';d.style.cssText='width:100%;font-size:13px;line-height:1.5;';const summary=el('summary','Quyền riêng tư · Thống kê sử dụng');const p=el('p',v611Text());b.onclick=async()=>{if(saving)return;const allowed=!v60Pref.allowed;if(!await save(allowed)&&current())status.textContent='Không thể lưu lựa chọn. Thử lại.';};d.append(summary,p,status,b);footer.append(d);draw();}
    if(r.enabled&&r.allowed)v60Sample();else popup();
   }catch(_){/* privacy API failure must never block login */}
 }
 document.addEventListener('pointerdown',v60Sample,{passive:true});document.addEventListener('keydown',v60Sample,{passive:true});

 function showLogin(){v60Clear();if($('studentGuestBtn'))$('studentGuestBtn').hidden=false;document.getElementById('drawer')?.classList.remove('open');document.body.classList.remove('qlnh-drawer-open');if(document.getElementById('shade'))document.getElementById('shade').hidden=true;window.QLNH_GUEST=false;document.documentElement.classList.remove('qlnh-authenticated','qlnh-guest','qlnh-session-pending');gate.hidden=false;loginForm.hidden=false;changeForm.hidden=true;btn.hidden=true;}
 function showChange(){v60Clear();if($('studentGuestBtn'))$('studentGuestBtn').hidden=true;document.documentElement.classList.remove('qlnh-authenticated','qlnh-session-pending');gate.hidden=false;loginForm.hidden=true;changeForm.hidden=false;btn.hidden=false;say('Lần đầu đăng nhập: hãy tự đặt mật khẩu mới (tối thiểu 12 ký tự).');}
 const scriptLoads=new Map();let baseWork=null,privateWork=null;
 function loadOrdered(src){if(scriptLoads.has(src))return scriptLoads.get(src);const work=new Promise((resolve,reject)=>{const script=document.createElement('script');script.async=false;script.src=src;script.onload=resolve;script.onerror=()=>{script.remove();reject(Error('Không tải được '+src));};document.body.append(script);});scriptLoads.set(src,work);work.catch(()=>scriptLoads.delete(src));return work;}
 const preloadedScripts=new Set();
 async function loadGroup(sources){for(const src of sources){if(scriptLoads.has(src)||preloadedScripts.has(src))continue;const hint=document.createElement('link');hint.rel='preload';hint.as='script';hint.href=src;document.head.append(hint);preloadedScripts.add(src);}for(const src of sources)await loadOrdered(src);}
 async function loadApp(privateMode){if(!baseLoaded){if(!baseWork)baseWork=loadGroup(['./config.js','./app.js?v=67.2.0','./qlnh-v28-interface.js?v=28.1.0','./news.js?v=67.2.0','./qlnh-notices-v25.js?v=67.2.0','./qlnh-attendance-v63.js?v=67.2.0','./grand-civic-v14.js?v=16.3.1','./qlnh-document-viewer.js?v=67.1.0','./v17-student.js?v=67.2.0','./qlnh-deeplink.js?v=67.1.0','./fund-student.js?v=67.2.0','./eng39.js?v=67.2.0']).then(()=>{baseLoaded=true;}).finally(()=>{baseWork=null;});await baseWork;}if(privateMode&&!privateLoaded){if(!privateWork)privateWork=loadGroup(['./push-config.js','./push.js?v=21.3.0','./notification-center.js?v=67.2.0']).then(()=>{privateLoaded=true;}).finally(()=>{privateWork=null;});await privateWork;}}
 // V19.1: Entering guest mode must NEVER unsubscribe this browser from Web Push.
 // Guest does not load the private push module, read private data or bind any student.
 // A push subscription is browser-level state and survives normal GitHub deployments.
 // Account-targeted delivery is controlled by the authenticated Cloudflare mapping.
 async function openGuest(){
   if(token){showLogin();return;}
   window.QLNH_GUEST=true;window.QLNH_STUDENT=null;
   document.documentElement.classList.remove('qlnh-authenticated','qlnh-session-pending');
   document.documentElement.classList.add('qlnh-guest');gate.hidden=true;btn.hidden=true;
   try{localStorage.setItem(GUEST_PREF,'1');}catch(_){}
   await loadApp(false);
   // Guest must actually fetch public content (not merely reveal empty sections).
   // Retry once after scripts have loaded; no student token, Push SDK or private API.
   window.QLNH_ROUTE?.restore();
   if(typeof window.refresh==='function')void window.refresh(false,true);
   if(typeof window.QLNH_REFRESH_NEWS==='function')void window.QLNH_REFRESH_NEWS();
 }
 async function openApp(student){
   if(!Object.prototype.hasOwnProperty.call(student,'allowed'))student=(await request('/api/me')).student;
   me=student;window.QLNH_STUDENT=student;window.QLNH_GUEST=false;
   document.documentElement.classList.remove('qlnh-session-pending','qlnh-guest');
   document.documentElement.classList.add('qlnh-authenticated');gate.hidden=true;btn.hidden=false;
   try{localStorage.removeItem(GUEST_PREF);}catch(_){}
   const n=$('studentAccountName');if(n)n.textContent=student.name||student.mssv;
   await loadApp(false);applyAcl();window.QLNH_P69_AUTH?.();const startupUrl=location.href,initialQuery=new URL(startupUrl).searchParams;const special=[...initialQuery.keys()].some(k=>['activity','series','vote','congress','proposal','results','attendance','qlnh_doc','qlnh_exam','v17','v64pub','v40-inbox','birthday','fund','eng39','support69'].includes(k));if(!special&&!pendingTarget&&location.hash!=='#qlnh-page-notificationCenter')window.QLNH_ROUTE?.restore();v60Init().catch(()=>{});const privateReady=loadApp(true).catch(e=>console.warn('Không tải được thông báo đẩy:',e.message));
   const deepLink=!!new URL(location.href).searchParams.toString().match(/(?:^|&)(activity|series|vote|congress|proposal|results|attendance)=/);
   if(deepLink&&typeof v8DeepLinkDone!=='undefined')v8DeepLinkDone=false;
   if(typeof window.refresh==='function')void window.refresh(false,true);
   else if(typeof refresh==='function')void refresh(false,true);
   if(window.QLNH_ACL_HAS('news')&&typeof window.QLNH_REFRESH_NEWS==='function')void window.QLNH_REFRESH_NEWS();
   if(!special&&!location.hash&&(window.QLNH_ACL_HAS('exams')||window.QLNH_ACL_HAS('documents')))window.QLNH_V17_REFRESH?.();
   if(new URL(location.href).searchParams.has('fund')&&typeof window.nav==='function')window.nav('funds',false,{restore:true});
   const v17Target=new URL(location.href).searchParams.get('v17');
   if(['documents','exams'].includes(v17Target)&&typeof window.nav==='function')window.nav(v17Target,false,{restore:true});
   if(pendingTarget&&!deepLink&&typeof window.nav==='function'&&!new URL(location.href).searchParams.has('qlnh_doc'))window.nav(pendingTarget);
   pendingTarget=null;
   // Do not consume a direct content route before app scripts and authentication are ready.
   if(initialQuery.has('v64pub')||initialQuery.has('v40-inbox')||initialQuery.has('birthday')||location.hash==='#qlnh-page-notificationCenter')await privateReady;
   if(location.href===startupUrl){try{const handled=await window.QLNH_V192_HANDLE_URL?.(startupUrl);if(!handled&&location.href===startupUrl&&(special||location.hash==='#qlnh-page-notificationCenter'))window.QLNH_ROUTE?.restore();}catch(e){console.warn('Không mở được nội dung trực tiếp:',e);}}
   window.QLNH_ENG39_REFRESH?.();if(location.href===startupUrl)window.QLNH_ENG39_LINK?.();
 }
 function requestStudentLogin(page){
   pendingTarget=typeof page==='string'&&['activities','attendance','pushPrefs','notificationCenter','ballot','doan','hoi','exams','documents','funds'].includes(page)?page:'home';
   const dialog=$('guestAuthDialog');if(dialog){dialog.hidden=false;$('guestAuthConfirm')?.focus();}
 }
 window.QLNH_GUEST_REQUIRE_LOGIN=requestStudentLogin;
 $('guestAuthCancel')?.addEventListener('click',()=>{$('guestAuthDialog').hidden=true;});
 $('guestAuthConfirm')?.addEventListener('click',()=>{$('guestAuthDialog').hidden=true;showLogin();$('studentMssv')?.focus();});
 $('drawerGuestLogin')?.addEventListener('click',()=>{pendingTarget=null;showLogin();});
 $('guestHeaderLogin')?.addEventListener('click',()=>{pendingTarget=null;showLogin();});
 $('studentGuestBtn')?.addEventListener('click',async()=>{try{if(token){say('Thiết bị còn phiên đăng nhập; vui lòng đăng xuất trước khi dùng chế độ khách.',true);return;}me=null;storageDrop();await openGuest();}catch(e){showLogin();say(e.message,true);}});
 async function restore(){
   if(restoring)return;
   token=storageGet();if(!token){let useGuest=false;try{useGuest=localStorage.getItem(GUEST_PREF)==='1'}catch(_){}if(useGuest){try{await openGuest()}catch(e){showLogin();say(e.message,true)}}else showLogin();return;}
   restoring=true;document.documentElement.classList.add('qlnh-session-pending');
   if(loadActions)loadActions.style.display='none';
   if(loadStatus)loadStatus.textContent='Đang xác minh thiết bị và mở trang chính…';
   try{
     const response=await request('/api/me');
     if(!response||!response.student)throw Error('Không đọc được trạng thái tài khoản.');
     me=response.student;
     if(me.mustChange)showChange();else await openApp(me);
   }catch(e){
     // Only an explicit 401/403 may invalidate a remembered session.
     // Offline/server errors must not silently log the student out.
     if(e.status===401||e.status===403){
       token='';me=null;storageDrop();showLogin();
       say('Phiên đăng nhập đã hết hạn hoặc bị thu hồi. Vui lòng đăng nhập lại.',true);
     }else{
       if(loadStatus)loadStatus.textContent='Chưa thể kết nối để xác minh phiên đăng nhập. Kiểm tra mạng rồi thử lại.';
       if(loadActions)loadActions.style.display='flex';
     }
   }finally{restoring=false;}
 }
 if($('studentAuthRetry'))$('studentAuthRetry').addEventListener('click',restore);
 if($('studentAuthForgetDevice'))$('studentAuthForgetDevice').addEventListener('click',async()=>{
   if(token){await logout();return;} // Explicitly detach before clearing an active session.
   token='';me=null;storageDrop();showLogin();say('Đã chuyển sang đăng nhập tài khoản khác.');
 });
 window.addEventListener('online',()=>{
   if(document.documentElement.classList.contains('qlnh-session-pending')&&storageGet())restore();
 });
 loginForm.addEventListener('submit',async e=>{e.preventDefault();const submit=loginForm.querySelector('button[type=submit]');submit.disabled=true;say('Đang xác minh tài khoản…');
   try{const payload={mssv:$('studentMssv').value.trim(),password:$('studentPassword').value};const result=await request('/api/login',{method:'POST',data:payload,credential:''});token=result.token;storageSet(token);$('studentPassword').value='';me=result.student;
     if(me.mustChange)showChange();else await openApp(me);
   }catch(err){say(err.message,true)}finally{submit.disabled=false;}
 });
 changeForm.addEventListener('submit',async e=>{e.preventDefault();const a=$('studentNewPassword').value,b=$('studentConfirmPassword').value;
   if(a!==b)return say('Hai mật khẩu không trùng khớp.',true);if(a.length<12)return say('Mật khẩu phải có ít nhất 12 ký tự.',true);
   const button=changeForm.querySelector('button[type=submit]');button.disabled=true;
   try{await request('/api/password',{method:'POST',data:{password:a}});changeForm.reset();const r=await request('/api/me');await openApp(r.student);}catch(err){say(err.message,true)}finally{button.disabled=false;}
 });
 async function logout(){
   // Logout detaches account delivery on the server, but retains the browser's
   // already-granted Web Push subscription. Do NOT optOut()/unsubscribe() here.
   window.QLNH_PUSH_LOGGING_OUT=true;
   try{
     if(typeof window.QLNH_V17_UNBIND_DEVICE==='function'){
       await window.QLNH_V17_UNBIND_DEVICE();
     }else{
       const sid=(window.OneSignal?.User?.PushSubscription?.id||
         localStorage.getItem('qlnh_push_bound_subscription_v19_1')||'');
       if(sid&&token)await request('/api/v17/push-device',{method:'POST',data:{action:'unbind',subscriptionId:sid}});
     }
     try{localStorage.removeItem('qlnh_push_bound_subscription_v19_1');}catch(_){}
   }catch(e){
     // Fail closed: never leave this device bound to a previous student account
     // when local session is cleared without server confirmation.
     window.QLNH_PUSH_LOGGING_OUT=false;
     say('Chưa thể tách thiết bị khỏi tài khoản để đăng xuất an toàn. Kiểm tra mạng rồi thử lại.',true);
     return;
   }
   try{await request('/api/logout',{method:'POST',data:{}})}catch(e){}
   v60Clear();token='';me=null;storageDrop();window.QLNH_STUDENT=null;window.QLNH_GUEST=false;window.QLNH_P69_CLEAR?.();
   try{localStorage.removeItem(GUEST_PREF)}catch(_){}
   // Explicitly logged-out users no longer receive targeted student notifications;
   // an existing browser permission is preserved for their next authorized login.
   location.replace(location.pathname);
 }
 document.querySelectorAll('[data-student-logout]').forEach(b=>b.addEventListener('click',logout));
 btn.addEventListener('click',logout);
 restore();
})();
