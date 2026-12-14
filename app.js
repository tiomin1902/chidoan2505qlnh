'use strict';
const $=id=>document.getElementById(id);let state=null,latestTime=0,nuClockOffset=0;
const nuServerNow=()=>Date.now()+nuClockOffset;
const interval=Math.max(60000,Number(window.CLASS_REFRESH_MS)||60000);const API=window.CLASS_API_URL;
document.body.setAttribute('data-current-page','home');
const viTime=v=>window.QLNH_FORMAT_TIME(v);
const multiline=v=>html(v).replace(/\r\n?|\n/g,'\n').replace(/\n/g,'<br>');
const html=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bool=v=>v===true||String(v).toLowerCase()==='true';
const hasInfo=v=>{const t=String(v??'').trim();return !!t&&!['đang cập nhật','chưa cập nhật','sẽ cập nhật','null','undefined'].includes(t.toLowerCase())};
const newestRank=x=>{const d=Date.parse(x?.createdAt||x?.created||x?.updatedAt||x?.updated||x?.eventTime||x?.opensAt||'');return Number.isFinite(d)?d:0;};
const metaLine=(label,value)=>hasInfo(value)?`<span class="metaLine"><b>${html(label)}</b>${html(value)}</span>`:'';

function closeMenu(){const d=$('drawer'),shade=$('shade'),btn=$('menuBtn');d?.classList.remove('open');document.body.classList.remove('qlnh-drawer-open');if(shade)shade.hidden=true;btn?.setAttribute('aria-expanded','false');}
// V69.2: a single same-document navigation history; never store private data in URLs.
const ql671PagePrefix='#qlnh-page-',ql671ToolHashes=new Set(['#qlnh-tools','#qlnh-exam','#qlnh-gpa','#qlnh-gpa-course','#qlnh-gpa-semester','#qlnh-gpa-cumulative','#qlnh-gpa-target']);
const ql671DeepKeys=['news','activity','series','vote','congress','proposal','results','run','attendance','qlnh_doc','qlnh_preview','qlnh_exam','v17','v64pub','v40-inbox','birthday','fund','fundTab','fundYear','eng39','khao-sat','support69','supportView'];
const qlNavId=Date.now().toString(36)+Math.random().toString(36).slice(2);let qlBackBusy=false;
const qlPage=()=>document.body.dataset.currentPage||'home';
function qlState(){const s=history.state;return s?.qlnhNavId===qlNavId?s:{qlnhNavId:qlNavId,depth:0,page:qlPage(),scroll:0};}
function qlSeed(){try{history.replaceState(qlState(),'',location.href);history.scrollRestoration='manual';}catch(_){}}
qlSeed();
function ql671Write(hash,replace=false,extra={}){const u=new URL(location.href);for(const k of ql671DeepKeys)u.searchParams.delete(k);for(const [k,v] of Object.entries(extra))if(ql671DeepKeys.includes(k)&&v!=null&&v!=='')u.searchParams.set(k,String(v));u.hash=hash;if(u.href===location.href)return;try{const old=qlState();if(!replace)history.replaceState({...old,scroll:window.scrollY},'',location.href);const page=hash.startsWith(ql671PagePrefix)?hash.slice(ql671PagePrefix.length):'games';history[replace?'replaceState':'pushState']({qlnhNavId:qlNavId,depth:old.depth+(replace?0:1),page,from:replace?old.from:qlPage(),scroll:0},'',u.href);}catch(_){}}
function qlBack(fallback='home'){if(qlBackBusy)return;const s=qlState();if(s.depth>0){qlBackBusy=true;history.back();setTimeout(()=>{qlBackBusy=false;},500);return;}nav(fallback,false,{replace:true,explicit:true});}
const qlBackLabels={home:'Trang chủ',personal69:'Trung tâm cá nhân',notificationCenter:'Thông báo',news:'Bản tin',newsDetail:'Bài viết',support69:'Hỗ trợ sinh viên',eng39:'Khảo sát và Bình chọn',activities:'Hoạt động',attendance:'Điểm danh',funds:'Quỹ lớp',documents:'Tài liệu',exams:'Lịch thi',class:'Thông tin lớp',doan:'Chi đoàn',hoi:'Chi hội',notices:'Thông báo',games:'Công cụ và trò chơi',pushPrefs:'Cài đặt thông báo'};
function qlBackLabel(fallback='home'){const s=qlState();return qlBackLabels[s.depth>0?s.from:fallback]||'Quay lại';}
function qlContextBack(page){document.querySelectorAll('.qlnh-context-back').forEach(n=>n.hidden=true);if(['home','eng39','newsDetail','voteStandalone','ballot'].includes(page)||(page==='support69'&&(new URL(location.href).searchParams.has('support69')||new URL(location.href).searchParams.has('supportView'))))return;const host=document.getElementById(page);if(!host)return;const head=host.querySelector(':scope > .content-page-head, :scope > .v17-page-head, :scope > .page-ribbon');const target=head||host;let b=target.querySelector(':scope > .qlnh-context-back');if(!b){b=document.createElement('button');b.type='button';b.className='qlnh-context-back qlnh-back-action'+(head?'':' qlnh-back-standalone');b.onclick=()=>qlBack('home');target.prepend(b);}b.textContent=qlBackLabel();b.hidden=qlState().depth<=0;}
function ql671Restore(pop=false){const u=new URL(location.href),h=u.hash;const page=h.startsWith(ql671PagePrefix)?h.slice(ql671PagePrefix.length):ql671ToolHashes.has(h)?'games':null;
 if(ql671DeepKeys.some(k=>u.searchParams.has(k))&&window.QLNH_V192_HANDLE_URL){void window.QLNH_V192_HANDLE_URL(u.href).then(ok=>{if(!ok&&location.href===u.href)console.warn('Đường dẫn không khả dụng hoặc không có quyền.');}).catch(console.warn);return true;}
 if(!page&&!h&&pop){nav('home',false,{restore:true});return true;}
 if(!page||!document.getElementById(page)?.classList.contains('page'))return false;
 if(nav(page,false,{restore:true})!==false&&page==='games')window.QLNH_GAME_OPEN_ROUTE?.();return true;}
