import * as legacy from './bot-legacy.js?v=76.5.0';
export const {randomInt,shuffle,TURN_MS,MATCH_MS}=legacy;
export const COLORS=['R','S','A','E','M'], TYPES=['U','F','D','P','V','L','H','K'];
export const DECK=COLORS.flatMap(color=>[...Array.from({length:8},(_,i)=>['a','b'].map(copy=>({id:color+'-'+(i+1)+'-'+copy,color,n:i+1,type:'N'}))).flat(),...TYPES.map(type=>({id:color+'-'+type,color,type}))]).concat(Array.from({length:5},(_,i)=>({id:'W-W-'+(i+1),color:null,type:'W'})));
const byId=Object.fromEntries(DECK.map(c=>[c.id,c])); export const card=id=>byId[id];
const single=g=>g.edition==='single-v3';
export function newGame(n,now=Date.now(),edition='classic'){
 if(edition!=='single-v3')return legacy.newGame(n,now,edition);
 if(!Number.isInteger(n)||n<2||n>6)throw Error('Số người không hợp lệ');
 // A true random first card from the shuffled complete deck; opening effects never penalize anyone.
 let deck=shuffle(DECK.map(c=>c.id)),top=deck.pop(),c=card(top),hands=Array.from({length:n},()=>[]);
 for(let j=0;j<6;j++)for(const h of hands)h.push(deck.pop());
 return {edition,matchId:crypto.randomUUID(),turn:randomInt(n),direction:1,deadline:now+TURN_MS,endAt:now+MATCH_MS,deck,hands,top,color:c.color||COLORS[randomInt(COLORS.length)],n:c.n??null,discard:[],shield:Array(n).fill(false),colorLock:false,passes:0,result:null,last:null}
}
const fit=(c,g)=>g.colorLock?c.color===g.color:(c.type==='W'||c.color===g.color||(c.type==='N'&&g.n!==null&&c.n===g.n)||(c.type!=='N'&&c.type===card(g.top).type));
export function legal(g,seat){
 if(!single(g))return legacy.legal(g,seat);
 if(g.result||g.turn!==seat)return [];
 return g.hands[seat].filter(id=>fit(card(id),g)).map(id=>({id,colors:card(id).type==='W'?COLORS:undefined}));
}
export const canDraw=g=>single(g)?(g.deck.length>0||g.discard.length>0):legacy.canDraw(g);
function drawOne(g,seat){if(!canDraw(g))return false;if(!g.deck.length){g.deck=shuffle(g.discard);g.discard=[]}g.hands[seat].push(g.deck.pop());return true}
const nextSeat=(g,seat)=>(seat+g.direction+g.hands.length)%g.hands.length;
export function act(g,seat,msg,now=Date.now(),automatic=false){
 if(!single(g))return legacy.act(g,seat,msg,now,automatic);
 if(g.result||g.turn!==seat)throw Error('Chưa đến lượt bạn');
 if(!automatic&&now>=g.deadline)throw Error('Đã hết giờ');
 if(now>=g.endAt)throw Error('Ván hết thời gian');
 let move=null,c=null;
 if(msg.type==='PLAY'){
  move=legal(g,seat).find(m=>m.id===msg.cardId);if(!move)throw Error('Lá bài không hợp lệ');
  c=card(move.id);if(c.type==='W'?!COLORS.includes(msg.color):msg.color!=null)throw Error('Chọn màu hợp lệ');
 }else if(msg.type==='DRAW'){if(!canDraw(g))throw Error('Không còn lá để rút')}
 else if(msg.type==='PASS'){if(canDraw(g)||legal(g,seat).length)throw Error('Chưa thể bỏ lượt')}
 else throw Error('Hành động không hợp lệ');
 g.shield[seat]=false;g.colorLock=false;
 if(move){
  g.hands[seat].splice(g.hands[seat].indexOf(c.id),1);g.discard.push(g.top);g.top=c.id;g.color=c.color||msg.color;g.n=c.n??null;g.passes=0;
  let affected=[],penalty=0,blocked=false;
  g.last={seat,type:'PLAY',card:c.id,color:g.color,affected,penalty,blocked,auto:automatic};
  if(!g.hands[seat].length){g.result={winner:seat,reason:'Hết bài'};return}
  if(c.type==='D')g.direction*=-1;
  const target=nextSeat(g,seat),h=g.hands[seat],other=g.hands[target];
  if(c.type==='U'||c.type==='F'){
   if(g.shield[target]){g.shield[target]=false;blocked=true}
   else for(let i=0;i<(c.type==='U'?1:4);i++)if(drawOne(g,target))penalty++;
   affected.push(target);
  }else if(c.type==='P')g.shield[seat]=true;
  else if(c.type==='V'&&other.length){let a=randomInt(h.length),b=randomInt(other.length);[h[a],other[b]]=[other[b],h[a]];affected.push(target)}
  else if(c.type==='L'){for(let i=0;i<g.hands.length;i++)if(i!==seat&&g.hands[i].length<h.length&&drawOne(g,i))affected.push(i)}
  else if(c.type==='H')g.n=randomInt(8)+1;
  else if(c.type==='K')g.colorLock=true;
  Object.assign(g.last,{penalty,blocked,n:g.n});
 }else if(msg.type==='DRAW'){drawOne(g,seat);g.passes=0;g.last={seat,type:'DRAW',auto:automatic}}
 else{g.passes++;g.last={seat,type:'PASS',auto:automatic};if(g.passes>=g.hands.length){g.result={winner:null,reason:'Không còn nước hợp lệ'};return}}
 g.turn=nextSeat(g,seat);g.deadline=now+TURN_MS;
}
export function tick(g,now){
 if(!single(g))return legacy.tick(g,now);
 if(g.result)return false;if(now>=g.endAt){g.result={winner:null,reason:'Hết 15 phút'};return true}if(now<g.deadline)return false;
 let seat=g.turn;if(canDraw(g))act(g,seat,{type:'DRAW'},now,true);
 else{let m=legal(g,seat)[0];act(g,seat,m?{type:'PLAY',cardId:m.id,...(m.colors?{color:COLORS[randomInt(COLORS.length)]}:{})}:{type:'PASS'},now,true)}return true;
}
export function view(g,seat){
 if(!single(g))return legacy.view(g,seat);
 return {edition:g.edition,matchId:g.matchId,turn:g.turn,direction:g.direction,deadline:g.deadline,endAt:g.endAt,remaining:g.deck.length,recyclable:g.discard.length>0,top:g.top,color:g.color,n:g.n,colorLock:g.colorLock,counts:g.hands.map(h=>h.length),shield:g.shield,hand:g.hands[seat]??[],legal:legal(g,seat),last:g.last,result:g.result};
}
