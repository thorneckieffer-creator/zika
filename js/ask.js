/* Ask Claude (v96). Prefix ak*. A quiet link beside an answer: it opens claude.ai in a new tab with the question written
   out, and he presses send himself, on his own plan. The app sends nothing: there is no key, no server and no chat here.

   The address holds the word or pattern, its pinyin and meaning, the book and lesson, what he answered when that was wrong,
   and how he wants it explained. Nothing about his deck, his scores or himself. Claude does not document this address for
   the web, so Copy the question stands beside it, for the day it stops working. */
const AK_HOW='I study 當代中文課程 at NTNU in Taipei. Use traditional characters and Taiwan usage. Give two or three common example sentences first, then the idea in plain words, then the short pattern, then the mistake I am likely to make. Use words from my lessons, and give pinyin and meaning for any that are not.';
/* o: {t: the word or pattern, p: pinyin, m: meaning or the pattern's formula, l: the lesson's index, in: the sentence it was in,
   mine: his answer when it was wrong, right: the right one} */
function akText(o){
  const cut=(x,n)=>{x=String(x||'').replace(/\s+/g,' ').trim();return x.length>n?x.slice(0,n-1)+'…':x;}, w=[];
  w.push(`${cut(o.t,60)}${o.p?' '+cut(o.p,60):''}${o.m?` (${cut(o.m,140)})`:''}${o.l?`, 當代中文課程 Book ${bookOf(o.l)} Lesson ${lnInBook(o.l)}`:''}.`);
  if(o.in)w.push(`The sentence: ${cut(o.in,120)}`);
  const bare=x=>cut(x,120).replace(/[。.]$/,''), dot=x=>/[！？!?]$/.test(x)?'':'.';
  if(o.mine){const t=`I answered ${bare(o.mine)}, and that was wrong${o.right?`: it is ${bare(o.right)}`:''}`;w.push(t+dot(t));}
  return w.join(' ')+' '+AK_HOW;
}
const akHref=t=>'https://claude.ai/new?q='+encodeURIComponent(t).replace(/'/g,'%27'), akUrl=o=>akHref(akText(o));   /* his own sentences have a question of their own (js/own.js) */
function akHtml(o){
  return `<div class="ak"><a class="link small" href="${akUrl(o)}" target="_blank" rel="noopener noreferrer" title="opens claude.ai with the question written out; you press send">Ask Claude ↗</a><button type="button" class="link small" onclick="akCopy(this)">Copy the question</button></div>`;
}
function akCopy(b){
  const t=new URL(b.parentNode.querySelector('a').href).searchParams.get('q'), by=()=>prompt('Copy this:',t);
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>toast('Question copied'),by); else by();
}
/* a word of the course, a grammar point: by id */
const akWord=(w,x)=>akHtml(Object.assign({t:w.t.split('（')[0],p:w.p,m:w.m,l:w.l},x));
function akGram(id,x){const g=GP[id];return g&&g.p?akHtml(Object.assign({t:g.p.t,m:g.p.pat||'',l:g.l},x)):'';}
if(typeof zikaWhole==='function')zikaWhole();   /* the last line: this file arrived whole (index.html, js/boot.js) */