window.QLNH_ROUTE={fundState:extra=>{if(qlPage()==='funds')ql671Write(ql671PagePrefix+'funds',true,extra);},tool:(h,replace=false)=>{if(qlPage()==='games'&&(!h||ql671ToolHashes.has(h)))ql671Write(h||ql671PagePrefix+'games',replace);},restore:ql671Restore,news:id=>ql671Write(ql671PagePrefix+'newsDetail',false,{news:id}),back:qlBack,backLabel:qlBackLabel,hasBack:()=>qlState().depth>0,open:(page,extra={},replace=false)=>nav(page,false,{extra,replace,explicit:true})};
window.addEventListener('popstate',()=>{qlBackBusy=false;const href=location.href,scroll=history.state?.scroll||0;ql671Restore(true);requestAnimationFrame(()=>requestAnimationFrame(()=>{if(location.href===href)window.scrollTo({top:scroll,behavior:'instant'});}));});
function nav(page,skipAttendanceLoad=false,options={}){if(page==='calendar')page='home';if(window.QLNH_STUDENT&&window.QLNH_ACL_PAGE&&!window.QLNH_ACL_PAGE(page)){alert('Tài khoản chưa được cấp quyền truy cập chức năng này.');return false;}if(window.QLNH_GUEST&&!['home','class','doan','hoi','news','newsDetail','notices','games'].includes(page)){window.QLNH_GUEST_REQUIRE_LOGIN?.(page);return false;}if(!document.getElementById(page)?.classList.contains('page'))return false;const oldPage=qlPage();if(!options.restore&&(oldPage!==page||options.explicit||options.extra))ql671Write(ql671PagePrefix+page,!!options.replace,options.extra||{});document.querySelectorAll('.page').forEach(n=>n.classList.toggle('current',n.id===page));document.body.setAttribute('data-current-page',page);closeMenu();window.scrollTo({top:0,behavior:'instant'});qlContextBack(page);window.QLNH_V17_PAGE?.(page);window.QLNH_FUND_PAGE?.(page);window.QLNH_V26_PAGE?.(page);window.QLNH_P69_PAGE?.(page);window.QLNH_ENG39_PAGE?.(page);window.QLNH_NEWS_PAGE?.(page);window.QLNH_INBOX_PAGE?.(page);if(page==='attendance'&&window.QLNH_STUDENT&&!skipAttendanceLoad)renderAttendance(true);return true;}
$('menuBtn').onclick=()=>{$('drawer').classList.add('open');document.body.classList.add('qlnh-drawer-open');$('shade').hidden=false;$('menuBtn').setAttribute('aria-expanded','true');$('closeBtn')?.focus();};$('closeBtn').onclick=closeMenu;$('shade').onclick=closeMenu;document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{if(window.QLNH_GUEST&&b.dataset.guestPrivate){window.QLNH_GUEST_REQUIRE_LOGIN?.(b.dataset.page);return;}nav(b.dataset.page,false,{explicit:true});if(b.dataset.page==='games')window.QLNH_GAME_OPEN_ROUTE?.()});
// V15: no public JSONP or unauthenticated POST. All data uses secure Worker.
function jsonp(action,params={}){return window.QLNH.data(action,params)}
async function write(action,payload){return window.QLNH.write(action,payload)}
function info(container,items){$(container).replaceChildren(...items.filter(([,v])=>hasInfo(v)).map(([label,val])=>{const box=document.createElement('article');box.className='infoCard';const small=document.createElement('small'),strong=document.createElement('strong');small.textContent=label;strong.textContent=String(val);box.append(small,strong);return box}))}
function parseExtras(raw){try{const x=JSON.parse(raw||'[]');return Array.isArray(x)?x.filter(v=>typeof v==='string'&&v.trim()).slice(0,150):[]}catch(e){return []}}
function personnel(prefix,head){const c=state.config||{},items=[];
 if(!bool(c[prefix+'_anNhiemKy']))items.push(['Nhiệm kỳ',c[prefix+'_nhiemKy']]);
 if(!bool(c[prefix+'_anNguoiDungDau']))items.push([head==='doan'?'Bí thư':'Chi hội trưởng',c[prefix+(head==='doan'?'_biThu':'_chiHoiTruong')]]);
 if(!bool(c[prefix+'_anCapPho'])){const key=prefix+(head==='doan'?'_phoBiThu':'_chiHoiPho');items.push([head==='doan'?'Phó Bí thư':'Chi hội phó',c[key]]);parseExtras(c[prefix+'_phoBoSung']).forEach(x=>items.push([head==='doan'?'Phó Bí thư':'Chi hội phó',x]));}
 {let vals=[1,2,3].filter(i=>!bool(c[prefix+'_anUyVien'+i])).map(i=>c[prefix+'_uyVien'+i]).filter(hasInfo);
   if(!vals.length&&hasInfo(c[prefix+'_uyVien'])&&!hasInfo(c[prefix+'_uyVien1']))vals=[c[prefix+'_uyVien']];
   const extra=parseExtras(c[prefix+'_uyVienBoSung']);let extraVisible=[];try{extraVisible=JSON.parse(c[prefix+'_uyVienBoSungVisible']||'[]');}catch(e){}
   extra.forEach((x,i)=>{if(extraVisible[i]!==false)vals.push(x)});
   vals.forEach(x=>items.push(['Ủy viên Ban Chấp hành',x]));}
 return items.filter(([,v])=>v!==undefined&&v!==null&&String(v).trim()!==''&&String(v)!=='Chưa cập nhật');}
function renderHomeEvents(){
 const target=$('homeEvents');if(!target||!state)return;
 const solo=Array.isArray(state.activities)?state.activities:[];
 const groups=Array.isArray(state.series)?state.series:[];
 const arr=[...solo.map(x=>({id:x.id,routeKey:'activity',title:x.title,date:x.eventTime||x.opensAt,location:x.location,opensAt:x.opensAt,closesAt:x.closesAt,limit:x.limit,count:x.count,unlimited:x.unlimited})),
   ...groups.map(x=>({id:x.id,routeKey:'series',title:x.title,date:x.opensAt,location:'Chuỗi hoạt động',opensAt:x.opensAt,closesAt:x.closesAt,unlimited:true,count:0}))].filter(x=>hasInfo(x.title)).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0));
 if(!arr.length){target.innerHTML='<p class="loadingLine">Hiện tại chưa có hoạt động nào để đăng ký.</p>';return}
 const humanDate=v=>{const d=new Date(v);return Number.isFinite(d.valueOf())?{d:new Intl.DateTimeFormat('vi-VN',{day:'2-digit',timeZone:'Asia/Ho_Chi_Minh'}).format(d),m:new Intl.DateTimeFormat('vi-VN',{month:'2-digit',year:'numeric',timeZone:'Asia/Ho_Chi_Minh'}).format(d)}:{d:'•',m:'SẮP DIỄN RA'}};
 const fragment=document.createDocumentFragment();arr.slice(0,3).forEach(x=>{const date=humanDate(x.date);const item=document.createElement('article');item.className='homeEventItem';item.innerHTML=`<div class="homeEventDate">${html(date.d)}<small>${html(date.m)}</small></div><div><h3>${html(x.title)}</h3><p>${html(x.location||status(x)[0])}</p></div>`;const button=document.createElement('button');button.type='button';button.textContent='XEM CHI TIẾT ↗';button.onclick=()=>{if(!x.id)return nav('activities');if(window.QLNH_ROUTE.open('activities',{[x.routeKey]:x.id})!==false)window.QLNH_V692_LEGACY_OPEN?.();};item.append(button);fragment.append(item)});target.replaceChildren(fragment);
}
function eventDateParts(value){const d=new Date(value);if(!Number.isFinite(d.valueOf()))return ['—','SỰ KIỆN'];return [new Intl.DateTimeFormat('vi-VN',{day:'2-digit',timeZone:'Asia/Ho_Chi_Minh'}).format(d),new Intl.DateTimeFormat('vi-VN',{month:'2-digit',year:'numeric',timeZone:'Asia/Ho_Chi_Minh'}).format(d)];}
function render(){if(!state)return;const c=state.config||{};
 $('slogan').textContent=c.slogan||'';$('banner').style.backgroundImage=c.bannerUrl?`linear-gradient(90deg,#15365c22,#15365c44), url(${JSON.stringify(String(c.bannerUrl))})`:'';$('banner').classList.toggle('hasBanner',!!c.bannerUrl);
 info('classCards',[
  ['Cố vấn học tập',c.coVan,'lop_anCoVan'],
  ['Lớp trưởng',c.lopTruong,'lop_anLopTruong'],
  ['Lớp phó học tập',c.lopPhoHocTap,'lop_anLopPhoHocTap'],
  ['Lớp phó phong trào',c.lopPhoPhongTrao,'lop_anLopPhoPhongTrao'],
  ['Lớp phó đời sống',c.lopPhoDoiSong,'lop_anLopPhoDoiSong']
 ].filter(([,value,flag])=>!bool(c[flag])&&value!=null&&String(value).trim()&&String(value)!=='Chưa cập nhật'));
 $('classDescription').textContent=c.moTaLop||'';
 document.getElementById('classIntroPanel').hidden=!bool(c.lop_hienMoTa===undefined?true:c.lop_hienMoTa)||!String(c.moTaLop||'').trim();
 info('doanCards',personnel('cd','doan'));info('hoiCards',personnel('ch','hoi'));
 $('doanDescription').textContent=bool(c.cd_hienMoTa===undefined?true:c.cd_hienMoTa)?(c.cd_moTa||''):'';
 $('hoiDescription').textContent=bool(c.ch_hienMoTa===undefined?true:c.ch_hienMoTa)?(c.ch_moTa||''):'';
 document.getElementById('doanIntroPanel').hidden=!bool(c.cd_hienMoTa===undefined?true:c.cd_hienMoTa)||!String(c.cd_moTa||'').trim();
 document.getElementById('hoiIntroPanel').hidden=!bool(c.ch_hienMoTa===undefined?true:c.ch_hienMoTa)||!String(c.ch_moTa||'').trim();
 if(window.QLNH_GUEST){$('doanCongress').replaceChildren();$('hoiCongress').replaceChildren();$('homeEvents').textContent='Đăng nhập để xem hoạt động';}else{renderCongress('ChiDoan','doanCongress');renderCongress('ChiHoi','hoiCongress');renderActivities();renderHomeEvents();if(document.body.dataset.currentPage==='attendance')renderAttendance();}$('syncTime').textContent='Cập nhật: '+viTime(new Date());}

