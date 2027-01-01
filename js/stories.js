/* 短文, Stories: short readings written from the words learned so far (data/readings.js), with tap-for-meaning. */

const RD={ln:0,i:-1,segs:[],unk:new Set(),sel:-1,en:false};
function rdLessons(){return Object.keys(READINGS).map(Number).sort((a,b)=>a-b);}
function rdState(){S.read=S.read||{};return S.read;}
/* The course's words written t that a story of lesson ln may hold, earliest first. Two words can be written alike and
   read differently (種 zhǒng a kind, 種 zhòng to grow; 長 cháng, 長 zhǎng; 了 le, liǎo): the story cannot say which it
   means, so a tap shows one word for each reading. */
let RD_ALIKE=null;
function rdWords(t,ln){
  if(!RD_ALIKE){RD_ALIKE={};WORDS.forEach(w=>{const k=w.t.split(/（| \+ /)[0];(RD_ALIKE[k]=RD_ALIKE[k]||[]).push(w);});}
  return (RD_ALIKE[t]||[]).filter(w=>w.l<=ln).sort((a,b)=>a.l-b.l);
}
/* A passage cut into the longest words met by the story's lesson; a character that is no word by then is a piece of
   its own with no word ("a character you know from other words"), whatever a later lesson calls it. A piece's word (w)
   is the one the story's own lesson teaches when there is one, or else the earliest; ws holds w and then every word
   that brings a reading not shown yet (那 nà / nèi and 那 nà are one), when there is more than one.
   own (v108): the places where the word list would say the wrong thing (開 "to drive" in 開店, 早 "Good morning" in 早就),
   each [start, length, pinyin, meaning, 1 if it has an entry + 2 if no voice may say it] as tools/content/story-words.txt gives it: the piece has o
   there, and it keeps its word (w) only when that is one of the lesson's own. */
function rdSegment(text,ln,own){
  const out=[], at=new Map((own||[]).map(o=>[o[0],o])); let i=0;
  while(i<text.length){
    const o=at.get(i); if(o){const t=text.substr(i,o[1]); out.push({t,w:rdWords(t,ln).find(x=>x.l===ln)||null,o:{p:o[2],m:o[3],e:!!(o[4]&1),q:!!(o[4]&2)}});i+=o[1];continue;}
    let hit=null;
    for(let L=Math.min(5,text.length-i);L>=1;L--){const s=text.substr(i,L); if(rdWords(s,ln).length){hit=s;break;}}
    const every=EVERYDAY.find(x=>x.length>(hit||'').length&&x[0]!=='不'&&text.startsWith(x,i)); if(every)hit=null;   /* 女朋友, not 女 and 朋友 */
    if(hit){const all=rdWords(hit,ln), w=all.find(x=>x.l===ln)||all[0], seen=new Set();
      /* its glosses: the word itself, a word that brings another reading, and a second word of the story's own lesson (亂) */
      const ws=[w,...all.filter(x=>x!==w)].filter(x=>{const ps=x.p.split('/').map(p=>p.trim()), fresh=ps.some(p=>!seen.has(p)); ps.forEach(p=>seen.add(p)); return fresh||x.l===ln;});
      out.push({t:hit,w,ws:ws.length>1?ws:null});i+=hit.length;continue;}
    const all=EVERYDAY.find(x=>text.startsWith(x,i)); if(all){out.push({t:all,w:null});i+=all.length;continue;}
    const ch=text[i]; out.push(/[㐀-鿿]/.test(ch)?{t:ch,w:null}:{t:ch,p:1}); i++;
  }
  return out;
}
function rdStart(){
  const have=rdLessons(); if(!have.length){toast('No stories yet');return;}
  const want=drillScope==='lesson'?drillLesson:(S.settings.curLesson||have[0]);
  RD.ln=have.includes(want)?want:(have.filter(l=>l<=want).pop()||have[0]); RD.i=-1;
  drillMode='story'; dq=null; go('drill');
}
function rdOpen(i){const p=READINGS[RD.ln][i]; RD.i=i; RD.segs=rdSegment(p.zh,RD.ln,p.own); RD.unk=new Set(); RD.sel=-1; RD.en=false; ksOpen(RD.ln); rdRender(); frTurned(); window.scrollTo(0,0);}
function rdTap(i){const s=RD.segs[i]; if(!s||s.p)return; RD.sel=i; if(s.w){if(RD.unk.has(i))RD.unk.delete(i);else RD.unk.add(i);} rdRender();
  /* the answer stands over the button at the foot (.rd-gloss.on): a word down there is moved up out from under it */
  const at=q=>document.querySelector('#vDrill '+q).getBoundingClientRect(), by=at('.rd-w.sel').bottom+8-at('.rd-gloss').top; if(by>0)window.scrollBy(0,by);}
