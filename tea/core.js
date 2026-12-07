/* 絕境戰圖解核心：時間軸引擎 + SVG 字串繪製（不碰 DOM，可在 node 測試） */
(function(G){
const R=['MT','ST','H1','H2','D1','D2','D3','D4'];
const ROLE_CLS={MT:'t',ST:'t',H1:'h',H2:'h',D1:'d',D2:'d',D3:'d',D4:'d'};
const INF=999;
const r2=v=>Math.round(v*100)/100;
/* 角度：0=北、順時針；座標 y 負=北，場地半徑 20 */
const pol=(deg,r)=>[r2(Math.sin(deg*Math.PI/180)*r),r2(-Math.cos(deg*Math.PI/180)*r)];
const GRID={D4:[-2.6,-2.3],MT:[0,-2.3],ST:[2.6,-2.3],D1:[-1.3,0],D2:[1.3,0],H1:[-2.6,2.3],D3:[0,2.3],H2:[2.6,2.3]};
const grid=c=>Object.fromEntries(R.map(k=>[k,[r2(c[0]+GRID[k][0]),r2(c[1]+GRID[k][1])]]));
const shift=(o,v)=>Object.fromEntries(Object.entries(o).map(([k,p])=>[k,[r2(p[0]+v[0]),r2(p[1]+v[1])]]));
const omit=(o,...ks)=>Object.fromEntries(Object.entries(o).filter(([k])=>!ks.includes(k)));
const pick=(o,...ks)=>Object.fromEntries(Object.entries(o).filter(([k])=>ks.includes(k)));
const angTo=(a,b)=>Math.atan2(b[0]-a[0],-(b[1]-a[1]))*180/Math.PI;

class TL{
  constructor(){this.moves={};this.fx=[];this.casts=[];this.turns={};this.extra=[]}
  mv(id,t,d,to){(this.moves[id]??=[]).push({t,d,pts:[to]});return this}
  walk(id,t,d,pts){(this.moves[id]??=[]).push({t,d,pts});return this}
  each(map,t,d){for(const k in map)this.mv(k,t,d,map[k]);return this}
  /* turn(t, dir, d, actorId='boss') */
  turn(t,dir,d=.5,id='boss'){(this.turns[id]??=[]).push({t,d,dir});return this}
  add(f){this.fx.push(f);return this}
  cast(t,d,name,who){this.casts.push({t,d,name,who});return this}
  actor(a){this.extra.push(a);return this}
}
function avoid(a,b,Rr=3.9){
  const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy; if(!L2) return [b];
  const u=Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dy)/L2)), c=[a[0]+u*dx,a[1]+u*dy], dist=Math.hypot(c[0],c[1]);
  if(dist>=Rr) return [b];
  const L=Math.sqrt(L2); let n=[-dy/L,dx/L]; const dot=c[0]*n[0]+c[1]*n[1];
  if(dist>1e-6?dot<0:n[0]<0) n=[-n[0],-n[1]];
  return [[r2(n[0]*Rr),r2(n[1]*Rr)],b];
}
/* 常用小工具 */
const badge=(tl,on,s,t0,t1,col)=>tl.add({k:'badge',on,s,t:t0,d:r2(t1-t0),col});
const pill=(tl,s,t0,t1,at=[0,0])=>tl.add({k:'tx',t:t0,d:r2(t1-t0),x:at[0],y:at[1]-4.5,s});
const rw=(tl,t,d=.9)=>tl.add({k:'rw',t,d});

