import {newGame,act,tick,view,card,COLORS} from './bot-engine.js?v=76.5.0';

// Decisions are based exclusively on the bot's own hand and public table state.
export function chooseBotMove(v,seat,random=Math.random){
 if(!v.legal.length)return {type:v.remaining||v.recyclable?'DRAW':'PASS'};
 const counts=Object.fromEntries(COLORS.map(c=>[c,0]));
 for(const id of v.hand){const c=card(id);if(c.color)counts[c.color]++}
 const n=v.counts.length,next=(seat+v.direction+n)%n,urgent=v.counts[next]<=2;
 const score=m=>{
  const c=card(m.id);
  if(v.hand.length===1)return 100;
  let s=(c.color?counts[c.color]:0)*.45;
  if(c.type==='W')s+=-4;
  if(c.type==='F'&&!v.shield[next])s+=urgent?9:3;
  if(c.type==='U'&&!v.shield[next])s+=urgent?5:1;
  if(c.type==='K')s+=urgent?4:1;
  if(c.type==='L')s+=v.counts.filter((x,i)=>i!==seat&&x<v.hand.length-1).length;
  if(c.type==='P')s+=.8;
  if(c.type==='V')s-=.7;
  if(c.type==='D'&&urgent&&n>2)s+=3;
  return s+random()*1.5;
 };
 const m=v.legal.map(m=>({m,s:score(m)})).sort((a,b)=>b.s-a.s)[0].m;
 const ordered=COLORS.map(c=>({c,s:counts[c]+random()*.3})).sort((a,b)=>b.s-a.s);
 return {type:'PLAY',cardId:m.id,...(m.colors?{color:ordered[0].c}:{})};
}

export function createBotGame({capacity,name,onState,onError}){
 let g,rev=0,delay=0,watch=0,disposed=false;
 const seats=Array.from({length:capacity},(_,i)=>({name:i?'Máy '+i:name,kind:i?'bot':'local',online:true,ready:true}));
 const stop=()=>{clearTimeout(delay);clearInterval(watch);delay=watch=0};
 const emit=()=>{
  if(disposed)return;
  const result=g.result;
  onState({code:'MÁY',mode:'bots',edition:'single-v3',capacity,phase:result?'RESULT':'PLAYING',rev:++rev,host:0,seat:0,seats,game:structuredClone(view(g,0)),result:result?{name:result.winner==null?null:seats[result.winner].name,reason:result.reason}:null,serverTime:Date.now()});
 };
 function schedule(){
  clearTimeout(delay);delay=0;
  if(disposed||g.result||g.turn===0){if(g.result)stop();return}
  const matchId=g.matchId,seat=g.turn,turnDeadline=g.deadline;
  delay=setTimeout(()=>{
   if(disposed||g.result||g.matchId!==matchId||g.turn!==seat||g.deadline!==turnDeadline)return;
   advance();
  },550+Math.random()*550);
 }
 function advance(){
  if(disposed||g.result)return;
  try{
   const now=Date.now();
   if(!tick(g,now)&&g.turn!==0)act(g,g.turn,chooseBotMove(view(g,g.turn),g.turn),now);
   emit();schedule();
  }catch(e){onError(e.message);schedule()}
 }
 function start(){
  if(disposed)return;
  stop();g=newGame(capacity,Date.now(),'single-v3');emit();schedule();
  watch=setInterval(()=>{
   if(disposed||g.result)return;
   if(tick(g,Date.now())){emit();schedule()}
  },200);
 }
 function action(type,payload={}){
  if(disposed)return;
  if(type==='REPLAY'){if(g.result)start();return}
  if(type==='REACTION'){return}
  try{
   if(tick(g,Date.now())){emit();schedule();throw Error('Đã hết lượt')}
   if(g.result||g.turn!==0)throw Error('Chưa đến lượt bạn');
   act(g,0,{...payload,type},Date.now());emit();schedule();
  }catch(e){onError(e.message)}
 }
 return {start,action,dispose(){disposed=true;stop()}};
}