// ============================================================
// ĐIỂM DANH BẰNG ẢNH XÁC THỰC — V21.2
// Camera điện thoại dùng capture=user; ảnh được nén trước khi gửi.
// ============================================================
let attendanceMineCache = null;
let attendanceRenderSeq = 0;
function attendanceParseTime_(value){
  if(value instanceof Date)return value.getTime();
  const raw=String(value==null?'':value).trim();if(!raw)return NaN;
  let m=/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?(Z|[+-]\d{2}:?\d{2})?$/i.exec(raw);
  if(!m){const v=/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(raw);if(v)m=[v[0],v[3],v[2],v[1],v[4],v[5],v[6]];}
  if(!m)return NaN;
  const y=+m[1],mo=+m[2],d=+m[3],h=+(m[4]||0),mi=+(m[5]||0),sec=+(m[6]||0),ms=+(String(m[7]||'0').padEnd(3,'0'));
  const utc=Date.UTC(y,mo-1,d,h,mi,sec,ms),check=new Date(utc);
  if(check.getUTCFullYear()!==y||check.getUTCMonth()!==mo-1||check.getUTCDate()!==d||h>23||mi>59||sec>59)return NaN;
  const zone=m[8]||'+07:00';if(zone.toUpperCase()==='Z')return utc;
  const z=/^([+-])(\d{2}):?(\d{2})$/.exec(zone);if(!z||+z[2]>23||+z[3]>59)return NaN;
  return utc-(z[1]==='-'?-1:1)*(+z[2]*60+ +z[3])*60000;
}
function attendanceCoreStatus_(s,now){
  if(!s.public||!s.enabled)return 'closed';
  const start=attendanceParseTime_(s.startsAt),hasEnd=!!String(s.endsAt||'').trim(),end=hasEnd?attendanceParseTime_(s.endsAt):Infinity;
  if(!Number.isFinite(start)||(hasEnd&&(!Number.isFinite(end)||end<start)))return 'invalid';
  if(now<start)return 'upcoming';if(now>=end)return 'ended';return 'open';
}
function attendanceHumanTime(value){
 const d=new Date(attendanceParseTime_(value));return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'}).format(d):'Chưa cập nhật';
}
function attendanceStatus(session){
 const k=attendanceCoreStatus_({...session,public:session.public===undefined||bool(session.public),enabled:bool(session.enabled)},nuServerNow());
 return ({closed:['Đã tạm đóng','closed',false],invalid:['Chưa thiết lập thời gian','closed',false],upcoming:['Chưa mở điểm danh','closed',false],ended:['Đã kết thúc','closed',false],open:['Đang mở điểm danh','open',true]})[k];
}
let attendanceSignature='',attendanceFocusId='',attendanceDrawKey='',attendanceDeepLinkTask=null;
function attendanceStateSignature(){return JSON.stringify((state?.attendanceSessions||[]).map(s=>[s,attendanceStatus(s)[0]]));}
function attendanceFocus_(){if(!attendanceFocusId)return;const id=attendanceFocusId;attendanceFocusId='';const card=[...document.querySelectorAll('[data-att-card]')].find(x=>x.dataset.attCard===id);if(card){card.scrollIntoView({block:'center',behavior:'smooth'});card.focus({preventScroll:true});}else{$('attendanceList')?.insertAdjacentHTML('afterbegin','<p class="attendance-empty">Buổi điểm danh này không còn được công khai.</p>');}}
window.QLNH_ATTENDANCE_OPEN=async id=>{if(window.QLNH_ACL_HAS?.('attendance')===false){alert('Tài khoản chưa được cấp quyền điểm danh.');return false;}if(nav('attendance',true,{restore:new URL(location.href).searchParams.get('attendance')===id,extra:{attendance:id}})===false)return false;const href=location.href;attendanceFocusId=id;if(!state||!(state.attendanceSessions||[]).some(s=>String(s.id)===id))await refresh(true,true);if(location.href!==href||qlPage()!=='attendance')return false;await renderAttendance(true);if(location.href===href&&qlPage()==='attendance')attendanceFocus_();return true;};
async function attendanceCompress(file,rotation=0,mirror=false){
 if(!file||!/^image\//i.test(file.type||''))throw Error('Vui lòng chọn một tệp hình ảnh.');
 const image=await new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Không đọc được ảnh.'))};img.src=url;});
 const scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));
 const w=Math.max(1,Math.round(image.naturalWidth*scale)),h=Math.max(1,Math.round(image.naturalHeight*scale)),swap=rotation%180!==0;
 const canvas=document.createElement('canvas');canvas.width=swap?h:w;canvas.height=swap?w:h;
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('Thiết bị không hỗ trợ xử lý ảnh.');ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(mirror?-1:1,1);ctx.rotate(rotation*Math.PI/180);ctx.drawImage(image,-w/2,-h/2,w,h);
 let blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.78));
 if(!blob)throw Error('Không thể xử lý ảnh.');
 // Aim for 350 KB without forcing excessive quality loss. Large detailed images may remain above target.
 for(const q of [0.70,0.62,0.55]){if(!blob||blob.size<=350*1024)break;const next=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',q));if(next)blob=next;}
 if(!blob||blob.size>5*1024*1024)throw Error('Ảnh sau khi nén vẫn vượt quá 5 MB.');
 const dataUrl=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error('Không đọc được ảnh đã chọn.'));r.readAsDataURL(blob)});
 return {dataUrl,mimeType:'image/jpeg',size:blob.size};
}
async function renderAttendance(force=false){if(window.QLNH_ACL_HAS?.('attendance')===false)return;
 const root=$('attendanceList');if(!root||!state)return;
 if(window.QLNH_GUEST||!window.QLNH_STUDENT){root.innerHTML='<div class="attendance-empty"><strong>Đăng nhập để điểm danh</strong><p>Vui lòng đăng nhập tài khoản sinh viên để xem các buổi điểm danh và gửi ảnh xác thực.</p></div>';return;}
 const signature=attendanceStateSignature();if(!force&&([...root.querySelectorAll('[data-att-file]')].some(x=>x.files?.length)||[...root.querySelectorAll('[data-att-code]')].some(x=>x.value)))return;attendanceSignature=signature;
 const seq=++attendanceRenderSeq,owner=window.QLNH?.authToken;if(!root.querySelector('.att-session'))root.innerHTML='<p class="loadingLine">Đang tải trạng thái điểm danh…</p>';
 try{
  const mine=await window.QLNH.data('attendanceMine');if(seq!==attendanceRenderSeq||owner!==window.QLNH?.authToken||document.body.dataset.currentPage!=='attendance')return;
  if(!mine?.success)throw Error(mine?.message||'Không tải được trạng thái điểm danh');
  if(!force&&([...root.querySelectorAll('[data-att-file]')].some(x=>x.files?.length)||[...root.querySelectorAll('[data-att-code]')].some(x=>x.value)))return;attendanceMineCache=Array.isArray(mine.items)?mine.items:[];
  const drawKey=JSON.stringify([attendanceStateSignature(),attendanceMineCache]);if(!force&&drawKey===attendanceDrawKey&&root.querySelector('.att-session'))return;attendanceDrawKey=drawKey;
  const records=new Map();for(const x of attendanceMineCache){const key=String(x.sessionId),old=records.get(key);if(!old||x.status==='approved'||(old.status!=='approved'&&(x.status==='pending'||(old.status!=='pending'&&(Date.parse(x.submittedAt)||0)>=(Date.parse(old.submittedAt)||0)))))records.set(key,x);}
  const sessions=(state.attendanceSessions||[]).slice().sort((a,b)=>(Date.parse(b.startsAt)||0)-(Date.parse(a.startsAt)||0));
  if(!sessions.length&&!attendanceMineCache.some(x=>x.archived)){root.innerHTML='<div class="attendance-empty"><strong>Chưa có buổi điểm danh</strong><p>Các buổi điểm danh sẽ xuất hiện tại đây khi Ban quản trị công bố.</p></div>';return;}
  root.innerHTML=sessions.map(session=>{
   const st=attendanceStatus(session),record=records.get(String(session.id));
   let statusHtml='';
   if(record?.status==='approved')statusHtml='<span class="att-status approved">✓ Đã xác nhận</span>';
   else if(record?.status==='pending')statusHtml='<span class="att-status pending">◷ Chờ Admin xác minh</span>';
   else if(record?.status==='rejected')statusHtml='<span class="att-status rejected">Ảnh điểm danh bị từ chối</span>';
   else statusHtml=`<span class="att-status ${st[1]}">${html(st[0])}</span>`;
   const retry=record?.status==='rejected'&&attendanceParseTime_(record.retryUntil)>nuServerNow();const canSend=(st[2]||retry)&&record?.status!=='approved'&&record?.status!=='pending';
   const endLabel=String(session.endsAt??'').trim()?attendanceHumanTime(session.endsAt):'Không giới hạn thời gian kết thúc · Admin sẽ đóng thủ công';
   const meta=`<div class="att-meta"><span><b>Thời gian</b>${html(attendanceHumanTime(session.startsAt))} – ${html(endLabel)}</span>${session.location?`<span><b>Địa điểm</b>${html(session.location)}</span>`:''}</div>`;
   const note=session.note?`<p class="att-note">${html(session.note)}</p>`:'';
   const rejection=record?.status==='rejected'?`<p class="att-rejection"><b>Lý do từ chối:</b> ${html(record.rejectionReason||'Vui lòng gửi ảnh khác rõ hơn.')}</p>`:'';
   const form=canSend?`<div class="att-submit" data-att-session="${html(session.id)}"><label class="att-file-label">${record?.status==='rejected'?'Chụp lại ảnh điểm danh':'Chụp ảnh xác nhận có mặt'}<input type="file" accept="image/*" capture="user" data-att-file></label><small>Ảnh cần thấy khuôn mặt và bối cảnh buổi học/sự kiện. Ảnh sẽ được nén trước khi tải lên.</small><div class="att-preview" data-att-preview hidden></div>${session.requiresCode?'<label class="att-code-label">Mã xác thực tại buổi điểm danh<input type="text" maxlength="40" data-att-code autocomplete="off" placeholder="Nhập mã đang hiển thị tại sự kiện"></label>':''}<button type="button" class="att-send" data-att-send disabled>GỬI ẢNH XÁC THỰC</button><p class="att-feedback" data-att-feedback role="status"></p></div>`:'';
   const pending=record?.status==='pending'?`<p class="att-pending-note">Ảnh đã được gửi lúc ${html(attendanceHumanTime(record.submittedAt))}. Kết quả sẽ cập nhật sau khi Admin kiểm tra.</p>`:'';
   const approved=record?.status==='approved'?`<p class="att-approved-note">Hệ thống đã ghi nhận bạn có mặt tại buổi này.</p>`:'';
   return `<article class="att-session" data-att-card="${html(session.id)}" tabindex="-1"><div class="att-session-top"><div><span class="att-kicker">${session.kind==='DaiHoi'?'ĐẠI HỘI':'HOẠT ĐỘNG / SỰ KIỆN'}</span><h2>${html(session.title)}</h2></div>${statusHtml}</div>${record?`<p class="att-note">Cổng: ${html(st[0])}</p>`:''}${meta}${note}${rejection}${retry?`<p class="att-note">Được gửi lại đến ${html(attendanceHumanTime(record.retryUntil))}</p>`:record?.status==='rejected'&&!st[2]?'<p class="att-note">Cổng đã đóng. Liên hệ Admin để xin gửi lại.</p>':''}${pending}${approved}${form}</article>`;
  }).join('');
  const history=[...records.values()].filter(x=>x.archived);if(history.length){const section=document.createElement('section');section.className='att-session';section.innerHTML='<h2>Lịch sử điểm danh đã lưu trữ</h2>'+history.map(x=>`<p><b>${html(x.sessionTitle)}</b> · ${html(({approved:'Đã xác nhận',pending:'Chờ duyệt',rejected:'Bị từ chối'})[x.status]||x.status)} · ${html(attendanceHumanTime(x.submittedAt))}</p>`).join('');root.append(section);}
  root.querySelectorAll('[data-att-session]').forEach(box=>{
   const input=box.querySelector('[data-att-file]'),preview=box.querySelector('[data-att-preview]'),send=box.querySelector('[data-att-send]'),feedback=box.querySelector('[data-att-feedback]');
   let selected=null,rotation=0,mirror=false,selectionSeq=0,sending=false;
   const process=async()=>{const seq=++selectionSeq;selected=null;send.disabled=true;preview.hidden=true;preview.replaceChildren();feedback.textContent='';const file=input.files?.[0];if(!file)return;
    try{feedback.textContent='Đang xử lý ảnh…';const result=await attendanceCompress(file,rotation,mirror);if(seq!==selectionSeq||!box.isConnected)return;selected={...result,requestId:window.crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')};const img=document.createElement('img');img.src=selected.dataUrl;img.alt='Ảnh sẽ được lưu để xác thực';preview.append(img);
      for(const [label,action] of [['Xoay 90°',()=>{rotation=(rotation+90)%360;}],['Lật trái/phải',()=>{mirror=!mirror;}]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{if(sending)return;action();process();};preview.append(b);}
      preview.hidden=false;send.disabled=false;feedback.textContent='Ảnh đã sẵn sàng. Nếu ảnh sai chiều, dùng Xoay hoặc Lật trước khi gửi.';}
    catch(e){if(seq!==selectionSeq)return;feedback.textContent=e.message;feedback.className='att-feedback error';}
   };input.onchange=()=>{rotation=0;mirror=false;process();};
   send.onclick=async()=>{if(!selected||sending)return;const live=(state.attendanceSessions||[]).find(s=>String(s.id)===box.dataset.attSession);const retryRecord=records.get(box.dataset.attSession),retryAllowed=retryRecord?.status==='rejected'&&attendanceParseTime_(retryRecord.retryUntil)>nuServerNow();if(!live||(!attendanceStatus(live)[2]&&!retryAllowed)){feedback.textContent='Cổng điểm danh đã đóng hoặc chưa mở.';return;}sending=true;send.disabled=true;input.disabled=true;feedback.className='att-feedback';feedback.textContent='Đang gửi ảnh và lưu xác thực…';
    try{const result=await window.QLNH.uploadAttendancePhoto({sessionId:box.dataset.attSession,requestId:selected.requestId,verificationCode:box.querySelector('[data-att-code]')?.value.trim()||'',imageBase64:selected.dataUrl.split(',')[1],mimeType:selected.mimeType,fileName:'attendance.jpg'});if(!result?.success)throw Error(result?.message||'Không gửi được ảnh');feedback.className='att-feedback success';feedback.textContent=result.message||'Đã gửi ảnh. Đang chờ Admin xác minh.';await renderAttendance(true);}
    catch(e){feedback.className='att-feedback error';feedback.textContent=e.message||String(e);send.disabled=false;input.disabled=false;}finally{sending=false;}
   };
  });
 }catch(e){if(seq===attendanceRenderSeq&&owner===window.QLNH?.authToken&&([401,403].includes(e.status)||!root.querySelector('.att-session')))root.innerHTML=`<div class="attendance-empty error">Chưa tải được trạng thái điểm danh: ${html(e.message||String(e))}</div>`;}
}

function countdown(t){const ms=Date.parse(t)-nuServerNow();if(!Number.isFinite(ms))return '<span class="muted">Chưa xác định thời gian đại hội</span>';if(ms<=0)return '<span class="muted">Đã đến thời gian diễn ra đại hội</span>';let s=Math.floor(ms/1000);const d=Math.floor(s/86400);s%=86400;const h=Math.floor(s/3600);s%=3600;const m=Math.floor(s/60),sec=s%60;return [[d,'NGÀY'],[h,'GIỜ'],[m,'PHÚT'],[sec,'GIÂY']].map(([v,l])=>`<div class="digit">${String(v).padStart(2,'0')}<small>${l}</small></div>`).join('')}
function table(columns,rows){return `<div class="scroll"><table><thead><tr>${columns.map(x=>`<th>${html(x[0])}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr>${columns.map(([,key])=>`<td>${html(key==='time'?viTime(r[key]):r[key])}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${columns.length}">Chưa có dữ liệu</td></tr>`}</tbody></table></div>`}
function v8ResultTable(result){
 const all=result.results||[],counts={};all.forEach(x=>{const k=String(x.trusted)+'|'+String(x.percent);counts[k]=(counts[k]||0)+1;});
 const headers=['Hạng','Ứng cử viên','Tín nhiệm','Không tín nhiệm','Phiếu xét','Tỷ lệ (%)'];
 return `<div class="scroll"><table class="v8-results-table"><thead><tr>${headers.map(x=>`<th>${html(x)}</th>`).join('')}</tr></thead><tbody>${all.length?all.map(x=>{
  const tied=all.some(y=>y!==x&&Number(y.trusted)===Number(x.trusted));
  const sameRank=all.some(y=>y!==x&&Number(y.rank)===Number(x.rank));
  return `<tr class="${tied?'v8-tied':''}" ${tied?'title="Có ứng cử viên bằng số phiếu"':''}><td><strong>${Number(x.rank)||'—'}</strong></td><td>${html(x.name)}</td><td>${Number(x.trusted)||0}</td><td>${Number(x.notTrusted)||0}</td><td>${Number(x.total)||0}</td><td>${Number(x.percent)||0}%${sameRank?' · Đồng hạng':tied?' · Bằng số phiếu':''}</td></tr>`;
 }).join(''):'<tr><td colspan="6">Chưa có kết quả được công bố</td></tr>'}</tbody></table></div>`;
}
function renderCongress(branch,target){
 const c=state.config||{},p=branch==='ChiHoi'?'ch':'cd',container=$(target);
 const has=k=>window.QLNH_ACL_HAS?.(k)!==false;const congressVisible=has('congress')&&bool(c[p+'_hienThiDaiHoi']);
 const proposalVisible=has('congress')&&(c[p+'_hienThiDeAn']===undefined||bool(c[p+'_hienThiDeAn']));
 const candidates=(state.candidates||[]).filter(x=>x.branch===branch);
 const ballotCandidates=state.ballotCandidates?.[branch]||(state.candidates||[]).filter(x=>x.branch===branch);
 const result=state.results?.[branch],gate=state.voteStatus?.[branch]||{open:false,showCount:false};
 const unit=branch==='ChiHoi'?'Chi hội':'Chi đoàn';
 const gateVisible=has('ballot')&&gate.visible!==false && (c[p+'_hienThiCongBauCu']===undefined||bool(c[p+'_hienThiCongBauCu']));
 let blocks=[];
 if(congressVisible){
  const time=c[p+'_batDauDaiHoi']||c[p+'_thoiGian'],end=c[p+'_ketThucDaiHoi'];
  const details=[['Thời gian',viTime(time)],['Kết thúc',end?viTime(end):''],['Địa điểm',c[p+'_diaDiem']],['Trang phục',c[p+'_trangPhuc']],['Thành phần',c[p+'_thanhPhan']],['Lưu ý',c[p+'_luuYDaiHoi']]].filter(([,v])=>v&&v!=='Chưa cập nhật');
  const showCounter=bool(c[p+'_hienDemNguoc']===undefined?true:c[p+'_hienDemNguoc'])&&time;
  blocks.push(`<div class="panel" id="${p}-congress-announcement"><div class="eyebrow">ĐẠI HỘI ${html(unit.toUpperCase())}</div><h2>${html(c[p+'_tenDaiHoi']||'Đại hội')}</h2><div class="congressDetails">${details.map(([k,v])=>`<div><strong>${html(k)}</strong><span>${multiline(v)}</span></div>`).join('')}</div>${showCounter?`<h3 class="timerHeading">Đếm ngược đến đại hội</h3><div class="countdown" data-time="${html(time)}">${countdown(time)}</div>`:''}</div>`);
 }
 if(proposalVisible && candidates.length){
  blocks.push(`<div class="panel" id="${p}-proposal-public"><h2>Đề án nhân sự ${html(unit)}</h2>${table([['Họ và tên','name'],['Quê quán','home'],['Dân tộc','ethnicity'],['Tôn giáo','religion'],['Chức vụ hiện tại','role']],candidates)}</div>`);
 }
 if(gateVisible&&gate.open&&ballotCandidates.length){
  blocks.push(`<div class="panel" id="${p}-ballot-public"><h2>Cổng bầu cử ${html(unit)} đang mở</h2><p>Đợt ${html(c[p+'_dotBauCu']||'')}</p><button class="action voteOpen">THAM GIA BẦU CỬ →</button>${gate.showCount?`<p class="voteStatus">Đã nhận: ${Number(gate.count)||0}${gate.unlimited?'':' / '+Number(gate.limit)}</p>`:''}</div>`);
 }else if(gateVisible){
  blocks.push(`<div class="panel" id="${p}-ballot-public"><h2>${gate.everOpened||gate.closeReason==='LIMIT'||gate.closeReason==='TIME'?'Cổng bầu cử đã đóng':'Cổng bầu cử chưa mở'}</h2><p>${gate.closeReason==='LIMIT'?'Đã nhận đủ số phiếu.':gate.closeReason==='TIME'?'Đã hết thời gian tiếp nhận phiếu.':'Hiện chưa tiếp nhận phiếu bầu.'}</p></div>`);
 }
 if(result&&has('results')){
  blocks.push(`<div class="panel" id="${p}-results-public"><h2>Kết quả kiểm phiếu đã công bố</h2><p>Tổng phiếu thu: <b>${Number(result.total)||0}</b> · Đợt ${html(result.run)}</p>${v8ResultTable(result)}</div>`);
 }
 container.innerHTML=blocks.length?`<div class="congress v8-independent">${blocks.join('')}</div>`:'';
 const btn=container.querySelector('.voteOpen');if(btn)btn.onclick=()=>openBallotPage(branch,c[p+'_dotBauCu'],ballotCandidates);
}
function openBallotPage(branch,run,candidates){
 if(window.QLNH_ACL_HAS?.('ballot')===false)return alert('Tài khoản chưa được cấp quyền bầu cử.');
 let page=document.getElementById('voteStandalone');if(!page){page=document.createElement('section');page.id='voteStandalone';page.className='page';page.innerHTML='<div class="panel ballotStandaloneInner"><button class="action backFromBallot" type="button">← Quay lại</button><div id="ballotStandaloneContent"></div></div>';
 document.querySelector('main')?.append(page);}page.querySelector('.backFromBallot').onclick=()=>qlBack(branch==='ChiHoi'?'hoi':'doan');
 const root=page.querySelector('#ballotStandaloneContent');root.innerHTML='<h2>PHIẾU BẦU KÍN</h2><div class="ballotPanel"></div>';
 showBallot(branch,run,root,candidates);nav('voteStandalone',false,{restore:new URL(location.href).searchParams.get('vote')===branch,extra:{vote:branch}});
}

function showBallot(branch,run,root,candidates){const panel=root.querySelector('.ballotPanel');panel.hidden=false;const key='voted_'+branch+'_'+run;const voted=localStorage.getItem(key)==='1';panel.innerHTML=`<h3>Phiếu bầu kín · ${html(branch==='ChiHoi'?'Chi Hội':'Chi Đoàn')}</h3><p class="muted">Tích “Không tín nhiệm” cho ít nhất một ứng viên. Các ứng viên không tích được tính là Tín nhiệm. Không yêu cầu họ tên hoặc MSSV.${(()=>{const p=branch==='ChiHoi'?'ch':'cd';const n=Number(state?.config?.[p+'_toiDaTinNhiem'])||0;return n>0?' Mỗi phiếu được tín nhiệm tối đa '+n+' người.':''})()}</p>${candidates.map(x=>`<div class="candidate"><div><b>${html(x.name)}</b><br><span>${html(x.role||'')}</span></div><label><input type="checkbox" value="${html(x.id)}" ${voted?'disabled':''}> Không tín nhiệm</label></div>`).join('')}<button class="action sendVote" ${voted?'disabled':''}>${voted?'THIẾT BỊ ĐÃ GỬI PHIẾU':'NỘP PHIẾU BẦU'}</button><p class="message" role="status">${voted?'Thiết bị này đã gửi phiếu trong đợt bầu cử này.':''}</p>`;panel.querySelector('.sendVote').onclick=async()=>{const rejected=[...panel.querySelectorAll('input:checked')].map(n=>n.value);const msg=panel.querySelector('.message');if(!rejected.length){msg.textContent='Bạn phải tích ít nhất một ô Không tín nhiệm.';msg.className='message red';return}if(!confirm('Xác nhận nộp phiếu? Không thể sửa phiếu sau khi nộp.'))return;const btn=panel.querySelector('.sendVote');btn.disabled=true;msg.textContent='Đang gửi phiếu và chờ xác nhận...';try{await write('vote',{branch,run,notTrusted:rejected});localStorage.setItem(key,'1');msg.textContent='Phiếu đã được ghi nhận thành công.';msg.className='message green';btn.textContent='ĐÃ GỬI PHIẾU';panel.querySelectorAll('input').forEach(x=>x.disabled=true)}catch(e){msg.textContent=e.message;msg.className='message red';btn.disabled=false}}}
function status(a){const now=nuServerNow();if(now<Date.parse(a.opensAt))return ['Chưa mở đăng ký','closed',false];if(a.closesAt&&now>=Date.parse(a.closesAt))return ['Đã đóng đăng ký','closed',false];if(!a.unlimited&&(!a.limit||a.count>=a.limit))return ['Đã đủ số lượng','closed',false];return ['Đang mở đăng ký','',true]}

/* V12: hệ stylesheet mới thống nhất, không còn chèn CSS chuỗi hoạt động lúc chạy. */
function actVnTime(value){
 const d=new Date(value);
 return Number.isFinite(d.getTime())?window.QLNH_FORMAT_TIME(value):'Chưa cập nhật';
}
/* V62.3: actual server-recorded registration time, Vietnam time; never invent missing seconds. */
function qlnhRegistrationTime_(value){
  const unknown='Chưa có thời gian';
  if(value===null||value===undefined||value==='')return unknown;
  let raw=typeof value==='string'?value.trim():value;
  let hasSeconds=true;
  if(typeof raw==='string'){
    const vn=raw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s+(\d{2})\/(\d{2})\/(\d{4})$/);
    if(vn){
      hasSeconds=vn[3]!==undefined;
      raw=`${vn[6]}-${vn[5]}-${vn[4]}T${vn[1].padStart(2,'0')}:${vn[2]}:${vn[3]||'00'}+07:00`;
    }else{
      const iso=raw.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::(\d{2})(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i);
      if(!iso)return unknown;
      hasSeconds=iso[3]!==undefined;
      raw=`${iso[1]}T${iso[2]}:${iso[3]||'00'}${iso[4]||''}${iso[5]||'+07:00'}`;
    }
  }else if(typeof raw!=='number'&&!(raw instanceof Date))return unknown;
  const date=new Date(raw);
  if(!Number.isFinite(date.getTime()))return unknown;
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{
    timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'
  }).formatToParts(date).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
  return `${p.hour}:${p.minute}${hasSeconds?':'+p.second:''} ${p.day}/${p.month}/${p.year}${hasSeconds?'':' (không có dữ liệu giây)'}`;
}
function nuRegistrants_(a){
 const people=Array.isArray(a?.registrants)?a.registrants:[];
 return `<details class="nuRegistrantList registrantDetails" data-activity="${html(a.id)}"><summary>DANH SÁCH ĐĂNG KÝ THÀNH CÔNG (${people.length})</summary>
 ${people.length?`<ol>${people.map((p,i)=>`<li><span>${html(p.name)}</span><small>${html(qlnhRegistrationTime_(p.time))}</small></li>`).join('')}</ol>`:'<p>Chưa có sinh viên đăng ký thành công.</p>'}</details>`;
}
function existingRegState_(list){
 const saved={};
 list.querySelectorAll('.regForm').forEach(f=>{
  const name=f.elements.namedItem('name');
  const id=f.elements.namedItem('studentId');
  saved[f.dataset.id]={name:name?name.value:'',id:id?id.value:'',choices:[...f.querySelectorAll('input[data-choice]:checked')].map(n=>n.value)};
 });
 return saved;
}
let confirmedActivityMessages_=new Map(),confirmedActivityOwner_='';
function confirmedActivityMessage_(key){const owner=String(window.QLNH_STUDENT?.mssv||'');if(confirmedActivityOwner_!==owner){confirmedActivityMessages_.clear();confirmedActivityOwner_=owner;}return confirmedActivityMessages_.get(key)||'';}
function confirmActivity_(key,message){confirmedActivityMessage_(key);confirmedActivityMessages_.set(key,message);}
async function refreshActivityAfterWrite_(){
 const token=window.QLNH.authToken;try{const d=await jsonp('activitySnapshot');if(token!==window.QLNH.authToken||!state)return;if(!d?.success||!Array.isArray(d.activities)||!Array.isArray(d.series))throw Error('Chưa tải được trạng thái mới');state.activities=d.activities;state.series=d.series;if(document.body.dataset.currentPage==='activities')renderActivities();renderHomeEvents();}catch(e){$('syncTime').textContent='Đăng ký đã xác nhận. Chưa làm mới số lượng; hệ thống sẽ cập nhật sau.';}
}
function renderActivities(){
 const list=$('activityList');
 const solos=(Array.isArray(state.activities)?state.activities:[]).slice().sort((a,b)=>newestRank(b)-newestRank(a));
 const groups=(Array.isArray(state.series)?state.series:[]).slice().sort((a,b)=>newestRank(b)-newestRank(a));
 if(!solos.length&&!groups.length){list.innerHTML='<div class="panel">Hiện chưa có hoạt động được hiển thị.</div>';return;}
 const existing=existingRegState_(list);const expanded=new Set([...list.querySelectorAll('details.registrantDetails[open]')].map(x=>x.dataset.activity));const openSoloForms=new Set([...list.querySelectorAll('.itemCard .eventRegistration[open]')].map(x=>x.closest('.itemCard')?.dataset.activityId));list.replaceChildren();
 groups.forEach(series=>{
  const st=status({opensAt:series.opensAt,closesAt:series.closesAt,unlimited:true,count:0});
  const card=document.createElement('article');card.className='seriesCard';card.dataset.seriesId=series.id;
  const children=Array.isArray(series.activities)?series.activities:[];
  if(!children.length)return;
  card.innerHTML=`<div class="seriesTop"><span class="seriesChip">CHUỖI HOẠT ĐỘNG</span><span class="tag ${st[1]}">${html(st[0])}</span></div>
  <h2>${html(series.title)}</h2>${hasInfo(series.description)?`<p class="activityDescription">${multiline(series.description)}</p>`:""}
  <div class="seriesMeta seriesDates">${metaLine("Mở đăng ký",actVnTime(series.opensAt))}${series.closesAt?metaLine("Đóng đăng ký",actVnTime(series.closesAt)):""}
   ${nuServerNow()<Date.parse(series.opensAt)?`<div class="countdown" data-time="${html(series.opensAt)}"></div>`:st[2]&&series.closesAt?`<div class="countdown" data-time="${html(series.closesAt)}"></div>`:''}</div>
  <details class="seriesCollapse" data-series="${html(series.id)}"><summary>KHÁM PHÁ HOẠT ĐỘNG TRONG CHUỖI</summary><form class="regForm seriesForm" data-id="${html('series:'+series.id)}">
   <div class="seriesChildren"></div>
   <p class="seriesPicked" aria-live="polite">Đã chọn 0 hoạt động</p>
   <label>Họ và tên<input name="name" autocomplete="name" maxlength="150" required ${st[2]?'':'disabled'}></label>
   <label>MSSV<input name="studentId" maxlength="30" required ${st[2]?'':'disabled'}></label>
   <button class="action" type="submit" disabled>ĐĂNG KÝ CÁC HOẠT ĐỘNG ĐÃ CHỌN</button>
   <p class="seriesNote">Chỉ chọn những hoạt động còn suất và còn thời hạn. Mỗi hoạt động có danh sách đăng ký riêng.</p>
  </form><p class="message" role="status"></p></details>`;
  const form=card.querySelector('form');
  const savedOpen=sessionStorage.getItem('seriesOpen:'+series.id)==='1';card.querySelector('.seriesCollapse').open=savedOpen;card.querySelector('.seriesCollapse').ontoggle=e=>sessionStorage.setItem('seriesOpen:'+series.id,e.target.open?'1':'0');
  const container=card.querySelector('.seriesChildren');
  const saved=existing['series:'+series.id]||{};
  form.elements.name.value=window.QLNH_STUDENT?.name||saved.name||'';
  form.elements.studentId.value=window.QLNH_STUDENT?.mssv||saved.id||'';
  form.elements.name.readOnly=!!window.QLNH_STUDENT;form.elements.studentId.readOnly=!!window.QLNH_STUDENT;
  children.forEach(a=>{
   const stateChild=status(a);
   const can=st[2]&&stateChild[2];
   const progress=!a.unlimited&&a.limit?Math.min(100,Math.round(a.count*100/a.limit)):0;
   const row=document.createElement('section');row.className='seriesChild';row.dataset.activityId=a.id;
   row.innerHTML=`<div class="seriesChildTop"><div><span class="tag ${can?'': 'closed'}">${html(can?'Còn nhận đăng ký':(st[2]?stateChild[0]:st[0]))}</span>
    <h3>${html(a.title)}</h3></div>
    <label class="seriesSelect"><input data-choice type="checkbox" value="${html(a.id)}" ${can?'':'disabled'} ${can&&saved.choices?.includes(a.id)?'checked':''}> Tham gia</label></div>
    <div class="seriesMeta childMeta">${metaLine('Thời gian',actVnTime(a.eventTime))}${metaLine('Địa điểm',a.location)}${(a.closesAt||series.closesAt)?metaLine('Hạn đăng ký',actVnTime(a.closesAt||series.closesAt)):''}</div>
    ${hasInfo(a.description)?`<p class="activityDescription">${multiline(a.description)}</p>`:''}
    ${a.note?`<div class="activityNote"><strong>Lưu ý</strong><p>${multiline(a.note)}</p></div>`:''}<p class="seriesNumbers">Đã đăng ký: ${a.count}${a.unlimited?' · Không giới hạn':' / '+a.limit}</p>
    ${a.unlimited?'':`<div class="seriesTrack"><span style="width:${progress}%"></span></div>`}
    ${nuRegistrants_(a)}
    `;
   const regDetails=row.querySelector('.registrantDetails');if(regDetails){regDetails.dataset.activity=a.id;regDetails.open=expanded.has(a.id)}container.append(row);
  });
  const button=form.querySelector('button[type=submit]');
  function update(){const num=form.querySelectorAll('input[data-choice]:checked').length;card.querySelector('.seriesPicked').textContent='Đã chọn '+num+' hoạt động';button.disabled=!st[2]||num===0;}
  form.querySelectorAll('input[data-choice]').forEach(input=>input.onchange=update);
  update();
  form.onsubmit=async e=>{
   e.preventDefault();const ids=[...form.querySelectorAll('input[data-choice]:checked')].map(c=>c.value);
   if(!st[2]||!ids.length)return;
   const name=form.elements.name.value.trim(),studentId=form.elements.studentId.value.trim();
   const msg=card.querySelector('.message');button.disabled=true;msg.className='message';msg.textContent='Đang xử lý và chờ xác nhận...';
   try{
    await write('registerSeries',{seriesId:series.id,activityIds:ids,name,studentId});
    msg.className='message green';msg.textContent='Đăng ký thành công '+ids.length+' hoạt động!';confirmActivity_('series:'+series.id,msg.textContent);
    form.reset();if(window.QLNH_STUDENT){form.elements.name.value=window.QLNH_STUDENT.name;form.elements.studentId.value=window.QLNH_STUDENT.mssv;}await refreshActivityAfterWrite_();
   }catch(err){msg.textContent=err.message;msg.className='message red';}
   finally{update();}
  };
  const confirmed=confirmedActivityMessage_('series:'+series.id);if(confirmed){const m=card.querySelector('.message');m.textContent=confirmed;m.className='message green';}
  list.append(card);
 });
 // Giữ nguyên thẻ hoạt động riêng lẻ và hành vi đã có.
 solos.forEach(a=>{
  const st=status(a),card=document.createElement('article');card.className='itemCard';card.dataset.activityId=a.id;
  const [day,month]=eventDateParts(a.eventTime||a.opensAt);
  card.innerHTML=`<div class="eventDate">${html(day)}<small>${html(month)}</small></div><div class="eventMain"><div class="soloTop"><span class="tag ${st[1]}">${html(st[0])}</span><h2>${html(a.title)}</h2></div>
  <div class="meta soloMeta">${metaLine('Thời gian',actVnTime(a.eventTime))}${metaLine('Địa điểm',a.location)}${metaLine('Mở đăng ký',actVnTime(a.opensAt))}${a.closesAt?metaLine('Hạn đăng ký',actVnTime(a.closesAt)):''}<span class="metaLine"><b>Đã đăng ký</b>${Number(a.count)||0}${a.unlimited?' (không giới hạn)':' / '+a.limit}</span></div>
  ${nuServerNow()<Date.parse(a.opensAt)?`<div class="nuSoloCountdown"><b>MỞ ĐĂNG KÝ SAU</b><div class="countdown" data-time="${html(a.opensAt)}"></div></div>`:''}
  ${hasInfo(a.description)?`<p class="activityDescription">${multiline(a.description)}</p>`:''}
  ${hasInfo(a.note)?`<div class="activityNote"><strong>Lưu ý</strong><p>${multiline(a.note)}</p></div>`:''}${nuRegistrants_(a)}</div>
  <div class="eventSide"><details class="eventRegistration"><summary>${st[2]?'ĐĂNG KÝ THAM GIA':'XEM TRẠNG THÁI'}</summary>
  <form class="regForm" data-id="${html(a.id)}"><label>Họ và tên<input name="name" autocomplete="name" maxlength="150" required ${st[2]?'':'disabled'}></label>
  <label>MSSV<input name="studentId" maxlength="30" required ${st[2]?'':'disabled'}></label>
  <button class="action" ${st[2]?'':'disabled'}>GỬI ĐĂNG KÝ</button></form><p class="message" role="status"></p></details>
  </div>`;
  const soloDetails=card.querySelector('.registrantDetails');if(soloDetails){soloDetails.dataset.activity=a.id;soloDetails.open=expanded.has(a.id)}const eventDetails=card.querySelector('.eventRegistration');if(eventDetails)eventDetails.open=openSoloForms.has(a.id);const form=card.querySelector('form'),saved=existing[a.id];
  if(saved){form.elements.name.value=saved.name;form.elements.studentId.value=saved.id;}
  if(window.QLNH_STUDENT){form.elements.name.value=window.QLNH_STUDENT.name;form.elements.studentId.value=window.QLNH_STUDENT.mssv;form.elements.name.readOnly=true;form.elements.studentId.readOnly=true;}
  form.onsubmit=async e=>{
   e.preventDefault();const name=form.elements.name.value.trim(),studentId=form.elements.studentId.value.trim();
   const msg=card.querySelector('.message'),btn=form.querySelector('button');btn.disabled=true;
   msg.textContent='Đang xử lý và chờ xác nhận...';msg.className='message';
   try{await write('register',{activityId:a.id,name,studentId});msg.textContent='Đăng ký thành công!';msg.className='message green';confirmActivity_('activity:'+a.id,msg.textContent);form.reset();if(window.QLNH_STUDENT){form.elements.name.value=window.QLNH_STUDENT.name;form.elements.studentId.value=window.QLNH_STUDENT.mssv;}await refreshActivityAfterWrite_();}
   catch(err){msg.textContent=err.message;msg.className='message red';}
   finally{btn.disabled=false;}
  };
  const confirmed=confirmedActivityMessage_('activity:'+a.id);if(confirmed){const m=card.querySelector('.message');m.textContent=confirmed;m.className='message green';}
  list.append(card);
 });
}

let v8DeepLinkDone=false;
function v8OpenDeepLink_(){
 if(v8DeepLinkDone||!state)return;
 const q=new URL(location.href).searchParams;
 const att=q.get('attendance');if(att&&/^[A-Za-z0-9_-]{2,100}$/.test(att)){if(window.QLNH_GUEST){v8DeepLinkDone=true;window.QLNH_GUEST_REQUIRE_LOGIN?.('attendance');return;}v8DeepLinkDone=true;window.QLNH_ATTENDANCE_OPEN(att);return;}
 if(window.QLNH_GUEST&&['activity','series','vote','congress','proposal','results'].some(k=>q.has(k))){v8DeepLinkDone=true;window.QLNH_GUEST_REQUIRE_LOGIN?.(q.has('activity')||q.has('series')?'activities':'doan');return;}
 const activityId=q.get('activity'),seriesId=q.get('series');
 if(activityId||seriesId){
   v8DeepLinkDone=true;
   nav('activities',false,{restore:true});
   const cards=[...document.querySelectorAll('#activityList [data-activity-id],#activityList [data-series-id]')];
   const card=cards.find(el=>activityId?el.dataset.activityId===activityId:el.dataset.seriesId===seriesId);
   if(card){
     const group=card.closest('.seriesCard');
     if(group){const details=group.querySelector('.seriesCollapse');if(details)details.open=true;}
     setTimeout(()=>{if(qlPage()==='activities'&&card.isConnected&&new URL(location.href).searchParams.get(activityId?'activity':'series')===(activityId||seriesId))card.scrollIntoView({behavior:'smooth',block:'center'});},160);
   }else{const old=$('activityList')?.querySelector('.qlnh-route-unavailable');old?.remove();const msg=document.createElement('p');msg.className='qlnh-route-unavailable';msg.setAttribute('role','status');msg.textContent='Hoạt động hoặc chuỗi hoạt động này không còn được công bố.';$('activityList')?.prepend(msg);}
   return;
 }
 const branch=q.get('vote')||q.get('congress')||q.get('proposal')||q.get('results');
 if(!['ChiHoi','ChiDoan'].includes(branch))return;
 v8DeepLinkDone=true;const p=branch==='ChiHoi'?'ch':'cd',page=branch==='ChiHoi'?'hoi':'doan';
 if(typeof nav==='function')nav(page,false,{restore:true});
 if(q.get('vote')&&state.voteStatus?.[branch]?.open&&state.voteStatus?.[branch]?.visible!==false){
  const people=state.ballotCandidates?.[branch]||[];
  if(people.length)openBallotPage(branch,state.config?.[p+'_dotBauCu'],people);else alert('Phiếu bầu không còn khả dụng.');
 }else{
  const section=q.get('congress')?'congress-announcement':q.get('proposal')?'proposal-public':q.get('results')?'results-public':'ballot-public';
  const href=location.href;setTimeout(()=>{if(qlPage()!==page||location.href!==href)return;const el=document.getElementById(p+'-'+section);if(q.has('results')&&q.has('run')&&String(state.results?.[branch]?.run||'')!==q.get('run')){alert('Đợt kiểm phiếu được liên kết không có trong dữ liệu đang công bố. Không tự mở kết quả của đợt khác.');return;}if(el)el.scrollIntoView({behavior:'smooth',block:'start'});else alert('Nội dung này không còn được công bố hoặc bạn chưa có quyền xem.');},150);
 }
}
window.QLNH_V692_LEGACY_OPEN=async()=>{const href=location.href;const q=new URL(href).searchParams;const branch=q.get('vote')||q.get('congress')||q.get('proposal')||q.get('results');const target=q.has('activity')||q.has('series')?'activities':branch==='ChiHoi'?'hoi':branch==='ChiDoan'?'doan':null;if(!target||nav(target,false,{restore:true})===false)return false;if(!state)await refresh(true,true);if(location.href!==href||qlPage()!==target)return true;if(!state){alert('Chưa tải được nội dung liên quan. Vui lòng thử lại.');return true;}v8DeepLinkDone=false;v8OpenDeepLink_();return true;};
let ql672RefreshSeq=0;
async function refresh(silent=false,force=false){const seq=++ql672RefreshSeq,owner=window.QLNH?.authToken;try{const data=await jsonp('publicData');if(seq!==ql672RefreshSeq||owner!==window.QLNH?.authToken)return;if(!data.success)throw Error(data.message||'Máy chủ chưa sẵn sàng');const stamp=Date.parse(data.updatedAt);if(Number.isFinite(stamp))nuClockOffset=stamp-Date.now();state=data;window.QLNH_THEME2011_SET_PUBLIC_CONFIG?.(data.config);latestTime=Date.now();if(force||(!document.querySelector('.regForm:focus-within')&&!document.querySelector('.ballotPanel input:focus')))render();else $('syncTime').textContent='Đã có bản cập nhật mới';}catch(e){if(seq!==ql672RefreshSeq||owner!==window.QLNH?.authToken)return;if(!silent){
  $('syncTime').textContent='Chưa tải được dữ liệu công khai: '+(e?.message||'Lỗi kết nối');
  if(window.QLNH_GUEST&&!state){
    ['classCards','doanCards','hoiCards'].forEach(id=>{
      const el=$(id);if(el){const p=document.createElement('p');p.className='loadingLine';p.textContent='Chưa tải được thông tin. Kiểm tra kết nối hoặc bản triển khai Backend/Worker.';el.replaceChildren(p);}
    });
  }
}}}
function updateTimers(){if(state&&document.body.dataset.currentPage==='attendance'&&window.QLNH_STUDENT&&attendanceStateSignature()!==attendanceSignature)renderAttendance();document.querySelectorAll('.page.current .countdown[data-time]').forEach(n=>{const next=countdown(n.dataset.time);if(n._lastCountdown!==next){n._lastCountdown=next;n.innerHTML=next;}});if(state&&!document.querySelector('.regForm:focus-within')){const all=[...(state.activities||[]),...(state.series||[])];const changed=all.some(a=>{const at=Date.parse(a.opensAt),close=Date.parse(a.closesAt);return (Number.isFinite(at)&&Math.abs(at-nuServerNow())<1100)||(Number.isFinite(close)&&Math.abs(close-nuServerNow())<1100);});if(changed)refresh(true);}}
refresh();setInterval(()=>{if(document.visibilityState==='visible')refresh(true)},interval);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh(true)});setInterval(updateTimers,1000);setInterval(()=>{if(!document.hidden&&document.body.dataset.currentPage==='attendance'&&window.QLNH_STUDENT)renderAttendance(false);},30000);
