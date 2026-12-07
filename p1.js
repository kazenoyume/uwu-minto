/* P1 迦樓羅 — 新ミント */
(function(){
const {R,INF,r2,pol,grid,shift,omit,TL,avoid,badge,pill,rw,finalize,posAt,endPos}=UWU;
const cry=(tl,t,pts)=>{tl.add({k:'tx',t,d:1.4,x:0,y:-21.6,s:'鳴叫！'});for(const p of pts){tl.add({k:'c',ghost:1,t,d:1.5,x:p[0],y:p[1],r:3});tl.add({k:'c',t:r2(t+1.5),d:1,x:p[0],y:p[1],r:3})}};
const charge=n=>`以太充能 ${n}`;
const N={slip:'螺旋氣流',song:'寒風之歌',whirl:'大龍捲風',down:'下行突風',feather:'飛翎雨',shriek:'寒風之嘯',friction:'烈風刃',blast:'大氣爆發',eye:'颱風眼',wheel:'邪輪旋風',tornado:'邪氣龍捲',meso:'中高壓'};
const WAYMARKS_P1=[{k:'1',x:0,y:0,c:'#e04848',sq:1},{k:'A',x:0,y:-7,c:'#e04848'},{k:'B',x:7,y:0,c:'#e0b000'},{k:'C',x:0,y:7,c:'#3a8ee0'},{k:'D',x:-7,y:0,c:'#a05ce0'},{k:'2',x:0,y:-18.6,c:'#e0b000',sq:1},{k:'3',x:13.2,y:-13.2,c:'#3a8ee0',sq:1}];


/* ---------- scenarios ---------- */
function scWaymarks(){
  return finalize({id:'waymarks',title:'場地標點',init:{},tl:new TL(),noBoss:1,
    steps:[{d:1,n:'擺放方式',cap:'1 放中央，A・B・C・D 放在 1 的東南西北內側，圍成一個小圓。\n北邊場邊放 2，東北場邊放 3（不使用 4）。',who:[]}],vary:[]});
}

function scOpening(o={}){
  const song=o.song==='H2'?'H2':'H1', tl=new TL();
  const init={boss:[0,0],MT:[0,-3.4],ST:[3.6,-1],H1:[16,1.7],H2:[16,-1.7],D1:[-2.2,3.3],D2:[-4.4,1.6],D3:[-6.4,4.2],D4:[-4,5.6]};
  tl.add({k:'mk',icon:'target',t:1.4,d:5.2,on:song});
  tl.cast(1.5,2.5,N.slip).add({k:'v',t:1.5,d:2.5,dir:0,arc:90,r:11.7});
  tl.mv('MT',1.9,1.3,[-3.3,-2.2]).mv('ST',1.8,2.6,[10,0]);
  tl.add({k:'v',t:4.3,d:2.3,to:song,arc:160,r:21,share:1}).add({k:'mk',icon:'buster',t:4.5,d:2.1,on:'ST'});
  tl.mv('MT',6.9,1.2,[0,-3.4]);
  tl.cast(9.7,3,N.whirl).add({k:'c',t:9.7,d:3,x:10,y:0,r:8});
  tl.mv('ST',7,2.6,[1.6,3.5]).mv('H1',6.9,3.6,[-.8,6.4]).mv('H2',6.9,3.6,[-2.6,8.2]);
  return finalize({id:'opening',title:'開場',init,tl,bossDir:0,
    steps:[
      {d:4.2,n:N.slip,cap:'迦樓羅朝正面放扇形（螺旋氣流），同時一名治療頭上出現點名。\n兩名治療先站到東邊場邊，ST 站在治療和迦樓羅中間，其他人待在迦樓羅西側。',
       who:[['MT','在中央讓王面北，往旁邊閃開扇形'],['ST','站到 B 點稍外側（東邊）'],['H1,H2','讀條前就站到東邊場邊，不要站到 ST 前面'],['*','待在迦樓羅西側']]},
      {d:2.8,n:N.song,cap:'朝被點名的治療放大扇形（寒風之歌），扇形裡第一個人會吃重傷。\nST 開減傷站最前面擋，兩名治療躲在 ST 後面，其他人不要進扇形。',
       who:[['ST','擋在治療和迦樓羅之間，開減傷'],['H1,H2','留在 ST 後方的東邊場邊'],['*','在迦樓羅西側等']]},
      {d:6.2,n:N.whirl,cap:'ST 剛才吃寒風之歌的位置會連續出 3 次大圓圈（0:18・0:24・0:30）。\nST 和治療立刻回中央。',
       who:[['ST,H1,H2','馬上回中央'],['*','不要靠近東側']]}],
    vary:[`被點名的治療（目前顯示 ${song}）`],
    opts:[{id:'song',label:'被點名治療',val:song,options:[['H1','H1'],['H2','H2']]}]});
}

function scPlumes(st){
  const tl=new TL(), a=grid([-.6,6.2]), s=grid([0,2.3]), i=shift(s,[0,9.5]);
  const from=[pol(225,12),pol(135,12),pol(315,12),pol(45,12)], to=[[-3.4,10.6],[3.4,9.2],[-5.6,8.6],[.4,11]], die=[11.6,12.4,13.2,14];
  ['D1','D2','D3','D4'].forEach((k,j)=>{tl.actor({id:'sa'+j,kind:'satin',x:from[j][0],y:from[j][1],show:[.5,die[j]]});tl.add({k:'te',a:'sa'+j,b:k,t:.7,d:r2(die[j]-.7)});tl.mv('sa'+j,1.2,4.4,to[j])});
  tl.actor({id:'spiny',kind:'spiny',x:-12,y:0,show:[.5,INF],n:'刺羽'});
  tl.add({k:'te',a:'spiny',b:'ST',t:1.4,d:INF,col:'green'}).mv('spiny',1.6,4.6,[4.8,5.4]);
  tl.each(omit(a,'MT'),.9,2.2);
  tl.add({k:'c',t:1.2,d:3,x:10,y:0,r:8}).add({k:'c',t:7.3,d:3,x:10,y:0,r:8});
  tl.cast(2.3,2.5,N.slip).add({k:'v',t:2.3,d:2.5,dir:0,arc:90,r:11.7});
  tl.mv('MT',2.8,1.2,[-3.1,-1.6]).mv('MT',4.9,1,[0,-3.4]);
  tl.add({k:'v',t:6.4,d:1.8,dir:0,arc:130,r:11.7,share:1}).add({k:'mk',icon:'buster',t:6.4,d:1.8,on:'MT'});
  tl.add({k:'mk',icon:'buster',t:7.2,d:1.1,on:'ST'}); badge(tl,'ST','低1',8.3,17.5);
  tl.add({k:'mk',icon:'buster',t:16.4,d:1.1,on:'ST'}); badge(tl,'ST','低2',17.5,INF);
  tl.each(omit(s,'MT'),14.1,1.3).mv('MT',13.9,.8,[0,-2.9]);
  cry(tl,15.6,[...R.filter(k=>k!=='MT').map(k=>s[k]),[0,-2.9]]);
  tl.each(omit(i,'ST','MT'),15.9,1.9).mv('ST',15.9,1.9,[9.6,1.4]).mv('MT',15.9,1.2,[0,-7]).mv('spiny',16,2.4,[7,.3]);
  return finalize({id:'plumes',title:'羽毛',init:{...st,boss:[0,0]},bossShow:[-1,15.5],tl,
    steps:[
      {d:4.9,n:'羽毛出現',cap:'出現 4 隻柔羽（各連線一名 DPS）和 1 隻刺羽。\nST 先開刺羽拉到中央，MT 側閃螺旋氣流。',
       who:[['ST','先打刺羽，拉到中央'],['MT','側閃螺旋氣流後馬上站回正面'],['*','在迦樓羅南側集合，打柔羽']]},
      {d:3.9,n:N.down,cap:'MT 吃正面扇形（下行突風，無讀條），一個人吃。\nST 吃氣旋死刑 → 疊 1 層低氣壓。',
       who:[['MT','在迦樓羅正面一個人吃，開減傷'],['ST','開減傷吃氣旋'],['*','不要站在迦樓羅正面']]},
      {d:6.6,n:'擊殺柔羽',cap:'柔羽放著不管會爆炸，讓全團睡眠。\n用 AOE 一起打掉。刺羽先留著（ST 還要再吃一次氣旋）。',
       who:[['*','打掉柔羽（刺羽留著）']]},
      {d:3.6,n:N.feather,cap:'迦樓羅消失 → 每個人腳下出小圓圈，落在「鳴叫」當下站的位置。\n在 1 集合，聽到鳴叫往 C 走。ST 吃第 2 次氣旋 → 低氣壓 2 層。',
       who:[['ST','把刺羽帶到東邊（B 點）'],['MT','留在迦樓羅北側，鳴叫時走到 A 點'],['*','聽到鳴叫往 C 走']]}],
    vary:['羽毛出現的位置（圖為其中一例）']});
}

function scCleanse(st){
  const tl=new TL(), F=[7,0];
  const y={ST:[1.6,3.6],D3:[-1,3.6],D1:[-3.6,3.6],H2:[.3,5.9],D2:[-2.3,5.9],H1:[1.6,8.2],D4:[-1,8.2]};
  const S={D3:[1.7,1.4],ST:[3.6,.9],H2:[2.6,3],H1:[4.4,2.6],D4:[3.6,4.6],D1:[-.3,2.3],D2:[.6,4.2]};
  const M={D1:[-.2,2],D2:[1.1,3.4],ST:[-1.5,3.6],D3:[-3.2,3.3],H2:[.4,5.1],H1:[2.3,5.4],D4:[-1.4,5.6]};
  const q=[-6.2,0];
  tl.cast(.8,3,N.shriek); rw(tl,1.3,2.5);
  tl.actor({id:'spiny',kind:'spiny',x:7,y:.3,show:[-1,2.4],n:'刺羽'}).add({k:'te',a:'spiny',b:'ST',t:-1,d:3.4,col:'green'});
  tl.add({k:'c',ghost:1,t:2.4,d:3,x:F[0],y:F[1],r:6});
  tl.actor({id:'dome',kind:'dome',x:F[0],y:F[1],r:6,show:[5.4,INF]});
  tl.mv('MT',.4,2.2,[0,-2.9]);
  tl.mv('D2',2.6,2,y.D2).mv('D1',2.7,1.5,y.D1).mv('ST',3.2,1.5,y.ST).mv('H2',3.8,1.3,y.H2).mv('H1',4.1,1,y.H1);
  tl.walk('D4',2.6,2.5,[[-5.1,8.8],y.D4]).walk('D3',3.1,1.9,[[0,4.8],y.D3]);
  badge(tl,'ST','低2',-1,7.4); tl.mv('ST',6.4,1,S.ST); rw(tl,7.4); pill(tl,charge(1),8.3,22.4,q);
  tl.mv('D3',7.9,2.7,S.D3).mv('D4',8.6,1.4,S.D4).mv('D2',9.1,1.3,S.D2).mv('D1',10.4,.5,S.D1);
  tl.walk('H2',8.5,2.1,[[-.5,5.4],S.H2]).walk('H1',8.7,2.2,[[6.3,1],S.H1]);
  tl.cast(11.1,2,N.friction).add({k:'c',on:'D3',t:11.1,d:2,r:5,share:1}); rw(tl,13.2);
  for(const k of ['MT','D1','D2']) badge(tl,k,'低1',13.1,19.2);
  tl.mv('D1',13.4,.5,M.D1).mv('D2',13.4,.6,M.D2).mv('D4',13.4,1.3,M.D4);
  tl.walk('D3',13.5,1.3,avoid(S.D3,M.D3,2.7)).mv('H2',13.6,1,M.H2).mv('H1',13.9,1,M.H1).walk('ST',14,1.4,avoid(S.ST,M.ST,2.7));
  tl.cast(17.2,2,N.friction).add({k:'c',on:'D1',t:17.2,d:2,r:5,share:1});
  badge(tl,'MT','低2',19.2,INF); badge(tl,'D1','低2',19.2,21.5); badge(tl,'D2','低2',19.2,24.5);
  for(const k of ['ST','H1','H2','D3','D4']) badge(tl,k,'低1',19.2,INF);
  tl.walk('D1',20.6,.9,avoid(M.D1,[3,1.9],2.7)); rw(tl,21.5); pill(tl,charge(2),22.4,25.4,q);
  tl.mv('D2',23.4,1.1,[3.4,3.8]); rw(tl,24.5); pill(tl,charge(3),25.4,INF,q);
  return finalize({id:'cleanse',title:'解除低氣壓',init:{...st,boss:[0,0]},bossShow:[.8,INF],tl,
    steps:[
      {d:4.4,n:'擊殺刺羽',cap:'迦樓羅讀條全體攻擊（寒風之嘯），讀條期間在 B 點附近打死刺羽。\n刺羽死掉的位置約 3 秒後出現高氣壓圓頂。MT 讓王面北，其他 7 人到南側。',
       who:[['MT','在中央讓迦樓羅面北'],['ST','刺羽死後到迦樓羅南側（身上低氣壓 2 層）'],['*','打死刺羽後到迦樓羅南側']]},
      {d:4,n:'ST 解除',cap:'走進圓頂會解除低氣壓，同時造成全體傷害。\n解除 2 層傷害很高（約 7 成 HP），迦樓羅疊 1 層以太充能（4 層會覺醒）。\n等全員補滿，ST 再進圓頂。',
       who:[['ST','看全員補滿後進圓頂（之後待在裡面）'],['MT','繼續讓迦樓羅面北'],['*','在迦樓羅南側、圓頂外等']]},
      {d:5.6,n:'烈風刃（第 1 次）',cap:'隨機一人分攤（吃到會加 1 層低氣壓），全員一起吃：MT 在北，其他人貼在王的南側。\nST・H1・H2・D3・D4 在圓頂內吃，吃完馬上解除（1 層傷害小）。',
       who:[['MT','維持在迦樓羅北側面北，一起吃'],['ST,H1,H2,D3,D4','在王的南側、圓頂西緣內側吃'],['*','在王的南側吃（保留 1 層）']]},
      {d:6,n:'烈風刃（第 2 次）',cap:'第 2 次全員在圓頂外、王的南側一起吃。\nMT・D1・D2 變 2 層，其他人 1 層。傷害高，開減傷。',
       who:[['MT','維持在迦樓羅北側面北，一起吃'],['D1,D2','留在王的南側吃，不要進圓頂'],['*','走出圓頂西側，在王的南側吃']]},
      {d:6.4,n:'D1 → D2 解除',cap:'身上 2 層的 D1、D2 依序一個一個進圓頂。\n每次進去都是高額全體傷害 → 補滿再換下一個。到這裡以太充能 3 層。\nMT 的 2 層保留，之後用中高壓解除。',
       who:[['D1','全員補滿後先進圓頂'],['D2','D1 之後、補滿再進'],['MT','讓迦樓羅面北（保留 2 層）'],['*','不要進圓頂（保留 1 層）']]}],
    vary:['烈風刃點名的對象（圖為第 1 次 D3、第 2 次 D1）']});
}

function scFeatherBlast(){
  const tl=new TL(), t=grid([0,2.3]), a=shift(t,[0,9.5]);
  const z={MT:[0,-3.4],ST:[2.9,-1.7],D1:[-2.4,2.6],D2:[2.4,2.6],D3:[-4.6,4.6],D4:[4.6,4.6],H1:[-1.6,6.4],H2:[1.6,6.4]};
  cry(tl,1.1,R.map(k=>t[k])); tl.each(a,1.4,1.9);
  tl.cast(5.3,3,N.blast); rw(tl,5.8,2.5);
  tl.each(omit(z,'MT','ST'),5.4,2.4).walk('MT',5.4,2.4,[[-3.6,2.6],[-3.1,-2.4],z.MT]).walk('ST',5.4,2.4,[[3.9,1.6],z.ST]);
  return finalize({id:'fblast',title:'飛翎雨・大氣爆發',init:{...t,boss:[0,0]},bossShow:[[-1,1],[5.3,INF]],tl,
    steps:[
      {d:5,n:N.feather,cap:'迦樓羅消失 → 飛翎雨。\n在 1 集合，聽到鳴叫往 C 走。',who:[['*','聽到鳴叫往 C 走']]},
      {d:4.2,n:N.blast,cap:'迦樓羅回到中央，讀條全體攻擊（大氣爆發）。\n比寒風之嘯痛 → 開減傷。',
       who:[['MT','回到迦樓羅北側'],['ST','回到迦樓羅東北側'],['*','回到迦樓羅南側（背後）']]}],vary:[]});
}

const ANG={n:0,e:90,s:180,w:270}, DIRN={n:'北',e:'東',s:'南',w:'西'}, WMK={n:'A',e:'B',s:'C',w:'D'};
const PAIRS=['ew','en','es','wn','ws','ns'];
function sisterPlan(pair){
  const p=[...(PAIRS.includes(pair)?pair:'ew')];
  const mt=['e','n','s'].find(c=>p.includes(c)), st=['w','s','n'].find(c=>p.includes(c)&&c!==mt);
  const free=['n','e','s','w'].filter(c=>!p.includes(c)), g=free.find(c=>Math.abs(ANG[c]-ANG[mt])%180===90);
  return {mt,st,g,f:free.find(c=>c!==g)};
}
const SIS_START={...grid([0,2.3]),MT:[0,-2.9]};
function scSisters(o={}){
  const P=sisterPlan(o.sis), th=o.th==='H2'?'H2':'H1', td=['D1','D2','D4'].includes(o.td)?o.td:'D3';
  const at=(c,r)=>pol(ANG[c],r), tl=new TL();
  const tMT=at(P.mt,10.5), tST=at(P.st,10.5), gTo=at(P.g,13), drag=at(P.g,16.3);
  const sM=at(P.mt,19), sS=at(P.st,19);
  tl.actor({id:'sisM',kind:'sister',x:sM[0],y:sM[1],show:[.2,INF]}).actor({id:'sisS',kind:'sister',x:sS[0],y:sS[1],show:[.2,INF]});
  cry(tl,.9,R.map(k=>SIS_START[k]));
  const k={...shift(omit(SIS_START,'MT'),[0,9.5]),MT:[0,-7]};
  tl.each(k,1.2,1.9);
  tl.walk('MT',3.4,3.4,avoid(k.MT,drag)).mv('boss',4.6,2.8,gTo).turn(4.6,ANG[P.g]);
  tl.walk('ST',3.6,3.4,avoid(k.ST,tST));
  const J={D4:[0,-2.4],H1:[-1.4,0],H2:[1.4,0],D1:[-2.8,2.3],D3:[0,2.3],D2:[2.8,2.3]};
  tl.each(J,3.6,2.8);
  tl.add({k:'mk',icon:'target',t:4.9,d:5.3,on:th}).add({k:'mk',icon:'target',t:4.9,d:5.3,on:td});
  tl.cast(7.6,3,N.wheel).add({k:'o',t:7.5,d:3,x:0,y:0,r0:12,r1:25}).add({k:'c',t:7.6,d:3,x:gTo[0],y:gTo[1],r:8.7});
  tl.mv('MT',7.7,2.4,tMT);
  tl.add({k:'v',t:7.8,d:2.4,x:sM[0],y:sM[1],to:th,arc:90,r:24,share:1}).add({k:'v',t:7.8,d:2.4,x:sS[0],y:sS[1],to:td,arc:90,r:24,share:1});
  tl.add({k:'mk',icon:'buster',t:8.2,d:2,on:'MT'}).add({k:'mk',icon:'buster',t:8.2,d:2,on:'ST'});
  cry(tl,12.1,[...Object.values(J),tMT,tST]);
  tl.cast(13.2,3,N.whirl).add({k:'c',t:13.2,d:3,x:tMT[0],y:tMT[1],r:8}).add({k:'c',t:13.2,d:3,x:tST[0],y:tST[1],r:8});
  tl.each(shift(J,at(P.f,10)),12.4,1.9);
  tl.mv('MT',12.4,1,at(P.mt,6.5)).mv('ST',12.4,1,at(P.st,6.5)).mv('MT',14.7,1.3,at(P.mt,1.2)).mv('ST',14.7,1.3,at(P.st,1.2));
  const sel=o.sis&&PAIRS.includes(o.sis)?o.sis:'ew';
  return finalize({id:'sisters',title:'分身的寒風之歌',init:{...SIS_START,boss:[0,0]},bossDir:0,tl,
    steps:[
      {d:3.7,n:N.feather,cap:'2 隻分身出現在東南西北其中 2 個方向的場邊。\n飛翎雨 → 在 1 集合，聽到鳴叫往 C 走。',
       who:[['MT','留在迦樓羅北側，鳴叫時走到 A 點'],['*','聽到鳴叫往 C 走']]},
      {d:3.8,n:'站到分身前',cap:'一名治療和一名 DPS 被點名。\n坦克各自站到分身面前（MT 優先 B、ST 優先 D）。\nMT 先把迦樓羅拉到場邊，其他人在中央集合。',
       who:[['MT',`把迦樓羅拉到${DIRN[P.g]}邊場邊（沒有分身的方向）`],['ST',`站到${DIRN[P.st]}邊（${WMK[P.st]}）分身前面`],['*','在中央集合']]},
      {d:3.3,n:N.song+'（分身）',cap:'兩隻分身朝被點名者放扇形（第一個人吃重傷），坦克在分身前面擋。\n同時外圈出現月環（颱風眼），迦樓羅腳下出圓圈（邪輪旋風）。\nMT 看到圓圈開始讀條，再跑到分身前。',
       who:[['MT',`看到圓圈讀條後，跑到${DIRN[P.mt]}邊（${WMK[P.mt]}）分身前`],['ST','在月環內側擋扇形，開減傷'],['*','待在中央不要動']]},
      {d:5.8,n:'飛翎雨 → 大龍捲風',cap:'坦克剛才站的位置出大圓圈（大龍捲風），同時來飛翎雨。\n坦克以外的人往沒有坦克的方向走，坦克往中央離開腳下的圓圈。',
       who:[['MT,ST','先往內一步，再到中央'],['*',`鳴叫後往${DIRN[P.f]}走（沒有坦克的方向）`]]}],
    vary:[`分身出現的 2 個方向（目前：${DIRN[P.mt]}・${DIRN[P.st]}），點名的 2 人（目前：${th}・${td}）`,
          'MT 把迦樓羅拉到沒有分身、且和自己分身方向垂直的場邊',
          'B 沒有分身時 MT 改去 A，再沒有就去 C；D 沒有分身時 ST 改去 C，再沒有就去 A'],
    opts:[{id:'sis',label:'分身位置',val:sel,options:PAIRS.map(p=>[p,DIRN[p[0]]+'・'+DIRN[p[1]]])},
          {id:'th',label:'點名治療',val:th,options:[['H1','H1'],['H2','H2']]},
          {id:'td',label:'點名 DPS',val:td,options:['D1','D2','D3','D4'].map(x=>[x,x])}]});
}

const M_SPOT=pol(50,8);
const W_POS={MT:[M_SPOT[0],r2(M_SPOT[1]-3.4)],D1:pol(60,4.4),D2:pol(95,4.6),D3:[-2.3,3.9],H1:[0,3.9],ST:[2.3,3.9],D4:[-3.45,6.2],H2:[-1.15,6.2]};
function scMesohigh(st,bossAt,dir0){
  const tl=new TL(), s=[4.2,0], ae=[12.6,-1.5];
  const Q={H2:[-3.1,-2.3],D1:[-.5,-2.3],D4:[-4.4,0],ST:[-1.8,0],D2:[.8,0],H1:[-3.1,2.3],D3:[-.5,2.3]}, c={MT:[7.6,0],...Q};
  tl.mv('boss',.3,3,s).turn(.3,90); tl.each(c,.5,3.2);
  badge(tl,'MT','低2',-1,14.2); badge(tl,'D4','低1',-1,14.2);
  for(const k of ['ST','H1','H2','D3']) badge(tl,k,'低1',-1,INF);
  const from=[pol(225,12),pol(315,12),pol(195,13),pol(345,13)], to=[[-1.4,5.6],[-1.4,-5.6],[-5.4,5],[-5.4,-5]], die=[6.2,6.9,7.5,8.1];
  ['D1','D2','D3','D4'].forEach((k,j)=>{tl.actor({id:'sa'+j,kind:'satin',x:from[j][0],y:from[j][1],show:[.7,die[j]]});tl.add({k:'te',a:'sa'+j,b:k,t:.9,d:r2(die[j]-.9)});tl.mv('sa'+j,1.4,3.6,to[j])});
  tl.actor({id:'sisE',kind:'sister',x:19,y:0,show:[7.4,INF]}).actor({id:'sisW',kind:'sister',x:-19,y:0,show:[7.4,INF]});
  tl.add({k:'te',a:'sisW',b:'H2',t:9.1,d:1.1}).add({k:'te',a:'sisW',b:'D4',t:10.2,d:4});
  tl.add({k:'te',a:'sisE',b:'D2',t:9.1,d:2.5}).add({k:'te',a:'sisE',b:'MT',t:11.6,d:2.6});
  tl.mv('D4',8.4,1.8,[-9.5,0]);
  tl.cast(8.5,2.5,N.slip).add({k:'v',t:8.5,d:2.5,dir:90,arc:90,r:11.7});
  tl.mv('MT',9,1.2,[6.2,-7.3]).mv('MT',11.1,1,c.MT);
  tl.add({k:'o',t:9.2,d:3,x:0,y:0,r0:12,r1:25});
  tl.add({k:'c',on:'MT',t:11.8,d:2.4,r:3,share:1}).add({k:'c',on:'D4',t:11.8,d:2.4,r:3,share:1});
  tl.add({k:'v',t:12.6,d:1.7,dir:90,arc:130,r:11.7,share:1}).add({k:'mk',icon:'buster',t:12.6,d:1.7,on:'MT'});
  rw(tl,14.3); pill(tl,charge(3),-1,15.2,s); pill(tl,'覺醒',15.2,16.7,s); pill(tl,'覺醒',16.7,INF,ae);
  tl.mv('D4',14.6,1.5,Q.D4); cry(tl,16.3,R.map(k=>c[k]));
  tl.each(shift(Q,[0,11]),16.6,1.9).mv('MT',16.6,1.9,W_POS.MT).mv('boss',16.9,1.8,M_SPOT).turn(16.9,0);
  return finalize({id:'mesohigh',title:N.meso,init:{...st,boss:bossAt},bossDir:dir0,tl,
    steps:[
      {d:8,n:'柔羽出現',cap:'只出現 4 隻柔羽（這次沒有刺羽）。\n拉到 1 點用 AOE 打掉，MT 把迦樓羅拉到 1 和 B 之間。',
       who:[['MT','在 B 點讓迦樓羅面東'],['*','在 1 點集合打柔羽']]},
      {d:3.6,n:'接線',cap:'分身出現在東西兩側場邊，隨機連線兩人。\n連線的人腳下會出小圓圈（中高壓），身上沒有低氣壓的人吃到會直接死亡。\n東邊的線 MT 接，西邊的線 D4 接。',
       who:[['MT','側閃螺旋氣流，接東邊的線'],['D4','到西邊（D 點外側）接線'],['*','把線交出去，在中央集合']]},
      {d:4,n:N.meso+'・'+N.down,cap:'中高壓要離開人群自己吃 → 解除低氣壓。\nMT 解除 2 層後以太充能到 4 層，迦樓羅覺醒。\n同時外圈有月環、MT 吃下行突風，扇形不要朝向中央。',
       who:[['MT','在 B 點外側一個人吃'],['D4','在 D 點外側一個人吃'],['*','在中央（月環內側）等']]},
      {d:4,n:N.feather,cap:'飛翎雨 → 在 1 點集合等，聽到鳴叫往 C 走。\nMT 留在 B，鳴叫時往東北走。',
       who:[['MT','留在 B，鳴叫時往東北（迦樓羅會跟過來）'],['*','在 1 點等，鳴叫時往 C 走']]}],
    vary:['一開始連線的人（圖為 H2 和 D2）']});
}

function scSlip(){
  const tl=new TL();
  tl.cast(.5,2.5,N.slip).add({k:'v',t:.5,d:2.5,dir:0,arc:90,r:11.7});
  tl.mv('MT',1,1.2,[r2(M_SPOT[0]-3.1),r2(M_SPOT[1]-1.6)]).mv('MT',3.1,1,W_POS.MT);
  pill(tl,'覺醒',-1,INF,[12.6,-1.5]);
  return finalize({id:'slip',title:'螺旋氣流（覺醒後）',init:{...W_POS,boss:M_SPOT},bossDir:0,tl,
    steps:[{d:4.4,n:N.slip,cap:'迦樓羅正面扇形（螺旋氣流）。\n覺醒後也一樣，MT 側閃即可。',who:[['MT','側閃後馬上站回正面'],['*','不要站在迦樓羅正面']]}],vary:[]});
}

const V_POS=(()=>{const ie={MT:[-3.4,1.2],D4:[-5.7,1.2],ST:[-1.1,3.5],H1:[-3.4,3.5],D3:[-5.7,3.5],D1:[1.2,3.5],D2:[-1.1,5.8],H2:[-3.4,5.8]};return Object.fromEntries(R.map(k=>[k,[r2(M_SPOT[0]+ie[k][0]),r2(M_SPOT[1]+ie[k][1])]]))})();
function scAwake(){
  const tl=new TL(), [x,y]=M_SPOT;
  pill(tl,'覺醒',-1,INF,[12.6,-1.5]);
  tl.cast(.6,3,N.wheel).add({k:'c',t:.6,d:3,x,y,r:8.7});
  tl.mv('D1',.9,2.2,[3.45,6.2]).mv('D2',.9,2.2,[1.15,6.2]).mv('MT',.9,2,[x,r2(y-9.4)]);
  tl.add({k:'o',ghost:1,t:1.6,d:2,x,y,r0:7,r1:20}).add({k:'o',t:3.6,d:2,x,y,r0:7,r1:20});
  tl.each(omit(V_POS,'MT'),3.7,1.7).mv('MT',3.7,1.5,W_POS.MT).turn(5,225);
  tl.walk('MT',5.9,1.7,[[r2(x-3.6),r2(y-1)],V_POS.MT]);
  tl.add({k:'v',t:6.4,d:2,dir:225,arc:130,r:11.7,share:1}).add({k:'mk',icon:'stack',t:6.4,d:2,on:'MT'});
  return finalize({id:'awake',title:'覺醒後',init:{...W_POS,boss:M_SPOT},bossDir:0,tl,
    steps:[
      {d:3.7,n:N.wheel,cap:'迦樓羅周圍出圓圈（邪輪旋風），覺醒後緊接著還有月環。\n不要散開站在王周圍，在 1 和 C 之間等。',who:[['MT','往北走出圓圈'],['*','在 1 和 C 之間等']]},
      {d:2.2,n:N.tornado,cap:'圓圈結束後立刻衝進迦樓羅腳下，在內側閃接著來的月環（邪氣龍捲）。\n之後的階段也會再出現。',who:[['MT','回到迦樓羅北側'],['*','馬上衝到迦樓羅腳下（王的西南）']]},
      {d:3.1,n:N.down+'（分攤）',cap:'覺醒後的下行突風變成分攤。\n包含 MT，全員在迦樓羅背後一起吃。',who:[['MT','走到背後和大家一起分攤'],['*','在迦樓羅背後集合分攤']]}],vary:[]});
}

function scEnrage(){
  const tl=new TL(); rw(tl,3.5,2.5); tl.cast(.6,4,N.blast);
  tl.add({k:'tx',t:6,d:2.2,x:0,y:-9.5,s:'全滅'});
  return finalize({id:'enrage',title:'狂暴',init:{...W_POS,boss:M_SPOT},bossShow:[-1,1],tl,
    steps:[{d:6,n:'時間到',cap:'迦樓羅消失，放出狂暴全體攻擊（大氣爆發）。\n到這裡還沒打倒就會全滅。',who:[['*','（有打倒的話不會走到這裡）']]},
           {d:2.2,n:'全滅',cap:'時間到 → 全滅',who:[]}],vary:[]});
}

function scBeyond(st){
  const tl=new TL();
  tl.actor({id:'orb',kind:'orb',x:M_SPOT[0],y:M_SPOT[1],show:[1,4.4]});
  tl.mv('H2',2,1.6,[r2(M_SPOT[0]-.6),r2(M_SPOT[1]+.6)]);
  badge(tl,'H2','LB',4.4,INF,'accent');
  for(const k of ['ST','H1','H2','D3']) badge(tl,k,'低1',-1,4.3);
  tl.each(grid([0,.6]),5,1.8);
  return finalize({id:'beyond',title:'擊殺後',init:{...st},noBoss:1,tl,
    steps:[{d:4.6,n:'撿突破極限',cap:'在覺醒狀態下打倒迦樓羅，倒下的位置會發光。\nH2 到發光處撿起突破極限。\nH1・H2・ST・D3 保留 1 層低氣壓（之後中高壓要用）。',
            who:[['H2','到發光處撿突破極限'],['ST,H1,D3','保留 1 層低氣壓等待'],['*','原地等']]},
           {d:3,n:'回中央',cap:'全員到中央集合。\n轉動視角找外圈出現的伊弗利特。',who:[['*','到中央集合']]}],vary:[]});
}

/* build chain */
function build(opts){const state={opts};const SC={};
  SC.waymarks=scWaymarks();
  SC.opening=scOpening(state.opts.opening||{});
  SC.plumes=scPlumes(endPos(scOpening()));
  SC.cleanse=scCleanse(endPos(SC.plumes));
  SC.fblast=scFeatherBlast();
  SC.sisters=scSisters(state.opts.sisters||{});
  const sisDef=scSisters({}); const pl=sisterPlan('ew');
  SC.mesohigh=scMesohigh(endPos(sisDef),posAt(sisDef,'boss',INF),ANG[pl.g]);
  SC.slip=scSlip(); SC.awake=scAwake(); SC.enrage=scEnrage();
  SC.beyond=scBeyond(V_POS);
  for(const k in SC){SC[k].bossName??='迦樓羅';SC[k].bossCol??='wind'}
  return SC;
}

const ROWS=[
 {id:'waymarks',t:null,n:'場地標點',sc:'waymarks',st:0},
 {id:'slipstream',t:8.8,n:N.slip,sc:'opening',st:0},
 {id:'mistral-song',t:11.4,n:N.song,tag:'tank',sc:'opening',st:1},
 {id:'great-whirlwind',t:17.5,n:N.whirl+'（0:18・0:24・0:30）',sc:'opening',st:2},
 {id:'plumes',t:19.9,n:'羽毛出現（刺羽 1・柔羽 4）',sc:'plumes',st:0},
 {id:'slipstream-2',t:24.2,n:N.slip,sc:'plumes',st:0},
 {id:'downburst',t:27.6,n:N.down,tag:'tank',sc:'plumes',st:1},
 {id:'feather-rain',t:37.5,n:N.feather,sc:'plumes',st:3},
 {id:'mistral-shriek',t:42.2,n:N.shriek,tag:'raid',sc:'cleanse',st:0},
 {id:'friction',t:51.5,n:N.friction+'（第 1 次）',sc:'cleanse',st:2},
 {id:'friction-2',t:57.6,n:N.friction+'（第 2 次）',sc:'cleanse',st:3},
 {id:'feather-rain-2',t:72.1,n:N.feather,sc:'fblast',st:0,note:'迦樓羅消失，腳下出小圓圈 → 在 1 集合，聽到鳴叫往 C 走'},
 {id:'aerial-blast',t:76.8,n:N.blast,tag:'raid',sc:'fblast',st:1,note:'全體攻擊 → 開減傷'},
 {id:'feather-rain-3',t:92.9,n:N.feather,sc:'sisters',st:0},
 {id:'mistral-song-2',t:99.8,n:N.song+'（分身 2 隻）',tag:'tank',sc:'sisters',st:1},
 {id:'eye-of-the-storm',t:100.1,n:N.eye,sc:'sisters',st:2},
 {id:'wicked-wheel',t:100.2,n:N.wheel,sc:'sisters',st:2},
 {id:'feather-rain-4',t:104.2,n:N.feather,sc:'sisters',st:3},
 {id:'great-whirlwind-2',t:105.8,n:N.whirl,sc:'sisters',st:3},
 {id:'satin-plumes',t:111.5,n:'柔羽出現',sc:'mesohigh',st:0},
 {id:'slipstream-3',t:121.8,n:N.slip,sc:'mesohigh',st:1},
 {id:'eye-of-the-storm-2',t:123,n:N.eye,sc:'mesohigh',st:2},
 {id:'mesohigh',t:125,n:N.meso,sc:'mesohigh',st:2},
 {id:'downburst-2',t:125.1,n:N.down,tag:'tank',sc:'mesohigh',st:2},
 {id:'feather-rain-5',t:129.6,n:N.feather,sc:'mesohigh',st:3},
 {id:'slipstream-4',t:142.2,n:N.slip,sc:'slip',st:0},
 {id:'wicked-wheel-2',t:150.6,n:N.wheel,sc:'awake',st:0},
 {id:'wicked-tornado',t:152.6,n:N.tornado,sc:'awake',st:1},
 {id:'downburst-3',t:155.4,n:N.down+'（分攤）',tag:'stack',sc:'awake',st:2},
 {id:'slipstream-5',t:163.4,n:N.slip,sc:'slip',st:0,note:'正面扇形 → MT 側閃'},
 {id:'enrage',t:181.5,n:N.blast+'（狂暴）',tag:'enrage',sc:'enrage',st:0,note:'時間到還沒打倒就全滅'},
 {id:'beyond-limits',t:null,after:1,n:'突破極限（H2 撿）',sc:'beyond',st:0,note:'H2 到發光處撿 → 全員回中央'},
];

UWU.register({order:1,key:'garuda',label:'P1 迦樓羅',build,rows:ROWS,defaultRow:'slipstream'});
})();
