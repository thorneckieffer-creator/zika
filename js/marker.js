/* What he wrote on the screen, against the Ministry's strokes (v95). Prefix mk*. It touches neither the page nor the deck:
   js/pad.js draws and asks, tools/marker_lab.mjs tests it.

   Both sides are lines: the ink as he drew it, and each stroke's centre line (`medians` in assets/strokes.json). The ink is
   laid over the character (moved, stretched and turned a little, never bent), every stroke is paired with the one it lies
   on, the whole is fitted again on the pairs, and so on until nothing changes. What is left over is missing or extra.

   It says less than it could. A stroke joined to the next, drawn in two, far off its place or half as long is a doubt, and a
   doubt chooses no grade. Characters that differ only in a length or in one stroke poking out (未 末) are never told apart
   here: he is asked which he wrote. The order never lowers a grade. */

const MK_N=16;                       /* points a stroke is read at */
const MK_FAR=165;                    /* on a square of 1000: farther than this from its place and it is not that stroke */
const MK_DOUBT=112;                  /* farther than this, a doubt */
const MK_NEAR=75;                    /* this near a line, a point may be a part of it (mkInside) */
const MK_MEAN=62;                    /* the mean of all of them, over which the whole is a doubt */

/* ---------- lines ---------- */
const mkGap=(x,y)=>Math.sqrt(x*x+y*y);   /* Math.hypot is several times slower, and this is most of the work */
const mkLen=p=>{let s=0;for(let i=1;i<p.length;i++)s+=mkGap(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s;};
/* the same line as n points, evenly spaced */
function mkEven(p,n){
  const L=mkLen(p); if(!(L>0))return Array.from({length:n},()=>[p[0][0],p[0][1]]);
  const out=[[p[0][0],p[0][1]]], step=L/(n-1); let at=0, want=step;
  for(let i=1;i<p.length&&out.length<n-1;i++){
    const a=p[i-1], b=p[i], d=mkGap(b[0]-a[0],b[1]-a[1]);
    while(d>0&&at+d>=want-1e-9&&out.length<n-1){const t=(want-at)/d;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);want+=step;}
    at+=d;
  }
  const e=p[p.length-1]; while(out.length<n)out.push([e[0],e[1]]); return out;
}
const mkMid=p=>{let x=0,y=0;for(const q of p){x+=q[0];y+=q[1];}return [x/p.length,y/p.length];};
/* a character's strokes as the marker reads them: y runs down, as on a screen */
function mkRef(medians){return medians.map(m=>{const p=mkEven(m.map(([x,y])=>[x,900-y]),MK_N);return {p,len:mkLen(p),c:mkMid(p)};});}
const mkMove=(A,p)=>p.map(([x,y])=>[A[0]*x+A[1]*y+A[2],A[3]*x+A[4]*y+A[5]]);
/* how far one line lies from another, and whether it runs the other way */
function mkDist(a,b){
  let f=0, r=0; for(let i=0;i<MK_N;i++){f+=mkGap(a[i][0]-b[i][0],a[i][1]-b[i][1]);const c=b[MK_N-1-i];r+=mkGap(a[i][0]-c[0],a[i][1]-c[1]);}
  f/=MK_N; r=r/MK_N+18; return r<f?{d:r,back:true}:{d:f,back:false};
}

/* ---------- pairing ---------- */
/* the cheapest way to give each row a column (rows ≤ columns): the Hungarian method. Answers the column of each row */
function mkAssign(C){
  const n=C.length, m=n?C[0].length:0, u=Array(n+1).fill(0), v=Array(m+1).fill(0), p=Array(m+1).fill(0), way=Array(m+1).fill(0);
  for(let i=1;i<=n;i++){
    p[0]=i; let j0=0; const min=Array(m+1).fill(Infinity), used=Array(m+1).fill(false);
    do{
      used[j0]=true; const i0=p[j0]; let d=Infinity, j1=0;
      for(let j=1;j<=m;j++)if(!used[j]){const c=C[i0-1][j-1]-u[i0]-v[j];if(c<min[j]){min[j]=c;way[j]=j0;}if(min[j]<d){d=min[j];j1=j;}}
      for(let j=0;j<=m;j++)if(used[j]){u[p[j]]+=d;v[j]-=d;}else min[j]-=d;
      j0=j1;
    }while(p[j0]!==0);
    do{const j1=way[j0];p[j0]=p[j1];j0=j1;}while(j0);
  }
  const out=Array(n).fill(-1); for(let j=1;j<=m;j++)if(p[j])out[p[j]-1]=j-1; return out;
}
/* ink and character as pairs; either may be left without one, at the price of MK_FAR for the two */
function mkPair(ink,ref){
  const n=ink.length, m=ref.length, D=ink.map(a=>{const c=mkMid(a);return ref.map(b=>{const far=mkGap(c[0]-b.c[0],c[1]-b.c[1]);return far<MK_FAR?mkDist(a,b.p):{d:far,back:false};});});   /* two lines are at least as far apart as their middles */
  /* a pair is worth MK_FAR less than the two left alone, and a line may also take one of n empty places */
  const C=D.map(row=>row.map(x=>x.d-MK_FAR).concat(Array(n).fill(0)));
  const to=mkAssign(C), pairs=[], left=new Set(ref.map((_,j)=>j)), extra=[];
  for(let i=0;i<n;i++){if(to[i]<m){left.delete(to[i]);pairs.push({i,j:to[i],d:D[i][to[i]].d,back:D[i][to[i]].back});}else extra.push(i);}
  const missing=[...left]; return {pairs,missing,extra,cost:pairs.reduce((a,x)=>a+x.d,0)+(missing.length+extra.length)*MK_FAR/2};
}
/* the stretch, turn and shift that lays the paired ink on its strokes; held back towards the plain scale `s`, so that a
   character of one or two strokes is not twisted to fit */
