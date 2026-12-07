/* 絕亞 P2：殘暴正義號＋巡航驅逐者（sep改：一傳 D 逆時針找 TH、三傳 D 找 TH、四傳 TH 先排）
   座標參考：sep改 原文（tggfl）、FFLogs 實戰紀錄；時間依 cactbot 時間軸（列表時間＝轉場後計時） */
(()=>{
const U=window.UWU,{TL,r2,pol,finalize,endPos,badge,rw,INF}=U;
const N={whirl:'龍捲風',nisi:'非最終審判',link:'系統連接',optical:'制導',chakram:'雷射戰輪',photon:'光子砲',spin:'迴旋碎踢',
  wt:'水 & 雷',water:'水',thunder:'雷',earth:'大地導彈',ice:'寒冰導彈',mine:'隱形地雷散佈',enum:'計數',lc:'限制器減檔',flare:'大火炎放射',
  prop:'螺旋槳強風',gavel:'終審閉庭',punch:'雙重火箭拳擊',jump:'超級跳躍',apoc:'末世宣言',final:'死刑判決',dark:'黑暗命運',hawk:'鷹式破壞砲'};
const R8=['MT','ST','H1','H2','D1','D2','D3','D4'];
const T0=195; const at=t=>r2(t-T0); /* 列表時間 */
const NC={α:'#e04848',β:'#d4a000',γ:'#3a8ee0',δ:'#3aa860'};
const BJ=(x,y,o={})=>({id:'bj',kind:'boss',x,y,r:2.6,col:'#a0702a',n:'正義號',...o});
const CC=(x,y,o={})=>({id:'cc',kind:'boss',x,y,r:2.2,col:'#8a55d6',n:'巡航',...o});
const done=sc=>finalize({noBoss:1,...sc});

/* 隨機元素 → 職責對應 */
function cast(o){
  const WH=o.wh==='H2'?'H2':'H1', IH=WH==='H1'?'H2':'H1', TD=['D1','D2','D3','D4'].includes(o.td)?o.td:'D2';
  const wet=['D4','D3','D1'].filter(d=>d!==TD);            /* 一水分攤的 DPS（D2 不參加） */
  const WD=wet[0];                                          /* 一水後拿到水（示例：第一順位） */
  const w2=['D1','D3','D4'].filter(d=>d!==TD&&d!==WD); if(w2.length<2) w2.push('D2');
  const W3=w2[0], w3o=w2[1];                                 /* 二水後拿到水的人、三水另一名分攤者 */
  const nisiTH=o.nisi!=='dps';
  /* p3：三傳時 DPS 去找哪位 TH；p4：四傳時 TH 和哪位 DPS 重疊（皆由隨機的判決決定） */
  const pair=o.pair==='b'?{p3:{D1:'MT',D2:'H1',D3:'ST',D4:'H2'},p4:{MT:'D4',ST:'D2',H1:'D1',H2:'D3'}}
                        :{p3:{D1:'H2',D2:'MT',D3:'ST',D4:'H1'},p4:{MT:'D3',ST:'D2',H1:'D4',H2:'D1'}};
  return {WH,IH,TD,WD,W3,w3o,wet,w2,nisiTH,pair};
}
const holders=(c,k)=>{const th=['MT','ST','H1','H2'],d=['D1','D2','D3','D4'];return ((k%2===0)===c.nisiTH)?th:d};
/* 開場的顏色（示例＝實戰紀錄）；一傳二傳的配對固定 D1↔MT、D2↔ST、D3↔H1、D4↔H2 */
const COL={MT:'α',ST:'γ',H1:'β',H2:'δ',D1:'α',D2:'γ',D3:'β',D4:'δ'};
/* 第 k 傳之後，持有者 r 的毒顏色 */
function nisiCol(c,r,k){
  if(k<=2) return COL[r];
  const isD=r[0]==='D', inv3=Object.fromEntries(Object.entries(c.pair.p3).map(([d,t])=>[t,d]));
  if(k===3) return isD?COL[c.pair.p3[r]]:COL[inv3[r]];
  if(!isD) return COL[c.pair.p3[c.pair.p4[r]]];
  const th=Object.keys(c.pair.p4).find(t=>c.pair.p4[t]===r); return COL[inv3[th]];
}
/* 判決＝終審閉庭時應持有的毒顏色 */
const verdict=(c,r)=>{const isD=r[0]==='D'; return c.nisiTH?(isD?nisiCol(c,r,3):nisiCol(c,r,4)):(isD?nisiCol(c,r,4):nisiCol(c,r,3))};
function nisiBadges(tl,c,segs){
  for(const [t0,t1,k] of segs) for(const r of holders(c,k)){const s=nisiCol(c,r,k);tl.add({k:'badge',on:r,s:'毒'+s,t:t0,d:r2(t1-t0),col:NC[s]})}
}
const wbadge=(tl,on,s,t0,t1,col)=>tl.add({k:'badge',on,s,t:t0,d:r2(t1-t0),col,dx:-3});
const SPREAD={MT:[0,-3.4],D1:[2.2,-2.2],H2:[3.6,0],D4:[2.4,2.4],ST:[0,3.4],D2:[-2.4,2.4],H1:[-3.4,0],D3:[-2.3,-2.3]};
const optsOf=(o,keys)=>{
  const all={
    nisi:{id:'nisi',label:'毒（開場）',val:o.nisi||'th',options:[['th','給 4 名 TH'],['dps','給 4 名 DPS']]},
    wh:{id:'wh',label:'水奶',val:o.wh||'H1',options:[['H1','H1'],['H2','H2']]},
    td:{id:'td',label:'雷 D',val:o.td||'D2',options:[['D1','D1'],['D2','D2'],['D3','D3'],['D4','D4']]},
    pair:{id:'pair',label:'判決配對',val:o.pair||'a',options:[['a','示例 1（實戰紀錄）'],['b','示例 2']]},
    mark:{id:'mark',label:'計數點名',val:o.mark||'D1D2',options:[['D1D2','D1・D2'],['D1D4','D1・D4'],['D3D2','D3・D2'],['D3D4','D3・D4'],['D1D3','D1・D3（換位）'],['D2D4','D2・D4（換位）']]}};
  return keys.map(k=>all[k]);
};
const share=(o,c)=>[`水奶＝${c.WH}、閒奶＝${c.IH}、雷 D＝${c.TD}（開場隨機點名）`,`一水後拿到水的 DPS（示例：${c.WD}）→ 之後叫「水 D」`];

/* ---------- 開場：散開・非最終審判・系統連接・制導 ---------- */
function scOpen(o={}){
  const c=cast(o), tl=new TL(), T=t=>r2(t-229);
  const init={...Object.fromEntries(R8.map(k=>[k,[SPREAD[k][0]*1.2,SPREAD[k][1]*1.2]]))};
  tl.actor(BJ(0,-6,{dir:0})); tl.actor(CC(0,6,{dir:180}));
  tl.cast(T(235.3),3,N.whirl,'巡航驅逐者'); rw(tl,T(238.3),1.2);
  tl.cast(T(237.3),4,N.nisi,'殘暴正義號');
  nisiBadges(tl,c,[[T(241.5),INF,0]]);
  tl.cast(T(244.4),3,N.link,'殘暴正義號');
  wbadge(tl,c.WH,'水',T(248.1),INF,'#2f86d6'); wbadge(tl,c.TD,'雷',T(248.1),INF,'#b48cff');
  /* 制導：每個人腳下留圈 → 往外散開躲戰輪 → 回中 */
  tl.cast(T(253.4),2,N.optical,'巡航驅逐者');
  const OUT={MT:[0,-18.7],ST:[1.2,17.7],H1:[-13.5,-10.6],H2:[12.8,13.5],D1:[4.7,-16.4],D2:[-11.1,14.3],D3:[-6.6,-16.2],D4:[8.1,14.9]};
  tl.each(OUT,T(251),2.2); tl.mv('bj',T(251),2.2,[0,-11]); tl.mv('cc',T(251),2.2,[0,11]);
  for(const k of R8){const p=OUT[k];tl.add({k:'c',t:T(255.4),d:5.2,x:p[0],y:p[1],r:4.2,ghost:1});tl.add({k:'c',t:T(259.8),d:.8,x:p[0],y:p[1],r:4.2})}
  for(const k of R8){const p=OUT[k];tl.mv(k,T(256.4),1.3,[r2(p[0]*.55),r2(p[1]*.55)])}
  tl.add({k:'tx',t:T(256.2),d:1.2,x:0,y:0,s:N.chakram+'（依戰輪位置躲直線）'});
  tl.each(init,T(261),1.2);
  tl.cast(T(259.5),3,N.photon,'巡航驅逐者'); rw(tl,T(262.5),1);
  tl.add({k:'tx',t:T(262.5),d:2,x:0,y:-7,s:'全員 HP 剩 1 → 補滿'});
  return done({id:'tea-p2-open',title:'開場・非最終審判・制導',init,tl,
    steps:[
      {d:T(238.3),n:'散開・'+N.whirl,cap:'以場中圓環為基準八方散開（MT 北、D1 東北、H2 東、D4 東南、ST 南、D2 西南、H1 西、D3 西北）。\nMT 拉正義號在北、ST 拉巡航在南。\n龍捲風（全體）→ 開減傷。',
       who:[['MT','北（拉正義號）'],['ST','南（拉巡航）'],['*','八方散開']]},
      {d:T(247.4)-T(238.3),n:N.nisi,cap:'4 種「毒」（最終判決 α・β・γ・δ）全部給 TH 或全部給 DPS，每人一種。\n之後要依「傳毒」把毒換來換去。',who:[['*','確認毒在哪一組']]},
      {d:T(251)-T(247.4),n:N.link+'・水雷點名',cap:`水（3 人分攤）點 1 名治療、雷（2 人分攤）點 1 名 DPS。\n本圖：水奶＝${c.WH}、雷 D＝${c.TD}。`,who:[[c.WH,'水奶'],[c.TD,'雷 D']]},
      {d:T(261)-T(251),n:N.optical+'・'+N.chakram,cap:'先往場邊散開（坦克一步把王拉到南北場邊，跟著同方向的近戰一起躲戰輪）。\n制導在每個人腳下留下鷹式破壞砲的圓圈 → 馬上往內走出圈。',who:[['*','往場邊散開 → 走出腳下的圈']]},
      {d:3.6,n:N.photon,cap:'光子砲：全員 HP 剩 1 → 回到中央散開位置，治療補滿。',who:[['*','回中央散開位置']]}],
    vary:share(o,c),opts:optsOf(o,['nisi','wh','td'])});
}

/* ---------- 一傳・迴旋碎踢・第 1 次水雷 ---------- */
function scWT1(o={}){
  const c=cast(o), tl=new TL(), T=t=>r2(t-263.5);
  const init={...Object.fromEntries(R8.map(k=>[k,[SPREAD[k][0]*1.2,SPREAD[k][1]*1.2]]))};
  tl.actor(BJ(0,-11,{dir:180})); tl.actor(CC(0,11,{dir:0}));
  nisiBadges(tl,c,[[0,T(265.4),0],[T(265.4),T(272),1],[T(272),INF,1]]);
  wbadge(tl,c.WH,'水',0,T(277.3),'#2f86d6'); wbadge(tl,c.TD,'雷',0,T(277.3),'#b48cff');
  /* 一傳：DPS 逆時針走到相鄰 TH */
  const P1={D1:'MT',D3:'H1',D4:'H2',D2:'ST'};
  for(const d in P1){if(d==='D2') continue; const t=init[P1[d]],p=init[d];tl.mv(d,T(264.2),1,[r2(t[0]+(p[0]-t[0])*.4),r2(t[1]+(p[1]-t[1])*.4)]);tl.add({k:'te',a:d,b:P1[d],t:T(264.8),d:.9,col:'accent',solid:1})}
  /* ST 把巡航拉到南邊；D2 跟到南邊再傳 */
  tl.mv('cc',T(265),2.4,[0,13]).turn(T(265),180,2.4,'cc'); tl.mv('ST',T(265),2.4,[0,17]);
  tl.walk('D2',T(265.5),2.6,[[-2.6,8],[-2.2,14.5]]); tl.add({k:'te',a:'D2',b:'ST',t:T(271.2),d:.9,col:'accent',solid:1});
  tl.cast(T(269.7),3,N.spin,'巡航驅逐者'); tl.add({k:'v',t:T(271.7),d:1,from:'cc',dir:180,arc:90,r:10});
  /* MT 把正義號拉到西北 */
  tl.mv('bj',T(266),3,[-9,-9]).turn(T(266),315,3,'bj'); tl.mv('MT',T(265.8),3,[-11,-13.4]);
  /* 水雷就位 */
  const W1={D1:[-11.7,-3.8],D3:[-10.1,0.6],D4:[-13.4,3.8]};
  tl.mv(c.WH,T(267),3,[-13.9,0]);
  for(const d of c.wet) tl.mv(d,T(268.5),2.6,W1[d]);
  if(c.TD!=='D2') tl.mv('D2',T(273),2,[-2,9]);
  tl.mv(c.IH,T(267),3,[0.6,-0.4]); tl.mv(c.TD,T(273),2.4,[0.8,2.4]);
  tl.add({k:'c',t:T(275.3),d:2,on:c.WH,r:5,col:'water'});
  tl.add({k:'c',t:T(275.3),d:2,on:c.IH,r:3.4,col:'#b48cff'});
  tl.cast(T(274.3),3,N.wt,'殘暴正義號');
  wbadge(tl,c.WD,'水',T(277.4),INF,'#2f86d6'); wbadge(tl,c.IH,'雷',T(277.4),INF,'#b48cff');
  wbadge(tl,c.WH,'水弱',T(277.4),INF,'muted');
  tl.actor({id:'tornado',kind:'orb',x:-13.9,y:0,r:2.2,col:'water',n:'活水之怒',show:[T(279),INF]});
  return done({id:'tea-p2-wt1',title:'一傳・迴旋碎踢・第 1 次水雷',init,tl,
    steps:[
      {d:T(266),n:'一傳',cap:'光子砲後馬上傳毒：DPS 往逆時針（右手邊）走到相鄰的 TH。\n配對固定：D1↔MT、D3↔H1、D4↔H2、D2↔ST（毒在 TH 身上也一樣是 DPS 走）。\nD2 先跟著往南走一小段，等巡航開始讀迴旋碎踢、ST 回頭再傳。',
       who:[['D1','→ MT'],['D3','→ H1'],['D4','→ H2'],['D2','跟 ST 往南，再和 ST 傳'],['ST','把巡航拉到南邊場邊']]},
      {d:T(272.7)-T(266),n:N.spin,cap:'巡航正面扇形（迴旋碎踢）→ ST 讓巡航面向場外。\nMT 把正義號拉到西北。\n水雷準備：水在西（D 點內側），雷在場中。',
       who:[['ST','讓巡航面外'],['MT','正義號拉到西北'],['*','往水／雷的位置移動']]},
      {d:T(279)-T(272.7),n:'第 1 次水雷',cap:`水（3 人以上分攤）：${c.WH} 站 D 點內側（西約 14 碼），${c.wet.join('・')} 在旁邊一起吃（D1 最後從上方靠過來）。D2 不參加。\n雷（2 人分攤）：${c.IH}（閒奶）站場中，${c.TD} 站旁邊。\n每次水雷都要團減＋群盾。\n分攤後：水會隨機轉給一名分攤的 DPS（本圖 ${c.WD}＝之後的「水 D」）、雷轉給 ${c.IH}；吃過的人得到「水弱／雷弱」不能再吃同一種。\n西邊水分攤的位置會長出活水之怒（水龍捲）。`,
       who:[[c.WH,'西：水分攤中心'],[c.wet.join(','),'西：一起吃水'],[c.IH,'場中：雷分攤'],[c.TD,'場中：雷分攤']]}],
    vary:share(o,c),opts:optsOf(o,['nisi','wh','td'])});
}

/* ---------- 導彈・計數・二傳 ---------- */
function scEnum(o={},prev){
  const c=cast(o), tl=new TL(), T=t=>r2(t-279.5), mark=o.mark||'D1D2';
  const init=endPos(prev);
  tl.actor(BJ(-9,-9,{dir:315})); tl.actor(CC(0,13,{dir:180}));
  tl.actor({id:'tornado',kind:'orb',x:-13.9,y:0,r:2.2,col:'water',n:'活水之怒',show:[-1,T(297)]});
  tl.actor({id:'icep',kind:'orb',x:-13.9,y:0,r:3,col:'#8fd3ff',n:'冰牢',show:[T(297),INF]});
  nisiBadges(tl,c,[[0,T(294.6),1],[T(294.6),INF,2]]);
  wbadge(tl,c.WD,'水',0,INF,'#2f86d6'); wbadge(tl,c.IH,'雷',0,INF,'#b48cff');
  /* 導彈齊發：大地導彈（最遠 2 人：D3・D4）、寒冰導彈（ST）、地雷 */
  tl.cast(T(285.6),3,'導彈齊發','殘暴正義號');
  tl.walk('D4',T(281),3.5,[[-6,12],[-0.2,18.4]]); tl.walk('D3',T(281),3.5,[[6,6],[15.7,8.7]]);
  tl.add({k:'c',t:T(287.6),d:1,on:'D3',r:4});tl.add({k:'c',t:T(287.6),d:1,on:'D4',r:4});
  tl.walk('D4',T(288.8),1.6,[[5.6,14.1]]); tl.walk('D3',T(288.8),1.6,[[11.7,13.4]]);
  tl.mv('ST',T(281),3.5,[-9,8.9]); tl.add({k:'c',t:T(287.6),d:1,on:'ST',r:4,col:'#8fd3ff'});
  tl.add({k:'pool',t:T(289),d:T(297)-T(289),x:-9,y:8.9,r:4,col:'#8fd3ff'});
  tl.add({k:'pool',t:T(297),d:3,x:-9,y:8.9,r:10.2,col:'#8fd3ff'});
  for(const m of [[2.4,16.6],[10.3,12.6]]) tl.add({k:'pool',t:T(290.6),d:T(296)-T(290.6),x:m[0],y:m[1],r:2.4,col:'#b48cff',s:'雷'});
  tl.mv('cc',T(281),2,[2,13.5]);
  /* 計數：縱列 */
  const swap=mark==='D1D3'||mark==='D2D4';
  const EN={D1:[-1.5,-5],[c.WH]:[0,-1.7],D3:[1.8,-5],D2:[1.3,5.5],[c.IH]:[0,2.5],D4:[3,3.8]};
  if(swap){const t=EN.D3;EN.D3=EN.D4;EN.D4=t}
  tl.mv(c.WH,T(281.5),2.5,EN[c.WH]); tl.mv(c.IH,T(281.5),2.5,EN[c.IH]); tl.mv('D1',T(281.5),2.5,EN.D1); tl.mv('D2',T(281.5),2.5,EN.D2);
  tl.mv('D3',T(290.6),1.8,EN.D3); tl.mv('D4',T(290.6),1.8,EN.D4);
  tl.mv('MT',T(281),2,[-12.5,-9.5]);
  const mk=[mark.slice(0,2),mark.slice(2)];
  for(const m of mk){tl.add({k:'mk',s:'計數',t:T(289.7),d:3,on:m,col:'#e0b000'});tl.add({k:'c',t:T(291.2),d:1.5,on:m,r:4,ghost:1,col:'#e0b000'})}
  /* ST 踩雷 */
  tl.walk('ST',T(290.8),2.6,[[-3,12],[2.4,16.6],[10.3,12.6]]); badge(tl,'ST','減傷',T(290.8),T(296));
  /* 二傳 */
  tl.walk('MT',T(293.6),1.4,[[-3.5,-9.5]]); tl.walk('D1',T(293.6),1.2,[[-2,-8]]);
  tl.mv('D3',T(293.4),.8,[r2(EN[c.WH][0]+1.4),EN[c.WH][1]]); tl.mv('D4',T(294.2),.8,[r2(EN[c.IH][0]+1.4),EN[c.IH][1]]);
  tl.mv('D2',T(296.4),1.6,[8.4,10.6]);
  for(const [a,b,t] of [['D1','MT',294.9],['D3',c.WH,294.6],['D4',c.IH,295.4],['D2','ST',299.3]]) tl.add({k:'te',a,b,t:T(t),d:.9,col:'accent',solid:1});
  return done({id:'tea-p2-enum',title:'導彈齊發・計數・二傳',init,tl,
    steps:[
      {d:T(289),n:N.earth+'・'+N.ice,cap:'大地導彈打最遠 2 人 → D4 從南邊（C）、D3 從東南邊（BC 之間的燈）出發，往對方移動放下地火，再往北走。\n寒冰導彈點坦克 → ST 放在西南（水龍捲的南側），冰圈擴大後會把水龍捲凍成冰牢。',
       who:[['D4','南邊場邊引導，往東移'],['D3','東南場邊引導，往西移'],['ST','西南放冰'],['MT','正義號在西北']]},
      {d:T(293.2)-T(289),n:N.enum,cap:`計數點 2 名 DPS，每個圈裡要剛好 3 人。\n中央縱列（北→南）：D1・${c.WH}・${c.IH}・D2，D3 在上組、D4 在下組。\n上組＝D1・${c.WH}・D3，下組＝D2・${c.IH}・D4。\n同組 2 人都被點 → 只有 D3 和 D4 交換，其他 6 人不動。\n地雷：ST 開減傷踩掉 2 顆。`,
       who:[['D1',`北 1`],[c.WH,'北 2'],[c.IH,'南 1'],['D2','南 2'],['D3','上組（被交換時去下組）'],['D4','下組（被交換時去上組）'],['ST','開減傷踩雷']]},
      {d:7,n:'二傳',cap:`D1↔MT、D2↔ST 固定；D3・D4 就近和本組的治療換（D3↔${c.WH}、D4↔${c.IH}）。\nD2 等 ST 放完冰、踩完雷再過去；ST 踩完就原地等。\n冰圈擴大 → 西邊的水龍捲變成冰牢，一直留到終審閉庭。`,
       who:[['D1','→ MT'],['D2','→ ST（踩完雷後）'],['D3','→ '+c.WH],['D4','→ '+c.IH]]}],
    vary:[...share(o,c),`計數點名的 2 人（目前：${mk.join('・')}${swap?'，D3・D4 交換':''}）`],opts:optsOf(o,['nisi','wh','td','mark'])});
}

/* ---------- 第 2 次水雷・終審・電漿護盾・大火炎放射 ---------- */
function scWT2(o={},prev){
  const c=cast(o), tl=new TL(), T=t=>r2(t-300.5);
  const init=endPos(prev);
  tl.actor(BJ(-9,-9,{dir:315})); tl.actor(CC(2,13.5,{dir:0}));
  tl.actor({id:'icep',kind:'orb',x:-13.9,y:0,r:3,col:'#8fd3ff',n:'冰牢'});
  nisiBadges(tl,c,[[0,INF,2]]);
  wbadge(tl,c.WD,'水',0,T(306.7),'#2f86d6'); wbadge(tl,c.IH,'雷',0,T(306.7),'#b48cff');
  /* MT 把正義號拉到北→東北 */
  tl.mv('bj',T(301),3.5,[7,-11]).turn(T(301),200,3.5,'bj'); tl.walk('MT',T(300.8),3.5,[[0,-15],[8.3,-14.7]]);
  /* 二水：東邊 B */
  const W2=[[11.4,-3.4],[11.8,1.8],[12,4.6]];
  tl.mv(c.WD,T(301.5),3,[16.3,0.2]);
  c.w2.forEach((d,i)=>tl.mv(d,T(301.8),3,W2[i]));
  tl.mv(c.IH,T(301.5),2,[0,2.6]); tl.mv(c.WH,T(301.5),2,[0,-1.7]);
  const free=R8.filter(k=>!['MT','ST',c.WD,c.IH,c.WH,...c.w2].includes(k));
  free.forEach((k,i)=>tl.mv(k,T(301.5),2,[[5,9],[-4,4]][i]||[-3,2]));
  tl.cast(T(303.7),3,N.wt,'殘暴正義號');
  tl.add({k:'c',t:T(304.7),d:2,on:c.WD,r:5,col:'water'}); tl.add({k:'c',t:T(304.7),d:2,on:c.IH,r:3.4,col:'#b48cff'});
  wbadge(tl,c.W3,'水',T(306.8),INF,'#2f86d6'); wbadge(tl,c.WH,'雷',T(306.8),INF,'#b48cff'); wbadge(tl,c.IH,'雷弱',T(306.8),INF,'muted');
  tl.actor({id:'tornado2',kind:'orb',x:16.3,y:0.2,r:2.2,col:'water',n:'活水之怒',show:[T(308.5),T(316)]});
  /* 終審：判決 */
  for(const k of R8){const v=verdict(c,k);tl.add({k:'badge',on:k,s:'判'+v,t:T(309.5),d:INF,col:NC[v],dy:1.15})}
  /* 限制器減檔（電漿護盾）＋大火炎放射 */
  tl.cast(T(310.5),3,N.lc,'巡航驅逐者'); tl.mv('cc',T(308),2,[3,13]).turn(T(308),315,2,'cc');
  tl.mv('ST',T(307.5),2,[0,16]);
  tl.mv('D2',T(308),2,[-0.5,9.5]); tl.mv('D4',T(308),2,[1.5,8.6]);
  tl.mv('MT',T(311),2,[10.2,-9.5]);
  tl.cast(T(311.5),4,N.flare,'殘暴正義號'); tl.add({k:'v',t:T(315),d:1,from:'bj',to:'MT',arc:90,r:30,col:'#d4582a'});
  tl.add({k:'tx',t:T(315),d:2,x:12,y:4,s:'噴火燒掉東邊的水龍捲'});
  return done({id:'tea-p2-wt2',title:'第 2 次水雷・終審・噴火',init,tl,
    steps:[
      {d:T(306.9),n:'第 2 次水雷',cap:`MT 把正義號拉到北邊、再往東北。\n水：${c.WD}（水 D）站 B 點（東約 16 碼），${c.w2.join('・')} 平行往東站到 B 點的內側一起吃。\n雷：${c.IH}（持雷）＋${c.WH} 在場中上下分攤。\n分攤後：水轉給 ${c.W3}（示例）、雷轉給 ${c.WH}；${c.IH} 變雷弱。\n東邊水分攤的位置長出第 2 隻水龍捲。`,
       who:[[c.WD,'B 點：水分攤中心'],[c.w2.join(','),'B 點內側一起吃水'],[c.IH,'場中：雷'],[c.WH,'場中：雷'],['MT','正義號拉到東北']]},
      {d:T(311)-T(306.9),n:'終審（判決）',cap:'全員得到判決 α・β・γ・δ（TH 和 DPS 各一套）。\n終審閉庭時，每個人身上的「毒」顏色要和自己的「判決」一樣。\n→ 三傳：DPS 去找毒的顏色＝自己判決的 TH；四傳：TH 去找毒的顏色＝自己判決的 DPS。',
       who:[['*','記住自己的判決顏色']]},
      {d:T(317)-T(311),n:N.lc+'・'+N.flare,cap:'巡航上電漿護盾，只有正面打得到 → ST 讓巡航面向西北，D2・D4（＋ST）在正面把護盾打掉；D1・D3 繼續打正義號。\n大火炎放射打最近的人 → MT 在正義號東南側往前一步，讓噴火燒到東邊的水龍捲。',
       who:[['MT','讓噴火朝東燒水龍捲'],['ST','巡航面向西北'],['D2,D4','打巡航的護盾'],['*','打正義號']]}],
    vary:[...share(o,c),'判決的配對（隨機）'],opts:optsOf(o,['nisi','wh','td','pair'])});
}

/* ---------- 龍捲風・三傳・第 3 次水雷 ---------- */
function scPass3(o={},prev){
  const c=cast(o), tl=new TL(), T=t=>r2(t-319.5);
  const init=endPos(prev);
  tl.actor(BJ(7,-11,{dir:150})); tl.actor(CC(3,13,{dir:315}));
  tl.actor({id:'icep',kind:'orb',x:-13.9,y:0,r:3,col:'#8fd3ff',n:'冰牢'});
  nisiBadges(tl,c,[[0,T(326),2],[T(326),INF,3]]);
  wbadge(tl,c.W3,'水',0,T(336.2),'#2f86d6'); wbadge(tl,c.WH,'雷',0,T(336.2),'#b48cff');
  /* TH 不動、DPS 找 TH */
  const THP={[c.WH]:[0,-1.7],[c.IH]:[0,2.6],MT:[10.8,-4.5],ST:[2.4,8.5]};
  tl.each(THP,T(320.5),2.4); tl.mv('bj',T(320.5),2.4,[7,-9]);
  const off={[c.WH]:[-1.4,0],[c.IH]:[0.9,1.6],MT:[0,0.8],ST:[1.4,-1.6]};
  for(const d of ['D1','D2','D3','D4']){const th=c.pair.p3[d],p=THP[th]||THP[th];tl.mv(d,T(323.4)+(['D1','D2','D3','D4'].indexOf(d))*.35,1.4,[r2(p[0]+off[th][0]),r2(p[1]+off[th][1])]);tl.add({k:'te',a:d,b:th,t:T(325.6),d:1,col:'accent',solid:1})}
  tl.cast(T(324.6),3,N.whirl,'巡航驅逐者'); rw(tl,T(327.6),1);
  /* 三水（東）・三雷（西，冰牢旁） */
  tl.mv(c.W3,T(330),2.4,[14.5,0]); tl.mv(c.IH,T(330),2.4,[10.5,2.5]); tl.mv(c.w3o,T(330),2.4,[11.2,-2.4]);
  tl.mv(c.WH,T(330),2.4,[-7.3,0]); tl.mv(c.WD,T(330),2.6,[-10.2,0.4]);
  tl.mv('MT',T(330.5),3,[-12,-12]); tl.mv('bj',T(330.8),3,[-6,-12]);
  tl.cast(T(333.2),3,N.wt,'殘暴正義號');
  tl.add({k:'c',t:T(334.2),d:2,on:c.W3,r:5,col:'water'}); tl.add({k:'c',t:T(334.2),d:2,on:c.WH,r:3.4,col:'#b48cff'});
  return done({id:'tea-p2-pass3',title:'龍捲風・三傳・第 3 次水雷',init,tl,
    steps:[
      {d:T(327.6),n:'三傳（D 找 TH）',cap:`TH 不動：${c.WH} 中央偏北、${c.IH} 中央偏南、MT 在東、ST 在南。\nDPS 去找「毒的顏色＝自己判決」的那位 TH 接毒。\n本圖：${Object.entries(c.pair.p3).map(([d,t])=>d+'→'+t).join('、')}。\n龍捲風（全體）前後完成。`,
       who:[['D1,D2,D3,D4','找毒色＝自己判決的 TH'],['MT,ST,H1,H2','原地不動']]},
      {d:T(337)-T(327.6),n:'第 3 次水雷',cap:`水：${c.W3}（持水）在東邊，和 ${c.IH}（雷弱奶）、${c.w3o} 一起分攤。\n雷：${c.WH}（持雷）和 ${c.WD}（水弱 D）在冰牢旁（西）分攤。\nMT 準備把正義號拉到冰牢北邊。`,
       who:[[c.W3,'東：水'],[c.IH+','+c.w3o,'東：一起吃水'],[c.WH,'西：雷'],[c.WD,'西：一起吃雷'],['MT','正義號往西北']]}],
    vary:[...share(o,c),'判決的配對（隨機）→ 三傳的對象跟著變'],opts:optsOf(o,['nisi','wh','td','pair'])});
}

/* ---------- 四傳排隊・螺旋槳強風・終審閉庭 ---------- */
function scQueue(o={},prev){
  const c=cast(o), tl=new TL(), T=t=>r2(t-337.5);
  const init=endPos(prev);
  tl.actor(BJ(-6,-12,{dir:250})); tl.actor(CC(3,13,{dir:315}));
  tl.actor({id:'icep',kind:'orb',x:-13.9,y:0,r:3,col:'#8fd3ff',n:'冰牢'});
  nisiBadges(tl,c,[[0,T(348),3],[T(348),INF,4]]);
  /* 隊列：冰牢正北、西邊場邊，北→南 MT・閒奶・水奶・ST */
  const Q=[[-12.7,-13.2],[-12.9,-9.5],[-13.5,-6.6],[-14,-3.3]];
  const order=['MT',c.IH,c.WH,'ST'];
  tl.mv('bj',T(338),3,[-9,-11]).turn(T(338),270,3,'bj');
  order.forEach((k,i)=>tl.mv(k,T(338.4)+i*.5,3,Q[i]));
  tl.mv('cc',T(338.5),4,[-14,5.5]).turn(T(342),0,1,'cc');
  for(const th of order){const d=c.pair.p4[th],i=order.indexOf(th);tl.mv(d,T(342.6)+i*.4,2.4,[r2(Q[i][0]+1.1),r2(Q[i][1]+.3)]);tl.add({k:'te',a:d,b:th,t:T(346.6)+i*.4,d:1,col:'accent',solid:1})}
  tl.cast(T(351.5),3,N.prop,'巡航驅逐者'); tl.add({k:'box',t:T(353.8),d:.8,from:'cc',w:9,h:44,rot:0,front:1,col:'#8a55d6'});
  tl.add({k:'tx',t:T(352),d:3,x:-5,y:-2,s:'躲在冰牢後面'});
  tl.cast(T(353.5),3,N.gavel,'殘暴正義號'); rw(tl,T(356.5),1);
  return done({id:'tea-p2-queue',title:'四傳排隊・終審閉庭',init,tl,
    steps:[
      {d:T(342.6),n:'TH 先排',cap:`ST 把巡航拉到冰牢正南（西邊場邊）；MT 在三雷快結束時把正義號拉到冰牢北邊，自己貼邊。\nTH 先到冰牢北側沿西邊場邊排成一列（北→南：MT・${c.IH}・${c.WH}・ST）。`,
       who:[['MT','冰牢北側最北'],[c.IH,'第 2'],[c.WH,'第 3'],['ST','最南（把巡航拉到冰牢南）']]},
      {d:T(351)-T(342.6),n:'四傳',cap:`DPS 去找「判決顏色＝自己身上毒的顏色」的 TH，站在他旁邊重疊（換完之後兩人都不要動）。\n本圖：${order.map(t=>t+'←'+c.pair.p4[t]).join('、')}。`,
       who:[['D1,D2,D3,D4','找判決色＝自己毒色的 TH，重疊'],['MT,ST,H1,H2','排好不動']]},
      {d:T(358)-T(351),n:N.prop+'・'+N.gavel,cap:'螺旋槳強風（混亂）從巡航往北吹 → 全員躲在冰牢後面。\n終審閉庭：每個人的毒和判決顏色一致就過關，冰牢和水龍捲消失。',
       who:[['*','冰牢北側不要動']]}],
    vary:[...share(o,c),'判決的配對（隨機）→ 四傳的對象跟著變','實戰紀錄（FFLogs）中是持毒的一方（DPS）先到隊列，TH 再進去重疊；依團隊口號調整'],
    opts:optsOf(o,['nisi','wh','td','pair'])});
}

/* ---------- 終審閉庭後 ---------- */
function scEnd(){
  const tl=new TL(), T=t=>r2(t-359);
  const init={MT:[0,-6],ST:[1.6,-6],H1:[-2,4],H2:[2,4],D1:[-1,2.6],D2:[1,2.6],D3:[-3,5.4],D4:[3,5.4]};
  tl.actor(BJ(-1.2,-9,{dir:180})); tl.actor(CC(1.2,-9,{dir:180}));
  tl.cast(T(363.8),3,N.photon,'巡航驅逐者');
  tl.cast(T(371.8),3,N.punch,'殘暴正義號'); tl.add({k:'c',t:T(373.8),d:1,on:'MT',r:3,col:'tank',share:1});
  tl.mv('ST',T(372),1,[0.6,-6.2]);
  tl.cast(T(378.1),4,N.jump,'殘暴正義號'); tl.mv('D4',T(377),2,[3,16]); tl.add({k:'c',t:T(381.6),d:.6,on:'D4',r:5});
  tl.add({k:'v',t:T(383),d:4,on:'D4',dir:180,arc:90,r:8});
  tl.mv('D4',T(383.2),1,[6,15]);
  tl.cast(T(392),3,N.whirl,'巡航驅逐者'); rw(tl,T(395),1); rw(tl,T(403.1),1);
  tl.add({k:'tx',t:T(405),d:8,x:0,y:0,s:'兩隻同時打倒（約 3:38 前）'});
  return done({id:'tea-p2-end',title:'雙王收尾',init,tl,
    steps:[
      {d:T(371),n:N.photon,cap:'兩隻王拉在一起。光子砲只打兩坦。',who:[['MT,ST','兩隻王拉在一起'],['*','王的南側輸出']]},
      {d:T(377)-T(371),n:N.punch,cap:'雙重火箭拳擊：兩坦分攤。',who:[['MT,ST','重疊分攤'],['*','輸出']]},
      {d:T(386)-T(377),n:N.jump+'・'+N.apoc,cap:'超級跳躍跳最遠的人（由一名遠程到南邊場邊引導），接著末世宣言對最遠的人連續扇形 → 往旁邊跨一步。',who:[['D4','南邊場邊引導跳躍，之後橫移'],['*','留在王附近']]},
      {d:T(414)-T(386),n:N.whirl+'・擊倒',cap:'龍捲風 2 次（全體）。\n兩隻要差不多同時打倒：正義號先倒 → 立刻死刑判決；巡航先倒 → 黑暗命運。',who:[['*','血量對齊後一起打倒']]}],vary:[]});
}

function build(opts){
  const g=id=>opts[id]||{};
  const pick=['nisi','wh','td','pair','mark'], shared={};
  for(const id of Object.keys(opts)) for(const k of pick) if(opts[id]&&opts[id][k]!=null) shared[k]=opts[id][k];
  const S=id=>({...shared,...g(id)});
  const SC={};
  SC['tea-p2-open']=scOpen(S('tea-p2-open'));
  SC['tea-p2-wt1']=scWT1(S('tea-p2-wt1'));
  SC['tea-p2-enum']=scEnum(S('tea-p2-enum'),SC['tea-p2-wt1']);
  SC['tea-p2-wt2']=scWT2(S('tea-p2-wt2'),SC['tea-p2-enum']);
  SC['tea-p2-pass3']=scPass3(S('tea-p2-pass3'),SC['tea-p2-wt2']);
  SC['tea-p2-queue']=scQueue(S('tea-p2-queue'),SC['tea-p2-pass3']);
  SC['tea-p2-end']=scEnd();
  return SC;
}
const ROWS=[
 {id:'tea-p2-whirlwind',t:at(238.3),n:N.whirl,tag:'raid',sc:'tea-p2-open',st:0},
 {id:'tea-p2-nisi',t:at(241.3),n:N.nisi,sc:'tea-p2-open',st:1},
 {id:'tea-p2-linkup',t:at(247.4),n:N.link+'（水雷點名）',sc:'tea-p2-open',st:2},
 {id:'tea-p2-optical',t:at(255.4),n:N.optical+'・'+N.chakram,sc:'tea-p2-open',st:3},
 {id:'tea-p2-photon',t:at(262.5),n:N.photon,tag:'raid',sc:'tea-p2-open',st:4},
 {id:'tea-p2-pass1',t:at(265),n:'一傳',sc:'tea-p2-wt1',st:0},
 {id:'tea-p2-spin',t:at(272.7),n:N.spin,tag:'tank',sc:'tea-p2-wt1',st:1},
 {id:'tea-p2-wt-1',t:at(277.3),n:'第 1 次水雷',tag:'stack',sc:'tea-p2-wt1',st:2},
 {id:'tea-p2-missile',t:at(288.6),n:N.earth+'・'+N.ice,sc:'tea-p2-enum',st:0},
 {id:'tea-p2-enumeration',t:at(292.7),n:N.enum+'・地雷',sc:'tea-p2-enum',st:1},
 {id:'tea-p2-pass2',t:at(295),n:'二傳',sc:'tea-p2-enum',st:2},
 {id:'tea-p2-wt-2',t:at(306.7),n:'第 2 次水雷',tag:'stack',sc:'tea-p2-wt2',st:0},
 {id:'tea-p2-verdict',t:at(309.5),n:'終審（判決）',sc:'tea-p2-wt2',st:1},
 {id:'tea-p2-flare',t:at(315.5),n:N.lc+'・'+N.flare,sc:'tea-p2-wt2',st:2},
 {id:'tea-p2-pass3',t:at(325),n:'三傳（D 找 TH）',sc:'tea-p2-pass3',st:0},
 {id:'tea-p2-whirlwind-2',t:at(327.6),n:N.whirl,tag:'raid',sc:'tea-p2-pass3',st:0},
 {id:'tea-p2-wt-3',t:at(336.2),n:'第 3 次水雷',tag:'stack',sc:'tea-p2-pass3',st:1},
 {id:'tea-p2-queue',t:at(340),n:'TH 先排',sc:'tea-p2-queue',st:0},
 {id:'tea-p2-pass4',t:at(346),n:'四傳',sc:'tea-p2-queue',st:1},
 {id:'tea-p2-gavel',t:at(356.5),n:N.prop+'・'+N.gavel,sc:'tea-p2-queue',st:2},
 {id:'tea-p2-photon-2',t:at(366.8),n:N.photon,tag:'tank',sc:'tea-p2-end',st:0},
 {id:'tea-p2-punch',t:at(374.8),n:N.punch,tag:'tank',sc:'tea-p2-end',st:1},
 {id:'tea-p2-jump',t:at(382.1),n:N.jump+'・'+N.apoc,sc:'tea-p2-end',st:2},
 {id:'tea-p2-kill',t:at(403.1),n:N.whirl+'・同時擊倒',tag:'enrage',sc:'tea-p2-end',st:3,note:'死刑判決 3:38／黑暗命運 3:48'},
];
UWU.register({order:2,key:'bjcc',label:'P2 正義號・巡航',build,rows:ROWS,defaultRow:'tea-p2-nisi'});
})();
