/* P3 泰坦 — 新ミント */
(function(){
const {R,INF,r2,pol,omit,angTo,TL,badge,rw,finalize,posAt,endPos,ring,label}=UWU;

/* ---------- 自訂圖形 ---------- */
/* shrink：外圈地板崩落。t~t+warn 閃爍警告，之後畫成不可站的虛空 */
UWU.fxRender.shrink=(f,ctx)=>{
  const t=ctx.t, warn=f.warn||0, r=f.r;
  const ann=`${ring(0,0,20)} ${ring(0,0,r)}`;
  if(t<f.t+warn){
    const a=r2(.2+.16*(.5+.5*Math.sin(t*9)));
    return {layer:'ground',svg:`<path d="${ann}" fill-rule="evenodd" fill="var(--aoe)" fill-opacity="${a}"/><circle r="${r}" fill="none" stroke="var(--aoe)" stroke-width=".3" stroke-dasharray=".9 .6"/>`};
  }
  return {layer:'ground',svg:`<path d="${ann}" fill-rule="evenodd" fill="var(--bg)" fill-opacity=".88" stroke="var(--floor-edge)" stroke-width=".22"/>`};
};
/* outline：跟著目標的實線圓（大激震的紅圈） */
UWU.fxRender.outline=(f,ctx)=>{
  const o=f.on?ctx.P(f.on):(f.on===undefined&&f.x==null?ctx.bp:[f.x,f.y]); if(!o) return null;
  if(f.on==='boss'&&!ctx.bp) return null;
  return {layer:'aoe',svg:`<circle cx="${r2(o[0])}" cy="${r2(o[1])}" r="${f.r}" fill="none" stroke="var(--dps)" stroke-width=".3"/>`};
};

/* ---------- 小工具 ---------- */
const ANG={n:0,e:90,s:180,w:270}, WMK={0:'A',90:'B',180:'C',270:'D'}, DIRN={0:'北',90:'東',180:'南',270:'西'};
const norm=a=>((Math.round(a)%360)+360)%360;
const dname=a=>DIRN[norm(Math.round(a/90)*90)];
const xf=(t=0,n=1)=>{const e=t*Math.PI/180,o=Math.cos(e),s=Math.sin(e);return{pt:([x,y])=>{const c=x*n;return[r2(c*o-y*s)+0,r2(c*s+y*o)+0]},dir:d=>(((n<0?-d:d)+t)%360+360)%360}};
const off=(o,a,r)=>{const p=pol(a,r);return[r2(o[0]+p[0]),r2(o[1]+p[1])]};
const N=(a,b)=>(angTo(a,b)%360+360)%360;
const mapT=(m,T)=>Object.fromEntries(Object.entries(m).map(([k,v])=>[k,T.pt(v)]));
const cen=m=>{const v=Object.values(m);return[r2(v.reduce((a,p)=>a+p[0],0)/v.length),r2(v.reduce((a,p)=>a+p[1],0)/v.length)]};
const txt=(tl,t,d,at,s,size=1.1)=>tl.add({k:'tx',t:r2(t),d:r2(d),x:at[0],y:at[1],s,size});
/* 地裂：5 條長條（覺醒後 2.2 秒再 5 條，錯開角度） */
const band=(tl,t,d,o,a)=>{const c=off(o,a,21);tl.add({k:'box',t:r2(t),d:r2(d),x:c[0],y:c[1],w:6,h:44,rot:norm(a)})};
const slide=(tl,t,o,dir,woken=false)=>{for(const i of [0,45,-45,135,-135]) band(tl,t,2.2,o,dir+i);if(woken) for(const i of [22.5,-22.5,90,-90,180]) band(tl,t+2.2,2,o,dir+i)};
/* 大地重壓：腳下圓圈 r6 */
const weight=(tl,t,pts,o={})=>{for(const p of pts) tl.add({k:'c',t:r2(t),d:3,x:p[0],y:p[1],r:6,...o})};
const ko=(tl,on,t0,t1)=>badge(tl,on,'倒地',t0,t1,'muted');
const quakes=(tl,t,n)=>{for(let i=0;i<n;i++) tl.add({k:'rw',t:r2(t+1.1*i-.3),d:.3})};
/* 死刑：兩次扇形（岩石破壞者 120 度、山崩 90 度且更遠） */
const buster=(tl,o,t1,t2,on)=>{
  tl.add({k:'mk',icon:'buster',s:'死刑・減傷全開',t:r2(t1-2),d:r2(t2-t1+2),on});
  tl.add({k:'v',t:r2(t1-1.2),d:1.2,x:o[0],y:o[1],to:on,arc:120,r:10.55});
  tl.add({k:'v',t:r2(t2-1.2),d:1.2,x:o[0],y:o[1],to:on,arc:90,r:15.55});
};
const SEVEN=[[0,0],...[0,1,2,3,4,5,6].map(n=>pol(n*360/7,1.9))];
const clump=(c,roles=R)=>Object.fromEntries(roles.map((k,i)=>[k,[r2(c[0]+SEVEN[i][0]),r2(c[1]+SEVEN[i][1])]]));
const E7=R.filter(k=>k!=='MT');
const arena=(tl,r,t=-2,warn=0)=>tl.add({k:'shrink',t,d:INF,r,warn});
const T_BOSS={bossName:'泰坦',bossCol:'var(--titan)',bossR:2.8};
/* 開頭三段原站以 A 在南的視角畫，這裡整段轉 180 度，讓標點固定為 A 北 */
function rot180(sc){
  const P=p=>p?[r2(-p[0])+0,r2(-p[1])+0]:p, D=d=>d==null?d:norm(d+180);
  for(const k in sc.init) sc.init[k]=P(sc.init[k]);
  for(const id in sc.tl.moves) for(const m of sc.tl.moves[id]) m.pts=m.pts.map(P);
  for(const id in sc.tl.turns) for(const tt of sc.tl.turns[id]) tt.dir=D(tt.dir);
  for(const a of sc.tl.extra){[a.x,a.y]=P([a.x,a.y]);if(a.dir!=null)a.dir=D(a.dir)}
  for(const f of sc.tl.fx){
    if(f.x!=null&&f.k!=='shrink'){[f.x,f.y]=P([f.x,f.y])}
    if(f.x2!=null){[f.x2,f.y2]=P([f.x2,f.y2])}
    if(f.dir!=null) f.dir=D(f.dir);
    if(f.rot!=null) f.rot=D(f.rot);
  }
  sc.bossDir=D(sc.bossDir||0);
  return sc;
}
const mk=(sc)=>finalize(Object.assign({...T_BOSS},sc));

/* ---------- 共用座標 ---------- */
const Q=[0,-6.6], St=[6.6,0];
const X={H1:[-7.2,2.08],D4:[-9.6,2.08],H2:[-8.4,0],ST:[-6,0],D1:[-10.8,0],D2:[-7.2,-2.08],D3:[-9.6,-2.08]};
const Z=mapT(X,xf(-90)), XP={MT:Q,...Z};
const DEAD=['ST','D1','D2','D3'], LIVE3=['H1','H2','D4'];
const B180=xf(180);
const GE={MT:[0,-16.3],D1:[0,-7],...Object.fromEntries(['ST','D2','D3','D4','H1','H2'].map((k,i)=>{const p=pol([75,117,159,201,243,285][i],2.3);return[k,[p[0],r2(p[1]-7)]]}))};
const ENTRY_INIT=mapT(GE,B180);
const EDGE_ANG={D2:26.25,D3:18.75,ST:11.25,MT:3.75,D4:-3.75,H1:-11.25,H2:-18.75,D1:-26.25};
const CT={MT:[-4.4,12.2],H1:[-2.2,13.4],H2:[2.2,13.4],D4:[4.4,12.2]};
const Bp=[0,-14];

/* ---------- 情境 ---------- */
function scWaymarks(){
  return finalize({id:'titan-waymarks',title:'場地標點',init:{},tl:new TL(),noBoss:1,
    steps:[{d:1,n:'擺放方式',cap:'和 P1 相同：1 放中央，A・B・C・D 放在 1 的東南西北內側。\n北邊場邊放 2，東北場邊放 3（不使用 4）。',who:[]}],vary:[]});
}

function scEntry(){
  const tl=new TL();
  const edge=Object.fromEntries(Object.entries(EDGE_ANG).map(([k,a])=>[k,B180.pt(pol(a,18.4))]));
  tl.each(edge,.4,4.2);
  tl.cast(2.2,3,'大地撞擊').add({k:'c',t:2.2,d:3,x:0,y:0,r:18});
  txt(tl,2.2,3,[0,-9.5],'距離衰減',1.15);
  const lb=B180.pt([0,-12]);
  tl.actor({id:'orb',kind:'orb',x:lb[0],y:lb[1],r:1.3,n:'突破極限',show:[-1,6.6]});
  tl.mv('D4',5.6,1,lb); badge(tl,'D4','LB',6.6,INF,'accent');
  tl.cast(7.5,3,'大地之怒'); rw(tl,8.5,2);
  tl.walk('MT',5.6,4.4,[[-6,1],[-4.5,-5],XP.MT]);
  tl.each(omit(XP,'D4','MT'),6,4).mv('D4',6.8,3.6,XP.D4);
  tl.turn(10.6,0,.5);
  return mk(rot180({id:'titan-entry',title:'登場',init:{...ENTRY_INIT,boss:[0,0]},bossDir:180,bossShow:[5,INF],tl,
    steps:[
      {d:5.6,n:'退到場邊',cap:'打倒伊弗利特後，泰坦會砸進場地中央（大地撞擊）。\n離中央越遠傷害越低 → 全員退到 MT 那一側的場邊最外圈。',
       who:[['*','退到 MT 那一側的場邊最外圈']]},
      {d:6.4,n:'大地之怒',cap:'D4 在距離衰減後撿起突破極限。\n全體攻擊（大地之怒）→ 開減傷。仇恨會重置，坦克確認自己的盾姿。\nMT 在中央讓泰坦面向 C，其他人到 A 側。',
       who:[['D4','距離衰減後去撿突破極限'],['MT','繞到泰坦的 C 側，讓王面向 C'],['*','到泰坦背後（A 側）']]}],vary:[]}));
}

function scBuster(){
  const tl=new TL(); buster(tl,[0,0],4.6,7.7,'MT');
  return mk(rot180({id:'titan-buster',title:'第 1 輪死刑',init:{...XP,boss:[0,0]},bossDir:0,tl,
    steps:[
      {d:5.2,n:'岩石破壞者',cap:'對 MT 連續兩次正面扇形（坦克死刑），兩次都很痛 → 減傷全開。\n死刑順序：第 1 輪 MT、第 2 輪 ST、第 3 輪 MT。\n其他人在泰坦背後（A 側）。',
       who:[['MT','減傷全開吃兩次'],['*','在泰坦背後（A 側）等']]},
      {d:3.6,n:'山崩',cap:'第 2 下打得更遠（前方 90 度扇形）。\n接著每個人腳下會出圓圈（大地重壓）。',
       who:[['MT','減傷全開吃'],['*','在泰坦背後（A 側）等']]}],vary:[]}));
}

const JUMP_OPTS=[['n','A（北）'],['e','B（東）'],['s','C（南）'],['w','D（西）']];
function scCrush(o={}){
  const jump=ANG[o.jump]!=null?o.jump:'n', r=ANG[jump], oo=(r+180)%360, a=xf(oo), i=a.pt([0,-14]);
  const tl=new TL();
  tl.cast(1.2,2.5,'大地重壓'); weight(tl,1.2,[Q,cen(Z)]);
  tl.mv('MT',1.4,2.6,St).each(X,1.4,2.6);
  weight(tl,4.2,[St]); weight(tl,4.2,[cen(X)],{share:1});
  tl.mv('MT',4.4,2.6,Q); for(const k of LIVE3) tl.mv(k,4.4,2.6,Z[k]);
  for(const k of DEAD) ko(tl,k,7.2,INF);
  txt(tl,7.2,2.2,[-8.4,-4.8],'倒地',1.1);
  tl.turn(7.3,oo,.5);
  tl.add({k:'arrow',t:7.3,d:2.4,x:0,y:0,x2:pol(oo,8.5)[0],y2:pol(oo,8.5)[1],col:'share'});
  tl.mv('boss',7.9,4.3,i).turn(12.2,a.dir(180),.05);
  tl.cast(9.5,3,'大地撞擊').add({k:'c',t:9.5,d:3,x:i[0],y:i[1],r:24});
  txt(tl,9.5,3,a.pt([0,-5]),'距離衰減',1.2);
  tl.each(mapT(CT,a),7.5,4.6);
  arena(tl,16,11,1.5);
  const toSide=WMK[(r+180)%360], jumpSide=WMK[r];
  return mk(rot180({id:'titan-crush',title:'大地重壓 → 大地撞擊',init:{...XP,boss:[0,0]},bossDir:0,bossShow:[[-1,7.8],[12.3,INF]],tl,
    steps:[
      {d:4.4,n:'大地重壓（第 1 次）',cap:'每個人腳下出圓圈（大地重壓），連續 2 次。\n第 1 次沿著泰坦順時針閃（MT：C → D，其他人：A → B）。',
       who:[['MT','C → D'],['*','A → B']]},
      {d:3,n:'大地重壓（第 2 次，4 人倒地）',cap:'ST・D1・D2・D3 故意吃第 2 次倒地，讓石牢只會點到 H1・H2・D4。\nMT・H1・H2・D4 逆時針閃開。',
       who:[['ST,D1,D2,D3','故意吃第 2 次倒地'],['MT','D → C'],['*','B → A']]},
      {d:6.1,n:'大地撞擊',cap:'泰坦會跳向牠剛才短暫面向的方向，有距離衰減。\n跑到反方向的場邊。外圈地板崩落，場地變小。',
       who:[['ST,D1,D2,D3','倒地等復活'],['*',`到 ${toSide} 側場邊（圖為泰坦跳向 ${jumpSide} 側）`]]}],
    vary:[`泰坦跳的方向（A～D 其中一個，目前為 ${jumpSide} 側）`],
    opts:[{id:'jump',label:'泰坦跳向',val:jump,options:JUMP_OPTS}]}));
}

/* 三連石牢 */
const TT={MT:[9,4.2],H1:[5,4.2],H2:[10,3],D4:[5.5,3]};
const rt=k=>off(Bp,180+TT[k][0],TT[k][1]), vt=k=>off(Bp,180+TT[k][0],TT[k][1]+24);
const UT={MT:[-10.2,6],H1:[-9,8],H2:[-11.4,8],D4:[-8,6.2]};
const PT=N(Bp,cen(UT));
const V={D4:[0,-7],H1:[0,0],H2:[-2.5,6.8]};
const ME=off(Bp,PT-22.5,10), KT=[-12.6,1.8], SE=[-12.2,6.8], QT=[-4.6,-13], VE=N(Bp,KT);
const RAISE={ST:'H1',D1:'H2',D2:'D4'};
const UTD={ST:[243,9.6],D2:[236,11.6],D1:[245,13.2]};
const F={H2:[-9.2,4.2],H1:[-7.2,-.4],D4:[-6.6,-11.7]};
const HE={H2:18.9,H1:19.55,D4:20.2};
const FT={H1:[-7.2,-7.3],H2:[-11.9,-5.3]};
const AE=[-13,-2.4], VT=[-7.3,-12.9];
const ROCKS=[[-5,5],[5,5],[5,12],[-11,11],[11,11]], ROCK6=[-5,12];
const sideName=o=>o<0?'右':'左';

function gaolOpts(opts){const g=opts['titan-gaols']||{},c=opts['titan-crush']||{};return{jump:ANG[g.jump]!=null?g.jump:(ANG[c.jump]!=null?c.jump:'n'),gap:g.gap==='r'?'r':'l'}}

function scGaols(o){
  const r=ANG[o.jump], s=o.gap==='r'?-1:1, a=xf(r,s), i=a.pt(Bp), h=sideName(s);
  const tl=new TL();
  tl.each(Object.fromEntries(['MT','H1','H2','D4'].map(k=>[k,a.pt(rt(k))])),.2,3.3);
  for(const [dead,healer] of Object.entries(RAISE)) tl.add({k:'te',a:healer,b:dead,t:3.7,d:1.2,col:'green'});
  txt(tl,3.7,1.4,a.pt([5.5,-9]),'復活');
  ROCKS.forEach((l,k)=>{const g=a.pt(l);
    tl.add({k:'c',t:1.8,d:3,x:g[0],y:g[1],r:4.3});
    tl.actor({id:'rock'+k,kind:'rock',col:'earth',r:1.6,x:g[0],y:g[1],show:[4.8,10.4]});
    tl.add({k:'c',t:6.8,d:3.5,x:g[0],y:g[1],r:6.3})});
  tl.cast(3.8,4,'大激震');
  const d0=a.pt(rt('H1')),d1=a.pt(vt('H1'));
  tl.add({k:'arrow',t:4.6,d:3.2,x:d0[0],y:d0[1],x2:d1[0],y2:d1[1]});
  txt(tl,4.6,3.2,a.pt([-9,-6.5]),`往${h}側缺口飛`);
  tl.each(Object.fromEntries(['MT','H1','H2','D4'].map(k=>[k,a.pt(vt(k))])),7.8,.5);
  for(const k of LIVE3) tl.add({k:'mk',icon:'target',s:'石牢',t:9.9,d:5,on:k});
  tl.each(mapT(UT,a),10.4,1.7);
  tl.cast(12.2,2.2,'地裂'); slide(tl,12.2,i,a.dir(PT));
  for(const k of ['H1','H2']) tl.mv(k,12.3,2,a.pt(V[k]));
  tl.mv('D4',12.3,2,a.pt(ME)).mv('D4',14.45,.4,a.pt(V.D4)).mv('MT',12.3,2,a.pt(KT));
  const m=a.pt(ROCK6);
  tl.add({k:'c',t:10.8,d:2,x:m[0],y:m[1],r:4.3});
  tl.actor({id:'rock5',kind:'rock',col:'earth',r:1.6,x:m[0],y:m[1],show:[12.8,18.4]});
  tl.add({k:'c',t:14.8,d:3.5,x:m[0],y:m[1],r:6.3});
  for(const [l,k] of Object.entries(HE)){const g=a.pt(V[l]);
    tl.actor({id:'gaol'+l,kind:'rock',col:'earth',r:2.3,x:g[0],y:g[1],show:[14.9,k],n:'石牢',inside:1});
    tl.add({k:'c',t:r2(k-.35),d:.35,on:l,r:6});
    tl.add({k:'pool',col:'purple',t:r2(k+1.5),d:r2(30-k-1.5),x:g[0],y:g[1],r:6})}
  txt(tl,21.7,3,a.pt([5.5,-6.5]),'汙泥');
  for(const [l,k] of Object.entries(RAISE)){
    tl.mv(l,15.1,.3,a.pt(rt(k))).mv(l,15.5,2.7,a.pt(off(Bp,UTD[l][0],UTD[l][1]))); ko(tl,l,-1,15.4)}
  txt(tl,15.1,1.6,a.pt([5.5,-9]),'復活');
  tl.cast(16.6,2.2,'地裂'); slide(tl,16.6,i,a.dir(VE));
  tl.mv('MT',16.8,1.8,a.pt(SE));
  tl.mv('H2',18.95,1.35,a.pt(F.H2)).mv('H1',19.6,1.4,a.pt(F.H1)).mv('D4',20.25,1.35,a.pt(F.D4));
  tl.mv('MT',21,3,a.pt(QT)).mv('H1',21,1.4,a.pt(FT.H1)).walk('H2',20.3,1.6,[a.pt(AE),a.pt(FT.H2)]);
  quakes(tl,20.9,8); txt(tl,20.9,7.9,a.pt([6,9.5]),'全體攻擊 ×8');
  tl.add({k:'te',a:'D4',b:'D3',t:21.8,d:7,col:'green'}); ko(tl,'D3',-1,29.3); tl.mv('D3',29,.3,a.pt(VT));
  tl.add({k:'outline',on:'boss',r:4.55,t:-1,d:INF});
  arena(tl,16);
  /* 倒地的 4 人沿用上一段的位置（已轉 180 度） */
  const deadPos=Object.fromEntries(DEAD.map(k=>[k,[r2(-X[k][0])+0,r2(-X[k][1])+0]]));
  return mk({id:'titan-gaols',title:'三連石牢',init:{...mapT(CT,a),...deadPos,boss:i},bossDir:a.dir(180),tl,
    steps:[
      {d:4.9,n:'到泰坦前方',cap:'距離衰減後馬上到泰坦前方。\n剛才逃跑的位置會落下岩石（其中一顆缺著）。\n活著的 3 人先讀復活（H1→ST、H2→D1、D4→D2）。',
       who:[['H1','在泰坦前方復活 ST'],['H2','在泰坦前方復活 D1'],['D4','在泰坦前方復活 D2'],['ST,D1,D2,D3','先倒地等著'],['*','到泰坦前方']]},
      {d:3.7,n:'大激震',cap:'大型擊退（大激震），沉穩詠唱、親疏自行都擋不住。\n站在泰坦紅圈內側、岩石缺口那一側 → 被擊退飛進缺口。',
       who:[['ST,D1,D2,D3','先倒地等著'],['*','站在紅圈內側、岩石缺口那一側']]},
      {d:6.35,n:'石牢 3 人',cap:'MT 以外的 3 人（H1・H2・D4）被點石牢。\n到前方場邊誘導第 1 次地裂。\nD4 站離泰坦最近的標點、H1 站 1、H2 站離泰坦最遠的標點旁（岩石那側）。',
       who:[['D4','長條過後到離泰坦最近的標點'],['H1','到 1 點（中央）'],['H2','到離泰坦最遠的標點旁（岩石那側）'],['MT','誘導地裂後在場邊閃開'],['*','先倒地等著']]},
      {d:5.95,n:'石牢連鎖爆炸',cap:'第 1 次地裂後，ST・D1・D2 接受復活。\n落下的岩石爆炸，依序引爆 3 個石牢。\n汙泥會延伸到泰坦腳下，泰坦踩到就覺醒。\nMT 閃第 2 次地裂時不要往中央靠。',
       who:[['ST,D1,D2',`接受復活，趁無敵時間到泰坦的${h}側`],['MT','閃第 2 次時不要往中央靠'],['H1,H2,D4','石牢破了就離開汙泥'],['*','先倒地等著']]},
      {d:9.1,n:'激震',cap:'全體攻擊 8 次（激震）→ 開減傷、補血。\n不要踩汙泥。D4 在泰坦旁復活 D3（硬讀也可以）。',
       who:[['D4','在泰坦旁復活 D3'],['D3','接受復活，到泰坦旁'],['*',`在汙泥外、泰坦的${h}側集合`]]}],
    vary:[`岩石缺口在哪一側（左或右，目前為${h}）`,`泰坦跳的方向（目前為${WMK[r]} 側，跟「大地撞擊」那段的設定一致）`],
    opts:[{id:'jump',label:'泰坦跳向',val:o.jump,options:JUMP_OPTS},{id:'gap',label:'岩石缺口',val:o.gap,options:[['l','左'],['r','右']]}]});
}

function scWoken(o){
  const r=ANG[o.jump], s=o.gap==='r'?-1:1, a=xf(r,s), i=a.pt(Bp);
  const h=s<0?'右（1 點鐘方向）':'左（11 點鐘方向）', dd=s<0?'左（11 點鐘方向）':'右（1 點鐘方向）';
  const clk=x=>x.startsWith('左')?'11 點鐘':'1 點鐘';
  const tl=new TL();
  for(const g of Object.values(V)){const p=a.pt(g);tl.add({k:'pool',col:'purple',t:-1,d:4.6,x:p[0],y:p[1],r:6})}
  const P0=[-8,-9.3],P1=[8,-9.3], m=clump(P0), M=clump(P1);
  tl.each(mapT(m,a),.3,2.5);
  tl.cast(3.2,2.5,'大地重壓'); weight(tl,3.2,[a.pt(P0)]);
  for(const g of R) tl.walk(g,3.7,2.4,[a.pt([r2(m[g][0]-P0[0]),r2(m[g][1]-P0[1]-10.7)]),a.pt(M[g])]);
  weight(tl,6.2,[a.pt(P1)]);
  txt(tl,7,2.6,a.pt([-4.5,-6]),'覺醒',1.3);
  const T1=clump(off(Bp,160,16.5)), T2=clump(off(Bp,182.5,16.5));
  tl.each(mapT(T1,a),6.3,2.6);
  tl.cast(9,2.2,'地裂'); slide(tl,9,i,a.dir(160),true);
  txt(tl,11.2,2,a.pt([-7,-3]),'第 2 次沒有預兆',1.05);
  tl.each(mapT(T2,a),9.1,1.9).each(mapT(T1,a),11.3,1.8);
  tl.mv('boss',13.6,3.2,[0,0]).turn(16.9,0,.3);
  tl.mv('MT',13.5,3.4,Q).each(Z,13.5,3.5);
  arena(tl,16);
  const je={MT:QT,D3:VT,...F,...FT,...Object.fromEntries(Object.entries(UTD).map(([k,v])=>[k,off(Bp,v[0],v[1])]))};
  return mk({id:'titan-woken',title:'大地重壓 → 覺醒地裂',init:{...mapT(je,a),boss:i},bossDir:a.dir(180),tl,
    steps:[
      {d:6.3,n:`在泰坦${h.slice(0,1)}側吃大地重壓`,cap:`全員到泰坦的${h}集合，腳下圓圈（大地重壓）連續 2 次。\n第 1 次後從泰坦腳下穿過去，到${dd}。`,
       who:[['*',`${clk(h)} → 穿過泰坦 → ${clk(dd)}`]]},
      {d:7.1,n:'覺醒地裂',cap:'有讓泰坦踩到汙泥的話，這時會覺醒。\n地裂連續 2 次（第 2 次沒有預兆）。\n第 1 次站在長條之間，第 2 次前跑進第 1 次打過的位置。',
       who:[['*','長條之間 → 跑進第 1 次打過的位置']]},
      {d:3.9,n:'把泰坦拉回中央',cap:'MT 把泰坦拉回中央（面北），下次大地撞擊就會從中央跳。\n其他人到泰坦南側。',
       who:[['MT','把泰坦拉回中央（面北）'],['*','到泰坦南側']]}],
    vary:[`圖為石牢後在${sideName(s)}側的情況（缺口在另一邊時左右相反），跟「三連石牢」的設定一致`]});
}

/* 第二次大地撞擊之後 */
const U0=[0,-7.2], JT=[0,-3.4], BT=['MT','ST','D1','D2'], LG=['H1','H2','D3','D4'], KSL='H2';
const OT={mt:off(U0,202.5,12),gaol:off(U0,202.5,14.5)}, STP={mt:off(U0,180,12),gaol:off(U0,180,14.5)};
const ET=[0,-5.3], GT=[0,-10.8];
const TTc=clump(off(ET,150,7),E7);
const RT3=['ST','D1','D2'];
const Y={H1:[-.95,1.4],H2:[.95,1.4],D3:[-.95,3.1],D4:[.95,3.1]};
const RE={D3:[-2.55,10.5],H1:[-.85,10.5],H2:[.85,10.5],D4:[2.55,10.5],D1:[-4.1,9.75],MT:[-1.7,9.75],ST:[1.7,9.75],D2:[4.1,9.75]};
function j2Opts(opts){const g=opts['titan-jail2']||{};return{jump2:ANG[g.jump2]!=null?g.jump2:'n',healer:g.healer==='H2'?'H2':'H1'}}

function scJail2(o){
  const r=ANG[o.jump2], T=xf(r), [ga,gb]=o.healer==='H2'?['H2','H1']:['H1','H2'];
  const h=T.pt(Bp), d=T.pt(U0), tl=new TL();
  tl.turn(.1,r,.5);
  const f=pol(r,8.5); tl.add({k:'arrow',t:.1,d:2.2,x:0,y:0,x2:f[0],y2:f[1],col:'share'});
  tl.cast(2.2,3,'大地撞擊').add({k:'c',t:2.2,d:3,x:h[0],y:h[1],r:24});
  txt(tl,2.2,3,T.pt([0,-3]),'距離衰減',1.2);
  tl.each(mapT(RE,T),.6,4.4);
  tl.mv('boss',.7,4.2,h).turn(4.9,T.dir(180),.05);
  arena(tl,16); arena(tl,12,3.7,1.5);
  tl.add({k:'mk',icon:'target',s:'石牢',t:7.5,d:5,on:ga}); tl.mv(ga,8,3.2,[0,0]);
  for(const k of BT) if(k!=='MT') tl.mv(k,8.2,3.6,T.pt(JT));
  for(const k of LG) if(k!==ga) tl.mv(k,8.2,3.6,[0,0]);
  tl.actor({id:'gaol',kind:'rock',col:'earth',r:2.3,x:0,y:0,show:[12.5,19.3],n:'石牢',inside:1});
  tl.mv('MT',7.8,2.6,T.pt([0,-10.2])).mv('MT',10.6,2,T.pt(JT)).mv('boss',10.6,2,d);
  tl.cast(19.6,2.2,'地裂').add({k:'mk',icon:'target',t:19.6,d:2.2,on:KSL});
  slide(tl,19.6,d,T.dir(180),true);
  txt(tl,21.8,2,T.pt([8,-2]),'第 2 次沒有預兆',1.05);
  for(const [key,grp] of [['mt',BT],['gaol',LG]]) for(const k of grp){
    if(k===KSL) tl.mv(k,20.2,1.4,T.pt(OT[key])); else tl.mv(k,19.35,2.25,T.pt(OT[key]));
    tl.mv(k,21.9,1.8,T.pt(STP[key]))}
  tl.each(mapT(Y,T),23.9,1.4);
  quakes(tl,26.9,6); txt(tl,26.9,5.8,T.pt([0,9.4]),'全體攻擊 ×6');
  tl.mv('boss',26,3,T.pt(ET)).turn(31,T.dir(0),.5);
  tl.walk('MT',25,4.5,[T.pt([-5.2,-1.5]),T.pt([-6.2,-7.5]),T.pt(GT)]);
  for(const k of RT3) tl.walk(k,26.7,2.5,[T.pt([3.6,4]),T.pt(TTc[k])]);
  const away=DIRN[(r+180)%360];
  return mk({id:'titan-jail2',title:'大地撞擊 → 石牢',init:{...XP,boss:[0,0]},bossDir:0,bossShow:[[-1,.6],[5,INF]],tl,
    steps:[
      {d:5.6,n:'大地撞擊',cap:'MT 盡量在中央持住泰坦。\n泰坦又會跳向短暫面向的方向，有距離衰減 → 到反方向的場邊最外圈。\n場地再縮小一圈（稍微站內一點都很危險）。',
       who:[['*',`到${away}邊場邊最外圈`]]},
      {d:13.8,n:'石牢（治療 1 人）',cap:'一名治療被點石牢 → 到中央。\n全員一起打破（打不破就全滅）。\nMT 把泰坦往中央拉。',
       who:[[ga,'被點名就到中央'],['MT','把泰坦往中央拉（面向石牢）'],['ST,D1,D2','跟 MT 重疊，打泰坦和石牢'],[`${gb},D3,D4`,`站在石牢（${ga}）上把它打破`]]},
      {d:7.2,n:'地裂 2 連發',cap:'泰坦已覺醒，所以連續 2 次（第 2 次沒有預兆）。\n第 2 次之前跑進第 1 次打過的位置。',
       who:[[KSL,'地裂目標：長條之間 → 第 1 次的位置 → 1 點'],[LG.filter(k=>k!==KSL).join(','),'長條之間 → 第 1 次的位置 → 1 點'],['*','石牢破後：長條之間 → 第 1 次的位置']]},
      {d:6.4,n:'激震',cap:'全體攻擊 6 次（激震）→ 確實減傷。\n期間 MT 把泰坦拉到場邊，準備下一輪死刑。\n近戰靠近泰坦，後排在 1 點附近吃。',
       who:[['MT','把泰坦拉到場邊（下一輪死刑）'],[RT3.join(','),'靠近泰坦，減傷吃全體攻擊'],[LG.join(','),'在 1 點附近減傷吃全體攻擊']]}],
    vary:[`泰坦跳的方向（目前為${DIRN[r]}）`,`被點石牢的治療（目前為 ${ga}）`],
    opts:[{id:'jump2',label:'泰坦跳向',val:o.jump2,options:[['n','北'],['e','東'],['s','南'],['w','西']]},{id:'healer',label:'石牢治療',val:ga,options:[['H1','H1'],['H2','H2']]}]});
}

const BOMB=[[-2.9,-2.9],[2.9,2.9],[-2.9,2.9],[2.9,-2.9]], BOMB_T=[11.8,13.8,15.8,17.8];
const A3=[pol(0,9),pol(52,9),pol(115,9)];
const fan=(n,t,r)=>{const o=.85/t*(180/Math.PI),q=[[t,-1.5*o],[t,-.5*o],[t,.5*o],[t,1.5*o],[r,-o],[r,0],[r,o]];return Object.fromEntries(E7.map((k,i)=>[k,pol(n+q[i][1],q[i][0])]))};
const FE=fan(155.5,10.75,9.95), XT=fan(174,10.5,9.7);
const R3=[pol(0,9),pol(-50,10.6),pol(272,10.6)], IE=[-3,-4.2], IT=[-5.51,.97], NE=pol(320,10.6), WT=[-.8,-4.5], NT=pol(315,10.6), DOL=pol(323,7.6);
const CE={n:[],e:[[-8.2,-4.6]],s:[[8.6,-3]],w:[[3,-10.2]]};

function scBuster2(o){
  const jump2=o.jump2, r=ANG[jump2], T=xf(r), tl=new TL();
  tl.walk('ST',.1,2.5,[T.pt([5.2,-5]),T.pt([3.6,-9.9]),T.pt(GT)]).mv('MT',.4,1.6,T.pt([-7.2,-4.6]));
  buster(tl,T.pt(ET),2.8,6.8,'ST');
  const c0=clump(A3[0]);
  for(const k of R) if(!LG.includes(k)) tl.mv(k,7,3.6,T.pt(c0[k]));
  for(const k of LG) tl.walk(k,7,3.6,[T.pt([r2(3.4+Y[k][0]/2),-3.2]),T.pt(c0[k])]);
  tl.mv('boss',7.5,2,T.pt(IE));
  tl.cast(10.8,2.5,'大地重壓'); weight(tl,10.8,[T.pt(A3[0])]);
  BOMB.forEach((p,i)=>{const m=T.pt(p),t0=BOMB_T[i];
    tl.add({k:'c',t:r2(t0-2),d:2,x:m[0],y:m[1],r:4.3});
    tl.actor({id:'bomb'+i,kind:'rock',col:'earth',r:1.6,x:m[0],y:m[1],show:[t0,r2(t0+6.4)],n:'爆破岩石'});
    tl.add({k:'c',t:r2(t0+2.8),d:3.5,x:m[0],y:m[1],r:6.3})});
  tl.each(mapT(clump(A3[1],E7),T),11,2.6).mv('MT',11,2.6,T.pt(R3[1]));
  weight(tl,13.8,[T.pt(A3[1]),T.pt(R3[1])]);
  tl.each(mapT(clump(A3[2],E7),T),14,2.7).mv('MT',14,2.7,T.pt(R3[2])).mv('boss',14,2.4,T.pt(IT));
  weight(tl,16.9,[T.pt(A3[2]),T.pt(R3[2])]);
  tl.cast(16.9,2.2,'地裂'); slide(tl,16.9,T.pt(IT),T.dir(N(IT,R3[2])),true);
  txt(tl,19.1,2,T.pt(r%180?[.4,2.6]:[1.5,5.2]),'第 2 次沒有預兆',1.05);
  const c2=clump(A3[2],E7), via=pol(135,9.6);
  for(const k of E7){const fo=[(c2[k][0]-A3[2][0])/2,(c2[k][1]-A3[2][1])/2];
    tl.walk(k,17,1.9,[T.pt([r2(via[0]+fo[0]),r2(via[1]+fo[1])]),T.pt(FE[k])])}
  tl.each(mapT(XT,T),19.15,.7);
  tl.walk('MT',17,2,[T.pt(pol(285,10.6)),T.pt(pol(305,10.6)),T.pt(NE)]);
  tl.mv('MT',19.2,1.4,T.pt(WT));
  tl.walk('MT',21.3,3.1,[...(CE[jump2]||[]).map(p=>T.pt(p)),NT]);
  tl.mv('boss',21.6,2.6,DOL).turn(24.2,N(DOL,NT),.4);
  arena(tl,12);
  return mk({id:'titan-buster2',title:'第 2 輪死刑 → 大地重壓 3 連',init:{...mapT(TTc,T),...mapT(Y,T),MT:T.pt(GT),boss:T.pt(ET)},bossDir:T.dir(0),tl,
    steps:[
      {d:7.6,n:'第 2 輪死刑',cap:'對 ST 連續兩次正面扇形（第 2 輪死刑）。\nST 挑釁後減傷全開吃，MT 和其他人離開扇形。',
       who:[['ST','挑釁，減傷全開吃兩次'],['MT','往旁邊讓開，離開扇形'],['*','在泰坦背後等']]},
      {d:3.2,n:'到坦克那邊集合',cap:'死刑後全員到 ST 所在的場邊。\n中央附近會落下 4 顆爆破岩石並爆炸 → 只剩場邊最外圈能站。',
       who:[['MT','挑回仇恨，到大家那邊'],['*','到 ST 所在的場邊集合']]},
      {d:6.1,n:'大地重壓 3 連',cap:'全員一起放掉第 1 次大地重壓後，沿場邊移動。\nMT 以外順時針、MT 逆時針（MT 離開能讓安全區變大）。',
       who:[['MT','沿場邊逆時針'],['*','沿場邊順時針']]},
      {d:7.7,n:'覺醒地裂',cap:'第 3 次大地重壓同時來地裂 2 連發，由 MT 誘導（第 3 輪死刑也是 MT）。\n放完第 3 次後沿場邊順時針，跑進第 1 次地裂打過的位置。',
       who:[['MT','誘導地裂：長條之間 → 第 1 次的位置'],['*','順時針：長條之間 → 第 1 次的位置']]}],
    vary:[`方向沿用「大地撞擊 → 石牢」的設定（目前為泰坦跳向${DIRN[r]}）`,'爆破岩石落下的順序為其中一例']});
}

function scLast(o){
  const r=ANG[o.jump2], T=xf(r), tl=new TL();
  buster(tl,DOL,2.7,6.7,'MT');
  tl.each(clump([-1.4,3.3],E7),.2,2.4);
  const DT=[.4,.6], LT=pol(108,9), q=pol(295,10.4), ct=pol(335,10.4);
  const ca=clump(DT,E7), ci=clump(LT,E7);
  tl.each(ca,7,1.6).mv('MT',7,1.6,q);
  tl.cast(8.8,2.5,'大地重壓'); weight(tl,8.8,[DT,q]);
  tl.each(ci,9,2.6).mv('MT',9,2.6,ct); weight(tl,11.8,[LT,ct]);
  tl.each(ca,12,2.6).mv('MT',12,2.6,q); weight(tl,14.8,[DT,q]);
  tl.each(ci,15,2.6).mv('MT',15,2.6,ct);
  quakes(tl,19.5,8); txt(tl,19.5,7.9,[0,9.4],'全體攻擊 ×8');
  arena(tl,12);
  return mk({id:'titan-last',title:'第 3 輪死刑 → 結尾',init:{...mapT(XT,T),MT:NT,boss:DOL},bossDir:N(DOL,NT),tl,
    steps:[
      {d:7.6,n:'第 3 輪死刑',cap:'MT 吃第 3 輪死刑 → 減傷全開。\n為了下個階段，2 分鐘團輔可以稍微提早開。\n其他人靠近泰坦背後。',
       who:[['MT','減傷全開吃兩次'],['*','靠近泰坦背後']]},
      {d:11,n:'大地重壓 3 次',cap:'大地重壓依「中央 → 場邊 → 中央」的順序放。\n放完第 3 次回到場邊。MT 在泰坦旁的場邊左右閃。',
       who:[['MT','在場邊左右閃'],['*','中央 → 場邊 → 中央 → 場邊']]},
      {d:9.4,n:'激震',cap:'全體攻擊 8 次（激震）→ 減傷、補血。\n之後只剩普攻直到狂暴（3:02）。\n（打倒的話由 D1 撿突破極限）',
       who:[['*','減傷吃全體攻擊']]}],vary:[]});
}

function scEnrage(J){
  const tl=new TL(); tl.cast(7,3,'大地之怒'); rw(tl,8,2); txt(tl,10,2.2,[0,-6.5],'全滅',1.6); arena(tl,12);
  return mk({id:'titan-enrage',title:'狂暴',init:{...J.party,boss:J.titan},bossShow:[-1,2.7],tl,
    steps:[{d:10.2,n:'時間到',cap:'泰坦消失，放出狂暴全體攻擊（大地之怒）。\n到這裡還沒打倒就會全滅。',who:[['*','（有打倒的話不會走到這裡）']]},
           {d:2.2,n:'全滅',cap:'時間到 → 全滅',who:[]}],vary:[]});
}
function scBeyond(J){
  const tl=new TL(), t=J.titan;
  tl.actor({id:'orb',kind:'orb',x:t[0],y:t[1],r:1.3,n:'突破極限',show:[.6,3.4]});
  tl.mv('D1',.8,2.2,t); badge(tl,'D1','LB',3.4,INF,'accent');
  const c=clump([0,.4]);
  tl.each(omit(c,'D1'),.8,2.8).mv('D1',3.6,1.6,c.D1);
  txt(tl,4,3,[0,7.5],'接下來四方都有距離衰減',1.1);
  arena(tl,12);
  return mk({id:'titan-beyond',title:'擊殺後',init:{...J.party,boss:t},bossShow:[-1,.4],tl,
    steps:[{d:3.6,n:'撿突破極限',cap:'打倒泰坦後，近戰（D1）馬上去撿倒下位置的突破極限。',who:[['D1','到泰坦倒下的位置撿突破極限'],['*','到中央集合']]},
           {d:3.4,n:'到中央',cap:'全員到中央集合，把 HP 補滿。\n（接下來會有四方的距離衰減）',who:[['*','在中央補滿 HP']]}],vary:[]});
}

function build(opts={}){
  const SC={};
  const add=sc=>{SC[sc.id]=sc};
  add(scWaymarks()); add(scEntry()); add(scBuster()); add(scCrush(opts['titan-crush']||{}));
  const go=gaolOpts(opts); add(scGaols(go)); add(scWoken(go));
  const jo=j2Opts(opts); add(scJail2(jo)); add(scBuster2(jo)); add(scLast(jo));
  const ref=scLast({jump2:'n'});
  const J={party:endPos(ref),titan:posAt(ref,'boss',INF)};
  add(scEnrage(J)); add(scBeyond(J));
  return SC;
}

const ROWS=[
 {id:'titan-waymarks',t:null,n:'場地標點',sc:'titan-waymarks',st:0},
 {id:'titan-geocrush',t:5.2,n:'大地撞擊',sc:'titan-entry',st:0},
 {id:'titan-earthen-fury',t:10.5,n:'大地之怒',tag:'raid',sc:'titan-entry',st:1},
 {id:'titan-rock-buster',t:18.6,n:'岩石破壞者',tag:'tank',sc:'titan-buster',st:0},
 {id:'titan-mountain-buster',t:21.7,n:'山崩',tag:'tank',sc:'titan-buster',st:1},
 {id:'titan-weight-of-the-land',t:26.7,n:'大地重壓（第 1 次）',sc:'titan-crush',st:0},
 {id:'titan-weight-of-the-land-2',t:29.7,n:'大地重壓（第 2 次）',sc:'titan-crush',st:1},
 {id:'titan-geocrush-2',t:35,n:'大地撞擊',sc:'titan-crush',st:2},
 {id:'titan-bomb-boulder',t:40.3,n:'爆破岩石',sc:'titan-gaols',st:0},
 {id:'titan-upheaval',t:43.3,n:'大激震',sc:'titan-gaols',st:1},
 {id:'titan-rock-throw',t:45.4,n:'石牢（3 人）',sc:'titan-gaols',st:2},
 {id:'titan-landslide',t:49.9,n:'地裂',sc:'titan-gaols',st:2},
 {id:'titan-landslide-2',t:54.3,n:'地裂',sc:'titan-gaols',st:3},
 {id:'titan-tumult',t:56.4,n:'激震（8 次・0:56～1:04）',tag:'raid',sc:'titan-gaols',st:4},
 {id:'titan-weight-of-the-land-3',t:72.2,n:'大地重壓（2 次・1:12／1:15）',sc:'titan-woken',st:0},
 {id:'titan-landslide-3',t:77.2,n:'地裂（2 連發・1:17／1:19）',sc:'titan-woken',st:1},
 {id:'titan-geocrush-3',t:88.5,n:'大地撞擊',sc:'titan-jail2',st:0},
 {id:'titan-rock-throw-2',t:90.8,n:'石牢（治療 1 人）',sc:'titan-jail2',st:1},
 {id:'titan-landslide-4',t:105.1,n:'地裂（2 連發）',sc:'titan-jail2',st:2},
 {id:'titan-tumult-2',t:110.2,n:'激震（6 次・1:50～1:56）',tag:'raid',sc:'titan-jail2',st:3},
 {id:'titan-rock-buster-2',t:117.8,n:'岩石破壞者',tag:'tank',sc:'titan-buster2',st:0},
 {id:'titan-mountain-buster-2',t:121.8,n:'山崩',tag:'tank',sc:'titan-buster2',st:0},
 {id:'titan-bomb-boulder-2',t:123.8,n:'爆破岩石',sc:'titan-buster2',st:1},
 {id:'titan-weight-of-the-land-4',t:128.8,n:'大地重壓（3 次・2:09／2:12／2:15）',sc:'titan-buster2',st:2},
 {id:'titan-landslide-5',t:134.1,n:'地裂（2 連發）',sc:'titan-buster2',st:3},
 {id:'titan-rock-buster-3',t:142.2,n:'岩石破壞者',tag:'tank',sc:'titan-last',st:0},
 {id:'titan-mountain-buster-3',t:146.2,n:'山崩',tag:'tank',sc:'titan-last',st:0},
 {id:'titan-weight-of-the-land-5',t:151.3,n:'大地重壓（3 次）',sc:'titan-last',st:1},
 {id:'titan-tumult-3',t:159,n:'激震（8 次）',tag:'raid',sc:'titan-last',st:2},
 {id:'titan-earthen-fury-2',t:182,n:'大地之怒（狂暴）',tag:'enrage',sc:'titan-enrage',st:0,note:'時間到泰坦消失放大地之怒，還沒打倒就全滅'},
 {id:'titan-beyond-limits',t:null,after:1,n:'突破極限（D1 撿）・回中央',sc:'titan-beyond',st:0,note:'打倒後 D1 撿突破極限 → 全員到中央（接著四方距離衰減）'},
];

UWU.register({order:3,key:'titan',label:'P3 泰坦',build,rows:ROWS,defaultRow:'titan-geocrush'});
})();