function mkFit(ink,ref,pairs,s){
  const P=[], Q=[]; pairs.forEach(x=>{const b=ref[x.j].p;ink[x.i].forEach((a,k)=>{P.push(a);Q.push(x.back?b[MK_N-1-k]:b[k]);});});
  const n=P.length, mean=(X,k)=>X.reduce((a,x)=>a+x[k],0)/n, px=mean(P,0), py=mean(P,1), qx=mean(Q,0), qy=mean(Q,1);
  let xx=0,xy=0,yy=0,ax=0,ay=0,bx=0,by=0; for(let i=0;i<n;i++){const x=P[i][0]-px,y=P[i][1]-py,u=Q[i][0]-qx,v=Q[i][1]-qy;xx+=x*x;xy+=x*y;yy+=y*y;ax+=x*u;ay+=y*u;bx+=x*v;by+=y*v;}
  const lam=n*Math.pow(70/s,2); xx+=lam; yy+=lam; ax+=lam*s; by+=lam*s;
  const det=xx*yy-xy*xy, a=(ax*yy-ay*xy)/det, b=(ay*xx-ax*xy)/det, c=(bx*yy-by*xy)/det, d=(by*xx-bx*xy)/det;
  return [a,b,qx-a*px-b*py,c,d,qy-c*px-d*py];
}
const mkBox=P=>{let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;P.forEach(p=>p.forEach(([x,y])=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);}));return {x:a,y:b,w:c-a,h:d-b,s:Math.max(c-a,d-b,1)};};
/* the best way to lay the ink (even lines, on a square of 1000) over a character: tried from where it stands in its square,
   and from its own box laid on the character's */
function mkLay(ink,ref){
  const bi=mkBox(ink), br=mkBox(ref.map(r=>r.p)), k=br.s/bi.s, starts=[[1,0,0,0,1,0],[k,0,br.x+br.w/2-k*(bi.x+bi.w/2),0,k,br.y+br.h/2-k*(bi.y+bi.h/2)]];
  if(bi.w>40&&bi.h>40&&br.w>40&&br.h>40){const kx=br.w/bi.w, ky=br.h/bi.h;starts.push([kx,0,br.x-kx*bi.x,0,ky,br.y-ky*bi.y]);}
  let best=null;
  for(const A0 of starts){
    const k0=Math.sqrt(Math.abs(A0[0]*A0[4]))||1; let A=A0, last=null; for(let t=0;t<7;t++){
      const M=mkPair(ink.map(p=>mkMove(A,p)),ref); M.A=A; if(!last||M.cost<last.cost-1e-6)last=M; else break;
      if(!M.pairs.length)break;
      const like=M.pairs.filter(x=>{const r=mkLen(ink[x.i])*k0/Math.max(60,ref[x.j].len);return r>.55&&r<1.8;});      /* a line that is two strokes, or half of one, says nothing about the size */
      A=mkFit(ink,ref,like.length>1&&like.length*2>=M.pairs.length?like:M.pairs,k0);
    }
    if(!best||last.cost<best.cost)best=last;
  }
  best.scale=Math.sqrt(Math.abs(best.A[0]*best.A[4]-best.A[1]*best.A[3])); return best;
}

/* ---------- the verdict ---------- */
/* a stroke in a word: what the line under the box calls it. By its shape alone, since the Ministry's data says no more: the
   dot on the left of 忄 leans to the left, where a short upright leans to the right or not at all */
