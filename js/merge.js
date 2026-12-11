/* Two copies of one learner's deck made one (v76): the deck this device holds and another copy of it (the room's, or
   an older backup). Pure: nothing here reads S or touches the page, so tools/merge_deck.mjs runs this same code on
   files. The rules, one per kind of thing, are the ones the merge tool has used since November:
     cards          the later review wins, card by card (`last`); a card one side lacks is added; a card that is only
                    queued never replaces one that has been studied. The same for the cards of My words.
     days           reviews, new words, the intake counters (not cintro, gone since v70), the term's day records: a day one side lacks is added; a
                    day both have keeps the larger count
     marks, tallies writing-test marks, drill tallies: one this side lacks is added; its own are kept
     hard list      the union, this side's order first
     the time-lapse days this side lacks are put in, in date order; the daily counts the same, by date
     My words       a word or topic this side lacks is added (ids name the device since v67, so two devices' new words
                    never collide); a word both have keeps this side's
     everything else (settings, the term schedule, the exam, the tone coach, the up-next list) stays this side's.
   What it cannot know: a thing deleted on the other side (a word taken out of My words, a lesson's grammar cards
   removed) comes back. Merging is therefore used only where both sides hold work the other lacks (js/sync.js). */
const MG_DAYS=['log','intro','gintro'];   /* (cintro was removed from the deck in v70: never brought back) */
const MG_TALLIES=['cf','gram','listen','us','read'];
function mgClone(x){return x===undefined?undefined:JSON.parse(JSON.stringify(x));}
function mgStudied(c){return !!c&&c.st!==undefined;}
function mgDayTotal(e){return !e?0:typeof e==='number'?e:(e.rev||0)+(e.new||0)+(e.done||0);}
/* the cards of `from` into `into`, the later review winning; returns [added, newer] */
function mgCards(into,from,R,tag){
  for(const id in (from||{})){
    const oc=from[id], lc=into[id];
    if(lc===undefined){into[id]=mgClone(oc);R.cardsAdded.push(tag+id);}
    else if(mgStudied(oc)&&(!mgStudied(lc)||(oc.last||0)>(lc.last||0))){into[id]=mgClone(oc);R.cardsNewer.push(tag+id);}
  }
}
/* `live` is this side (kept, its own fields first), `other` the copy merged into it; neither is changed */
function mgDecks(liveIn,other){
  const live=mgClone(liveIn), old=other||{}, R={cardsAdded:[],cardsNewer:[],days:{},marks:[],tallies:{},hard:[],hist:[],myWords:[],termDays:[]};
  delete live._app; delete live._savedAt;
  live.cards=live.cards||{}; mgCards(live.cards,old.cards,R,'');
  for(const f of MG_DAYS){
    const o=old[f]; if(!o)continue; live[f]=live[f]||{};
    for(const day in o){const e=o[day], had=live[f][day];
      if(had===undefined||mgDayTotal(e)>mgDayTotal(had)){live[f][day]=mgClone(e);(R.days[day]=R.days[day]||[]).push(f+(had===undefined?' added':' '+mgDayTotal(had)+' → '+mgDayTotal(e)));}}
  }
  if(old.term&&old.term.days&&live.term){
    live.term.days=live.term.days||{};
    for(const day in old.term.days){const e=old.term.days[day], had=live.term.days[day];
      if(had===undefined||(e.done||0)>(had.done||0)){live.term.days[day]=mgClone(e);R.termDays.push(day);}}
  }
  if(old.mtest&&old.mtest.res){
    live.mtest=live.mtest||{}; live.mtest.res=live.mtest.res||{};
    for(const id in old.mtest.res)if(live.mtest.res[id]===undefined){live.mtest.res[id]=mgClone(old.mtest.res[id]);R.marks.push(id);}
  }
  for(const f of MG_TALLIES){
    if(!old[f])continue; live[f]=live[f]||{};
    for(const k in old[f])if(live[f][k]===undefined){live[f][k]=mgClone(old[f][k]);R.tallies[f]=(R.tallies[f]||0)+1;}
  }
  if(Array.isArray(old.hard)){live.hard=live.hard||[];for(const id of old.hard)if(!live.hard.includes(id)){live.hard.push(id);R.hard.push(id);}}
  if(old.hist&&Array.isArray(old.hist.d)&&Array.isArray(old.hist.s)){
    live.hist=live.hist&&Array.isArray(live.hist.d)?live.hist:{d:[],s:[]};
    const rows=live.hist.d.map((d,i)=>[d,live.hist.s[i]]);
    old.hist.d.forEach((d,i)=>{if(!live.hist.d.includes(d)){rows.push([d,old.hist.s[i]]);R.hist.push(d);}});
    rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
    live.hist.d=rows.map(r=>r[0]); live.hist.s=rows.map(r=>r[1]);
    if(old.hist.c){live.hist.c=live.hist.c||{};for(const d in old.hist.c)if(!live.hist.c[d])live.hist.c[d]=mgClone(old.hist.c[d]);}
  }
  if(old.my){
    live.my=live.my||{};
    for(const part of ['w','t']){const o=old.my[part]; if(!o)continue; live.my[part]=live.my[part]||{};
      for(const id in o)if(live.my[part][id]===undefined){live.my[part][id]=mgClone(o[id]);if(part==='w')R.myWords.push(id);}}
    if(old.my.c){live.my.c=live.my.c||{};mgCards(live.my.c,old.my.c,R,'my:');}
  }
  return {deck:live,report:R};
}
/* what the other copy brought, in a few words, or '' when it brought nothing this side lacked */
function mgSays(R){
  const n=R.cardsAdded.length+R.cardsNewer.length, d=Object.keys(R.days).length+R.termDays.length;
  const bits=[]; if(n)bits.push(n+' card'+(n===1?'':'s')); if(R.myWords.length)bits.push(R.myWords.length+' of My words'); if(d&&!n)bits.push('its day records');
  return bits.join(' · ');
}
/* is `other` older than `mine`: does `mine` hold a later review of a card both have? (A card only `mine` has proves
   nothing: the other side may have taken it out on purpose.) That is a roll-back: a device pushed an old copy. */
function mgRolledBack(mine,other){
  const pairs=[[mine.cards||{},other.cards||{}],[(mine.my&&mine.my.c)||{},(other.my&&other.my.c)||{}]];
  for(const [a,b] of pairs)for(const id in a){const x=a[id],y=b[id];if(mgStudied(x)&&mgStudied(y)&&(x.last||0)>(y.last||0))return true;}
  return false;
}

if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
