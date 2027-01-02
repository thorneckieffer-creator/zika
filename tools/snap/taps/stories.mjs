/* Stories, the reading screen (v130, js/stories.js). Steps of the harness scenario taps-stories (tools/snap/scenarios.mjs),
   on the made-up deck. The rules held here: the texts are not loaded at start-up; the list opens on the next piece of the
   lesson with one filled button; every piece opens at every size and is never wider than the window; a tap on every
   piece of a text has an answer, and it is in sight at the foot of the screen; every pattern a piece names lights up
   where it stands and says its idea and the way to its card; English comes a paragraph at a time, beside the Chinese
   on a wide screen and under it on a narrow one; a long text is read aloud a sentence at a time; the questions are
   logged; nothing goes on the hard list until he presses the button; Done counts the piece by its place in the list and
   touches no other count. `ST.ok` throws, so a broken rule fails the run. */
const KIT = `window.ST = { ok(c, m) { if (!c) throw new Error('taps-stories: ' + m); return c; }, wait: ms => new Promise(r => __realSetTimeout(r, ms || 60)), txt: e => e ? e.textContent.replace(/\\s+/g, ' ').trim() : '',
  all: q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length),
  fits(what) { const w = document.documentElement.scrollWidth; ST.ok(w <= innerWidth, what + ' is wider than the window: ' + w + ' in ' + innerWidth); },
  filled: () => ST.all('#vDrill .btn:not(.ghost):not(.sm)').length,
  long: () => rdLessons().flatMap(l => READINGS[l].map((p, i) => ({ l, i, p })).filter(x => x.p.k)),
  l5: BOOKS.find(b => b.n === 3).first + 4 };`;