function mkName(p){
  const a=p[0], b=p[MK_N-1], dx=b[0]-a[0], dy=b[1]-a[1], L=mkLen(p), t=Math.abs(dy)/(Math.abs(dx)+1);
  if(L>=190&&mkGap(dx,dy)<L*.88)return 'turning stroke'; if(dx<=0)return t<=3?'left-falling stroke':t<8&&L<245?'dot':'vertical';
  return t<.29?'horizontal':dy<0?'rising stroke':t>(L<190?3.3:3)?'vertical':L<270?'dot':'right-falling stroke';
}
/* Strokes drawn without lifting, or one drawn in two or more: is a stroke that no line was left for drawn after all, as a
   part of another line (or the other way round, `line` his and `there` the character)? Point by point: something runs the
   same way close by, and belongs to none of the line's neighbours (`rest`) more than to it. */
function mkInside(line,rest,there,most){
  const near=(x,y,dx,dy,lines)=>{let at=Infinity,px=0,py=0;for(const p of lines)for(let i=1;i<p.length;i++){
    const ax=p[i-1][0],ay=p[i-1][1],ex=p[i][0]-ax,ey=p[i][1]-ay,L=ex*ex+ey*ey;if(!L||Math.abs(ex*dx+ey*dy)<.7*Math.sqrt(L))continue;
    const t=Math.max(0,Math.min(1,((x-ax)*ex+(y-ay)*ey)/L)),d=mkGap(x-ax-t*ex,y-ay-t*ey);if(d<at){at=d;px=ax+t*ex;py=ay+t*ey;}}
    return {d:at,x:px,y:py};};
  let n=0; for(let k=0;k<MK_N;k++){
    const a=line[Math.max(0,k-1)], b=line[Math.min(MK_N-1,k+1)], L=mkGap(b[0]-a[0],b[1]-a[1])||1, dx=(b[0]-a[0])/L, dy=(b[1]-a[1])/L;
    const q=near(line[k][0],line[k][1],dx,dy,there); if(q.d<MK_NEAR&&near(q.x,q.y,dx,dy,rest).d>=Math.min(q.d,45))n++;
  }
  return n>=MK_N*most;
}

/* …and a stroke drawn in two: with the line drawn just before or after it, does this one make the stroke that line stands
   for, as well as the line alone or nearly? */
function mkRestOf(i,his,M,ref){
  return [i-1,i+1].some(q=>{const x=M.pairs.find(x=>x.i===q); if(!x)return false; const a=Math.min(i,q), d=mkDist(mkEven(his[a].concat(his[a+1]),MK_N),ref[x.j].p).d; return d<85&&d<x.d+12;});
}

/* …and strokes that follow one another drawn as one line: does a line lie on two to four of them taken together, a missing
   one among them, as well as on the stroke it stands for, or nearly? The strokes and the lines that explains are taken off
   what is missing and what is too many. */
function mkRunOn(his,M,ref,missing,extra){
  const gone=new Set(), free=new Set();
  his.forEach((h,i)=>{
    const x=M.pairs.find(p=>p.i===i), p=mkEven(h,MK_N); let best=Infinity, at=null;
    for(let a=0;a<ref.length-1;a++)for(let b=a+1;b<Math.min(ref.length,a+4);b++){
      const run=[]; for(let j=a;j<=b;j++)run.push(j); if(!run.some(j=>missing.includes(j))||(x&&(x.j<a||x.j>b)))continue;
      const d=mkDist(p,mkEven(run.flatMap(j=>ref[j].p),MK_N)).d; if(d<best){best=d;at=run;}
    }
    if(at&&best<85&&(!x||best<x.d+12)){at.forEach(j=>gone.add(j));free.add(i);}
  });
  return [missing.filter(j=>!gone.has(j)),extra.filter(i=>!free.has(i))];
}

/* …and the whole of it read in the order written: with fewer lines than strokes, is each line one to four strokes that follow
   one another (with more, each stroke one to three lines), nothing left over? A line that is several lies nearer to all of
   them than to them less the first or the last, and than to the one stroke it was paired with (`alone`), or that one was left
   out. Laid by the box, then by what it was read as. */