function finalize(sc){
  sc.init={...sc.init};
  for(const a of sc.tl.extra) sc.init[a.id]=[a.x,a.y];
  for(const id in sc.tl.moves) sc.tl.moves[id].sort((a,b)=>a.t-b.t);
  for(const id in sc.tl.turns) sc.tl.turns[id].sort((a,b)=>a.t-b.t);
  sc.starts=[];let acc=0;for(const s of sc.steps){sc.starts.push(r2(acc));acc+=s.d}
  sc.total=r2(acc);return sc;
}
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
function along(pts,u){
  let L=0;const seg=[];
  for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(l);L+=l}
  if(L===0) return pts[pts.length-1];
  let d=u*L;
  for(let i=0;i<seg.length;i++){
    if(d<=seg[i]||i===seg.length-1){const k=seg[i]?Math.min(1,d/seg[i]):1;return [pts[i][0]+(pts[i+1][0]-pts[i][0])*k,pts[i][1]+(pts[i+1][1]-pts[i][1])*k]}
    d-=seg[i];
  }
}
function posAt(sc,id,time){
  let p=sc.init[id]; if(!p) return null;
  for(const m of (sc.tl.moves[id]||[])){
    if(time>=m.t+m.d){p=m.pts[m.pts.length-1];continue}
    if(time<=m.t) break;
    return along([p,...m.pts],ease((time-m.t)/m.d));
  }
  return p;
}
function dirAt(sc,id,time){
  let d=id==='boss'?(sc.bossDir||0):((sc.tl.extra.find(a=>a.id===id)||{}).dir||0);
  for(const tt of (sc.tl.turns[id]||[])){
    if(time>=tt.t+tt.d){d=tt.dir;continue}
    if(time<=tt.t) break;
    const diff=((tt.dir-d)%360+540)%360-180; return d+diff*ease((time-tt.t)/tt.d);
  }
  return d;
}
const inRange=(show,t)=>!show||(Array.isArray(show[0])?show.some(s=>t>=s[0]&&t<=s[1]):t>=show[0]&&t<=show[1]);
const endPos=sc=>Object.fromEntries(R.map(k=>[k,posAt(sc,k,INF)]));
const stepIdx=(sc,t)=>{let i=0;for(let k=0;k<sc.starts.length;k++) if(t>=sc.starts[k]-1e-6) i=k;return i};

/* ---------- SVG ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COL={fire:'var(--aoe)',share:'var(--aoe2)',water:'var(--water)',safe:'var(--safe)',earth:'var(--earth)',wind:'var(--boss)',tank:'var(--tank)',heal:'var(--heal)',dps:'var(--dps)',accent:'var(--accent)',muted:'var(--muted)',purple:'var(--purple)'};
const colOf=c=>COL[c]||c||'var(--aoe)';
function sector(cx,cy,dir,arc,r){
  if(arc>=360) return ring(cx,cy,r);
  const p1=pol(dir-arc/2,r),p2=pol(dir+arc/2,r);
  return `M${cx} ${cy}L${r2(cx+p1[0])} ${r2(cy+p1[1])}A${r} ${r} 0 ${arc>180?1:0} 1 ${r2(cx+p2[0])} ${r2(cy+p2[1])}Z`;
}
const ring=(cx,cy,r)=>`M${r2(cx-r)} ${r2(cy)}a${r} ${r} 0 1 0 ${r2(2*r)} 0a${r} ${r} 0 1 0 ${r2(-2*r)} 0Z`;
/* 矩形：中心 (cx,cy)，寬 w（左右）、長 h（前後），rot 為「長邊指向」的角度（0=南北向，90=東西向） */
function rect(cx,cy,w,h,rot=0){
  const c=Math.cos(rot*Math.PI/180),s=Math.sin(rot*Math.PI/180);
  const P=(x,y)=>`${r2(cx+x*c-y*s)} ${r2(cy+x*s+y*c)}`;
  return `M${P(-w/2,-h/2)}L${P(w/2,-h/2)}L${P(w/2,h/2)}L${P(-w/2,h/2)}Z`;
}
function pillSvg(x,y,s,size=1,fill='var(--fg)',tc='var(--bg)'){
  const w=[...String(s)].reduce((a,c)=>a+(c.charCodeAt(0)>255?1:.62),0)*size+1.2*size, h=1.7*size;
  return `<g class="pill"><rect x="${r2(x-w/2)}" y="${r2(y-h/2)}" width="${r2(w)}" height="${r2(h)}" rx="${r2(h/2)}" style="fill:${fill}"/><text x="${r2(x)}" y="${r2(y+.05)}" style="font-size:${size}px;fill:${tc}">${esc(s)}</text></g>`;
}
const label=(x,y,s,size=.85,fill='var(--fg)',w=500)=>`<text class="lbl" x="${r2(x)}" y="${r2(y)}" style="font-size:${size}px;fill:${fill};font-weight:${w}">${esc(s)}</text>`;

