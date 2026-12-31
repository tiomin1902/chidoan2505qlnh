/* QLNH Cờ cá ngựa V1 — isolated card. No mutation of student-auth or theme. */
(()=>{const host=document.getElementById('qlnh-gamehub-v41');if(!host)return;function insert(){const root=host.shadowRoot,hub=root?.getElementById('hub');if(!hub||root.getElementById('cangua-online-card'))return false;
 const card=document.createElement('div');card.className='gamecard';card.id='cangua-online-card';card.style.marginTop='16px';
 const icon=document.createElement('div');icon.className='icon';icon.style.background='linear-gradient(145deg,#193c39,#507662)';icon.textContent='♞';icon.setAttribute('aria-hidden','true');
 const detail=document.createElement('div');const h=document.createElement('h2');h.textContent='Cờ cá ngựa 3D';const p=document.createElement('p');p.textContent='Bốn thành viên · Phòng riêng · Trực tuyến theo thời gian thực';
 const b=document.createElement('button');b.className='primary';b.textContent='Mở trò chơi →';b.addEventListener('click',()=>{if(window.QLNH_GUEST||!window.QLNH?.authToken){window.QLNH_GUEST_REQUIRE_LOGIN?.('games');return}const u=new URL('./cangua/index.html',location.href);let invite;try{invite=sessionStorage.getItem('qlnh_cangua_invite_v1')}catch{}if(invite&&/^[A-HJ-NP-Z2-9]{6}$/.test(invite))u.searchParams.set('room',invite);location.href=u.href});detail.append(h,p,b);card.append(icon,detail);hub.append(card);return true}
 if(!insert()){let attempts=0;const interval=setInterval(()=>{if(insert()||++attempts>50)clearInterval(interval)},100)}
})();