function mkInRow(few,many,top,alone){
  const n=few.length, m=many.length; if(m>n*top)return false;
  const F=few.map(p=>mkEven(p,MK_N)), b=mkBox(F), c=mkBox(many), kx=c.w/Math.max(b.w,60), ky=c.h/Math.max(b.h,60), run={}, of=(a,k)=>run[a+':'+k]||(run[a+':'+k]=mkEven(many.slice(a,a+k).flat(),MK_N));
  let A=[kx,0,c.x-kx*b.x,0,ky,c.y-ky*b.y], best=null;
  for(let t=0;t<3;t++){
    const P=F.map(p=>mkMove(A,p)), D=Array.from({length:n+1},()=>Array(m+1).fill(Infinity)), K=D.map(r=>r.slice()); D[0][0]=0;
    for(let i=0;i<n;i++)for(let a=i;a<=m-n+i;a++)if(D[i][a]<Infinity)for(let k=1;k<=top&&a+k<=m;k++){const d=D[i][a]+mkDist(P[i],of(a,k)).d;if(d<D[i+1][a+k]){D[i+1][a+k]=d;K[i+1][a+k]=k;}}
    const R=[]; for(let i=n,j=m;i>0;i--){const k=K[i][j];j-=k;R.unshift({a:j,k});}
    R.forEach((r,i)=>Object.assign(r,mkDist(P[i],of(r.a,r.k)),{less:r.k<2?Infinity:Math.min(mkDist(P[i],of(r.a,r.k-1)).d,mkDist(P[i],of(r.a+1,r.k-1)).d)}));
    if(best&&best.sum<=D[n][m])break; best={sum:D[n][m],R};
    A=mkFit(F,R.map(r=>({p:of(r.a,r.k)})),R.map((r,i)=>({i,j:i,back:r.back})),Math.sqrt(kx*ky));
  }
  return best.sum<n*MK_MEAN&&best.R.every((r,i)=>r.d<MK_DOUBT&&r.less>r.d+30&&(r.k<2||alone[i]>r.d));
}

/* `strokes`: his ink, a list of lines [[x,y]…] on a square of side `side`, y down. `ref`: mkRef of the character asked for.
   Answers {ok: true right, false wrong, null a doubt; missing: [stroke of the character], extra: [line of his], why: what the
   doubt is about; order: null, or the first stroke that came too late: {at: its place in the character, i: his line, name};
   mean; A: his square → the character's}. `plain`: a joined or missing stroke is all the same, only a right one matters */
function mkCheck(strokes,ref,side,plain){
  const k=1000/(side||1000), raw=strokes.map((s,i)=>({i,s:s.map(([x,y])=>[x*k,y*k])})).filter(o=>o.s.length&&(mkLen(o.s)>=14||o.s.length>2)), ink=raw.map(o=>mkEven(o.s,MK_N));   /* a touch that drew nothing is no stroke */
  if(!ink.length)return {ok:false,blank:true,missing:ref.map((_,j)=>j),extra:[],why:'',order:null,mean:0,n:0,A:[1,0,0,0,1,0]};
  const M=mkLay(ink,ref), moved=ink.map(p=>mkMove(M.A,p)), len=moved.map(mkLen), n=M.pairs.length, mean=n?M.pairs.reduce((a,x)=>a+x.d,0)/n:999;
  let missing=M.missing.slice(), extra=M.extra.slice(), why='';
  if(!plain&&(missing.length||extra.length)){
    const R=ref.map(x=>x.p), his=raw.map(o=>mkMove(M.A,mkEven(o.s,Math.max(MK_N,Math.min(60,Math.round(mkLen(o.s)/40)))))), but=(L,i)=>L.filter((_,q)=>q!==i), m=missing.filter(j=>!mkInside(R[j],but(R,j),his,.6)),
      e=extra.filter(i=>!mkRestOf(i,his,M,ref)&&!mkInside(moved[i],but(his,i),R,missing.length&&!m.length?.45:.7));   /* the way from one stroke to the next is part of a joined line, and of no stroke */
    const [m2,e2]=ink.length<ref.length&&m.length+e.length?mkRunOn(his,M,ref,missing,e).map((L,q)=>q?L:L.filter(j=>m.includes(j))):[m,e];
    const less=ink.length<ref.length, clear=!m2.length&&!e2.length, row=()=>{const a=Array(less?ink.length:ref.length).fill(Infinity);M.pairs.forEach(x=>{a[less?x.i:x.j]=x.d;});return less?mkInRow(his,R,4,a):mkInRow(R,his,3,a);};
    /* each lies along something; and of the lines that are left hardly more lie badly than were joined, or it is another character */
    if(clear&&(ink.length===ref.length||M.pairs.filter(x=>x.d>MK_MEAN).length+extra.length<=Math.abs(ref.length-ink.length)+1))why=missing.length?'joined':'split';
    else if(ink.length!==ref.length&&row()){why=less?'joined':'split';m2.length=e2.length=0;}
    else if(clear){m2.push(...missing);e2.push(...extra);}
    missing=m2; extra=e2;
  }
  /* as many lines as strokes, and the one left over not far from the empty place: a stroke out of place, or his hand */
  if(missing.length&&missing.length===extra.length&&missing.every((j,q)=>Math.min(...extra.map(i=>mkDist(moved[i],ref[j].p).d))<MK_FAR*1.5)){why='place';missing=extra=[];}
  if(!why)for(const x of M.pairs){
    const r=len[x.i]/Math.max(60,ref[x.j].len); if(x.d>MK_DOUBT)why='place'; else if(ref[x.j].len>200&&(r<.5||r>1.9))why='length'; if(why)break;
  }
  if(!why&&mean>MK_MEAN)why='place';
  const wrong=missing.length+extra.length; let order=null;
  if(!wrong&&n===ref.length){const by=M.pairs.slice().sort((a,b)=>raw[a.i].i-raw[b.i].i), z=by.findIndex((x,q)=>x.j!==q);if(z>=0)order={at:z,i:raw[by.find(x=>x.j===z).i].i,name:mkName(ref[z].p)};}
  return {ok:wrong?false:why?null:true,missing,extra:extra.map(i=>raw[i].i),why,order,mean,n:ink.length,A:M.A.map((v,q)=>q%3===2?v:v*k),cost:M.cost/Math.max(1,ref.length)};
}
/* which character he did write, when it is not the one asked for: the best of `all` ({char: mkRef}) with as many strokes,
   when it is right in every stroke and clearly nearer than the one asked for. '' when none is */