function rdListen(){const p=READINGS[RD.ln][RD.i]; if(p)ksRun(p.zh.match(/[^。！？]+[。！？]+[」』]?/g)||[p.zh]);}   /* sentence by sentence, as they were recorded */
function rdQuiet(){ksHush();}
function rdDone(){
  const R=rdState(), k=RD.ln+':'+RD.i; R[k]=(R[k]||0)+1;
  const ids=[...new Set([...RD.unk].map(i=>RD.segs[i].w&&RD.segs[i].w.id).filter(Boolean))]; ids.forEach(addHard);
  save(); if(ids.length)toast(ids.length+' word'+(ids.length>1?'s':'')+' → hard list');
  rdQuiet(); RD.i=-1; rdRender(); frTurned(); window.scrollTo(0,0);
}
function rdRender(){
  const el=document.getElementById('vDrill'); if(!el||drillMode!=='story')return;
  const have=rdLessons(), list=READINGS[RD.ln]||[], R=rdState();
  if(RD.i<0){
    el.innerHTML=frHead('短文 Stories','rdOut()',esc(lnLabel(RD.ln)))+`<div class="card"><div class="lab">Pick a lesson</div>
        <div class="rd-lessons">${have.map(l=>`<button class="${l===RD.ln?'on':''}" onclick="RD.ln=${l};rdRender()">${esc(lnLabel(l))}</button>`).join('')}</div>
        <div class="small muted" style="margin-top:8px">Each story uses only characters you have met by the end of its lesson, so it is all review plus that lesson's new words.</div></div>
      <div class="card"><div class="lab">${esc(lnLabel(RD.ln))} · ${esc(LESSON_TITLES[RD.ln]||'')}</div>
        ${list.map((p,i)=>`<div class="rd-item" onclick="rdOpen(${i})"><div><b class="zh">${esc(p.t)}</b><div class="small muted">${esc(p.en)} · ${[...p.zh].filter(c=>/[㐀-鿿]/.test(c)).length} characters</div></div><span class="rd-go">${R[RD.ln+':'+i]?'✓ read '+R[RD.ln+':'+i]+'×':'Read →'}</span></div>`).join('')}</div>`;
    return;
  }
  const p=list[RD.i], sel=RD.sel>=0?RD.segs[RD.sel]:null;
  const one=w=>`<span class="pyline">${tonePinyin(esc(w.p))}</span> ${spkBtn(w.id)}<div>${esc(w.m)} <span class="small muted">· ${esc(lnLabel(w.l))}</span></div>`;
  const whole=t=>`<b class="zh dcc" style="font-size:var(--fs4)" onclick="dcOpen('${t}')">${esc(t)}</b>`, entry=t=>`<span class="link small rd-entry" onclick="dcOpen('${t}')">its entry ›</span>`;
  /* a piece that means something else here than in the word list. Its speaker: the word's own clip when that is the reading; a lone character with another reading has none, nor has a piece marked so (得看 děi kàn): a voice would guess */
  const here=o=>{const w=rdWords(sel.t,RD.ln).find(x=>x.p===o.p); return `${o.e?entry(sel.t)+whole(sel.t):`<b class="zh" style="font-size:var(--fs4)">${dcZh(sel.t)}</b>`} <span class="pyline">${tonePinyin(esc(o.p))}</span> ${w?spkBtn(w.id):sel.t.length>1&&!o.q?spkBtnText(sel.t):''}<div>${esc(o.m)} <span class="small muted">· here</span></div>`;};
  const gloss=sel?(sel.o?here(sel.o)
      :sel.w?`<b class="zh" style="font-size:var(--fs4)">${dcZh(sel.t)}</b> `+(sel.ws||[sel.w]).map(one).join('')
      :sel.t.length>1?`${entry(sel.t)}${whole(sel.t)} <span class="small muted">an everyday word, not in the course's word lists</span>`
      :`<b class="zh" style="font-size:var(--fs4)">${dcZh(sel.t)}</b> <span class="small muted">a character you know from other words</span>`)
    :'<span class="small muted">tap any word for its reading and meaning · tapped words are marked to review</span>';
  el.innerHTML=frPage({kind:'短文 Stories',at:esc(lnLabel(RD.ln)),exit:'rdOut()',cls:'rd-stage',body:`
      <div class="rd-title zh">${esc(p.t)}</div><div class="small muted" style="margin-bottom:12px">${esc(p.en)}</div>
      <div class="rd-text zh" lang="zh-Hant">${RD.segs.map((s,i)=>s.p?esc(s.t):`<span class="rd-w ${RD.unk.has(i)?'unk':''} ${RD.sel===i?'sel':''} ${s.w&&s.w.l===RD.ln?'new':''}" onclick="rdTap(${i})">${esc(s.t)}</span>`).join('')}</div>
      <div class="rd-gloss${sel?' on':''}">${gloss}</div>
      ${RD.en?`<div class="rd-en">${esc(p.tr)}</div>`:''}
      <div class="row dr-row"><button class="btn ghost sm" onclick="rdListen()">▶ Listen</button><button class="btn ghost sm" onclick="RD.en=!RD.en;rdRender()">${RD.en?'Hide':'Show'} English</button></div>
      <div class="small muted" style="text-align:center">underlined = this lesson's new words</div>`,foot:frBtn(`Done ✓${RD.unk.size?' · '+RD.unk.size+' to review':''}`,'rdDone()')});
}
/* out of a story: to the list; out of the list: to the drills */
function rdOut(){rdQuiet();if(RD.i<0)drillMode=null;RD.i=-1;renderDrill();frTurned();window.scrollTo(0,0);}
DRILL_SCREENS.story={start:rdStart,render:rdRender};
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
