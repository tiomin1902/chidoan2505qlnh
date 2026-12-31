/* Game display identity is separate from the student portal. No account edits, no guest login token. */
(()=>{'use strict';
let field,mode;
const key=location.pathname.includes('/cangua/')?'cangua':'sacmau';
const read=k=>{try{return sessionStorage.getItem(k)||''}catch{return ''}};
const write=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}};
function token(){try{if(parent!==window&&parent.location.origin===location.origin&&parent.QLNH_GUEST)return '';return localStorage.getItem('qlnh_student_session_v15')||''}catch{return ''}}
const isGuest=()=>!token();
let guestKey=read('qlnh_v761_guest_'+key);
if(!/^[a-f0-9]{64}$/.test(guestKey)){guestKey=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');write('qlnh_v761_guest_'+key,guestKey)}
function clean(v){const n=String(v||'').normalize('NFC').trim().replace(/\s+/gu,' ');return n&&Array.from(n).length<=32&&!/[\p{Cc}\p{Cf}\p{Cs}]/u.test(n)?n:''}
function getName(){return clean(field?.value)}
function refresh(){if(mode)mode.textContent=isGuest()?'Chế độ khách':'Tài khoản sinh viên';if(field)field.required=true}
function remember(){if(isGuest()&&getName())write('qlnh_v761_guest_name_'+key,getName())}
function init(){field=document.getElementById('playerName');mode=document.getElementById('playerMode');refresh();if(isGuest()&&field&&!field.value)field.value=read('qlnh_v761_guest_name_'+key);field?.addEventListener('input',()=>{remember();field.setCustomValidity(field.value&&!getName()?'Tên hiển thị không hợp lệ.':'');field.setAttribute('aria-invalid',field.value&&!getName()?'true':'false')})}
function populate(name){if(!isGuest()&&field&&!field.value)field.value=clean(Array.from(String(name||'')).slice(0,32).join(''))||'';refresh()}
function payload(body={},verify=false){const data={...body};if(!verify)data.name=getName();if(isGuest())data.guestKey=guestKey;if(!verify)remember();return data}
function headers(){let t=token();return {'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})}}
function modeKey(k){return k+(isGuest()?'_guest_v761':'')}
window.QLNH_GAME_PLAYER={token,isGuest,getName,populate,payload,headers,modeKey,refresh,init};
})();
