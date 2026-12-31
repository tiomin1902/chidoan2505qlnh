export const COLORS=['R','S','A','E','M'], TYPES=['G','D','C','P'];
export const PARTY_TYPES=['T','H','V','K','B','L'];
export const TURN_MS=20000,MATCH_MS=900000;
export function randomInt(n){let x;const limit=Math.floor(4294967296/n)*n;do{x=crypto.getRandomValues(new Uint32Array(1))[0]}while(x>=limit);return x%n}
export function shuffle(a){for(let i=a.length-1;i>0;i--){let j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export const DECK=COLORS.flatMap(color=>[...Array.from({length:8},(_,i)=>['a','b'].map(copy=>({id:color+'-'+(i+1)+'-'+copy,color,n:i+1,type:'N'}))).flat(),...TYPES.map(type=>({id:color+'-'+type,color,type}))]);
export const PARTY_DECK=[...DECK,...COLORS.flatMap(color=>PARTY_TYPES.map(type=>({id:color+'-'+type,color,type})))];
const byId=Object.fromEntries(PARTY_DECK.map(c=>[c.id,c]));export const card=id=>byId[id];
export function newGame(n,now=Date.now(),edition='classic'){if(!Number.isInteger(n)||n<2||n>6)throw Error('Số người không hợp lệ');const cards=edition==='party-v2'?PARTY_DECK:DECK;let nums=shuffle(cards.filter(c=>c.type==='N').map(c=>c.id));let tops=nums.slice(0,2),deck=shuffle(cards.map(c=>c.id).filter(id=>!tops.includes(id))),hands=Array.from({length:n},()=>[]);for(let j=0;j<6;j++)for(const h of hands)h.push(deck.pop());return {edition,matchId:crypto.randomUUID(),turn:randomInt(n),direction:1,deadline:now+TURN_MS,endAt:now+MATCH_MS,deck,hands,lanes:tops.map(id=>({top:id,color:card(id).color,n:card(id).n,discard:[]})),shield:Array(n).fill(false),lock:null,passes:0,result:null,last:null}}
const fit=(c,l)=>c.type==='N'?(c.color===l.color||c.n===l.n):c.color===l.color;
export function legal(g,seat){if(g.result||g.turn!==seat)return [];let out=[];for(const id of g.hands[seat])for(let lane=0;lane<2;lane++){let c=card(id),l=g.lanes[lane],locked=g.lock===lane;if(!fit(c,l)||locked&&!g.shield[seat])continue;out.push({id,lane,pair:null,shield:locked});if(c.type==='C'){let other=1-lane,y=g.lanes[other],need=locked||g.lock===other;if(need&&!g.shield[seat])continue;for(const p of g.hands[seat]){let pc=card(p);if(pc.type==='N'&&pc.n===y.n&&pc.color!==y.color)out.push({id,lane,pair:p,shield:need})}}}return out}
export const canDraw=g=>g.deck.length>0||g.lanes.some(l=>l.discard.length);
function drawOne(g,seat){if(!canDraw(g))return false;if(!g.deck.length){g.deck=shuffle(g.lanes.flatMap(l=>l.discard));for(const l of g.lanes)l.discard=[]}g.hands[seat].push(g.deck.pop());return true}
function place(g,id,lane){const l=g.lanes[lane],c=card(id);l.discard.push(l.top);l.top=id;if(c.type==='N'){l.color=c.color;l.n=c.n}}
function next(g,now,lock=null){g.turn=(g.turn+g.direction+g.hands.length)%g.hands.length;g.lock=lock;g.deadline=now+TURN_MS}
export function act(g,seat,msg,now=Date.now(),automatic=false){
 if(g.result||g.turn!==seat)throw Error('Chưa đến lượt bạn');if(!automatic&&now>=g.deadline)throw Error('Đã hết giờ');if(now>=g.endAt)throw Error('Ván hết thời gian');
 let move=null;if(msg.type==='PLAY'){move=legal(g,seat).find(m=>m.id===msg.cardId&&m.lane===msg.lane&&m.pair===(msg.pairCardId??null)&&m.shield===(msg.useShield===true));if(!move)throw Error('Lá hoặc làn không hợp lệ')}
 else if(msg.type==='DRAW'){if(!canDraw(g))throw Error('Không còn lá để rút')}
 else if(msg.type==='PASS'){if(canDraw(g)||legal(g,seat).length)throw Error('Chưa thể bỏ lượt')}
 else throw Error('Hành động không hợp lệ');
 let nextLock=null;g.shield[seat]=false;
 if(move){let c=card(move.id);g.hands[seat]=g.hands[seat].filter(id=>id!==move.id&&id!==move.pair);place(g,move.id,move.lane);if(move.pair)place(g,move.pair,1-move.lane);if(c.type==='G')[g.lanes[0].color,g.lanes[1].color]=[g.lanes[1].color,g.lanes[0].color];if(c.type==='D'){g.direction*=-1;nextLock=move.lane}if(c.type==='P')g.shield[seat]=true;
 const neighbor=(seat+g.direction+g.hands.length)%g.hands.length,h=g.hands[seat],other=g.hands[neighbor];let affected=[];
 if(c.type==='T')g.lanes[1-move.lane].color=c.color;
 if(c.type==='H')[g.lanes[0].n,g.lanes[1].n]=[g.lanes[1].n,g.lanes[0].n];
 if(c.type==='V'&&h.length&&other.length){let a=randomInt(h.length),b=randomInt(other.length);[h[a],other[b]]=[other[b],h[a]];affected.push(neighbor)}
 if(c.type==='K')nextLock=1-move.lane;
 if(c.type==='B'){g.shield[seat]=true;g.shield[neighbor]=true;affected.push(neighbor)}
 if(c.type==='L'&&h.length){for(let i=0;i<g.hands.length;i++)if(i!==seat&&g.hands[i].length<h.length&&drawOne(g,i))affected.push(i)}
 g.passes=0;g.last={seat,type:'PLAY',card:c.id,lane:move.lane,pair:move.pair,affected,auto:automatic};if(!g.hands[seat].length){g.result={winner:seat,reason:'Hết bài'};return}}
 else if(msg.type==='DRAW'){drawOne(g,seat);g.passes=0;g.last={seat,type:'DRAW',auto:automatic}}
 else{g.passes++;g.last={seat,type:'PASS',auto:automatic};if(g.passes>=g.hands.length){g.result={winner:null,reason:'Không còn nước hợp lệ'};return}}
 next(g,now,nextLock);
}
export function tick(g,now){if(g.result)return false;if(now>=g.endAt){g.result={winner:null,reason:'Hết 15 phút'};return true}if(now<g.deadline)return false;let seat=g.turn;if(canDraw(g))act(g,seat,{type:'DRAW'},now,true);else{let m=legal(g,seat).filter(x=>!x.pair).sort((a,b)=>Number(a.shield)-Number(b.shield)||a.id.localeCompare(b.id)||a.lane-b.lane)[0];act(g,seat,m?{type:'PLAY',cardId:m.id,lane:m.lane,useShield:m.shield}:{type:'PASS'},now,true)}return true}
export function view(g,seat){return {edition:g.edition||'classic',matchId:g.matchId,turn:g.turn,direction:g.direction,deadline:g.deadline,endAt:g.endAt,remaining:g.deck.length,recyclable:g.lanes.some(l=>l.discard.length),lanes:g.lanes.map(l=>({top:l.top,color:l.color,n:l.n})),counts:g.hands.map(h=>h.length),shield:g.shield,lock:g.lock,hand:g.hands[seat]??[],legal:legal(g,seat),last:g.last,result:g.result}}