function mkWhich(strokes,all,side,not,cost){
  const k=1000/(side||1000), ink=strokes.filter(p=>p.length).map(p=>mkEven(p.map(([x,y])=>[x*k,y*k]),MK_N)), b=mkBox(ink), near=[];
  if(ink.length<2)return '';
  for(const ch in all){                          /* a first look at every one: its box laid on the character's, stroke for stroke in the order drawn */
    const ref=all[ch]; if(ch===not||ref.length!==ink.length)continue;
    const c=mkBox(ref.map(x=>x.p)), kx=c.w/Math.max(b.w,60), ky=c.h/Math.max(b.h,60), A=[kx,0,c.x-kx*b.x,0,ky,c.y-ky*b.y];
    let d=0; ink.forEach((p,i)=>{const q=mkMove(A,p), m=mkMid(q); let at=Infinity; for(let j=i-1;j<=i+1;j++){const r=ref[j];if(r&&mkGap(m[0]-r.c[0],m[1]-r.c[1])<at)at=Math.min(at,mkDist(q,r.p).d);}d+=at;});
    near.push({ch,d});
  }
  let best='', at=Infinity; near.sort((x,y)=>x.d-y.d).slice(0,8).forEach(({ch})=>{const r=mkCheck(strokes,all[ch],side,true);if(r.ok&&r.cost<at){at=r.cost;best=ch;}});
  return best&&at<cost*.7?best:'';
}

/* Characters of the app that differ only in a length or in one stroke poking out: his hand is not measured that finely, so
   he is asked which of the two he wrote (tools/marker_lab.mjs looks for more) */
const MK_TWINS=['未末','己已巳','土士','日曰','天夫','午牛','干千于','人入','田由甲申','刀力','矢失'];
const mkTwins=ch=>[...(MK_TWINS.find(x=>x.includes(ch))||'')].filter(c=>c!==ch);
/* the whole judgement of one character: mkCheck's, with `wrote`, the character he did write instead, and `ask`, the
   characters to choose from when the lines do for more than one */
function mkJudge(strokes,ch,all,side){
  const r=mkCheck(strokes,all[ch],side); r.wrote=''; r.ask=null; if(r.blank)return r;
  const b=mkBox(strokes), fit={}, twin=mkTwins(ch).filter(c=>{if(!all[c])return r.ok!==false&&(c!=='曰'||b.w>b.h*1.15);const q=mkCheck(strokes,all[c],side);fit[c]=q.cost;return q.ok!==false;}).sort((x,y)=>(fit[x]||0)-(fit[y]||0));   /* one the app has no strokes for is asked about as well; 曰 only when what he wrote is flat */
  if(twin.length&&r.ok!==false){r.ask=[ch,...twin];r.ok=null;r.why='twin';return r;}
  const w=twin[0]||mkWhich(strokes,all,side,ch,r.cost); if(!w)return r;
  if(r.ok){r.ask=[ch,w];r.ok=null;r.why='twin';}      /* right for the one asked, and nearer to another */
  else {r.wrote=w;r.ok=false;r.why='';}
  return r;
}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