export default { at: Date.parse('2027-01-02T10:00:00+08:00'), steps: [
  { name: 'not-at-start-up', js: `${KIT} ST.ok(typeof READINGS === 'undefined', 'the stories were loaded at start-up');
      ST.ok(![...document.scripts].some(s => /data\\/readings\\.js/.test(s.src)), 'data/readings.js is in the page at start-up');
      drillScope = 'lesson'; drillLesson = ST.l5; go('drill'); startDrill('story'); await rdLoad(); await ST.wait(); ST.ok(rdReady() && RD.ln === ST.l5 && RD.i < 0, 'Stories did not open on the list of Lesson 5');
      const t = ST.txt(document.getElementById('vDrill')); ST.ok(ST.filled() === 1 && ST.all('#vDrill .btn.big')[0].textContent === 'Read', 'the list has not one filled button, Read'); ST.fits('the list');
      ST.ok(/characters/.test(t) && /This lesson/.test(t) && /Other lessons/.test(t), 'the list lacks the next piece, the lesson or the other lessons'); ST.ok(!/unread|left|to go|overdue/i.test(t), 'the list counts what is not read');
      return READINGS[ST.l5].length + ' texts in Lesson 5, ' + ST.long().length + ' longer pieces in all'` },
  { name: 'the-next-piece', js: `const R = rdState(), was = JSON.stringify(R); ST.ok(rdNext(ST.l5) === READINGS[ST.l5].findIndex((p, k) => !R[ST.l5 + ':' + k]) || READINGS[ST.l5].every((p, k) => R[ST.l5 + ':' + k]), 'the next piece is not the first one not read');
      ST.all('#vDrill .btn.big')[0].click(); await ST.wait(); ST.ok(RD.i === rdNext(ST.l5) && bootBusy(), 'Read did not open the next piece'); ST.ok(ST.all('#vDrill .rev-top .link').some(e => e.textContent === 'exit'), 'no way out in the top line');
      ST.all('#vDrill .rev-top .link')[0].click(); await ST.wait(); ST.ok(RD.i < 0 && JSON.stringify(rdState()) === was, 'exit counted the piece as read'); return rdNext(ST.l5)`, noShot: true },
  { name: 'every-piece-opens', js: `let n = 0, places = 0; for (const l of rdLessons()) for (let i = 0; i < READINGS[l].length; i++) { const p = READINGS[l][i]; RD.ln = l; rdOpen(i); n++;
        ST.fits(p.t); ST.ok(RD.paras.length === p.tr.split('\\n').length && ST.all('#vDrill .rd-p').length === RD.paras.length, p.t + ': the paragraphs of the Chinese and the English differ');
        ST.ok(RD.segs.map(s => s.t).join('') === p.zh, p.t + ' lost a character'); ST.ok(!document.querySelector('#vDrill .pyline'), p.t + ' shows pinyin in the text before a tap');
        if (!p.k) { ST.ok(!ST.all('#vDrill .rd-tools .btn').some(b => b.textContent === 'Grammar'), p.t + ': a short story has no patterns to colour'); continue; }
        rdGram(); const from = []; let at = 0; RD.segs.forEach(sg => { from.push(at); at += sg.t.length; });
        for (const g of p.g) { for (const sp of g[1]) ST.ok(RD.segs.some((sg, k) => !sg.p && from[k] < sp[0] + sp[1] && sp[0] < from[k] + sg.t.length && RD.gp[k] >= 0), p.t + ': the pattern ' + g[0] + ' lights up nowhere at ' + p.zh.substr(sp[0], sp[1])); places++; }
        ST.ok(ST.all('#vDrill .rd-text .rd-w.g').length === RD.gp.filter(x => x >= 0).length, p.t + ': the coloured places on screen are not the ones the piece names');
        const first = RD.gp.findIndex(x => x >= 0); ST.ok(first >= 0, p.t + ' has no pattern to tap'); rdTap(first); const f = document.querySelector('#vDrill .rd-foot');
        ST.ok(f && /its card/.test(f.textContent) && f.querySelector('.rd-gt') && !RD.tap.length, p.t + ': a tap on a coloured place does not say the pattern'); ST.fits(p.t + ', a pattern'); rdGram();
        ST.ok(!document.querySelector('#vDrill .rd-text .rd-w.g'), p.t + ': the colours stay when Grammar is off'); }
      rdOut(); return n + ' texts, ' + places + ' places of a pattern'`, noShot: true },
  { name: 'every-tap-answers', js: `let taps = 0, seen = 0; for (const x of ST.long()) { RD.ln = x.l; rdOpen(x.i);
        for (let k = 0; k < RD.segs.length; k++) { const s = RD.segs[k]; if (s.p) continue; const g = rdGloss(s); ST.ok(g && g.replace(/<[^>]+>/g, '').trim().length > 1, x.p.t + ': a tap on ' + s.t + ' says nothing'); taps++;
          ST.ok(!s.o || (s.o.p && s.o.m), x.p.t + ': ' + s.t + ' has a line with no reading or no meaning');
          if (k % 9 === 0) { const e = document.querySelectorAll('#vDrill .rd-w')[RD.segs.slice(0, k).filter(y => !y.p).length]; e.scrollIntoView({ block: 'center' }); rdTap(k); const f = document.querySelector('#vDrill .rd-foot'); ST.ok(f, x.p.t + ': no answer on screen for ' + s.t);
            const r = f.getBoundingClientRect(); ST.ok(r.top >= 0 && r.bottom <= innerHeight + 1 && r.height > 30, x.p.t + ': the answer to ' + s.t + ' is not in sight (' + Math.round(r.top) + ' to ' + Math.round(r.bottom) + ' of ' + innerHeight + ')'); seen++; rdTap(k); ST.ok(!document.querySelector('#vDrill .rd-foot'), 'a second tap does not put the answer away'); } } }
      rdOut(); return taps + ' pieces answer, ' + seen + ' of them looked at on screen'`, noShot: true },
  { name: 'the-words-of-the-lesson', js: `const out = []; for (const x of ST.long()) { RD.ln = x.l; rdOpen(x.i); const mine = new Set(RD.segs.filter(s => s.w && s.w.l === x.l).map(s => s.w.id)); (x.p.x || []).forEach(id => mine.add(id));
        const b = document.querySelector('#vDrill .rd-fold'); ST.ok(b && +b.querySelector('b').textContent === mine.size, x.p.t + ': the line of the lesson\\'s words does not count ' + mine.size); ST.ok(!document.querySelector('#vDrill .rd-wl'), 'the words are open before a tap');
        b.click(); ST.ok(ST.all('#vDrill .rd-wr').length === mine.size && ST.all('#vDrill .rd-wr .pyline').length === mine.size, x.p.t + ': the list of words is not whole'); ST.fits(x.p.t + ', its words'); out.push(mine.size); }
      rdOut(); return out.join(' ')`, noShot: true },
  /* v130: a lesson's word of one character, or written like another word, is the lesson's only where the text means
     it. tools/check_reading.py says where (lw); nothing else is underlined, listed or offered for the hard list. */
  { name: 'a-word-written-like-another', js: `const find = t => ST.ok(ST.long().find(x => x.p.t === t), 'no piece called ' + t), open = t => { const x = find(t); RD.ln = x.l; rdOpen(x.i); return x; };
      const list = () => { const f = document.querySelector('#vDrill .rd-fold'); if (!document.querySelector('#vDrill .rd-wl')) f.click(); return ST.all('#vDrill .rd-wr').map(r => ST.txt(r)); };
      const at = (t, around) => { const zh = READINGS[RD.ln][RD.i].zh, a = zh.indexOf(around) + around.indexOf(t); let n = 0; return RD.segs.findIndex(s => { const is = n === a; n += s.t.length; return is; }); };
      const el = k => ST.all('#vDrill .rd-text .rd-w').find(e => e.getAttribute('onclick') === 'rdTap(' + k + ')');
      let x = open('「我的家庭」'), k = at('叫', '有一課叫'); ST.ok(k >= 0 && RD.segs[k].t === '叫', '叫 is not cut as a word of its own in 有一課叫');
      ST.ok(!el(k).classList.contains('new'), '叫 "to be called" is underlined as the 叫 "to bark" of the lesson'); ST.ok(!list().some(r => /bark/.test(r)), x.p.t + ' lists 叫 "to bark", which it does not use');
      rdTap(k); ST.ok(/to be called/.test(ST.txt(document.querySelector('#vDrill .rd-foot'))), 'a tap on that 叫 does not say "to be called"'); rdOn(); ST.ok(!rdTapped().length, 'the 叫 he tapped is offered for the hard list as "to bark"');
      x = open('公公要搬出去了'); let l = list().filter(r => r.startsWith('亂')); ST.ok(l.length === 1 && /turmoil|chaos/i.test(l[0]), x.p.t + ' lists 亂 ' + l.length + ' times: ' + l.join(' / '));
      k = at('亂', '家裡就亂了'); ST.ok(el(k).classList.contains('new'), 'the 亂 of 家裡就亂了 is not underlined'); rdTap(k); const f = ST.txt(document.querySelector('#vDrill .rd-foot')); ST.ok((f.match(/luàn/g) || []).length === 1, 'a tap on the 亂 of 家裡就亂了 says both words: ' + f);
      ST.ok(rdTapped().length === 1 && rdTapped()[0].id === RD.segs[k].w.id && /Vs/.test(rdTapped()[0].pos || ''), 'the 亂 he tapped is not the state verb');
      x = open('我不想當狀元'); k = at('開', '就開分店'); ST.ok(!el(k).classList.contains('new') && !list().some(r => /turn on/.test(r)), x.p.t + ' counts 開 "to turn on" for 開分店');
      x = open('第四點不要念'); k = at('叫', '我叫方小雨'); ST.ok(!el(k).classList.contains('new'), '我叫方小雨 is underlined as "to bark"');
      x = open('三個名字的狗'); ST.ok(RD.segs.filter((s, i) => s.t === '叫' && el(i).classList.contains('new')).length === RD.segs.filter(s => s.t === '叫' && s.w && !s.o).length, x.p.t + ' underlines a 叫 that means "to call"');
      let n = 0; for (const y of ST.long()) { RD.ln = y.l; rdOpen(y.i); for (const [a, id] of y.p.lw || []) { let c = 0; const k = RD.segs.findIndex(s => { const is = c === a; c += s.t.length; return is; }); n++;
        ST.ok(k >= 0 && (id ? RD.segs[k].w && RD.segs[k].w.id === id && el(k).classList.contains('new') === (RD.segs[k].w.l === y.l) : !RD.segs[k].w && !el(k).classList.contains('new')), y.p.t + ': the place ' + a + ' is not shown as the checker says'); } }
      /* a word the course teaches keeps its lesson under a line of its own, and a word of the lesson is never hidden by a general line */
      x = open('父親的公文'); k = RD.segs.findIndex(s => s.t === '兒子'); ST.ok(k >= 0 && !RD.segs[k].o && el(k).classList.contains('new'), '兒子, a word of Lesson 8, is not shown as one'); rdTap(k); ST.ok(ST.txt(document.querySelector('#vDrill .rd-foot')).includes(lnLabel(x.l)), 'a tap on 兒子 does not say its lesson');
      /* a word of the lesson that stands split is the lesson's word at every part of it: underlined, with its lesson, and offered for the hard list */
      const foot = () => ST.txt(document.querySelector('#vDrill .rd-foot'));
      x = open('知音'); k = at('化了妝', '她化了妝'); ST.ok(k >= 0 && RD.segs[k].t === '化了妝' && el(k).classList.contains('new'), '化了妝 is not underlined as the 化妝 of the lesson');
      rdTap(k); ST.ok(foot().includes('here · ' + lnLabel(x.l)), 'a tap on 化了妝 does not say its lesson: ' + foot()); ST.ok(rdTapped().length === 1 && /化妝/.test(rdTapped()[0].t), '化了妝 is not offered for the hard list as 化妝');
      x = open('連續劇裡的那碗麵'); for (const t of ['受', '歡迎']) { k = at(t, '很受年輕人歡迎'); ST.ok(k >= 0 && RD.segs[k].t === t && el(k).classList.contains('new') && RD.segs[k].w && /受歡迎/.test(RD.segs[k].w.t), t + ' in 很受年輕人歡迎 is not shown as the 受歡迎 of the lesson'); }
      rdTap(k); ST.ok(/受歡迎/.test(foot()) && foot().includes(lnLabel(x.l)), 'a tap on the 歡迎 of 很受年輕人歡迎 does not show 受歡迎: ' + foot());
      /* a word an earlier lesson teaches, under a line that says what it means here, says that lesson and can go on the hard list */
      k = at('分', '五分，牛肉麵'); ST.ok(k >= 0 && RD.segs[k].t === '分' && RD.segs[k].o && RD.segs[k].w && RD.segs[k].w.l < x.l && !el(k).classList.contains('new'), 'the 分 of 滿分五分 is not the 分 "marks" of an earlier lesson');
      rdTap(k); ST.ok(/mark/.test(foot()) && foot().includes('here · ' + lnLabel(RD.segs[k].w.l)), 'a tap on 分 "marks" does not say the lesson that teaches it: ' + foot()); ST.ok(rdTapped().some(w => w.id === RD.segs[k].w.id), '分 "marks" cannot go on the hard list');
      for (const t of ['女朋友', '男朋友']) { const y = ST.long().find(y => y.p.zh.includes(t)); ST.ok(y, 'no piece with ' + t); RD.ln = y.l; rdOpen(y.i); k = RD.segs.findIndex(s => s.t === t); ST.ok(k >= 0, t + ' is not one piece'); rdTap(k); ST.ok(/friend/.test(foot()) && /péngyǒu/.test(foot()), 'a tap on ' + t + ' says neither how it is read nor what it means: ' + foot()); }
      rdOut(); return n + ' places as the checker says'`, noShot: true },
  { name: 'the-place-he-was-at', js: `const x = ST.long()[0]; RD.ln = x.l; rdOpen(x.i); rdGram(); const g = ST.all('#vDrill .rd-text .rd-w.g'), e = g[g.length - 1]; e.scrollIntoView({ block: 'center' }); await ST.wait(); e.click(); await ST.wait();
      const y = Math.round(scrollY); ST.ok(y > 100 && document.getElementById('rdHit') === ST.all('#vDrill .rd-text .rd-w.g')[g.length - 1], 'the place tapped is not marked, or the piece does not scroll');
      document.querySelector('#vDrill .rd-foot .rd-entry').click(); await ST.wait(); ST.ok(view === 'gram', 'its card does not open the Grammar tab');
      document.getElementById('tabDrill').click(); await ST.wait(200); ST.ok(view === 'drill' && RD.i === x.i && Math.abs(scrollY - y) < 3, 'back from the card the piece is at ' + Math.round(scrollY) + ', not at ' + y + ' where he was'); rdGram();
      if (innerWidth <= 700) { const r = document.querySelector('#vDrill .fr-top .link').getBoundingClientRect(); ST.ok(bootBusy() && r.top >= 0 && r.bottom <= innerHeight && scrollY > 100, 'in the middle of the text the way out is not in sight'); }
      scrollTo(0, 0); await ST.wait(); const low = ST.all('#vDrill .rd-text .rd-w').find(w => w.getBoundingClientRect().bottom > innerHeight - 30); ST.ok(low || innerHeight > 1000, 'no word at the foot of the screen');
      if (low) { low.scrollIntoView({ block: 'end' }); await ST.wait(); ST.ok(low.getBoundingClientRect().bottom > innerHeight - 40, 'the word is not at the foot of the screen'); low.click(); await ST.wait();
        const h = document.getElementById('rdHit'), f = document.querySelector('#vDrill .rd-foot'); ST.ok(h === low.ownerDocument.getElementById('rdHit') && f && h.getBoundingClientRect().bottom <= f.getBoundingClientRect().top, 'the answer lies over the word tapped (' + (h && Math.round(h.getBoundingClientRect().bottom)) + ' under ' + (f && Math.round(f.getBoundingClientRect().top)) + ')'); }
      else rdTap(RD.segs.findIndex(s => !s.p));
      scrollTo(0, 0); await ST.wait(); ST.ok(document.querySelector('#vDrill .rd-foot'), 'the answer went away by itself');
      for (const [what, press] of [['a paragraph in English', () => ST.all('#vDrill .rd-p')[0].querySelectorAll('.rd-m')[1].click()], ['Show English', () => ST.all('#vDrill .rd-tools .btn').find(b => /English/.test(b.textContent)).click()], ['the list of words', () => document.querySelector('#vDrill .rd-fold').click()]]) {
        press(); await ST.wait(); const p0 = ST.all('#vDrill .rd-p')[0].getBoundingClientRect(), f = document.querySelector('#vDrill .rd-foot').getBoundingClientRect();
        /* the English of the paragraph he asked for comes out from under the answer, and that paragraph still starts on screen; nothing else moves the page */
        if (/paragraph/.test(what)) ST.ok(p0.top >= 0 && (p0.bottom <= f.top + 1 || p0.top <= 60), 'with an answer open, the English of a paragraph is under the answer, or its paragraph is off the screen (' + Math.round(p0.top) + ' to ' + Math.round(p0.bottom) + ', the answer at ' + Math.round(f.top) + ')');
        else ST.ok(scrollY < 3, 'with an answer open, ' + what + ' threw the page down to ' + Math.round(scrollY)); press(); await ST.wait(); scrollTo(0, 0); await ST.wait(); }
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await ST.wait(); ST.ok(!document.querySelector('#vDrill .rd-foot') && RD.i === x.i && view === 'drill', 'Escape does not put the answer away, or leaves the piece');
      rdOut(); return y` },
  { name: 'english-by-paragraph', js: `const x = ST.long()[0]; ST.ok(x, 'no longer piece'); RD.ln = x.l; rdOpen(x.i); ST.ok(!document.querySelector('#vDrill .rd-en'), 'English shows before it is asked for');
      ST.all('#vDrill .rd-p')[1].querySelectorAll('.rd-m')[1].click(); let en = ST.all('#vDrill .rd-en'); ST.ok(en.length === 1 && en[0].textContent === x.p.tr.split('\\n')[1], 'the mark of a paragraph does not show its English alone');
      const zh = ST.all('#vDrill .rd-p')[1].querySelector('p').getBoundingClientRect(), e = en[0].getBoundingClientRect(); ST.ok(innerWidth >= 1000 ? e.left >= zh.right - 1 && Math.abs(e.top - zh.top) < 40 : e.top >= zh.bottom - 1, 'the English is not ' + (innerWidth >= 1000 ? 'beside' : 'under') + ' its paragraph');
      ST.fits('a paragraph in English'); ST.all('#vDrill .rd-tools .btn').find(b => /English/.test(b.textContent)).click(); ST.ok(ST.all('#vDrill .rd-en').length === RD.paras.length, 'Show English does not show all of it'); ST.fits('all the English');
      ST.all('#vDrill .rd-tools .btn').find(b => /English/.test(b.textContent)).click(); ST.ok(!document.querySelector('#vDrill .rd-en'), 'Hide English leaves some'); return innerWidth >= 1000 ? 'beside' : 'under'` },
  { name: 'a-sentence-at-a-time', js: `const x = ST.long()[0]; RD.ln = x.l; rdOpen(x.i); const said = [], ends = [], real = window.speakText; window.speakText = (t, end) => { said.push(t); ends.push(end); };
      try { ST.all('#vDrill .rd-p')[0].querySelector('.rd-m').click(); await ST.wait(); const first = x.p.zh.split('\\n')[0], lines = rdLines(first);
        ST.ok(said.length === 1 && said[0] === lines[0] && lines.length > 1 && lines.join('') === first.replace(/\\s/g, ''), 'the device\\'s voice is not given one sentence: ' + said[0]); ST.ok(RD.play === 0 && document.querySelector('#vDrill [data-rdp="0"]').classList.contains('on'), 'the paragraph does not show that it is being read');
        ends[0](); __tick(400); await ST.wait(); ST.ok(said.length === 2 && said[1] === lines[1], 'the next sentence does not follow the first'); ST.all('#vDrill .rd-p')[0].querySelector('.rd-m').click(); ends[1] && ends[1](); __tick(400); await ST.wait(); ST.ok(said.length === 2 && RD.play === null, 'a second tap does not stop the reading');
        ST.all('#vDrill .rd-tools .btn')[0].click(); await ST.wait(); ST.ok(said.length === 3 && said[2] === rdLines(x.p.zh)[0] && RD.play === -2, 'Listen does not begin the whole text'); rdQuiet(); } finally { window.speakText = real; }
      rdOut(); return said.length`, noShot: true },
  { name: 'questions-and-the-end', js: `const x = ST.long()[0], key = x.l + ':' + x.i, R = rdState(), was = JSON.stringify(R), hard = JSON.stringify(S.hard || []), ans = () => sdAnswers(sdDay(tmToday())).filter(o => o.k === 'r' && o.id === 'rd:' + key).length, a0 = ans();
      RD.ln = x.l; rdOpen(x.i); const own = RD.segs.findIndex(s => s.w && s.w.l === x.l && !isHard(s.w.id)), old = RD.segs.findIndex(s => s.w && s.w.l < x.l && !isHard(s.w.id)); rdTap(own); rdTap(old);
      ST.ok(ST.filled() === 1, 'the text has not one filled button'); ST.all('#vDrill .fr-foot .btn')[0].click(); await ST.wait(); ST.ok(RD.step === 'ask' && ST.all('#vDrill .opts button').length === 4, 'the questions do not follow the text'); ST.fits('a question');
      const q = x.p.q, pick = c => ST.all('#vDrill .opts button')[RD.ord[RD.qi].indexOf(c)].click(); pick(q[0][3]); ST.ok(ST.all('#vDrill .opts button.ok').length === 1 && !document.querySelector('#vDrill .opts button.no'), 'a right answer is not marked right');
      ST.all('#vDrill .fr-foot .btn')[0].click(); await ST.wait(); pick((q[1][3] + 1) % 4); ST.ok(ST.all('#vDrill .opts button.no').length === 1 && ST.all('#vDrill .opts button.ok').length === 1, 'a wrong answer does not show the right one'); ST.ok(ans() === a0 + 2, 'the answers are not in the study record');
      ST.all('#vDrill .fr-foot .btn')[0].click(); await ST.wait(); ST.ok(RD.step === 'end' && /1 of 2 questions right/.test(ST.txt(document.getElementById('vDrill'))), 'the end does not say how the questions went'); ST.fits('the end');
      ST.ok(document.querySelector('#vDrill .rd-turn') && document.querySelector('#vDrill .rd-turn .ak a'), 'no line of his own to say, or no Ask Claude beside it');
      const ticks = ST.all('#vDrill .rd-tw input'); ST.ok(ticks.length === 2 && ticks[0].checked && !ticks[1].checked, 'the tapped words are not listed with the lesson\\'s own ticked and the other not'); ST.ok(JSON.stringify(S.hard || []) === hard, 'a word went on the hard list before he pressed the button');
      const row = () => Math.round(document.querySelector('#vDrill .rd-addrow').getBoundingClientRect().top), top0 = row();
      ST.all('#vDrill .rd-addrow .btn')[0].click(); await ST.wait(); { const done = ST.all('#vDrill .fr-foot .btn')[0], r = done.getBoundingClientRect(), on = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        ST.ok(Math.abs(row() - top0) < 2, 'the button he pressed moved ' + (row() - top0) + ' px under his finger'); ST.ok(r.top >= innerHeight || r.bottom <= 0 || done.contains(on), 'after Add something lies over Done: ' + (on && on.className));
        /* the button says Added itself: a toast at the foot of a phone lies where Done is */
        ST.ok(!document.querySelector('#toastHost .toast'), 'Add shows a toast, which on a phone lies over Done'); }
      ST.ok(isHard(RD.segs[own].w.id) && !isHard(RD.segs[old].w.id) && (S.hard || []).length === JSON.parse(hard).length + 1, 'the button did not add the ticked word alone');
      ST.ok(ST.filled() === 1, 'the end has not one filled button'); ST.all('#vDrill .fr-foot .btn')[0].click(); await ST.wait(); const now = rdState(), before = JSON.parse(was);
      ST.ok(RD.i < 0 && now[key] === (before[key] || 0) + 1 && Object.keys(before).every(k => k === key || now[k] === before[k]) && Object.keys(now).length === Object.keys(before).length + (before[key] ? 0 : 1), 'Done did not count this piece alone, by its place');
      return 'read ' + now[key] + '×'` },
  { name: 'keys', js: `const x = ST.long()[1] || ST.long()[0]; RD.ln = x.l; rdOpen(x.i); rdOn(); const key = k => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
      key('2'); ST.ok(RD.ans[0] === RD.ord[0][1], '2 does not choose the second answer'); key('3'); ST.ok(RD.ans[0] === RD.ord[0][1], 'a second key changed the answer'); key('Enter'); ST.ok(RD.qi === 1, 'Enter does not go on'); key('a'); key('Enter'); ST.ok(RD.step === 'end', 'the keys do not reach the end');
      for (const k of ['g', 'r', 't', 'b']) key(k); ST.ok(view === 'drill', 'a letter key left the piece'); rdOut(); return 1`, noShot: true },
  { name: 'a-short-story-as-before', js: `const l = ST.l5, R = rdState(), n0 = R[l + ':0'] || 0, hard = (S.hard || []).length; RD.ln = l; rdOpen(0); ST.ok(RD.paras.length === 1 && !READINGS[l][0].k, 'the first text of Lesson 5 is not its short story');
      ST.all('#vDrill .fr-foot .btn')[0].click(); await ST.wait(); ST.ok(RD.i < 0 && rdState()[l + ':0'] === n0 + 1, 'Done on a short story with nothing tapped does not count it at once');
      rdOpen(0); const own = RD.segs.findIndex(s => s.w && s.w.l === l && !isHard(s.w.id)); rdTap(own); ST.all('#vDrill .fr-foot .btn')[0].click(); await ST.wait(); ST.ok(RD.step === 'end' && ST.all('#vDrill .rd-tw input').length === 1 && (S.hard || []).length === hard, 'a tapped word of a short story went on the hard list by itself');
      ST.all('#vDrill .fr-foot .btn')[0].click(); await ST.wait(); ST.ok(rdState()[l + ':0'] === n0 + 2 && (S.hard || []).length === hard, 'Done added a word nobody asked for'); drillMode = null; go('drill'); return n0 + 2` },
] };