/* 可擴充：U.fxRender[k]=(f,ctx)=>({layer:'aoe'|'dyn'|'top', svg}) ；U.actorRender[kind]=(a,p,ctx)=>svg */
const fxRender={}, actorRender={};

function aoeStyle(f,p){
  const col=f.share?'var(--aoe2)':colOf(f.col);
  if(f.ghost) return `fill="none" stroke="${col}" stroke-width=".22" stroke-dasharray=".7 .5" opacity=".85"`;
  const op=p>.86?.55:.12+.26*p;
  return `fill="${col}" fill-opacity="${r2(op)}" stroke="${col}" stroke-width=".15" stroke-opacity=".9"`;
}
function poolStyle(f,a){const col=colOf(f.col);return `fill="${col}" fill-opacity="${r2(.3*a)}" stroke="${col}" stroke-width=".16" stroke-opacity="${r2(.75*a)}"`}

function renderScene(sc,t,opt={}){
  const role=opt.role||'';
  const P=id=>posAt(sc,id,t);
  const bossOn=sc.init.boss&&!sc.noBoss&&inRange(sc.bossShow,t);
  const bp=sc.init.boss?P('boss'):null, bd=dirAt(sc,'boss',t);
  const ctx={sc,t,P,bp,bd,dirAt:id=>dirAt(sc,id,t)};
  let ground='',aoe='',mid='',dyn='',top='';
  const act=f=>t>=f.t&&t<=f.t+f.d;
  const shapeOf=(f,o)=>{
    if(f.w!=null){let rot=f.rot||0;if(f.toward){const tp=P(f.toward);if(tp)rot=angTo(o,tp)} if(f.face){rot=dirAt(sc,f.face,t)}
      /* 從原點往前延伸的長條（front:1）：原點在一端 */
      if(f.front){const half=pol(rot,f.h/2);return rect(o[0]+half[0],o[1]+half[1],f.w,f.h,rot)}
      return rect(o[0],o[1],f.w,f.h,rot)}
    if(f.arc!=null){let dir=f.dir;if(f.to){const tp=P(f.to);if(tp)dir=angTo(o,tp)} if(f.face) dir=dirAt(sc,f.face,t)+(f.dir||0); if(dir==null) dir=bd; return sector(o[0],o[1],dir,f.arc,f.r)}
    if(f.r0!=null) return `${ring(o[0],o[1],f.r1)} ${ring(o[0],o[1],f.r0)}`;
    return ring(o[0],o[1],f.r);
  };
  const origin=f=>f.on?P(f.on):(f.from?P(f.from):(f.x!=null?[f.x,f.y]:bp));
  for(const f of sc.tl.fx){
    if(!act(f)) continue;
    const p=Math.max(0,Math.min(1,(t-f.t)/f.d));
    if(fxRender[f.k]){const r=fxRender[f.k](f,ctx,p);if(r){if(r.layer==='aoe')aoe+=r.svg;else if(r.layer==='top')top+=r.svg;else if(r.layer==='ground')ground+=r.svg;else dyn+=r.svg}continue}
    switch(f.k){
      case 'c':case 'o':case 'v':case 'box':{const o=origin(f);if(!o)break;
        const ff=f.k==='box'?f:f;
        aoe+=`<path d="${shapeOf(ff,o)}" fill-rule="evenodd" ${aoeStyle(f,p)}/>`;break}
      case 'pool':{const o=origin(f);if(!o)break;const a=Math.min(1,(t-f.t)/.3,(f.t+f.d-t)/.4);ground+=`<path d="${shapeOf(f,o)}" fill-rule="evenodd" ${poolStyle(f,Math.max(0,a))}/>`;if(f.s) ground+=label(o[0],o[1],f.s,.8,colOf(f.col),700);break}
      case 'rw':aoe+=`<circle r="19.6" fill="none" stroke="var(--aoe)" stroke-width="${r2(.8*(1-p)+.3)}" stroke-opacity="${r2(.9-.5*p)}"/>`;break;
      case 'ring':{const o=origin(f)||[0,0];const rr=f.r0+(f.r1-f.r0)*p;aoe+=`<circle cx="${o[0]}" cy="${o[1]}" r="${r2(rr)}" fill="none" stroke="${colOf(f.col||'accent')}" stroke-width=".45" opacity="${r2(.95*(1-p*.6))}"/>`;break}
      case 'arrow':{const a=f.from?P(f.from):[f.x,f.y],b=f.to?P(f.to):[f.x2,f.y2];if(!a||!b)break;const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),c=colOf(f.col||'accent');
        const e=[b[0]-Math.cos(ang)*.9,b[1]-Math.sin(ang)*.9],l=[b[0]-Math.cos(ang-.5)*1.6,b[1]-Math.sin(ang-.5)*1.6],r=[b[0]-Math.cos(ang+.5)*1.6,b[1]-Math.sin(ang+.5)*1.6];
        top+=`<g opacity=".9"><line x1="${r2(a[0])}" y1="${r2(a[1])}" x2="${r2(e[0])}" y2="${r2(e[1])}" stroke="${c}" stroke-width=".4" stroke-linecap="round"/><path d="M${r2(b[0])} ${r2(b[1])}L${r2(l[0])} ${r2(l[1])}L${r2(r[0])} ${r2(r[1])}Z" fill="${c}"/></g>`;break}
      case 'tw':{const o=origin(f);if(!o)break;const c=f.tank?'var(--tank)':'var(--purple)';mid+=`<circle cx="${o[0]}" cy="${o[1]}" r="${f.r}" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width=".3"/>`+label(o[0],o[1],f.s||'塔',.8,c,700);break}
      case 'te':{const a=P(f.a),b=P(f.b);if(!a||!b)break;const ea=sc.tl.extra.find(x=>x.id===f.a);if(ea&&!inRange(ea.show,t))break;
        const c=f.col==='green'?'var(--spiny)':colOf(f.col||'satin');
        mid+=`<line x1="${r2(a[0])}" y1="${r2(a[1])}" x2="${r2(b[0])}" y2="${r2(b[1])}" stroke="${f.col?c:'var(--satin)'}" stroke-width=".22" stroke-dasharray="${f.solid||f.col==='green'?'none':'.6 .35'}"/>`;break}
    }
  }
  // extras
  for(const a of sc.tl.extra){
    if(!inRange(a.show,t)) continue;
    const p=P(a.id); if(!p) continue;
    if(actorRender[a.kind]){dyn+=actorRender[a.kind](a,p,ctx);continue}
    switch(a.kind){
      case 'dome':dyn+=`<circle cx="${p[0]}" cy="${p[1]}" r="${a.r}" fill="var(--dome)" fill-opacity=".14" stroke="var(--dome)" stroke-width=".2" stroke-dasharray=".8 .4"/>`+label(p[0],p[1]+a.r-1.2,a.n||'高氣壓',.85,'var(--dome)');break;
      case 'satin':dyn+=`<circle cx="${p[0]}" cy="${p[1]}" r="1.1" fill="var(--satin)" stroke="var(--panel)" stroke-width=".15"/>`;break;
      case 'spiny':dyn+=`<circle cx="${p[0]}" cy="${p[1]}" r="1.4" fill="var(--spiny)" stroke="var(--panel)" stroke-width=".15"/>`+label(p[0],p[1]+2.2,a.n||'刺羽',.8);break;
      case 'sister':dyn+=`<circle cx="${p[0]}" cy="${p[1]}" r="1.7" fill="var(--sister)" stroke="var(--panel)" stroke-width=".18"/>`+label(p[0],p[1],a.n||'分身',.8,'#fff',700);break;
      case 'orb':dyn+=`<circle cx="${p[0]}" cy="${p[1]}" r="${a.r||1.4}" fill="${colOf(a.col||'accent')}" fill-opacity=".35" stroke="${colOf(a.col||'accent')}" stroke-width=".25"/>`+(a.n?label(p[0],p[1]+(a.r||1.4)+.9,a.n,.8):'');break;
      case 'boss':{const d=dirAt(sc,a.id,t),rr=a.r||2.6,c=colOf(a.col||'wind');const tip=pol(d,rr+.8),l=pol(d-14,rr-.1),r=pol(d+14,rr-.1);
        dyn+=`<circle cx="${p[0]}" cy="${p[1]}" r="${rr}" fill="${c}" fill-opacity=".3" stroke="${c}" stroke-width=".25"/><path d="M${r2(p[0]+tip[0])} ${r2(p[1]+tip[1])}L${r2(p[0]+l[0])} ${r2(p[1]+l[1])}L${r2(p[0]+r[0])} ${r2(p[1]+r[1])}Z" fill="${c}"/>`+label(p[0],p[1],a.n||'',.85,'var(--fg)',700);break}
      default:{const rr=a.r||1.3,c=colOf(a.col||'muted');dyn+=`<circle cx="${p[0]}" cy="${p[1]}" r="${rr}" fill="${c}" fill-opacity="${a.hollow?0:.85}" stroke="${a.hollow?c:'var(--panel)'}" stroke-width="${a.hollow?.25:.15}"/>`+(a.n?label(p[0],p[1]+(a.inside?0:rr+.9),a.n,.75,a.inside?'#fff':'var(--fg)',a.inside?700:500):'')}
    }
  }
  // boss
  if(bossOn&&bp){
    const rr=sc.bossR||2.6,c=colOf(sc.bossCol||'wind');
    const tip=pol(bd,rr+.8),l=pol(bd-14,rr-.1),r=pol(bd+14,rr-.1);
    dyn+=`<circle cx="${bp[0]}" cy="${bp[1]}" r="${rr}" fill="${c}" fill-opacity=".3" stroke="${c}" stroke-width=".25"/>`;
    dyn+=`<path d="M${r2(bp[0]+tip[0])} ${r2(bp[1]+tip[1])}L${r2(bp[0]+l[0])} ${r2(bp[1]+l[1])}L${r2(bp[0]+r[0])} ${r2(bp[1]+r[1])}Z" fill="${c}"/>`;
    dyn+=label(bp[0],bp[1],sc.bossName||'',.9,'var(--fg)',700);
  }
  // players
  for(const k of R){
    const p=P(k); if(!p) continue;
    if(sc.hide&&sc.hide[k]&&inRange(sc.hide[k],t)) continue;
    const mine=role===k, dim=role&&!mine;
    dyn+=`<g class="p ${ROLE_CLS[k]}${dim?' dim':''}" transform="translate(${r2(p[0])} ${r2(p[1])})">${mine?'<circle class="halo" r="1.75"/>':''}<circle r="1.05"/><text>${k}</text></g>`;
  }
  // markers & badges & text
  const MK={target:['點名','var(--aoe2)'],buster:['死刑','var(--dps)'],stack:['分攤','var(--aoe2)'],spread:['散開','var(--aoe)']};
  for(const f of sc.tl.fx){
    if(!act(f)) continue;
    if(f.k==='mk'){const p=P(f.on);if(!p) continue;const m=MK[f.icon]||[f.s||f.icon,colOf(f.col||'fire')];top+=pillSvg(p[0],p[1]-2.1,f.s||m[0],.7,f.col?colOf(f.col):m[1],'#fff')}
    else if(f.k==='badge'){const p=P(f.on);if(!p) continue;top+=pillSvg(p[0]+1.5+(f.dx||0),p[1]+1.25+(f.dy||0),f.s,.6,f.col?colOf(f.col):'var(--tank)','#fff')}
    else if(f.k==='tx'){const o=f.on?P(f.on):[f.x,f.y];if(o) top+=pillSvg(o[0],o[1],f.s,f.size||1.05)}
  }
  const cast=sc.tl.casts.find(c=>t>=c.t&&t<=c.t+c.d)||null;
  return {aoe:ground+aoe, dyn:mid+dyn+top, cast:cast?{name:cast.name,who:cast.who||sc.bossName||'',p:Math.min(1,(t-cast.t)/cast.d)}:null};
}

const phases=[];
G.UWU={R,ROLE_CLS,INF,r2,pol,grid,shift,omit,pick,angTo,TL,avoid,badge,pill,rw,finalize,posAt,dirAt,endPos,inRange,stepIdx,
  esc,colOf,sector,ring,rect,pillSvg,label,fxRender,actorRender,renderScene,phases,
  register(p){phases.push(p);phases.sort((a,b)=>a.order-b.order)}};
})(typeof window!=='undefined'?window:globalThis);
