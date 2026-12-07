/* 絕亞 P3：至尊亞歷山大（時間停止 腦死法、時空潛行陣列、次元斷絕陣列 34 固定）
   座標參考：日服「時間停止脳死」「断絶34固定」、FFLogs 實戰紀錄；時間依 cactbot 時間軸（列表時間＝P3 開始後計時） */
(()=>{
const U=window.UWU,{TL,r2,pol,finalize,endPos,badge,rw,INF}=U;
const N={stasis:'時間停止',surety:'誓約神判',severity:'重罰神判',solidarity:'連帶神判',sword:'阿爾法之劍',flare:'大火炎放射',
  heat:'神罰射線',spear:'神聖火焰',inception:'時空潛行陣列',crystal:'審判結晶',heart:'真心',inc:'時空潛行',sacrament:'聖禮',jump:'超級跳躍',
  wormhole:'次元斷絕陣列',lc:'限制器減檔',link:'系統連接',void:'懺悔區',repent:'罪惡感',charge:'超級摧毀者衝擊',apoc:'末世宣言',
  missile:'導彈齊發',inciner:'淨化射線',enum:'計數',holy:'百萬神聖',summon:'召喚亞歷山大',jstorm:'正義旋風',chakram:'雷射戰輪'};
const R8=['MT','ST','H1','H2','D1','D2','D3','D4'];
const T0=485; const at=t=>r2(t-T0);
const BJ=(x,y,o={})=>({id:'bj',kind:'boss',x,y,r:2.4,col:'#a0702a',n:'正義號',...o});
const CC=(x,y,o={})=>({id:'cc',kind:'boss',x,y,r:2.2,col:'#8a55d6',n:'巡航',...o});
const AL=(x,y,o={})=>({id:'al',kind:'boss',x,y,r:3,col:'#c9a227',n:'亞歷山大',...o});
const done=sc=>finalize({noBoss:1,...sc});
const rotP=(p,g)=>{const e=g*Math.PI/180,c=Math.cos(e),s=Math.sin(e);return[r2(p[0]*c-p[1]*s)+0,r2(p[0]*s+p[1]*c)+0]};
const mir=p=>[-p[0],p[1]];
const DB={near:['接近','#3aa860'],far:['禁止','#3a8ee0'],agg:['加重罪','#d04040'],none:['無','muted']};

/* ---------- 時間停止（腦死法） ---------- */
const STASIS_SETS={
  log:{near:['MT','D4'],far:['ST','D2'],agg:['H1','D3'],none:['H2','D1']},
  b:{near:['H1','D1'],far:['MT','D3'],agg:['ST','D2'],none:['H2','D4']},
  c:{near:['ST','D3'],far:['H2','D4'],agg:['MT','D1'],none:['H1','D2']}};
function scStasis(o={}){
  const bjL=o.bj!=='r', S=STASIS_SETS[o.set||'log'], tl=new TL(), T=t=>r2(t-486);
  const M=p=>bjL?p:mir(p);
  const init=Object.fromEntries(R8.map((k,i)=>[k,pol(i*45,1.4)]));
  tl.actor(AL(0,-12,{dir:180,show:[T(491),T(510)]}));
  tl.actor(BJ(...M([-6,0]),{dir:bjL?90:270,show:[T(496),T(510)]})); tl.actor(CC(...M([6,0]),{dir:bjL?270:90,show:[T(496),T(510)]}));
  tl.cast(T(492),8,N.stasis,'至尊亞歷山大');
  for(const k in S) for(const r of S[k]) tl.add({k:'badge',on:r,s:DB[k][0],t:T(492.4),d:T(503.1)-T(492.4),col:DB[k][1]});
  /* 站位（亞歷山大在北；BJ 在左的情況） */
  const POS={};
  POS[S.none[0]]=[-6.1,-2]; POS[S.none[1]]=[-6.1,1.7];
  POS[S.near[0]]=[6.2,-1.5]; POS[S.near[1]]=[5.8,1.5];
  POS[S.far[0]]=[-19,0]; POS[S.far[1]]=[18.6,0];
  POS[S.agg[0]]=[-18.4,-4]; POS[S.agg[1]]=[-18.4,4];
  /* 禁止：自己那側是巡航 → 往巡航走到標點附近吃第 3 刀 */
  const farIn=bjL?S.far[1]:S.far[0];
  const P=Object.fromEntries(Object.entries(POS).map(([k,p])=>[k,M(p)]));
  tl.each(P,T(493.5),3.2);
  tl.mv(farIn,T(497),1.6,bjL?[15.2,0]:[-15.2,0]);
  tl.add({k:'tx',t:T(500),d:9,x:0,y:-17,s:'時間停止中（9 秒）不能動'});
  /* 判定與 3 刀＋2 火 */
  tl.add({k:'te',a:S.near[0],b:S.near[1],t:T(493),d:T(503.1)-T(493),col:'green'});
  tl.add({k:'te',a:S.far[0],b:S.far[1],t:T(493),d:T(503.1)-T(493),col:'#3a8ee0'});
  for(const r of S.agg) tl.add({k:'c',t:T(502.4),d:.7,on:r,r:1.6});
  const swords=[S.near[0],S.near[1],farIn], flares=[S.none[0],S.none[1]];
  [505.1,506.1,507.2].forEach((t,i)=>tl.add({k:'v',t:T(t)-.7,d:.7,from:'cc',to:swords[i],arc:90,r:12}));
  [505.2,507.4].forEach((t,i)=>tl.add({k:'v',t:T(t)-.7,d:.7,from:'bj',to:flares[i],arc:90,r:12,col:'#d4582a'}));
  /* 亞歷山大回中・神罰射線（ST 無敵） */
  tl.actor(AL(0,0,{id:'al2',dir:0,show:[T(511.4),INF]}));
  tl.each({ST:[0,-6.1],MT:[7.9,0.4],H1:[0.2,8.7],H2:[-1.3,8.3],D1:[-3,7.1],D2:[-1.1,8.7],D3:[-0.6,10.1],D4:[2.2,8]},T(511),2.6);
  tl.cast(T(516.5),5,N.heat,'至尊亞歷山大'); tl.add({k:'c',t:T(520.8),d:.7,on:'ST',r:6});
  badge(tl,'ST','無敵',T(520),T(530));
  [524.6,526.7,528.8].forEach(t=>tl.add({k:'v',t:T(t)-.6,d:.6,x:0,y:0,to:'ST',arc:120,r:20}));
  const left=bjL?'正義號':'巡航', right=bjL?'巡航':'正義號';
  return done({id:'tea-p3-stasis',title:N.stasis+'（腦死）',init,tl,
    steps:[
      {d:T(492.4),n:'集合',cap:'進 P3：全員到場中集合。至尊亞歷山大在北邊出現（不能選中）。',who:[['*','場中集合']]},
      {d:T(500)-T(492.4),n:'判決・就位',cap:`讀條時間停止時發 debuff（每種都是 1 名 T/H＋1 名 DPS）：接近（綠線）・禁止（藍線）・加重罪・無。\n以亞歷山大為北，正義號和巡航出現在場中左右兩側（本圖：左＝${left}、右＝${right}）。\n腦死法：只看 debuff，不看哪隻在哪邊。\n・無 debuff → 左邊那隻：T/H 站北側、DPS 站南側\n・接近 → 右邊那隻：T/H 北、DPS 南（兩人靠近）\n・禁止 → T/H 西邊牆邊、DPS 東邊牆邊；自己那側是巡航的人往巡航走到標點附近（吃第 3 刀）\n・加重罪 → 正義號那側的牆邊`,
       who:[[S.none.join(','),'無：左邊那隻（T/H 北・DPS 南）'],[S.near.join(','),'接近：右邊那隻（T/H 北・DPS 南）'],[S.far[0],'禁止：西邊牆邊'],[S.far[1],'禁止：東邊牆邊'],[S.agg.join(','),'加重罪：正義號那側牆邊']]},
      {d:T(509)-T(500),n:'判決・3 刀 2 火',cap:'時間停止結束時判定 debuff。\n巡航的阿爾法之劍打最近 3 人、正義號的大火炎放射打最近 2 人（每人只能吃一下）。\n加重罪的人吃傷害後不能再吃劍或火 → 待在牆邊。',
       who:[[swords.join(','),'吃巡航的劍'],[flares.join(','),'吃正義號的火'],[S.agg.join(','),'牆邊不動']]},
      {d:T(521.5)-T(509),n:'亞歷山大回中',cap:'亞歷山大到場中可以選中。ST 拉仇恨準備吃神罰射線，其他人到南側。',who:[['ST','亞歷山大北側'],['MT','東側待命'],['*','南側']]},
      {d:T(530)-T(521.5),n:N.heat+'・'+N.spear,cap:'神罰射線（仇恨目標的大圓）＋神聖火焰 3 次（大扇形）→ ST 開無敵一起吃，MT 之後挑釁回來。',who:[['ST','無敵吃完'],['MT','之後挑釁'],['*','南側']]}],
    vary:[`正義號在左或右（目前：${left}在左）`,'debuff 的分配（隨機）'],
    opts:[{id:'bj',label:'正義號',val:bjL?'l':'r',options:[['l','在左（西）'],['r','在右（東）']]},
          {id:'set',label:'debuff',val:o.set||'log',options:[['log','示例 1（實戰紀錄）'],['b','示例 2'],['c','示例 3']]}]});
}

/* ---------- 時空潛行陣列 ---------- */
const INC_SETS={
  log:{orb:['ST','D1','MT','H1'],cry:['H2','D2','D3','D4'],far:['MT','D1'],agg:['D2','D3'],shared:'D4'},
  b:{orb:['MT','D2','ST','H2'],cry:['H1','D1','D3','D4'],far:['ST','D3'],agg:['D1','D4'],shared:'D2'}};
function scInception(o={}){
  const g=o.al==='s'?180:0, S=INC_SETS[o.set||'log'], hd={w:0,n:90,e:180,s:270}[o.end||'w'], tl=new TL(), T=t=>r2(t-531);
  const Q=p=>rotP(p,g);
  const init={MT:[0,-7.5],ST:[0,-6.5],H1:[-1,8],H2:[1,8],D1:[-2,7],D2:[2,7],D3:[-1,9.5],D4:[1,9.5]};
  tl.actor(AL(0,0,{dir:0,show:[0,T(541)]}));
  tl.cast(T(533.9),4,N.inception,'至尊亞歷山大');
  tl.actor(AL(...Q([0,-21]),{id:'alN',dir:(180+g)%360,show:[T(551),T(588)]}));
  tl.actor(BJ(-21,0,{dir:90,show:[T(548),INF]}));
  tl.actor({id:'shanoa',x:Q([0,21])[0],y:Q([0,21])[1],r:1.5,col:'#c06090',n:'夏諾雅',show:[T(551),T(566)]});
  /* 綠球連線 4 人：西北・東北・西・東；結晶 4 人：南側方形 */
  const OP=[[-13,-13.2],[13.3,-13.1],[-18.3,-0.2],[18.1,-0.1]];
  const CP=[[5.2,17.4],[-5,17.5],[-5.2,7.2],[5,6.9]];
  S.orb.forEach((r,i)=>tl.mv(r,T(551.5),3,Q(OP[i])));
  S.cry.forEach((r,i)=>tl.mv(r,T(551.5),3,Q(CP[i])));
  S.orb.forEach((r,i)=>{const p=Q(OP[i]),s=[r2(-p[0]*1.15),r2(-p[1]*1.15)];
    tl.actor({id:'orb'+i,kind:'orb',x:s[0],y:s[1],r:1.4,col:'#4fd18b',show:[T(552),T(561)+i*.6]});
    tl.add({k:'te',a:'orb'+i,b:r,t:T(552),d:T(561)+i*.6-T(552),col:'green'});
    tl.mv('orb'+i,T(554),T(560.5)+i*.6-T(554),[r2(p[0]*.82),r2(p[1]*.82)]);
    tl.add({k:'pool',t:T(561)+i*.6,d:T(586)-T(561),x:r2(p[0]*.82),y:r2(p[1]*.82),r:3,col:'#4fd18b'})});
  tl.cast(T(549.4),3,N.crystal,'至尊亞歷山大');
  S.cry.forEach((r,i)=>tl.add({k:'c',t:T(556.6),d:1.6,x:Q(CP[i])[0],y:Q(CP[i])[1],r:4}));
  S.cry.forEach((r,i)=>tl.actor({id:'cry'+i,x:Q(CP[i])[0],y:Q(CP[i])[1],r:1,col:'#9ad0ff',n:'結晶',show:[T(558.2),T(586)]}));
  S.cry.forEach((r,i)=>tl.mv(r,T(558.4),2.6,Q([[-1,-17],[1,-17.5],[-2,-16],[2,-16]][i])));
  /* 真心：從南往北穿過結晶，之後飄到亞歷山大要出現的位置 */
  const end=rotP([-20,8],hd);
  tl.actor({id:'heart',kind:'orb',x:Q([0,21])[0],y:Q([0,21])[1],r:1.6,col:'#ff7fb0',n:N.heart,show:[T(551),T(588)]});
  tl.mv('heart',T(558.5),4,Q([0,9])); tl.mv('heart',T(583),3,end);
  /* 噴火 3 下：MT・ST・北邊的隊友 */
  tl.mv('MT',T(563),2,[-18.2,-0.2]); tl.mv('ST',T(563),2.6,[-17.5,8.1]);
  R8.filter(k=>k!=='MT'&&k!=='ST').forEach((r,i)=>tl.mv(r,T(564.5),3,[r2(-13.4+(i%3)*1.2),r2(-13.6+Math.floor(i/3)*1.3)]));
  [569.5,571.7,573.8].forEach((t,i)=>tl.add({k:'v',t:T(t)-.7,d:.7,from:'bj',to:['MT','ST',S.cry[0]][i],arc:90,r:20,col:'#d4582a'}));
  /* 時空潛行 debuff → 以真心終點為 12 點：9 點＝兩坦＋集團罪、3 點＝其他 */
  tl.cast(T(577),4,N.inc,'至尊亞歷山大');
  for(const r of S.far) tl.add({k:'badge',on:r,s:'禁止',t:T(576.3),d:T(589.1)-T(576.3),col:'#3a8ee0'});
  for(const r of S.agg) tl.add({k:'badge',on:r,s:'加重罪',t:T(576.3),d:T(589.1)-T(576.3),col:'#d04040'});
  tl.add({k:'badge',on:S.shared,s:'集團罪',t:T(576.3),d:T(589.1)-T(576.3),col:'#d4a000'});
  const nine=['MT','ST',S.shared], three=R8.filter(k=>!nine.includes(k));
  const L=rotP([0,18],hd), Rr=rotP([0,-18],hd);
  nine.forEach((r,i)=>tl.mv(r,T(582)+i*.2,3,[r2(L[0]+(i-1)*1.2),r2(L[1])]));
  three.forEach((r,i)=>tl.mv(r,T(582)+i*.2,3,[r2(Rr[0]+(i-2)*1.2),r2(Rr[1])]));
  tl.add({k:'te',a:S.far[0],b:S.far[1],t:T(578),d:T(589.1)-T(578),col:'#3a8ee0'});
  tl.add({k:'c',t:T(588.4),d:.8,on:S.shared,r:3.5,share:1,col:'#d4a000'});
  tl.actor(AL(...end,{id:'alE',dir:(hd+90)%360,show:[T(588),T(593)]}));
  const hv=rotP([0,1],hd);
  tl.add({k:'box',t:T(588.6),d:.9,x:end[0],y:end[1],w:7,h:60,rot:hd});
  tl.add({k:'box',t:T(588.6),d:.9,x:end[0],y:end[1],w:7,h:60,rot:(hd+90)%360});
  /* 十字聖禮後：巡航在中央、正義號在西；3 刀＝H1・H2・禁止 DPS；ST 東牆吃超級跳躍 */
  const blueD=S.far.find(r=>r[0]==='D');
  tl.actor(CC(0,0,{dir:0,show:[T(592),T(599)]}));
  const AFT={H1:[0,-2.2],H2:[0,2.2],[blueD]:[-2.4,0],ST:[18.5,0]};
  for(const r of R8) if(!AFT[r]) AFT[r]=[r2(6.6+R8.indexOf(r)*.15),r2(-1.5+(R8.indexOf(r)%3)*1.2)];
  tl.each(AFT,T(590.6),2.6);
  [595.3,596.4,597.5].forEach((t,i)=>tl.add({k:'v',t:T(t)-.6,d:.6,from:'cc',to:['H1','H2',blueD][i],arc:90,r:9}));
  tl.cast(T(594.3),4,N.jump,'殘暴正義號'); tl.add({k:'c',t:T(597.6),d:.7,on:'ST',r:6});
  return done({id:'tea-p3-inception',title:N.inception,init,tl,
    steps:[
      {d:T(551.5),n:N.inception+' 讀條',cap:`亞歷山大消失後出現在北或南（本圖：${g?'南':'北'}），該方向當作臨時北。正義號在西、巡航在東，夏諾雅在對面。\n先打亞歷山大的時間到這裡結束。`,who:[['*','場中']]},
      {d:T(558.4)-T(551.5),n:'綠球・'+N.crystal,cap:`4 顆綠球從場外連線 4 人（本圖：${S.orb.join('・')}）→ 拉到自己的位置附近引爆（綠球碰到別人會直接爆；綠圈不能重疊）。\n審判結晶點另外 4 人（${S.cry.join('・')}）→ 在真心那側（臨時南）排成方形，中間留出讓真心直線通過的通道。`,
       who:[[S.orb.join(','),'拉綠球到西北・東北・西・東'],[S.cry.join(','),'臨時南側排方形放結晶']]},
      {d:T(569)-T(558.4),n:N.heart+'吃結晶',cap:'結晶放完全員往臨時北跑。真心往北移動會碰到 4 個結晶變金色（全員得到英格瑪秘典，P4 要用）。\n真心碰到綠圈 → 團滅。',who:[['*','往北跑，避開綠圈']]},
      {d:T(576)-T(569),n:N.flare+' 3 下',cap:'正義號（西）的大火炎放射打最近的 3 人，每人只能吃 1 下。\nMT 第 1 下、ST 第 2 下，第 3 下由北邊等待的隊友吃。',who:[['MT','第 1 下'],['ST','第 2 下'],[S.cry[0],'第 3 下'],['*','北邊集合']]},
      {d:T(589.4)-T(576),n:N.inc+'・'+N.sacrament,cap:`亞歷山大會出現在真心的終點，並放十字聖禮。\n以真心終點為 12 點：9 點方向（左）站兩坦＋集團罪（3 人分攤）、3 點方向（右）站其他人。\n禁止（藍線）一人一邊。`,
       who:[['MT,ST,'+S.shared,'9 點方向（集團罪分攤）'],[three.join(','),'3 點方向']]},
      {d:T(600)-T(589.4),n:N.sword+'・'+N.jump,cap:`巡航出現在場中、正義號在西。\n${'H1'} 北・${'H2'} 南・${blueD}（禁止 DPS）西 → 吃 3 刀。\nST 到東邊牆邊吃超級跳躍（跳最遠的人），其他人在巡航和東牆之間。`,
       who:[['H1','巡航北側'],['H2','巡航南側'],[blueD,'巡航西側'],['ST','東牆：超級跳躍'],['*','巡航和東牆之間']]}],
    vary:[`亞歷山大出現在北或南（目前：${g?'南':'北'}）`,`真心終點（亞歷山大出現）的方向（目前：${{w:'西',n:'北',e:'東',s:'南'}[o.end||'w']}）`,'綠球・結晶・debuff 的分配（隨機）'],
    opts:[{id:'al',label:'亞歷山大',val:g?'s':'n',options:[['n','北'],['s','南']]},
          {id:'end',label:'真心終點',val:o.end||'w',options:[['w','西'],['n','北'],['e','東'],['s','南']]},
          {id:'set',label:'分配',val:o.set||'log',options:[['log','示例 1（實戰紀錄）'],['b','示例 2']]}]});
}

/* ---------- 次元斷絕陣列（34 固定） ---------- */
const WH_SETS={log:{D2:1,D1:2,D3:3,D4:4,H1:5,H2:6,MT:7,ST:8},b:{MT:1,ST:2,H1:3,H2:4,D1:5,D2:6,D3:7,D4:8},c:{D3:1,H2:2,MT:3,D1:4,ST:5,D4:6,H1:7,D2:8}};
function scWormhole(o={}){
  const bjNW=o.bj!=='ne', ns=WH_SETS[o.nums||'log'], tl=new TL(), T=t=>r2(t-623);
  const num=Object.fromEntries(Object.entries(ns).map(([k,v])=>[v,k]));
  const NW=[-12.8,-13.4],NE=[12.6,-13.4],SW=[-12.7,12.8],SE=[12.5,12.5];
  const VW=[-16.5,-1],VE=[16.5,1];
  const init=Object.fromEntries(R8.map((k,i)=>[k,pol(i*45,1.4)]));
  tl.actor(AL(0,0,{dir:180,show:[0,T(632)]}));
  tl.cast(T(625.3),4,N.wormhole,'至尊亞歷山大');
  tl.actor(AL(0,22,{id:'alS',dir:0,show:[T(634),T(690)]}));
  const bjP=bjNW?[-15,-15]:[15,-15], ccP=bjNW?[15,-15]:[-15,-15];
  tl.actor(BJ(...bjP,{dir:135,show:[T(634),INF]})); tl.actor(CC(...ccP,{dir:180,show:[T(634),INF]}));
  tl.cast(T(634.7),3,N.lc,'巡航驅逐者');
  for(const k of R8) tl.add({k:'badge',on:k,s:String(ns[k]),t:T(641.7),d:T(666)-T(641.7),col:ns[k]%2?'#3a8ee0':'#d04040'});
  /* 戰輪：全員中央 */
  tl.cast(T(643.5),6,N.chakram,'蒸氣戰輪'); tl.add({k:'tx',t:T(643.5),d:5,x:0,y:-6,s:'全員中央躲戰輪'});
  /* 懺悔區 */
  for(const v of [VW,VE]){tl.add({k:'tw',t:T(645.6),d:T(655.6)-T(645.6),x:v[0],y:v[1],r:5,s:'懺悔'});tl.add({k:'tw',t:T(655.6),d:4.1,x:v[0],y:v[1],r:4,s:'懺悔'});tl.add({k:'tw',t:T(659.7),d:4.3,x:v[0],y:v[1],r:3,s:'懺悔'})}
  /* 就位 */
  const jump=bjNW?4:3, apocB=bjNW?1:2;
  const START={1:NW,2:NE,3:SW,4:SE,5:[-17,-7.5],6:[17,-7.5],7:[-18.5,-3],8:[18.5,-3]};
  for(let n=1;n<=8;n++) tl.mv(num[n],T(649.2),1.6,START[n]);
  /* 處理順序 */
  const ccAt=(t,pt,dir)=>{tl.mv('cc',T(t)-1.2,.3,pt).turn(T(t)-1.2,dir,.3,'cc')};
  const sw=(n,t,spot,dir)=>{const p=[r2(spot[0]*.86),r2(spot[1]*.86)];ccAt(t,p,dir);tl.add({k:'v',t:T(t)-.7,d:.7,from:'cc',dir,arc:90,r:8});tl.add({k:'mk',s:n+' 號',t:T(t)-1.6,d:1.6,on:num[n],col:'#3a8ee0'})};
  const ch=(n,t,to)=>{tl.add({k:'box',t:T(t)-.8,d:.8,from:'cc',toward:num[n],w:5,h:44,front:1});tl.add({k:'mk',s:n+' 號',t:T(t)-1.6,d:1.6,on:num[n],col:'#d04040'})};
  sw(1,650.9,NW,315); ch(2,652.4); sw(3,655.2,SW,225); ch(4,656.7); sw(5,659.5,NW,315); ch(6,660.8); sw(7,663.6,SW,225); ch(8,665.1);
  /* 超級跳躍 → 離正義號最遠的 3／4 號；末世宣言由 1／2 號引導 */
  tl.cast(T(647.9),3,N.jump,'殘暴正義號');
  tl.mv('bj',T(650.6),.4,bjNW?SE:SW); tl.add({k:'c',t:T(650.4),d:.6,on:num[jump],r:6});
  tl.add({k:'v',t:T(653.3),d:5.6,from:'bj',to:num[apocB],arc:40,r:34,col:'#d4582a'});
  tl.mv(num[jump],T(651.3),1,bjNW?[14.6,14.4]:[-14.6,14.4]);
  /* 十字聖禮（亞歷山大在南） */
  tl.cast(T(651.9),6,N.sacrament,'至尊亞歷山大');
  tl.add({k:'box',t:T(657.2),d:.9,x:0,y:22,w:7,h:60,rot:0}); tl.add({k:'box',t:T(657.2),d:.9,x:0,y:20,w:7,h:60,rot:90});
  /* 踩懺悔區：西 5→7→1、東 6→8→2 */
  const soak=(n,t,v)=>tl.mv(num[n],T(t)-1.8,1.4,v);
  soak(5,655.6,VW); soak(6,655.6,VE); tl.mv(num[5],T(656),2.2,NW); tl.mv(num[6],T(656),2.2,NE);
  soak(7,659.7,VW); soak(8,659.7,VE); tl.mv(num[7],T(660.1),2.2,SW); tl.mv(num[8],T(660.1),2.2,SE);
  tl.mv(num[1],T(660),2.2,VW); tl.mv(num[2],T(660),2.2,VE);
  /* 3・4 號處理完回中；最後全員回中 */
  tl.walk(num[3],T(656),2.6,[[-18,4],[-6,4]]); tl.walk(num[4],T(657.5),2.6,[[18,6],[6,4]]);
  tl.mv(num[jump===4?3:4],T(661),1,[0,4]);
  tl.each(Object.fromEntries(R8.map((k,i)=>[k,pol(i*45,1.6)])),T(666.4),2.4);
  tl.cast(T(665.5),4.5,N.inciner,'至尊亞歷山大'); tl.add({k:'c',t:T(669.4),d:.8,x:0,y:0,r:4,share:1});
  /* 計數：北＝兩坦＋1、南＝兩補＋1、其他 2 人在外 */
  const ENU={MT:[0,-7.2],ST:[-0.6,-8.4],D1:[0.8,-6.6],H1:[-0.5,6.7],H2:[0.8,7],D4:[0,5.6],D2:[-7,-1.6],D3:[-7,1.6]};
  tl.each(ENU,T(671),2.2);
  for(const m of ['MT','H1']) tl.add({k:'c',t:T(673.4),d:1.5,on:m,r:4,ghost:1,col:'#e0b000'});
  tl.cast(T(678.9),4,N.holy,'至尊亞歷山大'); rw(tl,T(682.9),1); rw(tl,T(690),1);
  tl.each({H1:[-1,7],H2:[1,7],D1:[-2,8.5],D2:[2,8.5],D3:[-1,10],D4:[1,10]},T(676),2);
  const posTxt={1:'西北紅圈',2:'東北紅圈',3:'西南紅圈',4:'東南紅圈',5:'西北（偏西）',6:'東北（偏東）',7:'西',8:'東'};
  return done({id:'tea-p3-wormhole',title:N.wormhole+'（34 固定）',init,tl,
    steps:[
      {d:T(641.7),n:N.wormhole+'・'+N.lc,cap:`亞歷山大固定出現在南邊。正義號和巡航在北邊的兩個斜角（本圖：正義號在${bjNW?'西北':'東北'}）。\n限制器減檔：1～8 號點名（奇數＝阿爾法之劍、偶數＝衝鋒）。`,who:[['*','場中']]},
      {d:T(649.2)-T(641.7),n:N.chakram+'・'+N.void,cap:'系統連接 → 戰輪光束 → 全員在場中躲。\n東西兩邊出現懺悔區（生成後第 10・14・18 秒判定，每次都要有人在裡面，否則團滅；越來越小）。',who:[['*','場中躲戰輪，記住號碼']]},
      {d:T(654)-T(649.2),n:'1・2 號・'+N.jump,cap:`34 固定：1 西北、2 東北、3 西南、4 東南的紅圈；5・7 在西側、6・8 在東側待命。\n超級跳躍跳離正義號最遠的人＝${jump} 號（3・4 號都要會引導）。\n末世宣言從跳躍落點打最遠的人 → ${apocB} 號留在紅圈上引導，結束前不要動。`,
       who:[[num[1],'1 號：西北紅圈，面外吃劍'],[num[2],'2 號：東北紅圈吃衝鋒'],[num[jump],jump+' 號：吃超級跳躍後往外移'],[num[apocB],'引導末世宣言（不要動）']]},
      {d:T(658)-T(654),n:'3・4 號・'+N.sacrament,cap:'3 號西南吃劍（面外、防擊退）、4 號東南吃衝鋒。\n十字聖禮從亞歷山大（南）放十字：一條貼南側東西向、一條南北向穿過場中。\n5・6 號踩第 1 次懺悔區（西 5、東 6）後馬上沿外圈到北邊紅圈。',
       who:[[num[3],'西南：劍'],[num[4],'東南：衝鋒'],[num[5],'西懺悔區 → 西北紅圈'],[num[6],'東懺悔區 → 東北紅圈']]},
      {d:T(662)-T(658),n:'5・6 號',cap:'5 號西北吃劍、6 號東北吃衝鋒。\n7・8 號踩第 2 次懺悔區（西 7、東 8）後往南到紅圈。\n1・2 號引導完末世宣言 → 從外圈繞到懺悔區準備第 3 次。',
       who:[[num[5],'西北：劍'],[num[6],'東北：衝鋒'],[num[7],'西懺悔區 → 西南紅圈'],[num[8],'東懺悔區 → 東南紅圈'],[num[1]+','+num[2],'第 3 次懺悔區']]},
      {d:T(666.4)-T(662),n:'7・8 號',cap:'7 號西南吃劍、8 號東南吃衝鋒；1・2 號踩第 3 次懺悔區（西 1、東 2）。',
       who:[[num[7],'西南：劍'],[num[8],'東南：衝鋒'],[num[1],'西懺悔區'],[num[2],'東懺悔區']]},
      {d:T(673)-T(666.4),n:N.inciner,cap:'導彈齊發（點 2 人計數）→ 淨化射線：全員到中央 8 人分攤，開減傷。',who:[['*','中央分攤']]},
      {d:T(682)-T(673),n:N.enum,cap:'計數：被點的 2 人各自的圈要剛好 3 人。\n北＝兩坦＋D1、南＝兩補＋D4，D2・D3 在圈外（被點到時依隊伍規則替換）。',who:[['MT,ST,D1','北圈'],['H1,H2,D4','南圈'],['D2,D3','圈外']]},
      {d:T(694)-T(682),n:N.holy+' ×2',cap:'百萬神聖 2 連（全體）→ 第 1 發前就把 15 秒的減傷開好，才能蓋到第 2 發。',who:[['*','開減傷']]}],
    vary:[`正義號在西北或東北（目前：${bjNW?'西北 → 跳 4 號、1 號引導末世宣言':'東北 → 跳 3 號、2 號引導末世宣言'}）`,'號碼分配（隨機）'],
    opts:[{id:'bj',label:'正義號',val:bjNW?'nw':'ne',options:[['nw','西北'],['ne','東北']]},
          {id:'nums',label:'號碼',val:o.nums||'log',options:[['log','示例 1（實戰紀錄）'],['b','示例 2'],['c','示例 3']]}]});
}

function scSummon(){
  const tl=new TL(), T=t=>r2(t-695);
  const init={MT:[0,-7],ST:[3,-7],H1:[-1,7],H2:[1,7],D1:[-2,8.5],D2:[2,8.5],D3:[-1,10],D4:[1,10]};
  tl.cast(T(696.4),3,N.summon,'至尊亞歷山大');
  tl.actor(BJ(-8,-6,{dir:90,show:[T(705),INF]})); tl.actor(CC(8,-6,{dir:270,show:[T(705),INF]}));
  tl.add({k:'tx',t:T(706),d:10,x:0,y:0,s:'正義旋風＋水波 → 打倒兩隻'});
  tl.each({MT:[-8,-9],ST:[8,-9],H1:[-2,2],H2:[2,2],D1:[-6,-3],D2:[6,-3],D3:[-3,4],D4:[3,4]},T(706),2);
  return done({id:'tea-p3-summon',title:N.summon,init,tl,
    steps:[{d:T(700),n:N.summon,cap:'百萬神聖後召喚亞歷山大，進入三體（正義號＋巡航再次登場）。',who:[['*','準備']]},
           {d:T(716)-T(700),n:N.jstorm+'・擊倒',cap:'正義旋風與水波 → 打倒正義號和巡航（約 4:07 前，否則黑暗命運）。\n之後亞歷山大的神聖審判演出 → 進入 P4。',who:[['MT,ST','各拉一隻'],['*','輸出']]}],vary:[]});
}

function build(opts){
  const g=id=>opts[id]||{};
  const SC={};
  SC['tea-p3-stasis']=scStasis(g('tea-p3-stasis'));
  SC['tea-p3-inception']=scInception(g('tea-p3-inception'));
  SC['tea-p3-wormhole']=scWormhole(g('tea-p3-wormhole'));
  SC['tea-p3-summon']=scSummon();
  return SC;
}
const ROWS=[
 {id:'tea-p3-stasis',t:at(492),n:N.stasis+'（判決）',sc:'tea-p3-stasis',st:1},
 {id:'tea-p3-stasis-hit',t:at(503.1),n:'判決・劍 3 火 2',sc:'tea-p3-stasis',st:2},
 {id:'tea-p3-heat',t:at(521.5),n:N.heat+'・'+N.spear,tag:'tank',sc:'tea-p3-stasis',st:4},
 {id:'tea-p3-inception',t:at(537.9),n:N.inception,sc:'tea-p3-inception',st:0},
 {id:'tea-p3-crystal',t:at(552.4),n:'綠球・'+N.crystal,sc:'tea-p3-inception',st:1},
 {id:'tea-p3-heart',t:at(558.2),n:N.heart+'吃結晶',sc:'tea-p3-inception',st:2},
 {id:'tea-p3-flare',t:at(569.5),n:N.flare+' 3 下',tag:'tank',sc:'tea-p3-inception',st:3},
 {id:'tea-p3-inc',t:at(581),n:N.inc+'・'+N.sacrament,sc:'tea-p3-inception',st:4},
 {id:'tea-p3-jump',t:at(595.3),n:N.sword+'・'+N.jump,sc:'tea-p3-inception',st:5},
 {id:'tea-p3-heat-2',t:at(610.9),n:N.heat+'・'+N.spear,tag:'tank',sc:'tea-p3-inception',st:5,note:'MT 吃（ST 已用過無敵）'},
 {id:'tea-p3-wormhole',t:at(629.3),n:N.wormhole+'（1～8 號）',sc:'tea-p3-wormhole',st:0},
 {id:'tea-p3-void',t:at(643.7),n:N.chakram+'・'+N.void,sc:'tea-p3-wormhole',st:1},
 {id:'tea-p3-wh-12',t:at(650.9),n:'1・2 號・'+N.jump,sc:'tea-p3-wormhole',st:2},
 {id:'tea-p3-wh-34',t:at(655.2),n:'3・4 號・'+N.sacrament,sc:'tea-p3-wormhole',st:3},
 {id:'tea-p3-wh-56',t:at(659.5),n:'5・6 號',sc:'tea-p3-wormhole',st:4},
 {id:'tea-p3-wh-78',t:at(663.6),n:'7・8 號',sc:'tea-p3-wormhole',st:5},
 {id:'tea-p3-inciner',t:at(670),n:N.inciner,tag:'stack',sc:'tea-p3-wormhole',st:6},
 {id:'tea-p3-enum',t:at(674.6),n:N.enum,sc:'tea-p3-wormhole',st:7},
 {id:'tea-p3-holy',t:at(682.9),n:N.holy+'（2 連）',tag:'raid',sc:'tea-p3-wormhole',st:8},
 {id:'tea-p3-summon',t:at(699.4),n:N.summon+'（三體）',sc:'tea-p3-summon',st:0},
];
UWU.register({order:3,key:'prime',label:'P3 至尊亞歷山大',build,rows:ROWS,defaultRow:'tea-p3-stasis'});
})();
