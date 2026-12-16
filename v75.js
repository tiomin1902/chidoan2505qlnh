(()=>{
'use strict';
const $=id=>document.getElementById(id),root=document.documentElement,
units={home:'Trang chủ',class:'Lớp',doan:'Chi đoàn',hoi:'Chi hội'},
el=(tag,cls,text)=>{const x=document.createElement(tag);x.className=cls;if(text)x.textContent=text;return x},
btn=(t,fn,cls='')=>{const b=el('button',cls,t);b.type='button';b.onclick=fn;return b},
media=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:680px)');
let c={},d={},signature='',paused=false,timer,view,active=false,visible=true;
try{paused=localStorage.v75paused==='1'}catch{}
function img(src,alt,x=50,y=42){
 if(!/^https:\/\//i.test(src))return null;
 const a=el('img','');a.alt=alt||'';a.referrerPolicy='no-referrer';a.style.objectPosition=Number(x)+'% '+Number(y)+'%';a.onerror=()=>a.remove();a.src=src;return a
}
function light(u){
 const s=el('div','vlight');s.setAttribute('aria-hidden','true');
 const path={home:'M-20 92 C310 -30 560 238 1220 12',class:'M-20 80 C500 10 680 190 1220 42',doan:'M-20 22 C420 158 780 158 1220 0',hoi:'M-20 68 Q280 0 560 72 T1220 36'}[u];
 s.innerHTML='<svg viewBox="0 0 1200 145" preserveAspectRatio="none" width="100%" height="100%" fill="none">'+Array.from({length:24},(_,i)=>'<path d="'+path+'" transform="translate(0 '+(i-10)*1.45+') skewY('+((10-i)*.14)+')" stroke="'+(i===9?'white':'currentColor')+'" stroke-width="'+(i===10?11:i%6===0?2:1)+'" opacity="'+(i===9?1:i===10?.2:.36)+'"/>').join('')+'<path d="'+path+'" stroke="white" stroke-width="4" stroke-dasharray="90 1500" class="vglow"/></svg>';return s
}
function dialog(title,render){
 const box=el('dialog','vmodal');box.setAttribute('aria-label',title);const body=el('div','vbody');
 box.append(btn('Đóng ×',()=>box.close(),'vclose'),body);document.body.append(box);box.onclose=()=>box.remove();render(body);box.showModal()
}
function gallery(list,start=0){
 dialog('Xem ảnh',body=>{let i=start,z=1;const frame=el('div','vframe'),title=el('p',''),draw=()=>{frame.replaceChildren();let a=list[i],pic=img(a.url,a.caption);if(pic){pic.style.width=z*100+'%';frame.append(pic)}title.textContent=(i+1)+' / '+list.length+'   '+(a.caption||'')};
 const step=n=>{i=(i+n+list.length)%list.length;z=1;draw()};
 body.append(frame,title);if(list.length>1)body.append(btn('← Trước',()=>step(-1)),btn('Sau →',()=>step(1)));
 body.append(btn('−',()=>{z=Math.max(1,z-.5);draw()}),btn('Vừa màn hình',()=>step(0)),btn('+',()=>{z=Math.min(4,z+.5);draw()}));
 body.parentNode.onkeydown=e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};swipe(frame,n=>{if(z===1)step(n)});draw()})
}
function swipe(x,go){let a;x.ontouchstart=e=>a=e.touches[0];x.ontouchend=e=>{let b=e.changedTouches[0];if(a&&Math.abs(a.clientX-b.clientX)>60&&Math.abs(a.clientY-b.clientY)<45)go(a.clientX>b.clientX?1:-1)}}
function go(k){if(!window.V75PREVIEW)window.nav?.(k)}
function hero(u){
 const h=el('section','vhero v'+u),art=el('div','vart'),intro=el('div','vintro'),pics=d[u]||[],lead={home:d.major||'Quản lý nhà nước',class:'2505QLNH   /   TẬP THỂ',doan:'2505QLNH   /   TUỔI TRẺ',hoi:'2505QLNH   /   SINH VIÊN'};
 h.append(art,intro,light(u));
 const album=(d.album||[]).filter(x=>x.unit===u&&x.url);
 const heading={home:'2505QLNH',class:'Lớp chúng mình',doan:'Chi đoàn',hoi:'Chi hội'};
 const copy=u==='home'?c.slogan:$(u)?.querySelector('.branch-banner-copy p')?.textContent;
 intro.append(el('span','vkicker',lead[u]),el('h1','',heading[u]));
 if(copy)intro.append(el('p','',copy));
 if(u==='home'&&window.QLNH_ACL_PAGE?.('class')!==false)intro.append(btn('Khám phá lớp   →',()=>go('class')));
 else if(u==='doan'&&window.QLNH_ACL_PAGE?.('activities')!==false)intro.append(btn('Tất cả hoạt động   →',()=>go('activities')));
 else if(album.length)intro.append(btn('Xem album   →',()=>gallery(album)));
 else if((u==='class'||u==='hoi')&&c[u==='class'?'moTaLop':'ch_moTa']&&String(c[u==='class'?'lop_hienMoTa':'ch_hienMoTa'])!=='false')intro.append(btn('Giới thiệu '+units[u].toLowerCase()+'   ↓',()=>$(u+'IntroPanel')?.scrollIntoView()));
 let index=0,auto=d.auto,control;
 const pool=pics.length?pics:u==='home'&&c.bannerUrl?[{url:c.bannerUrl}]:[];
 function draw(){
 art.replaceChildren();const many=u==='hoi'&&pool.length>1;
 art.classList.toggle('vmulti',many);
 for(const a of many?pool.slice(0,3):pool.slice(index,index+1)){
 const p=img(mobile.matches&&a.phone||a.url,a.caption,mobile.matches?a.mx:a.x,a.y);if(p)art.append(p)}
 if(control)control.textContent=(index+1)+' / '+pool.length
 }
 if(u==='home'){
 const bar=el('div','vcontrols'),step=n=>{index=(index+n+pool.length)%pool.length;draw()};
 const pause=btn('',()=>{paused=!paused;try{localStorage.v75paused=paused?'1':'0'}catch{}sync()});
 function sync(){pause.textContent=paused?'Bật chuyển động':'Tạm dừng';root.classList.toggle('vstill',paused||d.still===true)}
 sync();
 if(pool.length>1){control=el('span','');const manual=n=>{step(n);paused=true;sync()};const prev=btn('←',()=>manual(-1)),next=btn('→',()=>manual(1));prev.setAttribute('aria-label','Ảnh trước');next.setAttribute('aria-label','Ảnh sau');bar.append(prev,control,next);swipe(h,manual);
 if(auto)timer=setInterval(()=>{if(!document.hidden&&visible&&!paused&&!media.matches&&!d.still&&!h.matches(':hover,:focus-within')&&h.getClientRects().length)step(1)},8500)}
 if(!d.still&&!media.matches)bar.append(pause);h.append(bar);view=draw
 }
 draw();return h
}
function portrait(r){
 const x=el('span','vface',r.name.trim().split(/\s+/).slice(-2).map(k=>k[0]).join('').toUpperCase()),a=img(r.url,'',50,r.y);if(a)x.append(a);return x
}
function people(u){
 const cards=$(u+'Cards');if(!cards)return;
 const heading=cards.previousElementSibling?.querySelector('h2');
 if(heading&&u==='hoi')heading.textContent='Gương mặt Chi hội';
 if(heading&&u==='doan')heading.textContent='Ban Chấp hành Chi đoàn';
 const rows=[...cards.children].map(n=>({n,name:n.querySelector('strong')?.textContent,role:n.querySelector('small')?.textContent})).filter(x=>x.name&&x.role!=='Nhiệm kỳ');
 for(const r of rows){const matches=(d.people||[]).filter(a=>a.unit===u&&a.name===r.name&&a.role===r.role);if(matches.length===1&&rows.filter(x=>x.name===r.name&&x.role===r.role).length===1)Object.assign(r,matches[0])}
 const profiles=rows.filter(r=>r.bio||r.url);
 function profile(i){dialog('Hồ sơ',body=>{const show=()=>{const r=profiles[i];body.replaceChildren(portrait(r),el('h2','',r.name),el('strong','',r.role),el('p','',r.bio));if(profiles.length>1)body.append(btn('← Người trước',()=>step(-1)),btn('Người tiếp theo →',()=>step(1)))},step=n=>{i=(i+n+profiles.length)%profiles.length;show()};show()})}
 for(const r of rows){
 const x=profiles.includes(r)?btn('',()=>profile(profiles.indexOf(r)),'vperson'):el('div','vperson');x.append(portrait(r),el('b','',r.name),el('small','',r.role));
 if(['Bí thư','Cố vấn học tập','Chi hội trưởng'].includes(r.role))x.classList.add('vhead');r.n.append(x);r.n.classList.toggle("vdeputy",r.role==="Phó Bí thư")
 }
}
function supplement(u){
 const list=(d.album||[]).filter(a=>a.unit===u&&a.url);
 const area=el('section','vextra');
 if(u==='hoi'&&d.merit)area.append(el('h2','','Sinh viên 5 tốt'),el('p','',d.merit));
 if(u==='class'&&d.story)area.append(el('h2','','Hành trình của lớp'),el('p','',d.story));
 if(list.length){area.append(el('h2','',u==='hoi'?'Album thanh xuân':'Khoảnh khắc 2505QLNH'));const grid=el('div','valbum');list.forEach((a,i)=>{const b=btn('',()=>gallery(list,i));b.setAttribute('aria-label',a.caption||'Ảnh '+(i+1));b.append(img(a.url,a.caption)||el('span','','Ảnh'));grid.append(b)});area.append(grid)}
 if(area.childElementCount)$(u).append(area);
}
function shortcuts(){
 const bar=document.querySelector('.v17-bottom-nav'),tools=document.querySelector('.headerTools');
 if(!bar||!tools)return;
 const icons={home:'M3 10L12 3L21 10V21H14V14H10V21H3Z',activities:'M4 5H20V21H4ZM4 10H20M8 3V7M16 3V7M8 15L11 18L16 13',personal69:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21C4 12 20 12 20 21',notificationCenter:'M4 18H20L18 15V10A6 6 0 0 0 6 10V15ZM10 21H14',menu:'M3 6H21M3 12H21M3 18H21'};
 for(const [id,label] of Object.entries({home:'Trang chủ',activities:'Hoạt động',personal69:'Cá nhân',notificationCenter:'Thông báo',menu:'Menu'})){
 if(window.QLNH_ACL_PAGE?.(id)===false)continue;
 const make=()=>{const b=btn('',()=>id==='menu'?$('menuBtn').click():go(id),'vquick');b.setAttribute('aria-label',label);b.dataset.link=id;
 b.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[id]+'"/></svg>';return b};
 const b=make();b.append(el('span','',label));bar.append(b);
 if(id==='notificationCenter'||id==='personal69')tools.prepend(make());
 }
}

function login(){
 const on=root.matches('.theme-civic-heritage');
 for(const id of ['studentPassword','studentNewPassword','studentConfirmPassword']){
 const x=$(id);if(!x)continue;
 const b=$('show75'+id);
 if(!on&&b){x.type='password';b.remove()}
 if(on&&!b){
 const b=btn('Hiện mật khẩu',()=>{x.type=x.type==='password'?'text':'password';b.textContent=x.type==='password'?'Hiện mật khẩu':'Ẩn mật khẩu';b.setAttribute('aria-pressed',String(x.type==='text'))},'vpass');
 b.id='show75'+id;b.setAttribute('aria-controls',id);x.closest('label').after(b);
 x.form.addEventListener('submit',()=>{x.type='password';b.textContent='Hiện mật khẩu';b.setAttribute('aria-pressed','false')},{capture:true,signal:loginSignal.signal})
 }
 }
}
let loginSignal=new AbortController();
if(!window.V75PREVIEW){login();new MutationObserver(()=>{if(!root.matches('.theme-civic-heritage')){loginSignal.abort();loginSignal=new AbortController()}login()}).observe(root,{attributes:true,attributeFilter:['class']})}
function menu75(on){
 for(const [id,suffix] of [['notices',' chung'],['notificationCenter',' cá nhân']]){
 const label=document.querySelector('#drawer [data-page="'+id+'"] .qlnh-v28-label');if(label)label.textContent='Thông báo'+(on?suffix:'')
 }
 if(!on||window.V75PREVIEW)return;
 const drawer=$('qlnh-v28-section-resources');
 if(window.QLNH_STUDENT&&drawer){
 for(const [id,label] of [['eng39','Khảo sát và Bình chọn'],['support69','Hỗ trợ sinh viên'],['pushPrefs','Cài đặt thông báo']]){
 if(!window.QLNH_ACL_PAGE?.(id)||(id==='eng39'&&Array.isArray(window.QLNH_STUDENT.allowed)))continue;
 const b=btn(label,()=>go(id),'qlnh-v28-nav-item vmore');drawer.append(b)
 }}
 for(const [u,key] of [['class','Lop'],['doan','ChiDoan'],['hoi','ChiHoi']]){
 const dest=$(u);if(!dest)continue;
 const name=dest.querySelector('.branch-kicker')?.textContent.trim();
 if(name)dest.querySelector('.vintro')?.prepend(el('div','vunit',name));
 if(window.QLNH_ACL_PAGE?.('news')!==false)dest.append(btn('Bản tin '+units[u]+'  →',()=>{go('news');document.querySelector('[data-news-unit="'+key+'"]')?.click()},'vmore vread'));
 }
}

function update(){
 const on=root.classList.contains('theme-civic-heritage'),key=JSON.stringify([on,d,window.QLNH_GUEST,window.QLNH_STUDENT?.allowed,c.slogan,c.bannerUrl,c.moTaLop,c.ch_moTa,mobile.matches,media.matches]);
 if(key!==signature){
 signature=key;active=on;document.querySelectorAll('.vdeputy').forEach(n=>n.classList.remove('vdeputy'));clearInterval(timer);view=null;
 document.querySelectorAll('.vhero,.vmore,.vquick,.vlinks,.vjourney,.vextra,.vperson,.vmodal').forEach(n=>n.remove());root.classList.toggle('v75',on);
 if(!on){menu75(false);for(const u of ['hoi','doan']){const heading=$(u+'Cards')?.previousElementSibling?.querySelector('h2');if(heading)heading.textContent='Nhân sự '+units[u]}root.classList.remove('vstill');return}
 const nav=el('nav','vlinks');
 for(const [u,name] of Object.entries(units)){if(!$(u))continue;const b=btn(name,()=>go(u));b.dataset.link=u;if(window.QLNH_ACL_PAGE?.(u)!==false)nav.append(b);$(u).prepend(hero(u));supplement(u)}
 document.querySelector('.top .headerTools')?.before(nav);if(window.QLNH_STUDENT)shortcuts();menu75(true);mark();
 if(!window.V75PREVIEW){
 const more=el('section','vjourney');for(const [id,name] of Object.entries(units).slice(1)){
 if(window.QLNH_ACL_PAGE?.(id)===false)continue;const b=btn(name,()=>go(id));b.append(el('small','',({class:'Câu chuyện của chúng ta',doan:'Tuổi trẻ tiên phong',hoi:'Kết nối đam mê'})[id]+' →'));more.append(b)}
 $('home').append(more)
 }
 }
 if(on)for(const u of ['class','doan','hoi'])if(!$(u+'Cards')?.querySelector('.vperson'))people(u)
}
function mark(){document.querySelectorAll('.vhero .vglow').forEach(x=>x.style.animationPlayState=x.closest('.page:not(.current)')||document.hidden?'paused':'running');document.querySelectorAll('.vlinks button,.vquick').forEach(b=>b.setAttribute('aria-current',b.dataset.link===(document.body.dataset.currentPage||'home')?'page':'false'))}
if(!window.V75PREVIEW){
 const count=$('nuBellCount');
 if(count)new MutationObserver(()=>{const b=document.querySelector('.headerTools .vquick[data-link="notificationCenter"]');if(!b)return;const n=count.hidden?0:parseInt(count.textContent)||0;b.setAttribute('aria-label',n?'Thông báo · '+n+' chưa đọc':'Thông báo');b.classList.toggle('vunread',n>0)}).observe(count,{childList:true,attributes:true,subtree:true,characterData:true});
}
new MutationObserver(mark).observe(document.body,{attributes:true,attributeFilter:['data-current-page']});
document.addEventListener('visibilitychange',mark);addEventListener('config75',e=>{c=e.detail||{};d={...c.design75};for(const k of [...Object.keys(units),'people','album'])d[k]=Array.isArray(d[k])?d[k].filter(x=>x&&typeof x==='object'):[];update()});addEventListener('qlnh:season',update);mobile.addEventListener('change',update);media.addEventListener('change',update);
if(window.V75PREVIEW){d=window.V75PREVIEW;update()}else if(root.classList.contains("theme-civic-heritage"))update()
})();
