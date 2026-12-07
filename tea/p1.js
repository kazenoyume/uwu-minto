/* 絕亞 P1：有生命活水（狩獵人偶無視）＋ 限制器減檔（麻將 1211）
   座標參考：ふうcだよ「ヤークト完全無視」解說影片、FFLogs 實戰紀錄（6D798n2rCK1TwMVx #7）；時間依 cactbot 時間軸 */
(()=>{
const U=window.UWU,{TL,r2,pol,finalize,endPos,posAt,badge,rw,INF}=U;
const N={swing:'流體擺動',strike:'流體強襲',cascade:'傾瀉',parting:'離別之手',prayer:'祈禱之手',pain:'苦痛之手',protean:'萬變水波',
  exhaust:'污染蒸氣',embolus:'填充水壓',rage:'活水之怒',doll:'狩獵人偶',hand:'活水之手',body:'有生命活水',
  lc:'限制器減檔',hawk:'鷹式破壞砲',middle:'中間衝擊波',sword:'阿爾法之劍',charge:'超級摧毀者衝擊',jkick:'正義飛踢'};
const R8=['MT','ST','H1','H2','D1','D2','D3','D4'];
const DIRN=['北','東北','東','東南','南','西南','西','西北'];
const rotP=(p,g)=>{const e=g*Math.PI/180,c=Math.cos(e),s=Math.sin(e);return[r2(p[0]*c-p[1]*s)+0,r2(p[0]*s+p[1]*c)+0]};
const rotM=(m,g)=>Object.fromEntries(Object.entries(m).map(([k,p])=>[k,rotP(p,g)]));
const LQ={bossName:N.body,bossCol:'var(--water)',bossR:2.6};

/* ================= 有生命活水 ================= */
/* 以下座標以「水圈缺口＝南」為準，再依選項旋轉 g 度 */
const POOLS={n:[0,-15],e:[15,0],w:[-15,0]};
const DOLLS=[22.5,112.5,202.5,292.5].map(a=>pol(a,7));
function liquidCommon(tl,g,t0,{pools=true,dolls=false,dollFrom=0}={}){
  if(pools) for(const k in POOLS){const p=rotP(POOLS[k],g);tl.add({k:'pool',t:t0,d:INF,x:p[0],y:p[1],r:7,col:'water'});tl.actor({id:'rage'+k,kind:'orb',x:p[0],y:p[1],r:1.5,col:'water',n:N.rage,show:[t0,INF]})}
  if(dolls) DOLLS.forEach((p,i)=>{const q=rotP(p,g);tl.actor({id:'doll'+i,x:q[0],y:q[1],r:1.1,col:'#c0392b',n:'人偶',show:[dollFrom,INF]})});
}
const handActor=(x,y,o={})=>({id:'hand',kind:'boss',x,y,r:2,col:'var(--water)',n:'手',...o});

function scOpen(o={}){
  const g=(+o.gap||0)*45, Q=p=>rotP(p,g), tl=new TL();
  /* 場景時間 0 = 戰鬥 6.0 秒 */
  const init={boss:[0,-5],MT:[0,-9],ST:[-3,-4],H1:[2.6,3.8],H2:[-2.6,3.8],D1:[-1.6,1.2],D2:[1.6,1.2],D3:[-4.2,2.6],D4:[4.2,2.6]};
  tl.add({k:'v',t:4.6,d:.8,dir:0,arc:90,r:12,col:'tank'});
  tl.cast(9.3,4.2,N.cascade); rw(tl,13.5,1.6);
  liquidCommon(tl,0,13.5);
  tl.actor(handActor(-2.5,-2.5,{show:[14.6,INF],dir:0}));
  tl.mv('boss',15,4.5,[4.4,15]).turn(15,180,4.5);
  tl.walk('MT',14.8,4.6,[[-4,4],[6.8,18]]);
  tl.mv('ST',14.8,1.2,[0,0]);
  tl.each({H1:[16.9,6.8],D4:[-17.1,6.8],D3:[-6.6,-9.5],H2:[0.6,12],D1:[1.8,12.4],D2:[-1,12.4]},15.2,4.3);
  const sc=finalize({...LQ,id:'tea-l-open',title:'開怪・傾瀉',init:rotM(init,g),bossDir:g,tl:rot(tl,g),
    steps:[
      {d:4.6,n:'開怪',cap:'MT 把有生命活水拉到場地中央偏北，王面北。\n其他人在王的南側集合。',who:[['MT','拉王，讓王面北'],['*','在王的南側']]},
      {d:4.7,n:N.swing,cap:'對 MT 的正面扇形死刑（流體擺動），其他人不要站在王前方。',who:[['MT','吃死刑'],['*','待在王的南側']]},
      {d:4.2,n:N.cascade+' 讀條',cap:'全體攻擊（傾瀉）。\n爆發時機：傾瀉讀條時吃藥，落地瞬間開爆發（另一種做法是落地後 2～3 個 GCD 再爆發，ST 也一起）。',who:[['*','吃藥，準備爆發']]},
      {d:6.6,n:'分裂・就位',cap:'場邊出現 3 個水圈（不能踩），以「沒有水圈的方向」當作南。\n活水之手分出來（血量平分）。\nMT 把本體沿路拉到南邊場邊；ST 拿手，自己站中央，把手放在中央偏西北。\nD4・H1・D3 各自到西・東・北水圈旁準備引導；其他人到本體後方。\n只打本體，不要用範圍攻擊。',
       who:[['MT','把本體拉到南邊場邊'],['ST','拿手，站中央（手在中央偏西北）'],['D4','西水圈南側外圈'],['H1','東水圈南側外圈'],['D3','北水圈的西南側，內圈線上'],['D1,D2,H2','到本體後方（南）']]}],
    vary:[`水圈缺口的方向（目前：${DIRN[(+o.gap||0)]}）→ 整張圖以缺口當南旋轉`],
    opts:[{id:'gap',label:'水圈缺口',val:String(+o.gap||0),options:DIRN.map((d,i)=>[String(i),d])}]});
  return sc;
}

/* 將以「缺口＝南」寫好的時間軸整個旋轉 g 度 */
function rot(tl,g){
  if(!g) return tl;
  const P=p=>rotP(p,g);
  for(const id in tl.moves) for(const m of tl.moves[id]) m.pts=m.pts.map(P);
  for(const id in tl.turns) for(const t of tl.turns[id]) t.dir=(t.dir+g)%360;
  for(const f of tl.fx){
    if(f.x!=null&&f.y!=null&&f.k!=='tx'){const q=P([f.x,f.y]);f.x=q[0];f.y=q[1]}
    if(f.x2!=null){const q=P([f.x2,f.y2]);f.x2=q[0];f.y2=q[1]}
    if(f.dir!=null&&!f.to&&!f.face) f.dir=(f.dir+g)%360;
    if(f.rot!=null&&!f.toward) f.rot=(f.rot+g)%360;
  }
  for(const a of tl.extra){if(a.x!=null){const q=P([a.x,a.y]);a.x=q[0];a.y=q[1]} if(a.dir!=null) a.dir=(a.dir+g)%360}
  return tl;
}

function scSplit(o={}){
  const g=(+o.gap||0)*45, orbs=o.orbs||'nw', tl=new TL();
  /* 場景時間 0 = 戰鬥 26.0 秒 */
  const init={boss:[4.4,15],MT:[6.8,18],ST:[0,0],H1:[16.9,6.8],D4:[-17.1,6.8],D3:[-6.6,-9.5],H2:[0.6,12],D1:[1.8,12.4],D2:[-1,12.4]};
  liquidCommon(tl,0,-1,{dolls:true,dollFrom:12.4});
  tl.actor(handActor(-2.5,-2.5,{dir:0}));
  /* 手發光（4.0 = 30 秒）→ 布 */
  tl.add({k:'tx',t:3.6,d:3,on:'hand',x:0,y:0,s:'布'});
  tl.add({k:'mk',icon:'target',s:'挑釁',t:5,d:1.2,on:'MT'});
  tl.mv('hand',5.4,3.2,[3.6,13.4]).turn(5.4,180,3.2,'hand');
  tl.mv('ST',5.6,3,[-1.5,15.3]);
  tl.cast(4.6,5.2,N.parting,'活水之手');
  tl.add({k:'tx',t:9.8,d:1.6,x:0,y:4,s:N.parting+'：少量傷害'});
  /* 萬變水波：有預兆 36.7（10.7）、沒預兆 38.7（12.7） */
  const bait={n:'D3',e:'H1',w:'D4'};
  for(const k in POOLS){const p=POOLS[k];
    tl.add({k:'v',t:9.4,d:1.3,x:p[0],y:p[1],to:bait[k],arc:30,r:30});
    tl.add({k:'v',t:11.4,d:1.3,x:p[0],y:p[1],to:bait[k],arc:30,r:30,ghost:1});}
  tl.mv('H1',11,1.5,[13.2,12.4]); tl.mv('D4',11,1.5,[-13.4,12.4]);
  tl.walk('D3',10.8,3.6,[[0,0],[0,12.9]]);
  /* 雙死刑 37.7（11.7） */
  tl.add({k:'v',t:11.1,d:.6,from:'boss',to:'MT',arc:90,r:12,col:'tank'});
  tl.add({k:'v',t:11.1,d:.6,from:'hand',to:'MT',arc:90,r:12,col:'tank'});
  badge(tl,'MT','無敵',10.4,19);
  /* 人偶 39.7（13.7）污染蒸氣 */
  DOLLS.forEach(p=>tl.add({k:'c',t:12.7,d:1,x:p[0],y:p[1],r:5}));
  /* 苦痛之手前全員在南邊疊好 */
  tl.each({D3:[-3.9,14.9],ST:[-1.5,15.3],H2:[0.7,15.3],H1:[9.5,14.9],D4:[-3.9,17.6],D2:[-1.3,17.6],D1:[1.5,17.6]},14,2.2);
  tl.walk('D3',14,2.2,[[-3.9,14.9]]);
  /* 水球（填充水壓）41.6（15.6）：從 2 個水圈往王移動 */
  const OB={nw:['n','w'],ne:['n','e'],ew:['e','w']}[orbs];
  OB.forEach((k,i)=>{const p=POOLS[k];tl.actor({id:'orb'+i,kind:'orb',x:p[0],y:p[1],r:1.3,col:'#2f9be0',show:[15.6,INF]});
    const to=[p[0]+(4.4-p[0])*.32,p[1]+(15-p[1])*.32];tl.mv('orb'+i,15.6,3.4,to);
    tl.add({k:'arrow',t:15.6,d:3.4,x:p[0],y:p[1],x2:r2(p[0]+(4.4-p[0])*.75),y2:r2(p[1]+(15-p[1])*.75),col:'#2f9be0'})});
  tl.cast(13.6,3.2,N.pain,'活水之手'); rw(tl,16.8,1.4);
  tl.add({k:'tx',t:15.2,d:3.6,x:0,y:-4,s:'全團減傷硬吃（不調血量）'});
  const sc=finalize({...LQ,id:'tea-l-split',title:'手的猜拳・萬變水波・苦痛之手',init:rotM(init,g),bossDir:(180+g)%360,tl:rot(tl,g),
    steps:[
      {d:4,n:'打本體',cap:'全員只打本體（不要用範圍攻擊，會把人偶拉過來）。\nST 在中央拿手，讓手和本體保持距離。',who:[['ST','中央拿手'],['*','只打本體']]},
      {d:5.4,n:'手變布',cap:'手和本體距離遠 → 手發藍光變成「布」。\nMT 看到布就挑釁手，把手拉到本體旁；ST 回到本體那側。\n接著手放離別之手（布＋兩隻靠近 → 只有少量傷害）。',
       who:[['MT','手變布後挑釁手，拉到本體旁'],['ST','回本體那側'],['*','繼續打本體']]},
      {d:3.3,n:N.protean,cap:'3 個水圈裡的活水之怒各放 2 次扇形（先有預兆、再沒預兆），都打最近的人。\n第 1 次（有預兆）：D4 在西、H1 在東、D3 在北引導，扇形朝外。\n第 2 次（沒預兆）：H1・D4 離開水圈往南引導；D3 經過場中央跑到本體後方。\n（H1・D4 靠近水圈的話會改去引導北邊的水圈）\n同時本體和手的死刑一起打 MT → MT 開無敵。',
       who:[['MT','開無敵，吃本體＋手的死刑'],['D4','西：外圈引導 → 往南'],['H1','東：外圈引導 → 往南'],['D3','北：引導後經中央到本體後方'],['*','本體後方']]},
      {d:5.4,n:N.pain,cap:'4 隻狩獵人偶出現（污染蒸氣）→ 不處理。\n2 個水圈出現藍色水球，慢慢往王移動（碰到人或王會爆）。\n苦痛之手：本體和手血量差距大會變成大傷害 → 這套打法不調血量，全團開減傷硬吃。\n減傷時機：離別之手前後開、雙死刑時補上；護盾在萬變水波之後。牽制・昏亂・雪仇・武器破壞一律放在「手」身上。',
       who:[['*','全員在南邊疊好，減傷全開'],['MT','繼續拿著兩隻王']]}],
    vary:[`水圈缺口的方向（目前：${DIRN[(+o.gap||0)]}）`,`出現水球的 2 個水圈（目前：${{nw:'北・西',ne:'北・東',ew:'東・西'}[orbs]}）`],
    opts:[{id:'gap',label:'水圈缺口',val:String(+o.gap||0),options:DIRN.map((d,i)=>[String(i),d])},
          {id:'orbs',label:'水球出現',val:orbs,options:[['nw','北・西水圈'],['ne','北・東水圈'],['ew','東・西水圈']]}]});
  return sc;
}

function scBurn(o={},prev){
  const g=(+o.gap||0)*45, tl=new TL();
  /* 場景時間 0 = 戰鬥 45.0 秒 */
  const e=endPos(prev), init={...rotM({boss:[4.4,15]},0)};
  const un=Object.fromEntries(Object.entries(e).map(([k,p])=>[k,rotP(p,-g)]));
  Object.assign(init,un);
  liquidCommon(tl,0,-1,{dolls:true});
  tl.actor(handActor(3.6,13.4,{dir:180,show:[-1,21]}));
  ['n','w'].forEach((k,i)=>{const p=POOLS[k],a=[p[0]+(4.4-p[0])*.32,p[1]+(15-p[1])*.32],b=[p[0]+(4.4-p[0])*.62,p[1]+(15-p[1])*.62];
    tl.actor({id:'orb'+i,kind:'orb',x:a[0],y:a[1],r:1.3,col:'#2f9be0'});tl.mv('orb'+i,0,14,b)});
  /* MT 沿外圈把本體拉到西水圈前 */
  tl.walk('boss',1,4.5,[[-4,18],[-10.5,15.5],[-13.7,8.3]]).turn(1,90,4.5);
  tl.walk('MT',.8,4.5,[[-4,19.4],[-11,16.8],[-12.2,6.8]]);
  tl.walk('hand',1.4,4.6,[[-4,17.4],[-11,15],[-14.5,10.2]]).turn(1.4,45,4.6,'hand');
  tl.walk('ST',1.4,4.6,[[-4,19],[-12,15],[-16.3,7.3]]);
  for(const k of ['H1','H2','D1','D2','D3','D4']){const t=[-7,-12,-14.3,-11.7,-9.5,-5][R8.indexOf(k)-2],u=[16.8,15.4,13.1,16.6,17.3,18.2][R8.indexOf(k)-2];tl.walk(k,1.6,4.6,[[t,u]])}
  tl.add({k:'tx',t:5,d:4,x:-6,y:12,s:'人偶打不到的區域'});
  DOLLS.forEach(p=>tl.add({k:'c',t:4.3,d:1,x:p[0],y:p[1],r:5}));
  tl.add({k:'v',t:11.1,d:.6,from:'boss',to:'MT',arc:90,r:12,col:'tank'});
  tl.add({k:'v',t:11.1,d:.6,from:'hand',to:'ST',arc:90,r:12,col:'tank'});
  tl.add({k:'mk',icon:'target',s:'挑釁',t:5.6,d:1.2,on:'ST'});
  tl.add({k:'tx',t:16,d:6,x:0,y:0,s:'第 2 次苦痛之手（1:10）前打倒本體'});
  tl.cast(21.9,3,N.pain,'活水之手');
  const sc=finalize({...LQ,id:'tea-l-burn',title:'拉到西水圈・打倒本體',init:rotM(init,g),bossDir:(180+g)%360,bossShow:[0,21],tl:rot(tl,g),
    steps:[
      {d:5.6,n:'拉到西水圈前',cap:'苦痛之手後，MT 沿外圈把本體拉到西邊水圈前（等水球開始移動後再拉比較安全）。\n其他人跟著到西南～南的外圈（人偶的污染蒸氣打不到的區域）。',
       who:[['MT','沿外圈拉到西水圈前'],['*','到西南～南的外圈']]},
      {d:6.1,n:'ST 拿手',cap:'拉好後 ST 挑釁手。\n本體和手的死刑會同時來 → MT・ST 不要站在一起，各吃各的。',who:[['ST','挑釁手，和 MT 分開站'],['MT','拿本體'],['*','在本體後方輸出']]},
      {d:10,n:'打倒本體',cap:'死刑・人偶的範圍・水球 都避開就好，全員全力輸出。\n第 2 次苦痛之手（約 1:10）之前打倒本體 → 直接進入轉場。',who:[['*','全力輸出']]}],
    vary:[`水圈缺口的方向（目前：${DIRN[(+o.gap||0)]}）`],
    opts:[{id:'gap',label:'水圈缺口',val:String(+o.gap||0),options:DIRN.map((d,i)=>[String(i),d])}]});
  return sc;
}

/* ================= 限制器減檔（麻將 1211） ================= */
/* 起點 S0：第 1 發的其中一點。南北→北、東西→東、斜向→北半邊。砲順時針每 45° 前進。 */
const HAWK_T=[200.0,202.2,204.4,206.6,208.8,211.0,213.2,215.5,217.7,219.9]; /* 第 5・10 發在場中 */
const NUMSETS={
  log:{MT:1,D3:2,D2:3,D1:4,ST:5,H2:6,H1:7,D4:8},
  a:{D1:1,D2:2,H1:3,H2:4,MT:5,ST:6,D3:7,D4:8},
  b:{H2:1,MT:2,D4:3,ST:4,D3:5,H1:6,D2:7,D1:8}};
function scLC(o={}){
  const S0={n:0,e:90,ne:45,nw:315}[o.start||'e'], ns=NUMSETS[o.nums||'log'], tl=new TL();
  const T=t=>r2(t-196.5); /* 場景時間 0 = cactbot 196.5 */
  const num=Object.fromEntries(Object.entries(ns).map(([k,v])=>[v,k]));
  const P=(deg,r)=>pol(deg,r);
  const init={}; R8.forEach((k,i)=>init[k]=pol(i*45,1.2));
  /* 號碼 */
  for(const k of R8) tl.add({k:'badge',on:k,s:String(ns[k]),t:T(198),d:T(226)-T(198),col:ns[k]%2?'#3a8ee0':'#d04040'});
  /* 鷹式破壞砲 */
  HAWK_T.forEach((t,i)=>{
    if(i===4||i===9){tl.add({k:'c',t:T(t)-1.6,d:1.6,x:0,y:0,r:10});return}
    const a=S0+45*(i<4?i:i-1);
    for(const b of [a,a+180]){const c=P(b,13);tl.add({k:'c',t:T(t)-1.6,d:1.6,x:c[0],y:c[1],r:8.5})}
  });
  /* 大隊（尚未輪到的人）：起點前 → 跟著砲順時針 */
  const party=[[200.3,S0],[202.5,S0+45],[204.7,S0+90],[206.9,S0+135],[211.3,S0+180],[213.5,S0+225],[215.8,S0+270]];
  const slot={1:S0+45,2:S0+45,3:S0+135,4:S0+135,5:S0+180,6:S0+180,7:S0+225,8:S0+225};
  const hitT={1:207.4,2:208.9,3:212.1,4:213.6,5:216.8,6:218.3,7:221.4,8:222.9};
  const leave={1:202.5,2:202.5,3:206.9,4:206.9,5:211.3,6:211.3,7:213.5,8:213.5};
  for(const k of R8){
    const n=ns[k], ix=R8.indexOf(k), off=(ix%4-1.5)*6, rr=13.6+(ix<4?-1.4:1.4);
    const PP=ang=>P(ang+off,rr);
    /* 第 1 發之前在場中（砲圈打不到中心） */
    for(const [t,a] of party){ if(t>=leave[n]) break; tl.mv(k,T(t),1.4,PP(a)); }
    const a=slot[n], odd=n%2===1;
    tl.mv(k,T(leave[n]),1.6,P(a,odd?18.8:13.6));
    /* 處理完 → 沿外圈衝刺回到大隊當下的位置，之後跟著大隊 */
    const back=r2(hitT[n]+(odd?1.7:.3));
    let cur=null; for(const [t,ang] of party) if(t<=back) cur=ang;
    const pts=[]; for(let d=a+22.5;d<cur;d+=22.5) pts.push(P(d,18.6)); pts.push(PP(cur));
    const dur=Math.max(1.2,pts.length*.45);
    tl.walk(k,T(back),dur,pts);
    for(const [t,ang] of party) if(t>back+dur) tl.mv(k,T(t),1.4,PP(ang));
  }
  /* 巡航驅逐者：奇數背後出劍、從原地向偶數衝鋒 */
  tl.actor({id:'cc',kind:'boss',x:0,y:-25,r:2.2,col:'#8a55d6',n:'巡航',show:[T(206),T(223.4)]});
  for(let n=1;n<=8;n+=2){
    const a=slot[n], p=P(a,16.6), t1=T(hitT[n]), t2=T(hitT[n+1]);
    tl.mv('cc',t1-1.4,.3,p).turn(t1-1.4,a,.3,'cc');
    tl.add({k:'v',t:t1-.9,d:.9,from:'cc',dir:a,arc:90,r:7});
    tl.turn(t1+.2,(a+180)%360,.3,'cc');
    tl.add({k:'box',t:t2-.9,d:.9,from:'cc',w:4.5,h:40,rot:(a+180)%360,front:1});
    tl.add({k:'mk',s:n+' 號',t:t1-1.6,d:1.6,on:num[n],col:'#3a8ee0'});
    tl.add({k:'mk',s:(n+1)+' 號',t:t2-1.6,d:1.6,on:num[n+1],col:'#d04040'});
  }
  rw(tl,T(226.1),1.2);
  tl.each(Object.fromEntries(R8.map((k,i)=>[k,pol(S0+270+(i-3.5)*12,6)])),T(224),1.6);
  const SN={n:'南北 → 北邊起手',e:'東西 → 東邊起手',ne:'東北・西南 → 東北起手',nw:'西北・東南 → 西北起手'};
  const who=k=>R8.filter(r=>ns[r]===k)[0];
  const sc=finalize({id:'tea-lc',title:N.lc+'（麻將 1211）',init,tl,noBoss:1,
    steps:[
      {d:T(200.2),n:'點名・起點',cap:'頭上出現 1～8 號（奇數藍色＝阿爾法之劍，偶數紅色＝衝鋒）。\n數字之後會消失，要記住自己的號碼。\n第 1 發鷹式破壞砲在外圈對角兩點 → 依第 1 發決定起點：'+SN[o.start||'e']+'。\n全員先在場中等，第 1 發炸完就進起點。',
       who:[['*','記住號碼，第 1 發後進起點']]},
      {d:T(207)-T(200.2),n:'跟著砲前進',cap:'砲每 2.2 秒順時針前進 45°，大隊沿中圈（燈泡那圈）跟在砲後面走。\n第 5 發打場中 → 不要往內切。\n1211：1・2 號在起點再過 1 格、3・4 號再過 2 格、5・6 號再過 1 格、7・8 號再過 1 格處理。',
       who:[['*','跟著砲走中圈']]},
      {d:T(209.6)-T(207),n:'1・2 號',cap:`起點過 1 格（${who(1)}・${who(2)}）。\n奇數站外圈、面向場外（巡航會出現在背後砍扇形），開防擊退。\n偶數站同一條直線的內側、面向巡航吃衝鋒（衝鋒會延伸穿過場中）。\n處理完沿外圈衝刺追上大隊。`,
       who:[[who(1),'外圈面向外吃劍（防擊退）'],[who(2),'內側面向巡航吃衝鋒'],['*','繼續跟砲走']]},
      {d:T(214.2)-T(209.6),n:'3・4 號',cap:`再過 2 格（${who(3)}・${who(4)}）。\n常見失誤是少走一格（變成 1111）→ 第 4 發炸完才進去。`,
       who:[[who(3),'外圈吃劍'],[who(4),'內側吃衝鋒'],['*','跟砲走']]},
      {d:T(219)-T(214.2),n:'5・6 號',cap:`再過 1 格（${who(5)}・${who(6)}）。\n第 9 發會打到 3・4 號那格附近 → 6 號不要站太後面。`,
       who:[[who(5),'外圈吃劍'],[who(6),'內側吃衝鋒'],['*','停在第 8 發炸過的位置']]},
      {d:T(223.4)-T(219),n:'7・8 號',cap:`再過 1 格（${who(7)}・${who(8)}）。\n其他人停在第 8 發炸過的位置，不要超過第 9 發。`,
       who:[[who(7),'外圈吃劍'],[who(8),'內側吃衝鋒'],['*','原地等']]},
      {d:3.6,n:N.jkick,cap:'殘暴正義號登場，全體攻擊（正義飛踢）→ 開減傷。',who:[['*','集合，開減傷']]}],
    vary:[`第 1 發的方向（目前：${SN[o.start||'e']}）`,'號碼分配（隨機）'],
    opts:[{id:'start',label:'第 1 發',val:o.start||'e',options:[['e','東西'],['n','南北'],['ne','東北・西南'],['nw','西北・東南']]},
          {id:'nums',label:'號碼',val:o.nums||'log',options:[['log','示例 1（MT 1 號）'],['a','示例 2（D1 1 號）'],['b','示例 3（H2 1 號）']]}]});
  return sc;
}

function scWaymarks(){
  return finalize({id:'tea-waymarks',title:'場地標點',init:{},tl:new TL(),noBoss:1,
    steps:[{d:1,n:'擺放方式',cap:'A 北・B 東・C 南・D 西（場中內圈），1 西北場邊、2 東邊偏中。\nP1 不看標點，以水圈缺口為南；P2 以後才用到標點。\n（標點依各隊習慣，這裡只是示意）',who:[]}],vary:[]});
}

function build(opts){
  const g=id=>opts[id]||{};
  const gap=(opts['tea-l-open']||opts['tea-l-split']||opts['tea-l-burn']||{}).gap;
  const share=o=>gap!=null?{...o,gap}:o;
  const SC={};
  SC['tea-waymarks']=scWaymarks();
  SC['tea-l-open']=scOpen(share(g('tea-l-open')));
  SC['tea-l-split']=scSplit(share(g('tea-l-split')));
  SC['tea-l-burn']=scBurn(share(g('tea-l-burn')),SC['tea-l-split']);
  SC['tea-lc']=scLC(g('tea-lc'));
  return SC;
}
const fmtLC=t=>r2(t-195); /* 轉場後時間（第 1 發約 0:05） */
const ROWS=[
 {id:'tea-waymarks',t:null,n:'場地標點',sc:'tea-waymarks',st:0},
 {id:'tea-fluid-swing',t:11.4,n:N.swing,tag:'tank',sc:'tea-l-open',st:1},
 {id:'tea-cascade',t:19.5,n:N.cascade,tag:'raid',sc:'tea-l-open',st:2},
 {id:'tea-split',t:21,n:'分裂・各自就位',sc:'tea-l-open',st:3},
 {id:'tea-hand-glow',t:30,n:'手變布 → MT 挑釁',sc:'tea-l-split',st:1},
 {id:'tea-parting',t:35.8,n:N.parting,sc:'tea-l-split',st:1},
 {id:'tea-protean',t:36.7,n:N.protean+'（活水之怒 2 次）',sc:'tea-l-split',st:2},
 {id:'tea-swing-2',t:37.7,n:N.swing+'＋'+N.strike,tag:'tank',sc:'tea-l-split',st:2,note:'MT 無敵'},
 {id:'tea-exhaust',t:39.7,n:N.doll+'出現（不處理）',sc:'tea-l-split',st:3},
 {id:'tea-pain',t:42.8,n:N.pain,tag:'raid',sc:'tea-l-split',st:3,note:'全團減傷硬吃，減益放在手身上'},
 {id:'tea-drag-west',t:45,n:'拉到西水圈前',sc:'tea-l-burn',st:0},
 {id:'tea-swing-3',t:56.7,n:N.swing+'＋'+N.strike,tag:'tank',sc:'tea-l-burn',st:1},
 {id:'tea-kill-liquid',t:66,n:'打倒本體',sc:'tea-l-burn',st:2,note:'第 2 次苦痛之手（1:10）前'},
 {id:'tea-lc-marks',t:fmtLC(198),n:N.lc+'（1～8 號）',sc:'tea-lc',st:0,grp:'限制器減檔（轉場後計時）'},
 {id:'tea-lc-hawk',t:fmtLC(200),n:N.hawk+'（10 連）',sc:'tea-lc',st:1,grp:'限制器減檔（轉場後計時）'},
 {id:'tea-lc-12',t:fmtLC(207.4),n:'1・2 號',sc:'tea-lc',st:2,grp:'限制器減檔（轉場後計時）'},
 {id:'tea-lc-34',t:fmtLC(212.1),n:'3・4 號',sc:'tea-lc',st:3,grp:'限制器減檔（轉場後計時）'},
 {id:'tea-lc-56',t:fmtLC(216.8),n:'5・6 號',sc:'tea-lc',st:4,grp:'限制器減檔（轉場後計時）'},
 {id:'tea-lc-78',t:fmtLC(221.4),n:'7・8 號',sc:'tea-lc',st:5,grp:'限制器減檔（轉場後計時）'},
 {id:'tea-jkick',t:fmtLC(226.1),n:N.jkick,tag:'raid',sc:'tea-lc',st:6,grp:'限制器減檔（轉場後計時）'},
];
UWU.register({order:1,key:'liquid',label:'P1 活水・麻將',build,rows:ROWS,defaultRow:'tea-cascade'});
})();
