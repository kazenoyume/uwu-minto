/* P4 究極神兵 — 新ミント */
(function(){
const U=UWU;
const {R,INF,r2,pol,grid,shift,pick,angTo,TL,finalize,posAt,dirAt,endPos}=U;
const Z=99;
const PFX='ultima-';
const I=a=>(a%360+360)%360;
const at=(a,n,e)=>{const o=pol(n,e);return [r2(a[0]+o[0]),r2(a[1]+o[1])]};
const ringPts=(c,n,r,s0=0)=>Array.from({length:n},(_,d)=>{const m=pol(s0+360*d/n,r);return [r2(c[0]+m[0]),r2(c[1]+m[1])]});
const zip=(ks,vs)=>Object.fromEntries(ks.map((k,i)=>[k,vs[i]]));
const around=(c,d,list,r=2.3)=>({[d]:c,...zip(list,ringPts(c,list.length,r))});
const beam=(a,n,len,w)=>{const c=at(a,n,len/2);return {k:'box',x:c[0],y:c[1],w,h:len,rot:r2(I(n))}};
const rotPt=(S,[x,y])=>{const e=S*Math.PI/180,c=Math.cos(e),s=Math.sin(e);return [r2(x*c-y*s)+0,r2(x*s+y*c)+0]};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const without=(list,...ks)=>list.filter(k=>!ks.includes(k));
const gridOf=(c,list=R)=>pick(grid(c),...list);
const unit=(a,b)=>{const e=b[0]-a[0],o=b[1]-a[1],r=Math.hypot(e,o)||1;return [e/r,o/r]};
const addv=(a,v,k=1)=>[r2(a[0]+v[0]*k),r2(a[1]+v[1]*k)];
function posTmp(tl,init,id,time){const mv={};for(const k in tl.moves) mv[k]=tl.moves[k].slice().sort((a,b)=>a.t-b.t);return posAt({init,tl:{moves:mv}},id,time)}

/* bosses */
const mkBoss=(id,n,col,r)=>(x=0,y=0,o={})=>({id,kind:'boss',n,col,r,x,y,...o});
const ULT=mkBoss('ultima','究極神兵','var(--ultima)',3.2), GAR=mkBoss('garuda','迦樓羅','wind',2.6),
      IFR=mkBoss('ifrit','伊弗利特','var(--ifrit)',2.8), TIT=mkBoss('titan','泰坦','var(--titan)',2.8),
      LAH=mkBoss('lahabrea','拉哈布雷亞','purple',2.2);

/* 自訂圖形 */
U.fxRender.orb=(f,ctx)=>{const p=ctx.P(f.on);if(!p)return null;const c=U.colOf(f.col);const y=p[1]-(f.r||0);
  return {layer:'top',svg:`<circle cx="${r2(p[0])}" cy="${r2(y)}" r="${f.size||.8}" fill="${c}" stroke="var(--panel)" stroke-width=".15"/>`+U.label(p[0],y-(f.size||.8)-.8,f.s||'',.75,c,700)}};
U.fxRender.txo=(f,ctx)=>{const p=ctx.P(f.on);if(!p)return null;return {layer:'top',svg:U.pillSvg(p[0],p[1]+(f.dy||0),f.s,f.size||1.05)}};

/* 小工具 */
const tx=(tl,t,d,p,s,size=1.15)=>tl.add({k:'tx',t:r2(t),d:r2(d),x:p[0],y:p[1],s,size});
const txOn=(tl,t,d,on,dy,s,size=1.05)=>tl.add({k:'txo',t:r2(t),d:r2(d),on,dy,s,size});
const lb=(tl,on,t,s='坦克 LB3')=>{txOn(tl,t,2.2,on,2.8,s);tl.add({k:'ring',t:r2(t+.4),d:.8,on,r0:1.5,r1:19})};
function cry(tl,t,pts,o={}){const gd=o.gd||1.5;tl.add({k:'tx',t:r2(t),d:1.4,x:0,y:-21.6,s:'鳴叫！'});for(const p of pts){tl.add({k:'c',ghost:1,t:r2(t),d:gd,x:p[0],y:p[1],r:3});tl.add({k:'c',t:r2(t+gd),d:1,x:p[0],y:p[1],r:3,...(o.share?{share:1}:{})})}}
const donut=(tl,t)=>tl.add({k:'o',t:r2(t),d:3,x:0,y:0,r0:12,r1:25});

const N={
  tankPurge:'魔導核爆',viscous:'吸附式以太爆雷',homing:'追蹤雷射',predation:'追擊之究極幻想',annihilation:'爆擊之究極幻想',suppression:'亂擊之究極幻想',
  featherRain:'飛翎雨',plume:'光輝炎柱',shriek:'寒風之嘯',song:'寒風之歌',weight:'大地之重',crush:'烈焰碎擊',eye:'颱風眼',mesohigh:'中高壓',howl:'灼熱咆哮',
  crimson:'深紅旋風',diffractive:'擴散雷射',vulcan:'火神爆裂',ultima:'究極',boom:'以太波動',roulette:'蠻神召喚',hellfire:'地獄之火炎',wheel:'邪輪旋風',
  aerial:'大氣爆發',fury:'大地之怒',siege:'要塞圍攻',eruption:'地火噴發',rock:'花崗岩牢獄',pillar:'光柱',whirl:'大旋風',laser:'魔科學雷射',landslide:'山崩',
  tumult:'激震',fetters:'煉獄之鎖',boulder:'爆破岩石',aetheroplasm:'以太爆雷',ultimaplasm:'究極爆雷',vent:'青燐放射',tornado:'邪輪龍捲'};
const DN={n:'北',e:'東',s:'南',w:'西',ne:'東北',se:'東南',sw:'西南',nw:'西北'};

const mk=(id,title,init,tl,steps,vary=[],extra={})=>finalize({id:PFX+id,title,init:{...init},tl,noBoss:1,bossName:'究極神兵',bossCol:'var(--ultima)',bossR:3.2,steps,vary,...extra});
const st=(d,n,cap,who)=>({d:r2(d),n,cap,who});

/* ---------------- 場地標點 ---------------- */
function scWaymarks(){
  return mk('waymarks','場地標點',{},new TL(),[st(1,'擺放方式','1 放中央，A・B・C・D 放在 1 的東南西北內側，圍成一個小圓。\n北邊場邊放 2，東北場邊放 3（不使用 4）。',[])]);
}

/* ---------------- 幕間 ---------------- */
function scInter(){
  const a=new TL(),n=grid([0,0]);
  for(const e of [0,90,180,270]){const o=pol(e,19.5);a.add({k:'c',t:.6,d:3.4,x:o[0],y:o[1],r:17,share:1})}
  tx(a,.6,3.4,[0,10.5],'距離衰減：在中央吃');
  for(let e=0;e<8;e++){const o=pol(22.5+e*45,11);a.actor({id:`bit${e}`,kind:'add',col:'muted',x:o[0],y:o[1],r:1.1,show:[3.2,6.4]})}
  a.add({k:'c',t:4.6,d:1.6,x:0,y:0,r:13,share:1}); tx(a,4.6,2.4,[0,-9.8],'法系 LB3（D4）');
  a.add({k:'rw',t:7.6,d:1.2}); tx(a,8.8,1.6,[0,-9.8],'全員 HP 1・死亡宣告'); tx(a,10.4,2,[0,-9.8],'治療 LB3（H2）');
  a.actor(LAH(0,-5,{show:[12.6,16.2]})); tx(a,13.4,2.4,[0,-9.8],'近戰 LB3（D1）');
  a.actor(ULT(0,-5,{show:[16.6,Z]})); a.cast(16.8,3,N.ultima,'究極神兵'); a.add({k:'rw',t:17.8,d:2}); tx(a,18.4,2.2,[0,-11],'坦克 LB3');
  a.each(shift(n,[0,2.4]),12,1.6);
  return mk('intermission','幕間（極限技）',n,a,[
    st(3.2,'誘爆','打倒泰坦後，四個方向會來距離衰減的範圍攻擊。\n全員到中央集合，血量補滿再吃。',[['*','到中央集合']]),
    st(4.2,'魔導浮游砲','周圍出現魔導浮游砲。\nD4 在中央對自己腳下放法系 LB3，沒打死的大家補幾下。',[['D4','對自己腳下放法系 LB3'],['*','打剩下的浮游砲']]),
    st(4.8,'瘴氣','全員 HP 剩 1，並被上死亡宣告。\nH2 用治療 LB3 把大家拉回來。',[['H2','治療 LB3'],['*','在中央等']]),
    st(4.2,'拉哈布雷亞','中央出現拉哈布雷亞。\nD1 馬上放近戰 LB3，不夠的大家補刀。',[['D1','馬上放近戰 LB3'],['*','打拉哈布雷亞']]),
    st(4.6,N.ultima,'究極神兵讀條全體攻擊（究極）。\n極限槽一夠就馬上用坦克 LB3 吃。',[['MT','坦克 LB3'],['*','在中央吃']])],
    ['放極限技的人＝在 P1~P3 撿到超越極限的人（依隊伍配置而定）']);
}

/* ---------------- 開場 ---------------- */
const Rt=[0,-11.5];
const OPEN_INIT={MT:[0,-15.6],ST:pol(40,12.5),...Object.fromEntries(['D1','D2','D3','D4','H1','H2'].map((a,n)=>[a,[r2(-2.6+n%3*2.6),r2(-1.15+Math.floor(n/3)*2.3)]]))};
function scOpening(){
  const a=new TL();
  a.actor(ULT(Rt[0],Rt[1],{dir:0}));
  a.cast(0,4,N.tankPurge); a.add({k:'rw',t:1.2,d:2.8});
  a.add({k:'mk',icon:'target',t:5.3,d:1,on:'MT'}); a.add({k:'badge',on:'MT',t:6.3,d:11.1,s:'爆',col:'safe'});
  a.cast(9.4,3,N.homing); a.add({k:'c',t:9.4,d:3,on:'ST',r:4,share:1});
  a.add({k:'c',t:15.4,d:2,on:'MT',r:4,share:1}); tx(a,15.4,2.4,[-10.4,-12.6],'MT 一個人吃');
  return mk('opening','開場',OPEN_INIT,a,[
    st(6,N.tankPurge,'MT 在究極神兵北側，把王拉在 A 和 2 之間。\nST 站 3 點方向，維持二仇。其他人在 1 點集合。\n全體攻擊（魔導核爆）→ 開減傷吃。',
      [['MT','在王的北側拿一仇'],['ST','站 3 點方向，維持二仇'],['*','在 1 點集合一起吃']]),
    st(7.4,'爆雷・追蹤雷射','吸附式以太爆雷會貼到 MT 附近所有人身上 → 不要靠近 MT（10 秒後爆炸分攤）。\n二仇吃圓圈（追蹤雷射）→ ST 在 3 點方向一個人吃。',
      [['MT','一個人接爆雷'],['ST','在 3 點方向吃追蹤雷射'],['*','留在 1 點不要動']]),
    st(5.2,'爆雷引爆','爆雷爆炸（原本是分攤）。\n這套打法由 MT 開滿減傷一個人吃。',[['MT','開滿減傷一個人吃'],['*','不要靠近 MT']])]);
}

/* ---------------- 追擊之究極幻想 ---------------- */
const DIAG={ne:45,se:135,sw:225,nw:315};
const UF=Object.keys(DIAG).flatMap(a=>Object.keys(DIAG).filter(n=>n!==a).map(n=>`${a}-${n}`));
const TPOS=['n+','n-','e+','e-','s+','s-','w+','w-'], CARD={n:0,e:90,s:180,w:270};
const CARD_NAME={0:'北',90:'東',180:'南',270:'西'};
const angDiff=(a,n)=>Math.abs((a-n+540)%360-180);
const lineDist=(a,n,e)=>{const o=pol(e,1);return Math.abs((a[0]-n[0])*o[1]-(a[1]-n[1])*o[0])};
const EDGE_LINES=[[18,['H1','MT','ST','H2']],[18.9,['D3','D1','D2','D4']]];
function edgeSpots(a){const n=pol(a+90,1),e={};for(const [o,r] of EDGE_LINES) r.forEach((d,m)=>{const c=pol(a,o),S=-1.2+.8*m;e[d]=[r2(c[0]+n[0]*S),r2(c[1]+n[1]*S)]});return e}
function predPlan(a={}){
  const g=DIAG[a.g]!=null?a.g:'se', [u,f]=UF.includes(a.uf)?a.uf.split('-'):['nw','se'], tc=TPOS.includes(a.t)?a.t:'n+';
  const G=pol(DIAG[g],6.9), Upos=pol(DIAG[u],19.5), F=pol(DIAG[f],19.5), S=CARD[tc[0]], T=rotPt(S,[tc[1]==='-'?-3:3,-19.27]);
  const tRot=I(S+180), fRot=I(DIAG[f]+180), lines1=[tRot,tRot+45,tRot-45], lines2=[tRot+22.5,tRot-22.5,tRot+90];
  const bad1=w=>lines1.some(x=>lineDist(w,T,x)<3.3)||lineDist(w,F,fRot)<9.3||dist(w,G)<9;
  const bad2=w=>lines2.some(x=>lineDist(w,T,x)<3.3)||(dist(w,G)>6.7&&dist(w,G)<20.3)||dist(w,Upos)<14.3;
  const ok=(w,B)=>Object.values(edgeSpots(w)).every(y=>!B(y));
  const find=(w,B)=>{for(let y=0;y<=90;y++)for(const s of [1,-1]){const he=I(w+s*y);if(ok(he,B))return he}return null};
  const L=I(DIAG[g]+180), card=[I(L-45),I(L+45)].filter(w=>w!==S).sort((w,x)=>angDiff(x,DIAG[u])-angDiff(w,DIAG[u]))[0];
  let a1=find(card,bad1); if(a1==null) a1=card;
  let a2=find(a1,bad2); if(a2==null) a2=a1;
  return {g,u,f,tc,G,U:Upos,F,T,tRot,fRot,lines1,lines2,card,a1,a2};
}
function scPredation(a={},start){
  const e=new TL(), o=predPlan(a), r=start||grid([0,3.5]);
  const d=edgeSpots(o.card), m=edgeSpots(o.a1), c=edgeSpots(o.a2);
  const S=Object.fromEntries(Object.entries(d).map(([f,i])=>[f,[r2(i[0]*.62),r2(i[1]*.62)]]));
  e.actor(ULT(Rt[0],Rt[1],{dir:0,show:[-1,9]}));
  e.cast(0,3,N.predation); e.each(grid([0,0]),.6,2.4);
  e.actor(GAR(o.G[0],o.G[1],{show:[9,25.4]}));
  e.actor(ULT(o.U[0],o.U[1],{id:'ultimaP',dir:I(DIAG[o.u]+180),show:[9,20.2]}));
  e.actor(IFR(o.F[0],o.F[1],{id:'ifritP',dir:o.fRot,show:[9,18.05]}));
  e.actor(TIT(o.T[0],o.T[1],{id:'titanP',dir:o.tRot,show:[9,20.2]}));
  e.each(S,9.6,2.2); e.each(d,11.8,2.6); e.each(m,15.6,1.8);
  e.add({k:'c',t:14.7,d:3,x:o.G[0],y:o.G[1],r:8.7});
  e.add({k:'box',t:14.7,d:3,x:0,y:0,w:18,h:46,rot:o.fRot});
  for(const f of o.lines1){const i=pol(f,21);e.add({k:'box',t:15.5,d:2.2,x:r2(o.T[0]+i[0]),y:r2(o.T[1]+i[1]),w:6,h:44,rot:I(f)})}
  e.mv('ifritP',17.65,.45,pol(o.fRot,32));
  e.add({k:'o',t:17.7,d:2,x:o.G[0],y:o.G[1],r0:7,r1:20});
  e.add({k:'c',t:17.7,d:2,x:o.U[0],y:o.U[1],r:14});
  for(const f of o.lines2){const i=pol(f,21);e.add({k:'box',t:17.7,d:2,x:r2(o.T[0]+i[0]),y:r2(o.T[1]+i[1]),w:6,h:44,rot:I(f)})}
  for(const f of [0,90]) e.add({k:'box',t:17.7,d:2,x:0,y:0,w:10,h:46,rot:f,share:1});
  tx(e,17.7,2.2,[r2(o.T[0]*.8),r2(o.T[1]*.8)],'看不見',1.05);
  tx(e,17.7,2.2,pol(I(o.a2+180),6),'十字開減傷吃',1.1);
  e.each(c,17.8,1.7);
  cry(e,22.4,R.map(f=>c[f]));
  e.each(Object.fromEntries(Object.entries(c).map(([f,i])=>[f,[r2(i[0]*.64),r2(i[1]*.64)]])),22.7,1.8);
  const A=CARD_NAME[o.card];
  const sel=(id,opts,val,label)=>({id,label,val,options:opts});
  return mk('predation',N.predation,r,e,[
    st(9,'讀條','究極神兵和 3 隻蠻神一起出場連續攻擊。\n先疊好減傷，在中央集合。\n（不閃十字：伊弗利特的十字開減傷硬吃）',[['*','開減傷，在中央集合']]),
    st(5.6,'4 隻登場','背對迦樓羅，看向反方向。\n往沒有泰坦的那個正方位場邊跑。\n經過內圈的場地標點，直線往外。',[['*',`跑到${A}邊場邊（圖中例子）`]]),
    st(3.1,'第 1 波','迦樓羅的圓圈、伊弗利特的衝鋒、\n泰坦的山崩（3 條）。\n山崩往好閃的那邊，貼著預兆邊緣閃。',[['*','貼著預兆邊緣閃山崩']]),
    st(2.9,'第 2 波（不閃十字）','月環、看不見的山崩、\n究極神兵周圍的圓圈（青燐放射）。\n究極神兵太近就往反方向挪一點。\n十字貼著場邊開減傷吃。',[['*','在場邊吃十字（開減傷）']]),
    st(6.3,N.featherRain,'最後來飛翎雨。\n聽到鳴叫再移動。',[['*','聽到鳴叫再移動']])],
    ['迦樓羅 4 種 × 究極神兵與伊弗利特 12 種 × 泰坦 8 種（圖為其中一例）','不管哪種組合，都是「背對迦樓羅，跑到沒有泰坦的正方位」'],
    {opts:[
      sel('g',Object.keys(DIAG).map(k=>[k,DN[k]]),o.g,'迦樓羅'),
      sel('uf',UF.map(k=>{const [x,y]=k.split('-');return [k,`究極 ${DN[x]}・伊弗利特 ${DN[y]}`]}),`${o.u}-${o.f}`,'究極／伊弗利特'),
      sel('t',TPOS.map(k=>[k,`${DN[k[0]]}（${k[1]==='+'?'偏順時針':'偏逆時針'}）`]),o.tc,'泰坦')]});
}

/* ---------------- 追擊之後 ---------------- */
const Zt=[2.2,-2.2], ot=[1,-11.6], oa=[0,-17.6], Kt=[6.6,-15.2], Re=[9.6,-11.6], Sn=[-5.2,-13], sa=[-3.4,-8.4], ia=[6,-6.8];
const da=(a,n)=>Math.round(I(angTo(a,n)));
const PLUMES8=[0,45,90,135,180,225,270,315].map(a=>pol(a,18));
const ROCKS=[[3,-5],[6,0],[3,5],[-3,5],[-6,0],[-3,-5]], ROCK_IDS=ROCKS.map((a,n)=>String(n));
const ft=pol(225,19.27);
const GAP=(()=>{const a=pol(22.5,1),n=pol(112.5,1),e=(d,m)=>[r2(a[0]*d+n[0]*m),r2(a[1]*d+n[1]*m)];
  const o=[['H1',-1.3],['D3',-.65],['MT',0],['D4',.65],['H2',1.3]],r=[['D1',-.5],['ST',0],['D2',.5]];
  return Object.fromEntries([...o.map(([d,m])=>[d,e(10.45,m)]),...r.map(([d,m])=>[d,e(11.15,m)])])})();
const XE={H1:[-1.2,-.45],D1:[-.4,-.45],ST:[.4,-.45],H2:[1.2,-.45],D3:[-1.2,.45],D4:[-.4,.45],D2:[.4,.45],MT:[1.2,.45]};
const pack=(a,list=R)=>Object.fromEntries(list.map(e=>[e,[r2(a[0]+XE[e][0]),r2(a[1]+XE[e][1])]]));
const Mn=[Zt[0],-16.5], bn=[-3.2,-16.5], Q=without(R,'MT'), la=da(ot,pack(oa).ST);
function scAfter(a={},start){
  const e=new TL(), o=ROCK_IDS.includes(a.rk)?Number(a.rk):0, fet=['D1','D2','D3','D4'].includes(a.fet)?a.fet:'D1', d=start||grid([0,-4]);
  e.actor(ULT(0,0,{id:'ultimaA',dir:45})); e.mv('ultimaA',1.6,1.6,Zt);
  const m={...grid([-1.6,-7.4]),MT:[5,-5],D3:pol(181.5,18),D4:pol(178.5,18)}; e.each(m,.4,3.2);
  e.actor(IFR(0,-19.5,{id:'ifritA',dir:180,show:[5.2,18.4]}));
  const c=[180,150,120,90];
  e.cast(9.4,3,N.eruption,'伊弗利特');
  c.forEach((g,k)=>{const M=9.4+k*2;for(const [L,H] of [['D3',1.5],['D4',-1.5]]){const j=pol(g+H,18);e.add({k:'c',t:r2(M),d:3,x:j[0],y:j[1],r:8});if(k<3) e.mv(L,r2(M+.1),1.9,pol(c[k+1]+H,18))}});
  e.mv('D3',15.5,1.9,pol(62,15)).mv('D4',15.5,1.9,pol(64,14));
  e.add({k:'te',a:'ST',b:fet,t:17.4,d:12,col:'fire',solid:1});
  e.mv('D3',17.5,1.8,[.8,-8.6]).mv('D4',17.5,1.8,[2.2,-9.2]);
  for(const g of PLUMES8) e.add({k:'c',t:19.3,d:4,x:g[0],y:g[1],r:8});
  e.each(GAP,19.6,2.4); tx(e,19.6,3.8,[-5.5,-12.5],'擠進炎柱之間',1.1);
  for(let g=0;g<6;g++){const k=(o+g)%6,M=ROCKS[k],L=r2(23.5+g*2);
    e.add({k:'c',t:r2(L-1),d:1,x:M[0],y:M[1],r:4.3});
    e.actor({id:`rock${k}`,kind:'add',col:'earth',r:1.3,x:M[0],y:M[1],show:[L,r2(L+6.6)]});
    e.add({k:'c',t:r2(L+3),d:3.5,x:M[0],y:M[1],r:6.3})}
  e.actor(TIT(ft[0],ft[1],{id:'titanA',dir:30,show:[20.5,39]}));
  e.each(pack(Mn),23.4,1.8); e.turn(25.2,0,.4,'ultimaA'); e.each(pack(bn),25.4,1.3);
  const S=[30,75,345,165,255],A=[52.5,7.5,120,300,210],p=[0,45,315,135,225];
  const slide=(g,k,M,L)=>{const H=pol(k,21);e.add({k:'box',t:M,d:L,x:r2(g[0]+H[0]),y:r2(g[1]+H[1]),w:6,h:44,rot:I(k)})};
  e.cast(24.7,2.2,N.landslide,'泰坦');
  for(const g of S) slide(ft,g,24.7,2.2); for(const g of p) slide(Zt,g,25.3,2.2); for(const g of A) slide(ft,g,27.3,1.6);
  tx(e,27.3,1.8,[-13,-6],'看不見',1.05);
  const i=pack(oa,Q); e.each({...i,MT:Kt},29.5,2.4); e.mv('ultimaA',29.6,2.4,ot).turn(29.6,da(ot,Kt),.5,'ultimaA');
  e.add({k:'rw',t:31.9,d:6.9}); tx(e,31.9,6.9,[0,9.5],'激震（全體攻擊 7 次）');
  e.add({k:'mk',icon:'target',t:34,d:.9,on:'MT'}); e.add({k:'badge',on:'MT',t:34.9,d:11.1,s:'爆',col:'safe'});
  tx(e,36,2.6,[-9,-14],'ST 挑釁（換坦）',1.1); e.turn(36.2,la,.5,'ultimaA');
  for(const [g,k] of [['sisA',-8.5],['sisB',8.5]]){e.actor({id:g,kind:'sister',x:k,y:12,show:[36.9,50.4]});e.add({k:'c',t:36.9,d:3,x:k,y:12,r:8.36})}
  e.cast(38.9,3,N.shriek,'分身'); e.add({k:'rw',t:41,d:.9});
  const v=pack(Sn,Q), _=pack(sa,Q);
  cry(e,42.7,[...Q.map(g=>i[g]),Kt]); e.each(v,42.9,2.5); e.mv('MT',42.9,1.4,Re);
  e.add({k:'c',t:44,d:2,on:'MT',r:4,share:1}); e.cast(44.1,3,N.homing); e.add({k:'c',t:44.1,d:3,on:'MT',r:4,share:1}); tx(e,44.1,3.2,[11.2,-6.6],'MT 無敵',1.1);
  cry(e,46.3,[...Q.map(g=>v[g]),Re]); e.each(_,46.5,1.6); e.mv('MT',46.5,1.4,ia);
  return mk('after','追擊之後',d,e,[
    st(9.4,'集合','MT 把究極神兵往東北拉一步。\nD3、D4 到南邊場邊，其他人在中央稍北。\n北邊出現伊弗利特。',
      [['MT','把王往東北拉一步'],['D3,D4','到南邊場邊'],['*','中央稍北']]),
    st(9.2,'地火噴發 4 連','離伊弗利特最遠的 2 人腳下連續出 4 次圓圈。\n→ D3、D4 沿場邊從東側往北繞著放。\n煉獄之鎖（ST 和一名 DPS）→ 全員集合。',
      [['D3,D4','沿東側場邊往北，放 4 次圓圈'],['*','鎖鏈出現後大家靠在一起']]),
    st(5,'光輝炎柱・爆破岩石','場邊一圈圓圈（光輝炎柱）。\n盡量擠進北和東北兩根炎柱之間，\n躲開落在中央附近的岩石圓圈。',[['*','擠進北和東北炎柱之間']]),
    st(5.8,'雙重山崩','究極神兵和泰坦的山崩。\n炎柱爆完先往北（讓究極神兵面向正北），\n再直角轉往西。',[['*','先往北 → 直角轉西']]),
    st(11,'爆雷・激震','MT 站 3 點那側，其他人在 2 點。\n激震（全體攻擊 7 次）→ 治療持續補。\nMT 一個人接吸附式以太爆雷 → 換坦。',
      [['MT','在 3 點那側接爆雷'],['ST','挑釁換坦'],['*','在 2 點集合']]),
    st(10,'飛翎雨 2 次','全體攻擊（寒風之嘯）。\n飛翎雨在 2 點放一次，再到王的側面放一次。\nMT 開無敵一起吃爆雷和追蹤雷射。',
      [['MT','開無敵一起吃'],['*','2 點放 → 側面放']])],
    [`煉獄之鎖的 DPS（目前：${fet}）和岩石落下的順序每次都不同`,'有些岩石順序不擠也不會被打到，但不要賭'],
    {opts:[{id:'fet',label:'煉獄之鎖 DPS',val:fet,options:['D1','D2','D3','D4'].map(x=>[x,x])},
           {id:'rk',label:'落石順序',val:String(o),options:ROCK_IDS.map(x=>[x,`模式 ${+x+1}`])}]});
}

/* ---------------- 爆擊之究極幻想 ---------------- */
const Be=[0,-11.5], gPos=[0,20.2], q=[3.6,-7.3], pt=[-4,-7.6], Ne=[4,-7.6], ua=[-.4,1.9], En=[-12.2,-6.8], Pe=[-1.2,2];
const Ln={MT:[3.8,-8.2],ST:[2.9,-6.8],D1:[4.6,-6.9]}, Rn={MT:[6.4,-10.4],ST:[6,-11.9],D1:[6.8,-12.4]};
const He=[4,-8], xn=[0,-17.2], Bn=[-8.7,-11.6], ga=[-5.3,-8.9], _n=[2,-16.75], te=[7.8,-13], Nn=[-4.6,-12.2], Pn=[-9.2,-4.9];
const HN={south:[3.5,17.4],along:[6.6,17.2],tether:[.9,11.3],edge:[3,17],end:[.5,12.6]}, ORB_TO={party:ga,mt:te,healer:[0,11.3]};
const TIT_SIDES=['sw','se'], ORB_OPTS=['party','mt','healer'], OTHER={H1:'H2',H2:'H1'};
const withD3=a=>({...pack(a),D3:addv(a,ua)});
const weightAt=(tl,t,p)=>{for(const o of [p,addv(p,ua)]) tl.add({k:'c',t:r2(t),d:3,x:o[0],y:o[1],r:6})};
const searBurst=(tl,on,t)=>tl.add({k:'c',t:r2(t-1.2),d:1.2,on,r:14});
const slideFrom=(tl,from,ang,t,d)=>{const o=pol(ang,21);tl.add({k:'box',t:r2(t),d:r2(d),x:r2(from[0]+o[0]),y:r2(from[1]+o[1]),w:6,h:44,rot:I(ang)})};
function greenOrb(tl,id,t0,t1,p,to){
  tl.actor({id,kind:'add',col:'safe',r:1.1,x:p[0],y:p[1],show:[r2(t0),r2(t1+.05)],n:'綠球'});
  if(to) tl.mv(id,r2(t0+.2),r2(t1-t0-.3),to);
  const c=to||p;
  tl.add({k:'c',ghost:1,t:r2(t0),d:r2(t1-.6-t0),on:id,r:6,col:'safe'});
  tl.add({k:'c',t:r2(t1-.6),d:.6,x:c[0],y:c[1],r:6,share:1});
}
function scAnni(a={},start){
  const r=new TL(), side=TIT_SIDES.includes(a.tit)?a.tit:'sw', orbTo=ORB_OPTS.includes(a.orb)?a.orb:'party';
  const c=OTHER[a.heal]?a.heal:'H1', S=OTHER[c], A=without(R,'MT',c), p=without(R,c), f=side==='se'?1:-1;
  const i=Object.fromEntries(Object.entries(HN).map(([y,v])=>[y,[r2(v[0]*-f)+0,v[1]]]));
  const tPos=pol(side==='se'?135:225,19.5), tDir=side==='se'?315:45, iPos=pol(side==='se'?225:135,19.5), iDir=side==='se'?45:315;
  const M=start||{...pack(sa,Q),MT:ia};
  r.cast(0,3,N.annihilation);
  r.actor(ULT(ot[0],ot[1],{id:'ultimaOld',dir:la,show:[-1,7.4]}));
  r.actor(ULT(Be[0],Be[1],{id:'ultimaN',dir:180,show:[11.6,Z]}));
  r.each(withD3(pt),.6,3);
  r.actor(GAR(gPos[0],gPos[1],{id:'garudaN',dir:0,show:[11.6,Z]}));
  r.actor(IFR(iPos[0],iPos[1],{id:'ifritN',dir:iDir,show:[11.6,29.4]}));
  r.actor(TIT(tPos[0],tPos[1],{id:'titanN',dir:tDir,show:[21.9,32]}));
  r.cast(11.6,2.5,N.weight,'泰坦'); weightAt(r,11.6,pt); r.add({k:'c',t:11.6,d:5,on:'D2',r:4,share:1}); r.add({k:'mk',icon:'stack',t:11.6,d:5,on:'D2'});
  r.each(withD3(Ne),11.7,1.9); weightAt(r,14.6,Ne); r.each(withD3(pt),14.7,1.6);
  r.cast(14.7,3,N.eye,'迦樓羅'); r.add({k:'o',t:14.7,d:3,x:0,y:0,r0:12,r1:25}); weightAt(r,17.7,pt);
  r.each(pack(En,[c,S,'D2','D4']),17.8,1.7); r.each(Ln,17.8,1.5);
  greenOrb(r,'orb1',16.9,19.4,q,null);
  r.each(Rn,19.5,1.1); r.mv('D3',17.8,1.8,Pe);
  r.add({k:'te',a:'garudaN',b:'D3',t:14.7,d:5.1,col:'green'}); r.add({k:'c',t:18.6,d:1.2,on:'D3',r:3});
  r.cast(18.7,2,N.howl,'伊弗利特'); r.add({k:'mk',icon:'target',t:18.7,d:2,on:c}); r.add({k:'badge',on:c,t:20.7,d:Z,s:'灼',col:'fire'});
  for(const y of [26.7,32.7,38.7]) searBurst(r,c,y);
  const L=pack(xn,A);
  r.each(pick(L,S,'D2','D4'),22,2.7); r.each(pick(L,'ST','D1'),22,1.9); r.mv('MT',22,1.4,He);
  greenOrb(r,'orb2',22.6,24.8,q,null); r.mv('MT',24.9,2.1,_n); r.mv(c,22,4.3,i.south);
  r.walk('D3',19.9,7.1,[[6.5,1.8],[12.8,-4.2],[9.8,-12.6],L.D3]);
  r.cast(26,2.9,N.crimson,'伊弗利特'); r.add({k:'box',t:26,d:2.9,x:0,y:0,w:18,h:46,rot:iDir}); r.mv('ifritN',28.85,.45,pol(iDir,32));
  for(const y of [0,90]) r.add({k:'box',t:28.95,d:2.15,x:0,y:0,w:10,h:46,rot:y});
  for(const y of [0,45,-45,135,-135]) slideFrom(r,tPos,tDir+y,27.6,2.2);
  for(const y of [22.5,-22.5,90,-90,180]) slideFrom(r,tPos,tDir+y,29.8,2);
  tx(r,29.8,2,[r2(8.8*f),1.8],'看不見',1.05);
  r.each(pack(Bn,A),29,1.5); r.mv('MT',29,1.4,te); r.mv(c,28.95,1.25,i.along);
  r.cast(31.9,3,N.eye,'迦樓羅'); r.add({k:'o',t:31.9,d:3,x:0,y:0,r0:12,r1:25}); r.each(pack(ga,A),31.9,1.6);
  const H=addv(q,unit(q,ORB_TO[orbTo]),1.6);
  greenOrb(r,'orb3',32.4,33.8,q,H); r.mv('MT',31.85,1.9,addv(H,unit(H,te),.7));
  r.add({k:'te',a:'garudaN',b:'D4',t:32.1,d:1.4,col:'green'}); r.add({k:'te',a:'garudaN',b:c,t:33.5,d:3.7,col:'green'});
  r.mv(c,31.85,2.55,i.tether);
  greenOrb(r,'orb4',35.4,37.1,q,null); r.mv('MT',35.5,1.4,He); r.mv('MT',37.2,1.7,Nn); r.mv(c,34.95,1.65,i.edge);
  r.add({k:'c',t:36,d:1.2,on:c,r:3}); r.cast(36,4,N.tankPurge); r.add({k:'rw',t:37.2,d:2.8});
  r.each(pack(Pn,p),40,1.6); r.mv(c,40,1.3,i.end);
  const init={...M}; for(const x of r.extra) init[x.id]=[x.x,x.y];
  for(const y of [21.9,39.4]) cry(r,y,R.map(k=>posTmp(r,init,k,y)));
  const sideName=side==='se'?'東南':'西南', orbName={party:'6 人',mt:'MT',healer:'灼熱治療'}[orbTo];
  return mk('annihilation',N.annihilation,M,r,[
    st(11.6,'讀條','究極神兵消失，之後出現在北邊。\n全員到 A 點左側集合。\nD3 稍微站南一點（要早點接中高壓的線）。',
      [['MT','到 A 點左側和大家會合'],['D3','站在大家稍南的位置'],['*','到 A 點左側集合']]),
    st(6.1,'大地之重・分攤','腳下連續 3 次圓圈（大地之重）。\n全員一起往右 → 往左（回原位）→ 散開閃。\n烈焰碎擊（分攤）落在原位，外圈月環在內側閃。',
      [['D3','維持稍南，跟著一起閃'],['*','全員一起往右 → 往左（回原位）']]),
    st(4.2,'散開・綠球 1','究極神兵東南方出現綠球（以太爆雷），碰到會爆炸 → 只讓指定的人去吃。\nMT・ST・D1 往東，3 人一起吃第 1 顆。\nD3 在南邊接中高壓，其他人在西邊集合。',
      [['MT,ST,D1','往東 → 3 人吃第 1 顆'],['D3','在南邊接中高壓的線'],['H1,H2','在西邊補全團 → 看誰中灼熱'],['*','在西邊集合']]),
    st(4.1,'飛翎雨・綠球 2','聽到鳴叫（飛翎雨）就往 2 點走。\nMT 回到第 1 顆的位置，一個人吃第 2 顆。\n中灼熱的治療到南邊場邊，D3 從東側大繞一圈會合。',
      [['MT','鳴叫時回第 1 顆的位置吃第 2 顆'],[c,'中灼熱後到南邊場邊'],['D3','從東側大繞到 2 點'],['*','鳴叫時到 2 點']]),
    st(6.1,'衝鋒・十字・山崩','南邊有伊弗利特和泰坦（左右每次不同）。\n看到衝鋒就往西（十字要在究極神兵判定圈外）。\n看不見的山崩也要閃大一點，灼熱治療往伊弗利特那側。',
      [['MT','衝鋒時往東（離王遠一點）'],[c,'沿著山崩往伊弗利特那側'],['*','衝鋒時往西（判定圈外）']]),
    st(3.9,'綠球 3・颱風眼','外圈月環（颱風眼）。\n站在究極神兵判定圈和月環內緣交會的地方。\n第 3 顆會朝某人飄過去 → MT 趕快去吃。灼熱治療偏南接中高壓。',
      [['MT','看不見的山崩後去吃第 3 顆'],[c,'偏南接中高壓的線'],['*','到判定圈和月環內緣交會處']]),
    st(7.6,'綠球 4・魔導核爆','MT 吃完第 4 顆馬上往北。\n灼熱治療到場邊吃中高壓。\n全體攻擊（魔導核爆）同時來飛翎雨，讀條一結束馬上移動。',
      [['MT','吃完第 4 顆馬上往北'],[c,'場邊吃中高壓 → 閃飛翎雨'],['*','讀條結束馬上移動閃開']])],
    [`伊弗利特和泰坦的左右每次不同（目前：泰坦在${sideName}），灼熱治療一律往伊弗利特那側`,`第 3 顆綠球會飄向 6 人、MT 或灼熱治療其中之一（目前：${orbName}）`,`中灼熱的治療（目前：${c}），不管哪種情況 MT 和其他人的動作都一樣`],
    {opts:[{id:'tit',label:'泰坦位置',val:side,options:[['sw','西南'],['se','東南']]},
           {id:'orb',label:'第 3 顆飄向',val:orbTo,options:[['party','6 人'],['mt','MT'],['healer','灼熱治療']]},
           {id:'heal',label:'灼熱治療',val:c,options:[['H1','H1'],['H2','H2']]}]});
}

/* ---------------- 爆擊之後 ---------------- */
const ATK=4.7, qt=[0,-8.6], Ge=[6.4,-3.6], Dt=without(R,'MT');
const EIGHT=[22.5,67.5,112.5,157.5,202.5,247.5,292.5,337.5].map(a=>pol(a,9));
const EDGE7=[[-17,-1.2],[-17,-.4],[-17,.4],[-17,1.2],[-17.9,-.8],[-17.9,0],[-17.9,.8]];
const homing=(tl,t)=>{tl.cast(r2(t),3,N.homing);tl.add({k:'c',t:r2(t),d:3,on:'ST',r:4,share:1})};
const vulcan=(tl,t)=>{tl.add({k:'c',t:r2(t),d:1.1,x:0,y:0,r:21,share:1});tx(tl,t,2.4,[0,9],'防擊退')};
const diffr=(tl,t)=>tl.add({k:'v',t:r2(t),d:1.2,x:0,y:0,to:'MT',arc:90,r:18});
function scAnniAfter(a={},start){
  const b=ATK, r=new TL(), d=OTHER[a.heal]?a.heal:'H1', m=without(R,d);
  const c=start||{...gridOf([-9.2,-4.9],m),[d]:[.5,12.6]}, S=grid([-.4,-7.8]);
  r.mv(d,.1,1,[0,12]); r.add({k:'c',t:0,d:1.1,on:d,r:14}); tx(r,0,1.6,[0,17.2],'灼熱（最後一次）',1.1);
  r.actor(ULT(0,0,{id:'ultimaC',dir:0,show:[b,Z]}));
  r.each(S,1.6,2.6); r.cast(b+.4,3,N.eye,'迦樓羅'); donut(r,b+.4);
  r.mv('ST',r2(b+3.6),1.4,Ge); homing(r,b+4.1); tx(r,b+4.1,3.2,[10.5,-7.4],'ST 無敵',1.1); r.mv('ST',r2(b+7.4),1.2,S.ST);
  const A=gridOf([-6.5,-2.5],Dt); r.each(A,r2(b+10.2),1.8);
  r.cast(r2(b+12.2),3,N.eye,'迦樓羅'); donut(r,b+12.2);
  r.cast(r2(b+14.1),4,N.plume,'伊弗利特');
  for(const f of EIGHT) r.add({k:'c',t:r2(b+14.1),d:4,x:f[0],y:f[1],r:8});
  r.mv('MT',r2(b+15.3),2.3,[0,-17.4]); r.each(zip(Dt,EDGE7),r2(b+15.3),2.5);
  diffr(r,b+19.2); tx(r,b+19.2,2,[0,-12.6],'不要從正北往西偏',1.1);
  const p=gridOf([-6.5,-1],Dt); r.each(p,r2(b+20.7),2); r.mv('MT',r2(b+20.7),2,qt);
  vulcan(r,b+23.4); r.cast(r2(b+23.5),3,N.eye,'迦樓羅'); donut(r,b+23.5);
  return mk('anni-after','爆擊之後',c,r,[
    st(b+4.2,'灼熱・颱風眼','灼熱再爆一次（南邊）→ 其他人靠北。\n究極神兵回到中央（MT 拉回仇恨）。\n外圈月環 → 進內側。',[[d,'待在南邊放灼熱'],['MT','拉回仇恨'],['*','進內側，靠北']]),
    st(8,N.homing,'二仇吃圓圈（追蹤雷射）。\nST 開無敵一個人吃（2 分鐘減傷留著）。\n→ 之後血量低於 50% 就會進入亂擊。',[['ST','開無敵一個人吃'],['*','離 ST 遠一點']]),
    st(6.8,N.plume,'月環 → 進內側閃。\n靠中央出現圓圈（光輝炎柱）→ 往場邊。\nMT 去正北，其他人去西邊（擴散雷射範圍外）。',[['MT','到正北場邊'],['*','到西邊場邊（不要太偏北）']]),
    st(3.5,N.diffractive,'MT 正面扇形（擴散雷射，無讀條）。\n範圍很寬，MT 待在正北不要往西偏。',[['MT','在正北吃'],['*','待在扇形外']]),
    st(5,N.vulcan,'究極神兵擊退（火神爆裂）\n→ 全員開防擊退（也上盾）。\n緊接著月環 → 進內側。',[['*','開防擊退']])],
    [`中灼熱的治療＝爆擊時被上灼熱的人（目前：${d}）`],
    {opts:[{id:'heal',label:'灼熱治療',val:d,options:[['H1','H1'],['H2','H2']]}]});
}
function scAnniLate(start){
  const e=new TL(), o=gridOf([-6.5,1],Dt), r=start||{...o,MT:qt};
  e.actor(ULT(0,0,{id:'ultimaD',dir:0}));
  e.each({...o,MT:qt},0,.3); e.mv('ST',.3,1.4,Ge); homing(e,0); e.mv('ST',3.3,1.4,o.ST);
  vulcan(e,6); e.cast(6.3,3,N.eye,'迦樓羅'); donut(e,6.3); diffr(e,12.6);
  return mk('anni-late','3:11 之後（通常不會到）',r,e,[
    st(4.8,N.homing+'（第 2 次）','通常打不到這裡（會先進入亂擊）。\n二仇吃圓圈 → ST 一個人吃。',[['ST','一個人吃'],['*','離 ST 遠一點']]),
    st(5.2,N.vulcan+'（第 2 次）','開防擊退。\n緊接著月環 → 進內側。',[['*','開防擊退']]),
    st(5,N.diffractive+'（第 2 次）','MT 正面扇形 → MT 在北，其他人在西。',[['MT','在北邊吃'],['*','待在扇形外']])]);
}

/* ---------------- 亂擊之究極幻想 ---------------- */
const E4={ultima:pol(45,21),garuda:pol(315,21),titan:pol(225,21),ifrit:pol(135,21)};
const LASER_O=[13.7,-13.7], LASER_DIR={s:180,c:225,w:270}, LASER_DEF=['s','c','c'], LASER_NAME={s:'南',c:'中央',w:'西'};
const SIS=[pol(315,10),pol(135,10)];
const SUP_INIT={MT:[0,-5.2],ST:[2.6,4.6],D1:[-2.6,4.6],D2:[0,4.6],H1:[-1.3,6.9],H2:[1.3,6.9],D3:[-2.6,9.2],D4:[2.6,9.2]};
const GS={D1:pol(330,2.3),D2:pol(30,2.3),H2:pol(90,2.3),D4:pol(150,2.3),D3:pol(210,2.3),H1:pol(270,2.3)};
const ue=[-3.6,-3.6], Ct=[4.6,3.6], ge=[0,-8.8], fe=[-8.3,-7.6], O=[-8.8,-2.6], pe=[-11,6], Ft=[-11.6,-8.4], Ia=[-12.9,-9.6], Wa=[-13.8,-12.6], Ua=[-3,2.2];
const NT=['H1','H2','D1','D2','D3','D4'];
function deal(x){const n=((Number(x)||0)%6+6)%6,e=NT.map((o,r)=>NT[(r+n)%6]);return {erupt:e.slice(0,3),song:e.slice(3,5),pillar:e[5],gaol:e[2]}}
const CRUSH=['D2','H1','D3','MT','H2','D1','D4'], ERUPT_T=[14.7,16.7,18.7,20.6], PILLAR_T=[23.1,24.1,25.1,26.1,27.1,28.1];
function scSuppression(a={}){
  const n=new TL(), e=deal(a.deal), o=e.gaol, r=e.pillar, d=CRUSH.includes(a.crush)?a.crush:CRUSH[0];
  const m=[a.l1,a.l2,a.l3].map((h,D)=>LASER_DIR[h]!=null?h:LASER_DEF[D]);
  const c=without(NT,o), S=without(R,'ST'), A=around(O,d,without(S,d));
  const p=angTo(E4.titan,O), f=dist(O,E4.titan), i=at(E4.titan,p-22.5,f);
  const v=shift(A,[i[0]-O[0],i[1]-O[1]]), _=shift(A,[pe[0]-O[0],pe[1]-O[1]]);
  n.cast(0,3,N.suppression);
  n.actor(ULT(0,0,{id:'ultimaC',show:[-1,7.4]}));
  n.actor(ULT(E4.ultima[0],E4.ultima[1],{dir:225,show:[7.4,Z]}));
  n.actor(GAR(E4.garuda[0],E4.garuda[1],{dir:135,show:[7.4,Z]}));
  n.actor(TIT(E4.titan[0],E4.titan[1],{dir:45,show:[7.4,Z]}));
  n.actor(IFR(E4.ifrit[0],E4.ifrit[1],{dir:315,show:[7.4,Z]}));
  SIS.forEach((h,D)=>n.actor({id:`sis${D}`,kind:'sister',x:h[0],y:h[1],show:[7.4,24.3]}));
  for(let h=0;h<4;h++){const a0=45+90*h,D=pol(a0,17);
    n.actor({id:`razor${h}`,kind:'add',col:'dps',x:D[0],y:D[1],r:1.2,show:[15.1,35.3]});
    n.walk(`razor${h}`,15.2,19.9,Array.from({length:9},(_,k)=>pol(a0+10*(k+1),17)))}
  n.walk('MT',4,3,[[5,-2],Ct]); n.walk('ST',4,3.3,[[-4.6,1.8],ue]); n.each(GS,7.6,2.8);
  lb(n,'MT',11.9); lb(n,'MT',18.9); tx(n,12.9,15,[0,21.3],'坦克 LB3 生效中',1.1);
  n.cast(11.7,3,N.eruption,'伊弗利特');
  ERUPT_T.forEach((h,D)=>{for(const w of e.erupt) if(D<2||w!==o) n.add({k:'c',t:r2(h-3),d:3,x:GS[w][0],y:GS[w][1],r:8,share:1})});
  txOn(n,13.7,12.7,o,-4,'石牢');
  n.actor({id:'gaol',kind:'add',col:'earth',x:GS[o][0],y:GS[o][1],r:2.1,show:[18.5,26.4],n:'石牢',inside:1});
  n.add({k:'ring',t:26.4,d:.5,x:GS[o][0],y:GS[o][1],r0:1,r1:4.5,col:'earth'});
  for(const h of e.song) n.add({k:'mk',icon:'target',t:12.7,d:5.1,on:h});
  e.song.forEach((h,D)=>n.add({k:'v',t:15.6,d:2.2,x:SIS[D][0],y:SIS[D][1],to:h,arc:90,r:24,share:1}));
  e.song.forEach((h,D)=>{const w=GS[h];n.actor({id:`whirl${D}`,kind:'add',col:'wind',hollow:1,x:w[0],y:w[1],r:2.2,show:[17.9,24.3]});n.add({k:'c',t:20.8,d:3.2,x:w[0],y:w[1],r:8,share:1})});
  n.cast(17.8,2,N.pillar); n.cast(18.2,1.8,N.song,'迦樓羅');
  n.add({k:'v',t:18.2,d:1.8,x:E4.garuda[0],y:E4.garuda[1],dir:135,arc:150,r:21.7,share:1});
  n.cast(20.8,3.2,N.whirl,'迦樓羅');
  const g={...GS,ST:ue,MT:Ct};
  cry(n,20,R.map(h=>g[h]),{gd:1.4,share:1});
  const k=pick(A,...c), M=shift(k,[ge[0]-O[0],ge[1]-O[1]]), L=shift(k,[fe[0]-O[0],fe[1]-O[1]]);
  n.each(M,20.05,1.95);
  cry(n,22,R.map(h=>M[h]||g[h]),{gd:1.4,share:1});
  for(const h of c) n.walk(h,22.05,2.55,[L[h],A[h]]);
  n.walk('MT',22.8,2.6,[Ua]).mv('MT',26,1.8,A.MT); n.mv('ST',26.5,1.8,Ft); n.mv(o,26.45,2.2,A[o]);
  const lasers=[21.8,26,30.1];
  lasers.forEach((h,D)=>{n.cast(h,3,N.laser);n.add({...beam(LASER_O,LASER_DIR[m[D]],46,8),t:h,d:3,...(D===0?{share:1}:{})})});
  n.cast(30.1,2.2,N.landslide,'泰坦');
  for(const h of [0,45,-45]) n.add({...beam(E4.titan,p+h,44,6),t:30.1,d:2.2});
  for(const h of [22.5,-22.5,90]) n.add({...beam(E4.titan,p+h,44,6),t:34,d:.3});
  n.each(v,30.5,1.5).each(A,32.4,1.5);
  n.add({k:'te',a:'garuda',b:'ST',t:30.3,d:4.8,col:'green'});
  n.mv('ST',30.6,1,Ia).mv('ST',32.4,.6,Ft);
  n.add({k:'c',t:34.5,d:.6,on:'ST',r:3}); n.add({k:'ring',t:35.1,d:.8,on:'ST',r0:3,r1:20});
  n.add({k:'c',t:31.1,d:4.9,on:d,r:4,share:1}); n.add({k:'mk',icon:'stack',t:31.1,d:4.9,on:d});
  cry(n,38.4,R.map(h=>h==='ST'?Ft:A[h]),{gd:1.4});
  n.each(_,38.45,1.95).mv('ST',38.45,1.6,Wa);
  n.cast(37.2,4,N.tankPurge); n.add({k:'rw',t:39.2,d:2});
  const init={...SUP_INIT}; for(const x of n.extra) init[x.id]=[x.x,x.y];
  for(const h of PILLAR_T){const D=posTmp(n,init,r,h-1);n.add({k:'c',t:r2(h-1),d:1,x:r2(D[0]),y:r2(D[1]),r:3,share:1})}
  const j=without(S,d).length;
  return mk('suppression',N.suppression,SUP_INIT,n,[
    st(11.5,'四角登場','究極神兵和 3 隻蠻神出現在四個角落外側。\n剃刀羽毛沿著外圈繞。\nST 在 A 和 D 之間、MT 在 B 和 C 之間，其他人到中央集合。',
      [['MT','到 B 和 C 之間（偏外）'],['ST','到 A 和 D 之間（偏中央）'],['*','到中央集合']]),
    st(8.4,'坦克 LB3','第一次地火噴發出預兆時，MT 放坦克 LB3。\n效果剩 2 秒時再放一次。\n地火噴發和寒風之歌都在中央吃，治療詠唱中用沉穩詠唱持續補，減傷至少 3 個。',
      [[o,'被關進石牢（第 2 次 LB 罩不到你）'],['MT','預兆出現放坦克 LB3，剩 2 秒再放'],['H1,H2','開沉穩詠唱持續補'],['*','在中央全部吃下（開減傷）']]),
    st(8.5,'A → D 點','聽到飛翎雨的鳴叫就往 A 走，\n接著逆時針繞到 D。\n有 1 人被關石牢 → ST 打破（大家一起打）。龍捲和光柱可以直接吃。',
      [[o,'石牢破了就往 D 走'],['MT','一邊打石牢一邊往 D'],['ST','打破石牢後到 D 點稍北'],['*','鳴叫時 A → D（順便打石牢）']]),
    st(6.4,'雷射・山崩','第 2 次雷射在 LB 結束後 → 要閃。\n在 D 點引導山崩，往西閃（第 3 次雷射同時來，靠中央那側危險）。\n接著沒有預兆的第 2 波 → 馬上回 D。',
      [['ST','接西北的線（中高壓），馬上回來'],['*','在 D 引導 → 往西閃 → 馬上回來']]),
    st(7.4,'中高壓・烈焰碎擊','ST 在稍北的位置吃西北來的線（中高壓）。\n烈焰碎擊（分攤）由 ST 以外的 7 人吃。\n聽到鳴叫（飛翎雨）再移動，魔導核爆（全體攻擊）→ 馬上補血。',
      [['ST','在稍北吃中高壓'],['*',`分攤（${j+1} 人）→ 鳴叫時往西南`]])],
    [`魔科學雷射的方向（西・中央・南）3 次都是隨機（目前：${m.map(x=>LASER_NAME[x]).join('・')}）`,
     `地火噴發 3 人・寒風之歌 2 人・光柱 1 人的分配（目前：噴發 ${e.erupt.join('・')}、石牢 ${o}、寒風之歌 ${e.song.join('・')}、光柱 ${r}）`,
     `烈焰碎擊的對象（目前：${d}）`],
    {opts:[
      {id:'l1',label:'雷射 1',val:m[0],options:['s','c','w'].map(x=>[x,LASER_NAME[x]])},
      {id:'l2',label:'雷射 2',val:m[1],options:['c','s','w'].map(x=>[x,LASER_NAME[x]])},
      {id:'l3',label:'雷射 3',val:m[2],options:['c','w','s'].map(x=>[x,LASER_NAME[x]])},
      {id:'deal',label:'點名分配',val:String(((Number(a.deal)||0)%6+6)%6),options:['0','1','2','3','4','5'].map(x=>{const z=deal(x);return [x,`噴發 ${z.erupt.join('・')}／光柱 ${z.pillar}`]})},
      {id:'crush',label:'烈焰碎擊',val:d,options:CRUSH.map(x=>[x,x])}]});
}

/* ---------------- 究極・紫球 ---------------- */
const ET=11.6, ZB=20.7, JA=.9;
const PAIRS=[{id:'ne',deg:45,half:2.4,pop:24.5},{id:'se',deg:135,half:2.4,pop:24.5},{id:'sw',deg:225,half:2.4,pop:24.5},{id:'nw',deg:315,half:5.6,pop:32.3}];
const TE={MT:pol(45,4.6),ST:pol(135,4.6),...zip(NT,ringPts(pol(225,6.4),6,2.2))};
const VA={MT:pol(45,ET+1.2),ST:pol(135,ET+1.2),...zip(NT,ringPts(pol(225,ET+2.6),6,2.1))};
function scUltima(start){
  const n=new TL();
  n.actor(ULT(E4.ultima[0],E4.ultima[1],{id:'ultimaOld',dir:225,show:[-1,1]}));
  n.actor(ULT(0,0,{dir:180,show:[5.5,Z]}));
  n.each(TE,1.2,4.2); n.cast(5.5,5,N.ultima); n.add({k:'rw',t:8.5,d:2}); lb(n,'ST',9);
  n.cast(16.7,4,N.boom); tx(n,16.9,3.6,[0,-9.5],'護盾擋不住擊退');
  n.add({k:'ring',t:ZB,d:.6,x:0,y:0,r0:3,r1:15});
  for(const e of R){const o=TE[e],rr=Math.hypot(o[0],o[1]);n.mv(e,ZB,.7,[r2(o[0]+10*o[0]/rr),r2(o[1]+10*o[1]/rr)])}
  for(const e of PAIRS){const o=pol(e.deg,ET),ids=[`${e.id}1`,`${e.id}2`];
    [1,-1].forEach((dd,m)=>{const c=at(o,e.deg+90,dd*e.half),S=at(o,e.deg+90,dd*JA);
      n.actor({id:ids[m],kind:'add',col:'purple',x:c[0],y:c[1],r:1,show:[ZB,r2(e.pop+.2)]});n.mv(ids[m],ZB,r2(e.pop-ZB),S)});
    n.add({k:'te',a:ids[0],b:ids[1],t:ZB,d:r2(e.pop-ZB),col:'purple',solid:1});
    n.add({k:'c',t:r2(e.pop-3),d:3,on:ids[0],r:8,share:1})}
  n.each(VA,21.6,1.6); lb(n,'ST',22.6,'坦克 LB1'); n.mv('MT',24.7,3.3,pol(315,ET+1.2));
  return mk('ultima',N.ultima+'・紫球',start,n,[
    st(12,N.ultima,'魔導核爆之後馬上把全員血量補滿。\n究極（全體攻擊）→ ST 放坦克 LB3，MT 上雪仇。\n吃完立刻補血。',
      [['ST','用坦克 LB3 吃'],['MT','上雪仇'],['H1,H2','馬上把全員補滿'],['*','站究極神兵西南側']]),
    st(10,N.boom,'究極神兵擊退（以太波動），有護盾也會被擊飛。\n站在自己負責的方向，讓自己被吹到紫球那裡。\nMT＝東北、ST＝東南、其他 6 人＝西南。',
      [['MT','站究極神兵東北側'],['ST','站究極神兵東南側'],['*','站究極神兵西南側']]),
    st(11.5,'紫球','4 組用線連起來的紫球（兩顆碰在一起就全滅）。\n站在兩顆中間吃（每顆都是分攤）。\nMT＝A 和 B 之間 → A 和 D 之間（2 組），ST＝B 和 C 之間，其他 6 人＝C 和 D 之間。',
      [['MT','A 和 B 之間 → A 和 D 之間'],['ST','坦克 LB1，一個人吃 B 和 C 之間'],['H1,H2','在 C 和 D 之間吃，再狂補 MT'],['*','6 人一起吃 C 和 D 之間']])],
    ['每組紫球一開始的距離，取決於爆擊時綠球怎麼吃（圖為 3 人・1 人・1 人・1 人，只有西北那組比較遠）','究極神兵的位置（圖中在中央）和被吹到的位置都是示意']);
}

/* ---------------- 蠻神召喚 ---------------- */
const RT=[10,30.1,50.2];
const ORDERS={igt:['ifrit','garuda','titan'],git:['garuda','ifrit','titan'],tig:['titan','ifrit','garuda']};
const VIS={a:['D2','H1','MT'],b:['ST','D3','H2'],c:['D4','D1','ST'],d:['H2','MT','D1']};
const DUR={garuda:8.4,ifrit:8.5,titan:8.8};
const PNAME={ifrit:'伊弗利特',garuda:'迦樓羅',titan:'泰坦'}, PCOL={ifrit:'var(--ifrit)',garuda:'var(--boss)',titan:'var(--titan)'};
const X2=[0,-16.4], vt=pol(45,17), De=[0,-12.7], Me=[0,-4], be=[0,-11.6], JA2=10, QA=6.5;
const clump=a=>({MT:a,...zip(['ST','D2','H2','D4','D3','H1','D1'],ringPts(a,7,1.95))});
const away=a=>at(a,angTo(a,a===vt?X2:vt),9);
function primalStep(a,n,before,next){
  const name=`第 ${n+1} 隻：${PNAME[a]}`;
  if(a==='ifrit'){
    const m=next==='garuda'?'地獄之火炎 → 先回 2，再到 A 北側':next==='titan'?'地獄之火炎 → 留在 3 接大地之重':'地獄之火炎（全體攻擊）';
    return {n:name,cap:`伊弗利特：在 2 點引導地火噴發。\n十字衝鋒（很寬）→ 衝刺跑到 3。\n在 3 點吃吸附式爆雷的分攤。\n${m}`,
      who:[['*',next==='garuda'?'2 → 3（衝刺）→ 2':'2 → 3（衝刺）']]};
  }
  if(a==='garuda') return {n:name,cap:'迦樓羅：在 A 北側閃邪輪旋風（圓圈）。\n圓圈結束後進 A（在月環內側吃爆雷分攤）。\n大氣爆發（全體攻擊）。\n聽到鳴叫（飛翎雨）再去 2。',who:[['*','A 北側 → A → 鳴叫後到 2']]};
  const d=before===vt;
  return {n:name,cap:`泰坦：大地之重 3 次 → 大地之怒。\n${d?'重壓依序放在 3 → 2 和 3 之間 → 3':'重壓依序放在 2 → 2 和 3 之間 → 2'}。\n第 3 次放完吃爆雷分攤 → 走到 2 和 3 之間。\n${next?'全體攻擊後一定要回 2':'大地之怒（全體攻擊）→ 迅速魔補血'}`,
    who:[['*',d?'3 → 中間 → 3 → 中間':'2 → 中間 → 2 → 中間']]};
}
function scRoulette(start,a={}){
  const e=new TL(), ordKey=ORDERS[a.order]?a.order:'igt', visKey=VIS[a.vis]?a.vis:'a', o=ORDERS[ordKey], r=VIS[visKey];
  let d=null, m=be;
  const go=(p,f,i)=>{e.each(clump(i),r2(p),r2(f));d=i;const v=i[0]-m[0],_=i[1]-m[1],g=Math.hypot(v,_);
    if(g>JA2){const k=(g-QA)/g;m=[r2(m[0]+v*k),r2(m[1]+_*k)];e.mv('ultima',r2(p+.4),r2(f),m)}
    e.turn(r2(p+.4+f),Math.round(I(angTo(m,i))*100)/100,.3,'ultima')};
  const S=[];
  e.actor(ULT(0,0,{dir:180})); e.mv('ultima',.4,2.8,be).turn(3.2,0,.3,'ultima'); e.each(clump(X2),0,4); d=X2;
  r.forEach((p,f)=>e.add({k:'badge',on:p,t:6,d:r2(RT[f]+DUR[o[f]]-6),s:String(f+1),col:'purple'}));
  o.forEach((p,f)=>{
    const i=RT[f], v=o[f+1]; S.push(d);
    e.cast(r2(i-2),2,N.roulette); e.add({k:'orb',on:'ultima',t:r2(i-2),d:2.2,r:4.6,size:1.2,col:PCOL[p],s:PNAME[p]});
    const _=i+DUR[p]; e.add({k:'c',t:r2(_-3),d:3,on:r[f],r:4,share:1});
    if(p==='ifrit'){
      e.actor(IFR(0,0,{dir:180,r:2.2,show:[r2(i+.3),r2(i+16)]}));
      e.actor(IFR(0,19.5,{id:'cloneS',n:'分身',r:2.2,dir:0,show:[r2(i+3.9),r2(i+7.7)]}));
      e.actor(IFR(19.5,0,{id:'cloneE',n:'分身',r:2.2,dir:270,show:[r2(i+3.9),r2(i+7.7)]}));
      e.cast(r2(i+4.3),2.5,N.eruption,'伊弗利特'); e.add({k:'c',t:r2(i+4.3),d:2.9,x:d[0],y:d[1],r:8});
      e.cast(r2(i+4.2),3,N.crimson,'伊弗利特'); e.add({k:'box',t:r2(i+4.2),d:3,x:0,y:0,w:18,h:46,rot:0}).add({k:'box',t:r2(i+4.2),d:3,x:0,y:0,w:18,h:46,rot:90});
      e.mv('cloneS',r2(i+7.15),.45,[0,-32]).mv('cloneE',r2(i+7.15),.45,[-32,0]);
      go(i+4.4,2.4,vt); e.cast(r2(i+12.2),3,N.hellfire,'伊弗利特'); e.add({k:'rw',t:r2(i+13.2),d:2});
      if(v==='garuda') go(i+16,2.6,X2);
    } else if(p==='garuda'){
      e.actor(GAR(0,0,{dir:0,r:2,show:[r2(i+.3),r2(i+22)]}));
      if(d!==De) go(i+.8,1.6,De);
      e.cast(r2(i+4.3),3,N.wheel,'迦樓羅'); e.add({k:'c',t:r2(i+4.3),d:2.9,x:0,y:0,r:8.7});
      e.add({k:'o',t:r2(i+7.2),d:2.1,x:0,y:0,r0:7,r1:20}); go(i+7.3,1.6,Me);
      e.cast(r2(i+11.1),3,N.aerial,'迦樓羅'); e.add({k:'rw',t:r2(i+12.1),d:2});
      const g=clump(Me); cry(e,i+19.3,R.map(k=>g[k])); go(i+19.4,2.3,X2);
    } else {
      const g=d,k=away(g);
      e.cast(r2(i+2.2),2.9,N.weight,'泰坦'); e.add({k:'c',t:r2(i+2.2),d:2.9,x:g[0],y:g[1],r:6});
      go(i+2.4,2.5,k); e.add({k:'c',t:r2(i+5.1),d:3,x:k[0],y:k[1],r:6});
      go(i+5.2,2.7,g); e.add({k:'c',t:r2(i+8.1),d:3,x:g[0],y:g[1],r:6});
      go(i+8.9,2,k);
      e.actor(TIT(0,0,{dir:0,r:2.2,show:[r2(i+4.6),r2(i+15)]}));
      e.cast(r2(i+11.2),3,N.fury,'泰坦'); e.add({k:'rw',t:r2(i+12.2),d:2});
      if(v) go(i+14.6,2,X2);
    }
  });
  const ORD_LABEL=k=>ORDERS[k].map(x=>PNAME[x]).join(' → ');
  return mk('roulette',N.roulette,start,e,[
    st(7.6,'吸附式爆雷','3 人身上有吸附式爆雷（不管誰中，動作都一樣）。\n蠻神一次出 1 隻，共 3 次（順序有 3 種）。\n只用到 A・2・3 三個標點，全員先到 2 點集合。',
      [['MT','把究極神兵拉到 A 和 2 之間，再到 2'],['*','到 2 點集合']]),
    {d:20.1,...primalStep(o[0],0,S[0],o[1])},{d:20.1,...primalStep(o[1],1,S[1],o[2])},{d:24.8,...primalStep(o[2],2,S[2],null)}],
    [`蠻神出現的順序（3 種，目前：${ORD_LABEL(ordKey)}）`,`中吸附式爆雷的 3 人（目前依引爆順序：${r.join('・')}），不管順序如何，引爆時間都一樣`,'究極神兵的位置（A 和 2 之間，之後跟著 MT 移動）和伊弗利特分身的位置（南、東）是示意'],
    {opts:[{id:'order',label:'蠻神順序',val:ordKey,options:Object.keys(ORDERS).map(k=>[k,ORD_LABEL(k)])},
           {id:'vis',label:'爆雷對象',val:visKey,options:Object.keys(VIS).map(k=>[k,VIS[k].join('→')])}]});
}

/* ---------------- 狂暴 ---------------- */
function scEnrage(start,o){
  const e=new TL();
  e.actor(ULT(o.at[0],o.at[1],{id:'ultimaOld',dir:o.dir,show:[-1,1.4]}));
  e.actor(ULT(0,0,{dir:180,show:[5.7,Z]}));
  tx(e,2,3.4,[0,9],'DPS 的 LB3',1.2); e.add({k:'ring',t:2.4,d:.8,on:'D4',r0:1.5,r1:19});
  tx(e,5.7,3.3,[0,-6],'究極以太 100',1.2); e.cast(7,2.5,N.siege); e.add({k:'rw',t:7.5,d:2});
  tx(e,9.6,1.4,[0,-9.5],'全滅',1.6);
  return mk('enrage','狂暴',start,e,[
    st(7,'時間到','究極以太累積到 100 就是時間到。\nDPS 在這之前把極限技放掉。\n（到這裡還沒打倒就全滅）',[['D1,D2,D3,D4','放極限技'],['*','（有打倒的話不會走到這裡）']]),
    st(4,'全滅','要塞圍攻 → 究極・薩比克（全滅）',[])]);
}

/* ---------------- build ---------------- */
function build(opts={}){
  const g=id=>opts[PFX+id]||{};
  const SC={};
  SC.waymarks=scWaymarks();
  SC.intermission=scInter();
  const open=scOpening(); SC.opening=open;
  const predDef=scPredation({},endPos(open)); SC.predation=scPredation(g('predation'),endPos(open));
  const afterDef=scAfter({},endPos(predDef)); SC.after=scAfter(g('after'),endPos(predDef));
  const Wt=endPos(afterDef);
  SC.annihilation=scAnni(g('annihilation'),Wt);
  const aa=g('anni-after');
  const anniForAfter=scAnni({...g('annihilation'),heal:aa.heal||g('annihilation').heal},Wt);
  SC.anniAfter=scAnniAfter(aa,endPos(anniForAfter));
  const anniAfterDef=scAnniAfter({},endPos(scAnni({},Wt)));
  SC.anniLate=scAnniLate(endPos(anniAfterDef));
  const supDef=scSuppression({}); SC.suppression=scSuppression(g('suppression'));
  const ult=scUltima(endPos(supDef)); SC.ultima=ult;
  const rouDef=scRoulette(endPos(ult),{}); SC.roulette=scRoulette(endPos(ult),g('roulette'));
  SC.enrage=scEnrage(endPos(rouDef),{at:posAt(rouDef,'ultima',INF),dir:dirAt(rouDef,'ultima',INF)});
  const out={}; for(const k in SC) out[SC[k].id]=SC[k];
  return out;
}

/* ---------------- 時間軸 ---------------- */
const P2=192;
const RAW=[
 ['waymarks',null,'場地標點','waymarks',0],
 ['freefire',null,'誘爆 → 4 次極限技','intermission',0,{note:'在中央吃距離衰減 → 依序放法系（D4）、治療（H2）、近戰（D1）、坦克的 LB3'}],
 ['tank-purge',4,N.tankPurge,'opening',0,{tag:'raid'}],
 ['viscous-aetheroplasm',6.3,N.viscous,'opening',1,{tag:'tank'}],
 ['homing-lasers',12.4,N.homing,'opening',1,{tag:'tank'}],
 ['viscous-aetheroplasm-2',17.4,'吸附式爆雷引爆','opening',2],
 ['ultimate-predation',23.5,N.predation,'predation',0],
 ['wicked-wheel',38.2,'邪輪旋風・深紅旋風・山崩','predation',2],
 ['wicked-tornado',40.2,'邪輪龍捲・十字・山崩・青燐放射','predation',3],
 ['feather-rain',45.4,N.featherRain,'predation',4],
 ['eruption',59.8,'地火噴發（4 連・1:00〜1:06）','after',1],
 ['infernal-fetters',64.8,N.fetters,'after',1],
 ['radiant-plume',69.9,N.plume,'after',2],
 ['bomb-boulder',70.9,'爆破岩石（6 個）','after',2],
 ['landslide',74.9,'山崩（究極神兵和泰坦）','after',3],
 ['tumult',79.3,'激震（7 次）','after',4,{tag:'raid'}],
 ['viscous-aetheroplasm-3',82.3,N.viscous,'after',4,{tag:'tank'}],
 ['wicked-wheel-2',87.3,'邪輪旋風（分身）','after',4],
 ['mistral-shriek',89.3,N.shriek,'after',5,{tag:'raid'}],
 ['feather-rain-2',92.6,N.featherRain,'after',5],
 ['viscous-aetheroplasm-4',93.4,'吸附式爆雷引爆','after',5],
 ['homing-lasers-2',94.5,N.homing,'after',5,{tag:'tank'}],
 ['feather-rain-3',96.2,N.featherRain,'after',5],
 ['ultimate-annihilation',101.8,N.annihilation,'annihilation',0],
 ['weight-of-the-land',113.4,'大地之重（3 次・1:53／1:56／2:00）','annihilation',1],
 ['flaming-crush',115.4,N.crush,'annihilation',1,{tag:'stack'}],
 ['eye-of-the-storm',116.5,N.eye,'annihilation',1],
 ['aetheroplasm',118.2,'以太爆雷（綠球・第 1 顆）','annihilation',2],
 ['mesohigh',118.6,N.mesohigh,'annihilation',2],
 ['inferno-howl',119.5,N.howl,'annihilation',2],
 ['feather-rain-4',123.2,N.featherRain,'annihilation',3],
 ['aetheroplasm-2',123.6,'以太爆雷（第 2 顆）','annihilation',3],
 ['crimson-cyclone',127.7,N.crimson,'annihilation',4],
 ['landslide-2',128.6,'山崩（2 連發）','annihilation',4],
 ['aetheroplasm-3',132.6,'以太爆雷（第 3 顆）','annihilation',5],
 ['eye-of-the-storm-2',133.7,N.eye,'annihilation',5],
 ['aetheroplasm-4',135.9,'以太爆雷（第 4 顆）・中高壓','annihilation',6],
 ['tank-purge-2',138.8,N.tankPurge,'annihilation',6,{tag:'raid'}],
 ['feather-rain-5',140.7,N.featherRain,'annihilation',6],
 ['eye-of-the-storm-3',150.5,N.eye,'anniAfter',0],
 ['homing-lasers-3',154.2,N.homing,'anniAfter',1,{tag:'tank'}],
 ['eye-of-the-storm-4',162.3,N.eye,'anniAfter',2],
 ['radiant-plume-2',164.4,N.plume,'anniAfter',2],
 ['diffractive-laser',167.5,N.diffractive,'anniAfter',3,{tag:'tank'}],
 ['vulcan-burst',171.6,N.vulcan,'anniAfter',4],
 ['homing-lasers-4',179.2,N.homing,'anniLate',0,{tag:'tank',note:'通常不會打到這裡'}],
 ['vulcan-burst-2',183.3,N.vulcan,'anniLate',1,{note:'通常不會打到這裡'}],
 ['diffractive-laser-2',190,N.diffractive,'anniLate',2,{tag:'tank',note:'通常不會打到這裡'}],
 ['ultimate-suppression',P2+3,N.suppression,'suppression',0],
 ['rock-throw',P2+13.7,N.rock,'suppression',1],
 ['eruption-2',P2+14.7,'地火噴發（4 連・3:27〜3:33）','suppression',1],
 ['mistral-song',P2+17.8,'寒風之歌（分身）','suppression',1],
 ['mistral-song-2',P2+20,'寒風之歌（迦樓羅）','suppression',2],
 ['light-pillar',P2+20,'光柱（6 次）','suppression',2],
 ['feather-rain-6',P2+22.4,N.featherRain,'suppression',2],
 ['feather-rain-7',P2+24,'飛翎雨・大旋風','suppression',2],
 ['aetherochemical-laser',P2+24.8,'魔科學雷射（第 1 次）','suppression',2],
 ['aetherochemical-laser-2',P2+29,'魔科學雷射（第 2 次）','suppression',3],
 ['landslide-3',P2+32.3,'山崩（2 連發）','suppression',3],
 ['aetherochemical-laser-3',P2+33.1,'魔科學雷射（第 3 次）','suppression',3],
 ['mesohigh-2',P2+35.1,N.mesohigh,'suppression',4],
 ['flaming-crush-2',P2+36,N.crush,'suppression',4,{tag:'stack'}],
 ['feather-rain-8',P2+40.8,N.featherRain,'suppression',4],
 ['tank-purge-3',P2+41.2,N.tankPurge,'suppression',4,{tag:'raid'}],
 ['ultima',P2+52.5,N.ultima,'ultima',0,{tag:'raid'}],
 ['aetheric-boom',P2+62.7,N.boom,'ultima',1],
 ['ultimaplasm',P2+66.5,'究極爆雷（紫球・4 組）','ultima',2,{tag:'stack'}],
 ['viscous-aetheroplasm-5',P2+83.9,'吸附式爆雷（3 人）','roulette',0],
 ['primal-roulette',P2+87.9,'蠻神召喚（第 1 隻）','roulette',1],
 ['primals-ultimate',P2+103.1,'蠻神大招（第 1 次）','roulette',1,{tag:'raid'}],
 ['primal-roulette-2',P2+108,'蠻神召喚（第 2 隻）','roulette',2],
 ['primals-ultimate-2',P2+122.1,'蠻神大招（第 2 次）','roulette',2,{tag:'raid'}],
 ['primal-roulette-3',P2+128.1,'蠻神召喚（第 3 隻）','roulette',3],
 ['primals-ultimate-3',P2+142.3,'蠻神大招（第 3 次）','roulette',3,{tag:'raid'}],
 ['enrage',P2+151,'時間到（究極以太 100）','enrage',0,{tag:'enrage',note:'時間約略，依實際究極以太累積而定'}],
];
const SCID={waymarks:'waymarks',intermission:'intermission',opening:'opening',predation:'predation',after:'after',annihilation:'annihilation',anniAfter:'anni-after',anniLate:'anni-late',suppression:'suppression',ultima:'ultima',roulette:'roulette',enrage:'enrage'};
const ROWS=RAW.map(([id,t,n,sc,stp,o={}])=>({id:PFX+id,t:t==null?null:r2(t),n,sc:PFX+SCID[sc],st:stp,...o}));

UWU.register({order:4,key:'ultima',label:'P4 究極神兵',build,rows:ROWS,defaultRow:PFX+'tank-purge'});
})();
