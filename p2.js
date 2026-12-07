/* P2 伊弗利特 — 新ミント */
(function(){
const {R,INF,r2,pol,grid,omit,TL,badge,rw,finalize,posAt,endPos}=UWU;

const N={cyclone:'深紅旋風',plume:'光輝炎柱',hellfire:'地獄之火炎',vulcan:'火神爆裂',incin:'烈焰焚燒',fetters:'火獄之鎖',nails:'火獄之楔',howl:'灼熱咆哮',eruption:'地火噴發',crush:'火焰粉碎'};
const SEAR='灼';
const OTHER={H1:'H2',H2:'H1'};
const DIRN={0:'北',90:'東',180:'南',270:'西'};
const dirName=a=>DIRN[(Math.round(a/90)*90%360+360)%360];
const BOSS={bossName:'伊弗利特',bossCol:'var(--ifrit)',bossR:2.8};
/* 旋轉（順時針 t 度），n=-1 時先左右鏡像 */
const rot=(t=0,n=1)=>{const e=t*Math.PI/180,o=Math.cos(e),s=Math.sin(e);return{pt:([x,y])=>{const c=x*n;return[r2(c*o-y*s)+0,r2(c*s+y*o)+0]},dir:a=>(((n<0?-a:a)+t)%360+360)%360}};
const mapPt=(m,Q)=>Object.fromEntries(Object.entries(m).map(([k,p])=>[k,Q.pt(p)]));
/* 灼熱：每 6 秒在帶的人身上爆一次大圓 */
const sear=(tl,on,t)=>tl.add({k:'c',t:r2(t-1.2),d:1.2,on,r:14});
/* 突進：穿過中心的長條 */
const charge=(tl,t,d,rotDeg,w=18)=>tl.add({k:'box',t:r2(t),d:r2(d),x:0,y:0,w,h:46,rot:rotDeg});
const ifritActor=(id,x,y,o={})=>({id,kind:'boss',x,y,r:2.8,col:'var(--ifrit)',n:'伊弗利特',...o});
const invuln=(tl,on,t,d)=>{tl.add({k:'mk',icon:'buster',t,d,on});tl.add({k:'badge',on,s:'無敵',t,d,col:'accent'})};
const done=sc=>finalize({...BOSS,...sc});

/* ---------- 場地標點 ---------- */
function scWaymarks(){
  return done({id:'ifrit-waymarks',title:'場地標點',init:{},tl:new TL(),noBoss:1,
    steps:[{d:1,n:'擺放方式',cap:'和 P1 相同：1 放中央，A・B・C・D 放在 1 的東南西北內側。\n北邊場邊放 2，東北場邊放 3（不使用 4）。',who:[]}],vary:[]});
}

/* ---------- 登場 ---------- */
const BE=[[0,-7],[7,0],[0,7],[-7,0],[11,-11],[11,11],[-11,11],[-11,-11],[0,-18],[-18,0]];
const RE={D4:[15.4,-2.9],D1:[15.4,0],H1:[15.4,2.9],MT:[17.3,-3.6],ST:[17.3,-1.2],D2:[17.3,1.2],H2:[17.3,3.6],D3:[18.8,0]};
const UE={ST:[0,3.9],MT:[-1.4,-3.9],D1:[1.4,-3.9],D2:[-2.8,-6.2],D3:[0,-6.2],D4:[2.8,-6.2],H1:[-1.4,-8.5],H2:[1.4,-8.5]};
const DE={...UE,MT:[-7,0]};
const FROM={n:0,e:90,s:180,w:270};
function scEntry(o={}){
  const from=FROM[o.from]!=null?o.from:'n', side=o.side==='l'?'l':'r';
  const d=FROM[from], a=rot(d,side==='l'?-1:1), tl=new TL();
  const s=a.pt([0,-19.5]), l=a.pt([0,32]);
  tl.actor(ifritActor('ifritE',s[0],s[1],{dir:a.dir(180),show:[0,5.7]}));
  tl.cast(2.1,3,N.cyclone,'伊弗利特'); charge(tl,2.1,3,a.dir(0));
  tl.mv('ifritE',5.05,.45,l);
  tl.cast(5.2,.9,N.plume,'伊弗利特');
  for(const p of BE){const c=a.pt(p);tl.add({k:'c',t:2.1,d:4,x:c[0],y:c[1],r:8})}
  tl.each(mapPt(RE,a),2.15,2.9);
  tl.cast(9.4,3,N.hellfire); rw(tl,10.4,2);
  tl.each(DE,6.2,3.8);
  const safe=dirName(a.dir(90)), fromN=dirName(d);
  return done({id:'ifrit-entry',title:'登場',init:{...grid([0,0]),boss:[0,0]},bossDir:180,bossShow:[9.3,INF],tl,
    steps:[
      {d:2.4,n:'出現在場邊',cap:'迦樓羅倒下後全員到中央集合。\n伊弗利特會出現在東南西北其中一邊的場邊，轉動視角先找到他。',
       who:[['*','在中央集合，找伊弗利特的位置']]},
      {d:4.2,n:'突進與炎柱',cap:'整個場地布滿圓圈（光輝炎柱），只剩場邊東南西北中的 2 處安全。\n伊弗利特正面突進會再吃掉其中 1 處 → 衝刺到突進旁邊的安全點。',
       who:[['*','開衝刺，跑到突進旁邊的安全點']]},
      {d:6.4,n:N.hellfire,cap:'伊弗利特回到中央，放全體攻擊（地獄之火炎）。\n仇恨會重置 → 坦克確認姿態。王面南：ST 在南，其他人到北。\n（第 1 輪烈焰焚燒由 ST 吃）',
       who:[['ST','到伊弗利特南側（正面）'],['MT','站到 D 點上'],['*','到伊弗利特北側（背後）']]}],
    vary:[`伊弗利特出現的方向與留下的安全點（目前：從${fromN}邊突進、安全點在${safe}邊）`],
    opts:[{id:'from',label:'出現方向',val:from,options:[['n','北'],['e','東'],['s','南'],['w','西']]},
          {id:'side',label:'安全點',val:side,options:[['r','突進方向的右手邊'],['l','突進方向的左手邊']]}]});
}

/* ---------- 火神爆裂・烈焰焚燒 ---------- */
function scVulcan(){
  const tl=new TL();
  tl.add({k:'c',t:1,d:1.6,x:0,y:0,r:21,share:1});
  tl.add({k:'ring',t:1.8,d:.9,x:0,y:0,r0:3,r1:20});
  tl.add({k:'tx',t:.6,d:2.8,x:0,y:12.5,s:'護盾吸收全部傷害就不會被擊退',size:.95});
  invuln(tl,'ST',3.6,9.2);
  for(const t of [5.5,8.6,12.7]) tl.add({k:'v',t:r2(t-1.3),d:1.3,x:0,y:0,dir:180,arc:120,r:15,share:1});
  return done({id:'ifrit-vulcan',title:'火神爆裂・烈焰焚燒',init:{...DE,boss:[0,0]},bossDir:180,tl,
    steps:[
      {d:3.4,n:N.vulcan,cap:'全體擊退（火神爆裂）。\n傷害被護盾完全吸收就不會被擊退 → 地獄之火炎後先上好護盾。',
       who:[['H2','先給全員上護盾'],['*','原地吃']]},
      {d:10.2,n:N.incin,cap:'對坦克放 3 次正面扇形（每次疊易傷）。\n可由一名坦克開無敵吃完 3 次，或每次換坦。\n這一輪 ST 吃，2:20 那輪由 MT 吃。伊弗利特維持面南。',
       who:[['ST','在南側吃完 3 次（無敵）'],['MT','在 D 點待命（沒有無敵就換坦）'],['*','留在伊弗利特北側不要動']]}],vary:[]});
}

/* ---------- 火獄之楔 ---------- */
const relNorth=n=>((337.5+45*(Number(n)||0))%360+360)%360;
const NE={MT:[0,-7.6],ST:[2.6,-1.7],D1:[-1.5,.3],D2:[1.5,.3],H1:[-1.4,2.8],H2:[1.4,2.8],D3:[-3.4,-6.2],D4:[3.4,-6.2]};
const NAIL_GROW={1:16.3,2:16.3,3:20.3,4:20.3}, NAIL_BREAK={1:21.4,2:23.4,3:25.4,4:27.4};
const CIRC=['','①','②','③','④'];
function eruptLine(n){
  const r=n*67.5,d=pol(r,12),t=pol(r-90*n,1),a=[d[0]-t[0]*12.5,d[1]-t[1]*12.5],i=[d[0]+t[0]*12.5,d[1]+t[1]*12.5];
  return [0,1,2,3].map(s=>[r2(a[0]+(i[0]-a[0])*s/3),r2(a[1]+(i[1]-a[1])*s/3)]);
}
const TZ_OPTS=[0,1,2,3,4,5,6,7].map(n=>[String(n),`樣式 ${n+1}（順時針轉 ${n*45}°）`]);
function scNails(o={}){
  const tz=String(Number(o.tz)||0), tl=new TL(), i=rot(relNorth(tz));
  const fet=['D1','D2','D3','D4'].includes(o.fet)?o.fet:'D1';
  const l=o.sear==='H2'?'H2':'H1';
  const h=mapPt(NE,i);
  for(const c of [1,2,3,4]){
    const m=i.pt(pol(-22.5+[0,-90,135,0,45][c],11.5));
    tl.actor({id:`nail${c}`,kind:'nail',x:m[0],y:m[1],r:1.4,col:'var(--ifrit)',inside:1,n:CIRC[c],show:[1.1,NAIL_GROW[c]]});
    tl.actor({id:`nailB${c}`,kind:'nail',x:m[0],y:m[1],r:2,col:'var(--ifrit)',inside:1,n:CIRC[c],show:[NAIL_GROW[c],NAIL_BREAK[c]]});
    rw(tl,r2(NAIL_BREAK[c]-.6),.6);
  }
  tl.mv('MT',.6,2,h.MT).mv('boss',1,1.8,i.pt([0,-4])).turn(2.9,i.dir(0));
  tl.each(Object.fromEntries(['ST','D1','D2','H1','H2'].map(k=>[k,h[k]])),.4,2.2);
  const p={D3:eruptLine(-1).map(i.pt),D4:eruptLine(1).map(i.pt)};
  tl.mv('D3',.6,3.4,p.D3[0]).mv('D4',.6,3.4,p.D4[0]);
  tl.add({k:'te',a:'ST',b:fet,t:6.1,d:16,col:'fire',solid:1});
  tl.cast(6.2,2,N.howl).add({k:'mk',icon:'target',t:6.2,d:2,on:l});
  badge(tl,l,SEAR,8.2,26.4,'fire');
  tl.mv(l,8.3,2.8,i.pt([0,18.6]));
  for(const c of [14.2,20.2,26.2]) sear(tl,l,c);
  tl.mv(l,26.6,2.6,h[l]);
  tl.cast(11.1,2.5,N.eruption);
  for(let c=0;c<4;c++){const m=11.3+2*c;for(const k of ['D3','D4']){const D=p[k][c];tl.add({k:'c',t:r2(m),d:3,x:D[0],y:D[1],r:8});if(c>0) tl.mv(k,r2(m-1.9),1.9,D)}}
  tl.mv('D3',18.4,1.8,h.D3).mv('D4',18.4,1.8,h.D4);
  const T=i.pt([0,-12]); tl.add({k:'tx',t:27.6,d:1.8,x:T[0],y:T[1],s:'覺醒',size:1.3});
  return done({id:'ifrit-nails',title:N.nails,init:{...UE,boss:[0,0]},bossDir:180,tl,
    steps:[
      {d:6.1,n:'楔出現',cap:'4 根火獄之楔排成梯形出現（角度每次不同）。\n每根先被地火噴發打 2 次再打破，伊弗利特才會覺醒。\nMT 把王轉向間距較窄的 2 根（上底），遠程（D3・D4）到下底兩端外側。',
       who:[['MT','把伊弗利特轉向上底那側'],['D3','到下底左端（① 外側）'],['D4','到下底右端（② 外側）'],['*','在中央集合']]},
      {d:5.2,n:'鎖鏈與灼熱',cap:'仇恨第 2 名和一名 DPS 被火獄之鎖連線：降低傷害＋持續傷害，距離越遠越痛。\n一名治療被點灼熱 → 到下底外側的場邊。\n灼熱每 6 秒放一次大圓圈，共 3 次，不要靠近。',
       who:[[l,'中灼熱後到下底外側的場邊'],['ST','維持仇恨第 2 名（接鎖鏈）'],['D3,D4','在下底兩端等'],['*','在中央等，不要靠近下底那側']]},
      {d:9.7,n:N.eruption,cap:'最遠的 2 人（D3・D4）腳下連續 4 次地火噴發。\n從下底端點直直走到上底端點放圈，每根楔各被打到 2 次後會變大。\n其他人留在中央。',
       who:[['D3','從 ① 外側直走到 ③ 外側'],['D4','從 ② 外側直走到 ④ 外側'],[l,'在場邊放灼熱'],['*','在中央等，慢慢削楔']]},
      {d:8.4,n:'打破楔（反 Z）',cap:'打破順序是反 Z：① 下底左 → ② 下底右 → ③ 上底左 → ④ 上底右。\n每打破一根都會全體傷害 → 間隔開來打。\n4 根全破伊弗利特覺醒，灼熱結束的治療也回中央。',
       who:[['D1','打破 ① 楔'],['D2','打破 ② 楔'],['D3','打破 ③ 楔'],['D4','打破 ④ 楔'],[l,'灼熱結束後回中央'],['*','補全體傷害']]}],
    vary:['梯形的角度（8 種）。不管哪個角度，都把間距較窄的 2 根那側當作上底',`被鎖鏈連線的 DPS（目前：${fet}）、中灼熱的治療（目前：${l}）`],
    opts:[{id:'tz',label:'楔的角度',val:tz,options:TZ_OPTS},
          {id:'fet',label:'鎖鏈 DPS',val:fet,options:['D1','D2','D3','D4'].map(x=>[x,x])},
          {id:'sear',label:'灼熱治療',val:l,options:[['H1','H1'],['H2','H2']]}]});
}

/* ---------- 地獄之火炎（楔之後，附註動畫） ---------- */
const WE={...grid([0,3.4]),MT:[0,-3.4]};
function scHellfire2(nailsEnd,ifritAt){
  const tl=new TL();
  tl.actor(ifritActor('ifritOld',ifritAt[0],ifritAt[1],{show:[-1,.3]}));
  tl.each(WE,1,2.4); tl.cast(4.6,3,N.hellfire); rw(tl,5.6,2);
  return done({id:'ifrit-n-hellfire',title:N.hellfire,init:{...nailsEnd,boss:[0,0]},bossDir:180,bossShow:[4.5,INF],tl,
    steps:[{d:8.4,n:'全體攻擊',cap:'楔全破後伊弗利特消失，回到中央。\n全體攻擊（地獄之火炎）→ 開減傷吃。之後 MT 把王拉到場邊。',who:[['*','在中央集合吃']]}],vary:[]});
}

/* ---------- 楔之後 ---------- */
const pullOf=n=>{const r=Number(n)||0;return (r%2===0?315+45*r:45*r)%360};
const H=(n,r)=>[r2(-.7071*(n-r)),r2(-.7071*(n+r))];
const PE=H(12.2,0), IA={MT:H(16.2,0),D2:H(18.5,0),ST:H(16.2,2.4),D1:H(18.5,2.4),D3:H(16.2,-2.4),D4:H(18.5,-2.4),HB:H(18.2,4.8)};
const KH={H1:[-1.3,.8],H2:[1.3,.8]};
const AE=[12.6,12.6], AW=[-12.6,12.6], AN=[12.6,-12.6], AF=[-11.2,-5];
function scAfter(o={}){
  const tz=String(Number(o.tz)||0), a=rot(pullOf(tz)-315), tl=new TL();
  const i=o.sear==='H2'?'H2':'H1', s=OTHER[i];
  const l=['D1','D2','D3','D4'].includes(o.crush)?o.crush:'D2';
  const h=a.pt;
  tl.mv('boss',.4,4,h(PE)).turn(.4,a.dir(315));
  tl.each(mapPt({MT:IA.MT,ST:IA.ST,D1:IA.D1,D2:IA.D2},a),.5,3.8);
  tl.mv(i,.5,2,h(KH[i])).mv(s,.5,2,h(KH[s]));
  const p=(m,k)=>h(pol(180+30*k,m==='D3'?18:15.4));
  tl.mv('D3',1,3.4,p('D3',0)).mv('D4',1,3.4,p('D4',0));
  tl.cast(5.5,2,N.howl).add({k:'mk',icon:'target',t:5.5,d:2,on:i});
  badge(tl,i,SEAR,7.5,37.7,'fire');
  tl.mv(i,7.6,4.2,h(AE));
  for(const m of [13.5,19.5,25.5,31.5,37.5]) sear(tl,i,m);
  tl.walk(s,7.7,3.5,[h([-3.6,-12.6]),h(IA.HB)]);
  tl.cast(8.1,2.5,N.eruption);
  for(let m=0;m<4;m++){const t=10.6+2*m;for(const k of ['D3','D4']){const u=p(k,m);tl.add({k:'c',t:r2(t),d:3,x:u[0],y:u[1],r:8});if(m>0) tl.mv(k,r2(t-1.9),1.9,u)}}
  tl.mv('D3',16.7,2,h(IA.D3)).mv('D4',16.7,2.8,h(IA.D4));
  const T=h([0,-19.5]), C=h([19.5,0]);
  tl.actor(ifritActor('cloneN',T[0],T[1],{r:2.2,n:'分身',dir:a.dir(180),show:[16.8,21.1]}));
  tl.actor(ifritActor('cloneE',C[0],C[1],{r:2.2,n:'分身',dir:a.dir(270),show:[16.8,21.1]}));
  tl.cast(17.6,3,N.cyclone); charge(tl,17.6,3,a.dir(0)); charge(tl,17.6,3,a.dir(90));
  tl.mv('cloneN',20.55,.45,h([0,32])).mv('cloneE',20.55,.45,h([-32,0]));
  tl.mv(i,21,3.6,h(AW));
  tl.cast(23.5,2,N.howl).add({k:'mk',icon:'target',t:23.5,d:2,on:s});
  badge(tl,s,SEAR,25.5,INF,'fire');
  tl.mv(s,25.6,3.6,h(AN));
  for(const m of [31.5,37.5]) sear(tl,s,m);
  tl.add({k:'c',t:30.8,d:5.1,on:l,r:4,share:1}).add({k:'mk',icon:'stack',t:30.8,d:5.1,on:l});
  if(l!=='D2'){tl.mv(l,30.9,1.8,h(IA.D2)).mv('D2',30.9,1.8,h(IA[l]))}
  tl.mv(i,37.8,3.4,h(AF)).mv(s,36.1,3.6,h(AE));
  return done({id:'ifrit-after',title:'楔之後',init:{...mapPt(WE,a),boss:[0,0]},bossDir:180,tl,
    steps:[
      {d:7.5,n:'拉到場邊',cap:'MT 把伊弗利特拉到 ③・④ 兩根楔中，原本位在斜角那根的場邊。\n以伊弗利特為北：遠程先到西南散開，治療在中央，其他人到王旁邊。',
       who:[['MT','把王拉到斜角場邊（面朝外）'],['H1,H2','中灼熱前先在中央等'],['D3,D4','先到西南場邊散開'],['*','到伊弗利特旁邊']]},
      {d:9.3,n:'第 1 個灼熱・地火噴發',cap:'一名治療中灼熱 → 到伊弗利特對面（南）的場邊。\n最遠的 2 人連續 4 次地火噴發：遠程從西南沿場邊順時針放，最後回到大家身邊。',
       who:[[i,'中灼熱後到南邊場邊'],[s,'沒中灼熱就到伊弗利特旁邊'],['D3,D4','從西南順時針放 4 次'],['*','在伊弗利特旁邊等']]},
      {d:4.4,n:'十字突進',cap:'伊弗利特的分身沿十字（直、橫）突進，只有十字外的斜角場邊安全。\n→ 全員留在伊弗利特旁邊，灼熱的治療留在南邊場邊。',
       who:[[i,'留在南邊場邊'],['D3,D4','放完最後一圈回到伊弗利特旁邊'],['*','在伊弗利特旁邊（十字外）等']]},
      {d:9,n:'第 2 個灼熱',cap:'十字過後，灼熱的治療順時針移到西邊。\n另一名治療也中灼熱 → 到東邊場邊。（方向以伊弗利特為北）',
       who:[[i,'順時針移到西邊場邊'],[s,'中灼熱後到東邊場邊'],['*','在伊弗利特旁邊等']]},
      {d:11,n:N.crush,cap:'一名 DPS 被點分攤（火焰粉碎），少於 6 人吃會留下很痛的持續傷害。\n→ 坦克和 DPS 共 6 人在伊弗利特正面一起吃。\n第 1 個灼熱結束後，那名治療也回來會合。',
       who:[[i,'灼熱結束後回到大家身邊'],[s,'到南邊場邊（大家的對面）'],['*','在伊弗利特正面（場邊側）一起分攤']]}],
    vary:['王要拉到哪個斜角場邊，由楔的角度決定（角度沿用「火獄之楔」的設定）',`先中灼熱的治療（目前：${i}）、火焰粉碎的 DPS（目前：${l}）`],
    opts:[{id:'sear',label:'先中灼熱',val:i,options:[['H1','H1'],['H2','H2']]},
          {id:'crush',label:'分攤 DPS',val:l,options:['D1','D2','D3','D4'].map(x=>[x,x])}]});
}

/* ---------- 4 連突進 ---------- */
const TE=[[0,-16.5],[-1.6,-14.6],[1.6,-14.6],[-2.9,-16.6],[2.9,-16.6],[-1.4,-18.4],[1.4,-18.4]];
const OE={1:225,2:90,3:315,4:0}, DEL={1:3.2,2:4.6,3:6,4:7.4}, GAP=10.2;
const onLine=n=>(Math.round(n)%90+90)%90===0;
function scCharges(o={},afterSc){
  const tz=Number(o.tz)||0, i=rot(45*tz), tl=new TL();
  const s=o.sear==='H2'?'H2':'H1', l=OTHER[s];
  const ifritAt=posAt(afterSc,'boss',INF), start=endPos(afterSc);
  const T=['MT','ST','D1','D2','D3','D4',s], c=Object.fromEntries(T.map((u,k)=>[u,TE[k]]));
  const rc=(u,k)=>mapPt(u,rot(k));
  tl.mv(s,2,2.4,i.pt(c[s])); tl.each(mapPt(omit(c,s),i),2,2.4); tl.mv(l,2,2.4,i.pt([0,17.8])); sear(tl,l,5.5);
  const plan=[{real:o.realA==='1'?1:3,turn:45,go:2.4},{real:o.realB==='4'?4:2,turn:90,go:3.8}];
  plan.forEach((u,k)=>{
    const y=6.2+GAP*k;
    if(k>0){tl.each(mapPt(c,i),y,.3);tl.mv(l,y,.3,i.pt([0,17.8]))}
    for(const v of [1,2,3,4]){
      const E=OE[v], M=y+DEL[v], ee=i.pt(pol(E,19.5)), ve=i.pt(pol(E+180,32)), real=v===u.real;
      tl.actor(ifritActor(`c${k}${v}`,ee[0],ee[1],{r:2.2,dir:i.dir(E+180),show:[r2(y+.2),r2(M+.5)],col:real?'var(--water)':'var(--ifrit)',n:real?`${CIRC[v]}本體`:CIRC[v]}));
      charge(tl,M-3,3,i.dir(E));
      tl.mv(`c${k}${v}`,r2(M-.05),.45,ve);
      if(real) for(const sx of [45,-45]) charge(tl,M,2.2,i.dir(E+sx),10);
    }
    tl.cast(r2(y+.2),3,N.cyclone);
    const P=r2(y+DEL[1]+.1);
    tl.each(mapPt(rc(c,u.turn),i),P,u.go);
    tl.mv(l,P,u.go,i.pt(pol(180+u.turn,17.8)));
    sear(tl,l,r2(y+5.3));
  });
  const stepOf=(u,k)=>{
    const line=onLine(i.dir(OE[u.real]));
    return {d:GAP,n:`本體在 A〜D ${line?'線上':'之間'}`,
      cap:`本體突進後 2 秒，會再來一組偏 45 度的十字突進。\n發藍光的本體若是沿${line?'標點連線':'標點之間'}突進，\n第 1 次突進後順時針跑到下一條${line?'標點連線':'標點之間的空檔'}。`+(k?'\n（第 2 次突進會在你跑到之前就過去）':''),
      who:[[l,'維持在大家的對角，跟著順時針移動'],['*',`順時針跑到下一個${line?'標點連線上':'標點之間'}`]]};
  };
  return done({id:'ifrit-charges',title:'4 連突進',init:{...start,boss:ifritAt},bossDir:posAt(afterSc,'boss',INF)?(afterSc.tl.turns.boss||[{dir:180}]).slice(-1)[0].dir:180,bossShow:[-1,1.9],tl,
    steps:[
      {d:6.2,n:'到第 4 隻正面',cap:'伊弗利特消失，場邊出現 4 隻。\n出現位置＝楔的位置，突進順序＝打破楔的順序。\n全員到第 4 隻的正面集合（灼熱的治療在對角），先開好衝刺。',
       who:[[l,'到第 4 隻對角的場邊'],['*','到第 4 隻正面集合']]},
      ...plan.map(stepOf)],
    vary:['4 隻的位置＝楔的位置、突進順序＝打破順序（圖為其中一例）','本體（發藍光的那隻）隨機。不管哪隻是本體，要跑的角度只有 45 度或 90 度兩種'],
    opts:[{id:'realA',label:'第 1 輪本體',val:o.realA==='1'?'1':'3',options:[['3','③'],['1','①']]},
          {id:'realB',label:'第 2 輪本體',val:o.realB==='4'?'4':'2',options:[['2','②'],['4','④']]}]});
}

/* ---------- 收尾 ---------- */
const CE=mapPt(Object.fromEntries(['MT','ST','D1','D2','D3','D4','H1'].map((n,k)=>[n,TE[k]])),rot(45));
const LA=[0,-7], GE=[75,117,159,201,243,285];
function scEnding(o={}){
  const tl=new TL();
  const a=o.sear==='H2'?'H2':'H1', i=OTHER[a];
  const s=['D1','D2','D3','D4'].includes(o.crush2)?o.crush2:'D1';
  const init={...CE,[a]:CE.H1,[i]:pol(225,17.8)};
  sear(tl,i,1); badge(tl,i,SEAR,-1,1,'fire');
  tl.mv('boss',1.8,2.4,[0,-12]).mv('MT',1.5,3,[0,-16.3]);
  tl.each({ST:[-2.5,-6],D1:[0,-6],D2:[2.5,-6],[a]:[-1.3,-3.7],D3:[-2.5,-1.4],D4:[2.5,-1.4]},1.6,2.6);
  tl.mv(i,1.2,3.2,[1.3,-3.7]);
  invuln(tl,'MT',3.5,9.2);
  for(const t of [5.4,8.5,12.6]) tl.add({k:'v',t:r2(t-1.3),d:1.3,x:0,y:-12,dir:0,arc:120,r:15,share:1});
  tl.cast(13.3,2.5,N.eruption);
  const p=(k,D)=>pol(k==='D3'?180+30*D:180-30*D,k==='D3'?18:15.4);
  tl.mv('D3',13,2.6,p('D3',0)).mv('D4',13,2.6,p('D4',0));
  for(let q=0;q<4;q++){const D=15.8+2*q;for(const k of ['D3','D4']){const u=p(k,q);tl.add({k:'c',t:r2(D),d:3,x:u[0],y:u[1],r:8});if(q>0) tl.mv(k,r2(D-1.9),1.9,u)}}
  tl.add({k:'c',t:22.7,d:5.1,on:s,r:4,share:1}).add({k:'mk',icon:'stack',t:22.7,d:5.1,on:s});
  const rest=['ST','D1','D2','D3','D4','H1','H2'].filter(x=>x!==s);
  const spot=q=>{const D=pol(GE[q],2.3);return [r2(LA[0]+D[0]),r2(LA[1]+D[1])]};
  const far=x=>x==='D3'||x==='D4';
  if(!far(s)) tl.mv(s,22.8,2.4,LA);
  rest.forEach((x,q)=>tl.mv(x,far(x)?21.9:22.8,far(x)?5.4:2.4,spot(q)));
  if(far(s)) tl.mv(s,21.9,5.4,LA);
  return done({id:'ifrit-ending',title:'收尾',init:{...init,boss:[0,0]},bossDir:0,bossShow:[1.3,INF],tl,
    steps:[
      {d:13.6,n:N.incin,cap:'伊弗利特一回來就對坦克放 3 次扇形。\nMT 拉到場邊，開無敵吃（或換坦），其他人到王的背後。\n（第 2 個灼熱會在這裡放最後一次）',
       who:[['MT','拉到場邊吃（無敵）'],['ST','MT 沒有無敵就換坦吃'],['*','到伊弗利特背後（南）']]},
      {d:11.4,n:N.eruption,cap:'最遠的 2 人（D3・D4）連續 4 次地火噴發。\n從南邊場邊往左右分開放，其他人在中央等。',
       who:[['D3','從南邊順時針（往西）放'],['D4','從南邊逆時針（往東）放'],['MT','在場邊繼續拉著王'],['*','在中央等']]},
      {d:4.6,n:N.crush,cap:'一名 DPS 被點分攤（火焰粉碎），MT 以外 7 人在 A 點一起吃。\n之後就是時間到狂暴，要在這之前打倒伊弗利特。',
       who:[['MT','在場邊拉著王（不進分攤）'],['*','到 A 點一起分攤']]}],
    vary:[`火焰粉碎的 DPS（目前：${s}）`],
    opts:[{id:'crush2',label:'分攤 DPS',val:s,options:['D1','D2','D3','D4'].map(x=>[x,x])}]});
}

/* ---------- 擊殺後 ---------- */
function scBeyond(endSc){
  const tl=new TL(), st=endPos(endSc), ifr=posAt(endSc,'boss',INF);
  const ang={D2:26.25,D3:18.75,ST:11.25,MT:3.75,D4:-3.75,H1:-11.25,H2:-18.75,D1:-26.25};
  tl.each(Object.fromEntries(Object.entries(ang).map(([k,a])=>[k,pol(a,18.4)])),.3,3.4);
  tl.actor(ifritActor('ifritDead',ifr[0],ifr[1],{show:[-1,.2]}));
  tl.actor({id:'titan',kind:'boss',x:0,y:0,r:2.8,col:'var(--titan)',n:'泰坦',show:[3,INF]});
  tl.actor({id:'orb',kind:'orb',x:0,y:-12,r:1.3,n:'超越極限',show:[.6,6.6]});
  rw(tl,3,1.6); tl.add({k:'tx',t:3,d:2.2,x:0,y:9,s:'距離衰減',size:1.15});
  tl.add({k:'ring',t:3,d:1.4,x:0,y:0,r0:2,r1:20,col:'earth'});
  tl.mv('D4',5.6,1,[0,-12]); badge(tl,'D4','LB',6.6,INF,'accent');
  return done({id:'ifrit-n-beyond',title:'擊殺後',init:{...st},noBoss:1,tl,
    steps:[
      {d:5.4,n:'到場邊',cap:'伊弗利特倒下後，泰坦會砸到場地中央。\n離中央越遠傷害越小（距離衰減）→ 全員到 MT 那側的場邊最外緣。',
       who:[['*','到 MT 那側的場邊最外緣']]},
      {d:3.2,n:'撿超越極限',cap:'D4（法系）到伊弗利特倒下的位置撿超越極限。\n等距離衰減的傷害結束後再去撿。',
       who:[['D4','距離衰減後去撿超越極限'],['*','在場邊等']]}],vary:[]});
}

/* ---------- build ---------- */
function build(opts={}){
  const g=k=>opts[k]||{};
  const nailsO=g('ifrit-nails'), tz=nailsO.tz||'0';
  const afterO={...g('ifrit-after'),tz};
  const SC={};
  SC['ifrit-waymarks']=scWaymarks();
  SC['ifrit-entry']=scEntry(g('ifrit-entry'));
  SC['ifrit-vulcan']=scVulcan();
  SC['ifrit-nails']=scNails(nailsO);
  const nailsDef=SC['ifrit-nails'];
  SC['ifrit-n-hellfire']=scHellfire2(endPos(nailsDef),posAt(nailsDef,'boss',INF));
  SC['ifrit-after']=scAfter(afterO);
  SC['ifrit-charges']=scCharges({...g('ifrit-charges'),tz,sear:afterO.sear},SC['ifrit-after']);
  SC['ifrit-ending']=scEnding({...g('ifrit-ending'),sear:afterO.sear});
  SC['ifrit-n-beyond']=scBeyond(SC['ifrit-ending']);
  return SC;
}

const ROWS=[
 {id:'ifrit-waymarks',t:null,n:'場地標點',sc:'ifrit-waymarks',st:0},
 {id:'ifrit-crimson-cyclone',t:9.3,n:N.cyclone,sc:'ifrit-entry',st:0},
 {id:'ifrit-radiant-plume',t:10.3,n:N.plume,sc:'ifrit-entry',st:1},
 {id:'ifrit-hellfire',t:16.4,n:N.hellfire,tag:'raid',sc:'ifrit-entry',st:2},
 {id:'ifrit-vulcan-burst',t:24.6,n:N.vulcan,sc:'ifrit-vulcan',st:0},
 {id:'ifrit-incinerate',t:27.5,n:N.incin+'（0:28・0:31・0:35）',tag:'tank',sc:'ifrit-vulcan',st:1},
 {id:'ifrit-infernal-nails',t:41.9,n:N.nails+' 出現',sc:'ifrit-nails',st:0},
 {id:'ifrit-infernal-fetters',t:46.9,n:N.fetters,sc:'ifrit-nails',st:1},
 {id:'ifrit-inferno-howl',t:49,n:N.howl,sc:'ifrit-nails',st:1},
 {id:'ifrit-eruption',t:55.1,n:N.eruption+'（4 連・0:55〜1:01）',sc:'ifrit-nails',st:2},
 {id:'ifrit-hellfire-2',t:79.2,n:N.hellfire,tag:'raid',sc:'ifrit-n-hellfire',st:0,note:'全體攻擊 → 開減傷。之後 MT 把王拉到場邊'},
 {id:'ifrit-inferno-howl-2',t:87.5,n:N.howl+'（第 1 人）',sc:'ifrit-after',st:0},
 {id:'ifrit-eruption-2',t:93.6,n:N.eruption+'（4 連）',sc:'ifrit-after',st:1},
 {id:'ifrit-crimson-cyclone-2',t:100.6,n:N.cyclone+'（十字）',sc:'ifrit-after',st:2},
 {id:'ifrit-inferno-howl-3',t:105.5,n:N.howl+'（第 2 人）',sc:'ifrit-after',st:3},
 {id:'ifrit-flaming-crush',t:115.9,n:N.crush,tag:'stack',sc:'ifrit-after',st:4},
 {id:'ifrit-crimson-cyclone-3',t:127.4,n:N.cyclone+'（4 連・2:07〜2:12）',sc:'ifrit-charges',st:0},
 {id:'ifrit-incinerate-2',t:139.9,n:N.incin+'（3 連）',tag:'tank',sc:'ifrit-ending',st:0},
 {id:'ifrit-eruption-3',t:153.3,n:N.eruption+'（4 連）',sc:'ifrit-ending',st:1},
 {id:'ifrit-flaming-crush-2',t:162.3,n:N.crush,tag:'enrage',sc:'ifrit-ending',st:2},
 {id:'ifrit-beyond-limits',t:null,after:1,n:'到場邊・超越極限（D4 撿）',sc:'ifrit-n-beyond',st:0,note:'泰坦砸中央 → 到 MT 那側場邊；距離衰減後 D4 撿超越極限'},
];

UWU.register({order:2,key:'ifrit',label:'P2 伊弗利特',build,rows:ROWS,defaultRow:'ifrit-crimson-cyclone'});
})();
