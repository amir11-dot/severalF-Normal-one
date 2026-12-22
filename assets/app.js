(()=>{
'use strict';
const $=id=>document.getElementById(id);
const app=$('app');
const lessons=DB.lessons;
const byId=Object.fromEntries(lessons.map(x=>[x.id,x]));
// Lesson-end quizzes contain only questions traced to an uploaded past exam paper.
// Lecture practice remains separate from lesson quizzes and is accessible via the Question Bank and mock exams.
const qBy=id=>DB.questions.filter(q=>q.topic===id && q.paper);
const pastOnly=DB.questions.filter(q=>q.paper);
const extraOnly=DB.questions.filter(q=>!q.paper);
const examPapers=DB.papers.filter(p=>pastOnly.some(q=>q.paper===p.id));
const BANK_PAGE_SIZE=10;
const bankView={topic:'all',source:'all',status:'all',search:'',page:0,shuffleOrder:null};
const e=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

// Readable, selectable native MathML for integrals inside questions, options and corrections.
// In the source bank these bounds were Unicode superscript/subscript runs; converting
// them to real MathML prevents collisions, especially on small screens.
const MATH_NS='http://www.w3.org/1998/Math/MathML';
const lowerChar={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','ₐ':'a','ₓ':'x','ᵧ':'y'};
const upperChar={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','ᵃ':'a','ᵇ':'b','ˣ':'x','ʸ':'y','ᶜ':'C','ˢ':'s','ⁱ':'i','ⁿ':'n','⁻':'−','⁺':'+'};
const contourChar={'ᶜ':'C','ᴰ':'D','ᴱ':'E','ˢ':'S','ⱽ':'V'};
const lowerSet=new Set(Object.keys(lowerChar));
const upperSet=new Set(Object.keys(upperChar));
function boundView(text){
 // Keep the student's exact bounds, but give the browser a dedicated math layout box.
 const b=String(text||'').trim();
 if(/^\d+$/.test(b))return `<mn>${e(b)}</mn>`;
 if(/^[a-zA-Zα-ωΑ-Ωπφθρ]$/u.test(b))return `<mi>${e(b)}</mi>`;
 return `<mtext>${e(b)}</mtext>`;
}
function readableIntegral(symbol,lower,upper){
 let operator=`<mo largeop="true" movablelimits="false" stretchy="false">${symbol}</mo>`;
 if(lower!==null&&upper!==null)operator=`<munderover>${operator}${boundView(lower)}${boundView(upper)}</munderover>`;
 else if(lower!==null)operator=`<munder>${operator}${boundView(lower)}</munder>`;
 const meaning=`${symbol} ${lower===null?'':`from ${lower}`} ${upper===null?'':`to ${upper}`}`.trim();
 return `<math class="integral-inline" display="inline" xmlns="${MATH_NS}" aria-label="${e(meaning)}"><mrow>${operator}</mrow></math>`;
}
function readIntegral(text,at){
 const two=text.startsWith('∫∫',at),symbol=two?'∬':text[at];
 let j=at+(two?2:1),lower=null,upper=null;
 let match=text.slice(j).match(/^ from ([^\s]+) to ([^\s,.;]+)/u);
 if(match){lower=match[1];upper=match[2];j+=match[0].length;return {end:j,html:readableIntegral(symbol,lower,upper)};}
 match=text.slice(j).match(/^([xyzrtθφρ]=[^→\s]+)→([^\s,.;∫∮∭∬]+)/u);
 if(match){lower=match[1];upper=match[2];j+=match[0].length;return {end:j,html:readableIntegral(symbol,lower,upper)};}
 // Integral-domain notation: ∮ᶜ, ∬ᴰ, ∭ᴱ, ∫C, ∮∂ˢ.
 if(text[j]==='∂'&&contourChar[text[j+1]]){
  lower='∂'+contourChar[text[j+1]];j+=2;
  return {end:j,html:readableIntegral(symbol,lower,null)};
 }
 if(contourChar[text[j]]){
  lower=contourChar[text[j++]];
  return {end:j,html:readableIntegral(symbol,lower,null)};
 }
 if('CDEV'.includes(text[j]||'')&&text[j]){
  lower=text[j++];
  return {end:j,html:readableIntegral(symbol,lower,null)};
 }
 // Read typeset bounds from sources: ∫_(x²)^x or ∫_y^(√y).
 if(text[j]==='_'){
  j++;
  if(text[j]==='('){const stop=text.indexOf(')',j+1);if(stop>=0){lower=text.slice(j+1,stop);j=stop+1;}}
  else{const m=text.slice(j).match(/^[^\s^,.;∫∮∭∬]+/u);if(m){lower=m[0];j+=m[0].length;}}
  if(text[j]==='^'){
   j++;
   if(text[j]==='('){const stop=text.indexOf(')',j+1);if(stop>=0){upper=text.slice(j+1,stop);j=stop+1;}}
   else{const m=text.slice(j).match(/^[^\s,.;∫∮∭∬]+/u);if(m){upper=m[0];j+=m[0].length;}}
  }
  return {end:j,html:readableIntegral(symbol,lower,upper)};
 }
 if(lowerSet.has(text[j])){
  while(lowerSet.has(text[j]))lower=(lower||'')+lowerChar[text[j++]];
  if(text.startsWith('^(',j)){
   j+=2;const stop=text.indexOf(')',j);
   if(stop>=0){upper=text.slice(j,stop);j=stop+1;}
  } else if(text[j]==='^'){
   j++;let start=j;while(j<text.length&&/[^\s,.;∫∮∭∬]/u.test(text[j]))j++;
   if(j>start)upper=text.slice(start,j);
  }else{
   while(upperSet.has(text[j]))upper=(upper||'')+upperChar[text[j++]];
   if(text[j]==='∞')upper=(upper||'')+text[j++];
   if(text[j]==='π' && (upper===null||/^\d+$/u.test(upper)))upper=(upper||'')+text[j++];
   if(text[j]==='θ' && upper!==null && /(?:sin|cos)$/u.test(upper))upper+=text[j++];
   if(text[j]==='π' && upper!==null && /(?:sin|cos)$/u.test(upper))upper+=text[j++];
  }
  return {end:j,html:readableIntegral(symbol,lower,upper)};
 }
 return {end:j,html:readableIntegral(symbol,null,null)};
}
function mathify(text){
 const raw=String(text??'');let result='',last=0;
 for(let i=0;i<raw.length;i++){
  if(!'∫∬∭∮∯'.includes(raw[i]))continue;
  result+=e(raw.slice(last,i));
  const part=readIntegral(raw,i);
  result+=part.html;i=part.end-1;last=part.end;
 }
 return result+e(raw.slice(last));
}
// Give the bounds of full-size equations a proper over/under layout.
function enhanceDisplayedMath(){
 document.querySelectorAll('.formula-view math').forEach(math=>{
  math.setAttribute('displaystyle','true');
  [...math.querySelectorAll('msubsup,msub')].forEach(el=>{
   const op=el.firstElementChild;
   if(!op||op.tagName.toLowerCase()!=='mo'||!/[∫∬∭∮∯]/u.test(op.textContent))return;
   const tag=el.tagName.toLowerCase()==='msubsup'?'munderover':'munder';
   const replacement=document.createElementNS(MATH_NS,tag);
   [...el.children].forEach(child=>replacement.appendChild(child));
   el.replaceWith(replacement);
  });
  [...math.querySelectorAll('munderover,munder')].forEach(el=>{
   if(el.firstElementChild?.tagName.toLowerCase()!=='mo'||!/[∫∬∭∮∯]/u.test(el.firstElementChild.textContent))return;
   const gap=document.createElementNS(MATH_NS,'mspace');gap.setAttribute('width','0.20em');el.after(gap);
  });
 });
}

const memoryStore={};
const get=k=>{
 if(Object.prototype.hasOwnProperty.call(memoryStore,k))return memoryStore[k];
 try{
  let value=JSON.parse(localStorage.getItem('normalone-several:'+k));
  // Preserve saved selections from the uploaded site's original A-D order.
  // Perform this conversion exactly once per exam/lesson, even for blank attempts.
  if(k.startsWith('attempt:')){
   const version='normalone-several:balanced-choices-v2:'+k;
   if(!localStorage.getItem(version)){
    if(value?.answers){
     const lookup=Object.fromEntries(DB.questions.map(q=>[q.id,q]));
     for(const [qid,pick] of Object.entries(value.answers)){
      const mapping=lookup[qid]?.legacyToCurrent;
      if(mapping&&Number.isInteger(pick)&&mapping[pick]!==undefined)value.answers[qid]=mapping[pick];
     }
     localStorage.setItem('normalone-several:'+k,JSON.stringify(value));
    }
    localStorage.setItem(version,'1');
   }
  }
  // Quizzes used to mix lecture exercises and past-paper questions. Do not keep
  // submitted/graded status from those longer, differently composed quizzes.
  if(k.startsWith('attempt:lesson:')){
   const version='normalone-several:lesson-exam-only-v1:'+k;
   if(!localStorage.getItem(version)){
    if(value){
     const allowed=new Set(DB.questions.filter(q=>q.topic===k.slice('attempt:lesson:'.length)&&q.paper).map(q=>q.id));
     const answers=Object.fromEntries(Object.entries(value.answers||{}).filter(([id])=>allowed.has(id)));
     value={answers,submitted:false};
     localStorage.setItem('normalone-several:'+k,JSON.stringify(value));
    }
    localStorage.removeItem('normalone-several:best:lesson:'+k.slice('attempt:lesson:'.length));
    localStorage.setItem(version,'1');
   }
  }
  return value;
 }catch(ex){return null}
};
const put=(k,v)=>{memoryStore[k]=v;try{localStorage.setItem('normalone-several:'+k,JSON.stringify(v))}catch(ex){}};
const best=k=>get('best:'+k);
const attempt=k=>get('attempt:'+k)||{answers:{},submitted:false};
const hasAnswer=(a,q)=>Number.isInteger(a.answers[q.id])&&a.answers[q.id]>=0&&a.answers[q.id]<q.options.length;
const isScopeComplete=scope=>{const qs=scopeQuestions(scope),a=attempt(scope);return qs.length>0&&qs.every(q=>hasAnswer(a,q));};
const doneCount=()=>lessons.filter(l=>isScopeComplete('lesson:'+l.id)).length;
const scopeQuestions=(scope)=>{
 if(scope==='bank')return DB.questions;
 if(scope.startsWith('lesson:'))return qBy(scope.slice(7));
 if(scope.startsWith('past:'))return pastOnly.filter(q=>q.paper===scope.slice(5));
 if(scope==='mock:a')return lessons.flatMap(l=>{const qs=extraOnly.filter(q=>q.topic===l.id);return (qs.filter(q=>!q.id.startsWith('source-2026-')).slice(0,2).length>=2?qs.filter(q=>!q.id.startsWith('source-2026-')):qs).slice(0,2)});
 if(scope==='mock:b')return lessons.flatMap(l=>{const qs=extraOnly.filter(q=>q.topic===l.id);return [...(qs.filter(q=>!q.id.startsWith('source-2026-')).slice(-1).length?qs.filter(q=>!q.id.startsWith('source-2026-')).slice(-1):qs.slice(-1)),...pastOnly.filter(q=>q.topic===l.id).slice(0,1)]});
 return [];
};
const scopeLabel=scope=>scope==='bank'?'Question Bank':scope.startsWith('lesson:')?'Lesson quiz':scope.startsWith('past:')?'Digital past exam':'Several Variables mock exam';
const sourceTag=q=>q.paper?`${q.year==='Year not shown'?'Year not shown':q.year} · ${q.number||'Exam question'}`:(q.sourceRef||'Lecture practice');
const currentCourseProgress=()=>Math.round(doneCount()/lessons.length*100);
function updateSidebar(){
 $('lesson-links').innerHTML=lessons.map((l,i)=>`<a href="#/lesson/${l.id}" data-lesson="${l.id}"><span class="number">${String(i+1).padStart(2,'0')}</span><span>${e(l.title)}</span>${isScopeComplete('lesson:'+l.id)?'<span class="check">✓</span>':''}</a>`).join('');
 $('done-label').textContent=`${doneCount()} / 10`;
 $('done-bar').style.width=currentCourseProgress()+'%';
 let route=(location.hash||'#/home').slice(2),kind=route.split('/')[0],id=route.split('/')[1];
 document.querySelectorAll('[data-nav],[data-lesson]').forEach(x=>x.classList.remove('active'));
 if(kind==='lesson')document.querySelector(`[data-lesson="${id}"]`)?.classList.add('active');
 else $('sidebar').querySelector(`[data-nav="${kind==='past-exams'||kind==='paper'?'past':kind==='mocks'||kind==='mock'?'mock':kind}"]`)?.classList.add('active');
}
const header=(title,desc,tag='SEVERAL VARIABLES')=>`<div class="eyebrow">${e(tag)}</div><h1 class="section-title">${e(title)}</h1><p class="lede">${e(desc)}</p>`;
const stat=(num,text)=>`<div class="stat"><b>${num}</b><small>${e(text)}</small></div>`;
function card(l,index){
 const q=qBy(l.id);
 return `<article class="lesson-card"><div class="card-top"><span>LESSON ${String(index+1).padStart(2,'0')}</span><span>${isScopeComplete('lesson:'+l.id)?'<b class="done-symbol">✓ FINISHED</b>':'RULES + EXAM QUIZ'}</span></div><h3>${e(l.title)}</h3><p>${e(l.skills.slice(0,2).join(' · '))}</p><div class="card-foot"><span>${DB.rules[l.id].core.length+DB.rules[l.id].key.length} rules · ${q.length} past-exam ${q.length===1?'question':'questions'}</span><a href="#/lesson/${l.id}">Open lesson →</a></div></article>`;
}
function home(){
 app.innerHTML=`<section class="hero"><div><div class="eyebrow">MATHEMATICS 3 / PART ONE</div><h1>Normal One.<br>Several Variables.</h1><div class="slogan-home" lang="ar" dir="rtl">يارب نعدي والزمالك ياخد السادسه</div><p>Only the rules you need, followed exclusively by real past-exam questions. No lecture-practice questions in lesson quizzes.</p><div class="hero-actions"><a href="#/lessons" class="btn light">Browse all 10 lessons</a><a href="#/bank" class="btn light">Open Question Bank</a><a href="#/past-exams" class="btn light">Digital past exams</a></div></div><div class="hero-progress"><strong>${currentCourseProgress()}%</strong><small>LESSONS COMPLETED</small></div></section>
 <section class="stats">${stat(String(lessons.length),'Several Variables lectures')}${stat(String(pastOnly.length),'Digitized past-paper questions')}${stat(String(extraOnly.length),'Separate mock-exam practice items')}${stat(String(examPapers.length+2),'Digital exam sets')}</section>
 <a class="bank-promo" href="#/bank"><div><span class="eyebrow">NEW · ALL SEVERAL VARIABLES TOPICS</span><h2>Question Bank</h2><p>Explore ${DB.questions.length} questions by lesson, source, or answer status. Get instant corrections and explanations.</p></div><span class="bank-promo-cta">Explore questions →</span></a>
 <div class="head-row"><div><h2>Rules → Past-exam questions</h2><p class="subtle">Select a lecture. Its formula sheet is followed only by past-paper questions.</p></div><a href="#/lessons" class="tiny-link">All lesson names →</a></div>
 <div class="lesson-grid">${lessons.map(card).join('')}</div>
 <div class="alert"><strong>How grading works:</strong> select an answer to see instantly whether it is correct, plus the right choice and explanation. Your score updates automatically—no Submit button. Past-paper years are shown when identified in the original uploads.</div>`;
 $('breadcrumb').textContent='Overview / Several Variables';
}
function lessonsIndex(){
 app.innerHTML=header('Lesson names','All 10 Several Variables lectures. Open any lesson to see its rules and a quiz drawn only from past exam papers.','COURSE CONTENTS')+
 `<input class="search-input" id="lesson-search" placeholder="Find a lesson: Green, spherical, Stokes…" aria-label="Search lesson names">
 <div class="lesson-index" id="lesson-list">${lessons.map((l,i)=>`<a class="index-row" href="#/lesson/${l.id}" data-search="${e((l.title+' '+l.skills.join(' ')).toLowerCase())}"><span class="index-n">${String(i+1).padStart(2,'0')}</span><span><strong>${e(l.title)}</strong><small>${DB.rules[l.id].core.length+DB.rules[l.id].key.length} rules · ${qBy(l.id).length} past-exam ${qBy(l.id).length===1?'question':'questions'}</small></span><span class="index-right">${isScopeComplete('lesson:'+l.id)?'✓ Completed':'Open →'}</span></a>`).join('')}</div>`;
 $('breadcrumb').textContent='Courses / Lesson names';
}
function ruleSheet(l){
 const r=DB.rules[l.id];
 return `<section class="white-panel" id="rules"><div class="section-head"><div><div class="eyebrow">SECTION 01 / FORMULA SHEET</div><h2>Rules &amp; formulas</h2><p>Rules and worked-example ideas checked against the uploaded handwritten notes. No long summaries.</p><p class="source-notes"><b>Mapped sources:</b> ${e(l.sourceNotes||'Existing lesson')}</p></div><span class="count-pill">${r.core.length+r.key.length} KEY RULES</span></div>
 <div class="formula-grid">${r.core.map((x,i)=>`<div class="formula-card"><div class="formula-top"><span class="formula-index">${String(i+1).padStart(2,'0')}</span><h3>${e(x.title)}</h3></div><div class="formula-view" title="Selectable mathematics — not an image">${x.mathml}</div><div class="math-hint" hidden>↔ Scroll to see the complete formula</div><div class="tip"><strong>Apply / remember: </strong>${e(x.tip)}${x.sourceRef?`<div class="rule-origin">${e(x.sourceRef)}</div>`:''}</div></div>`).join('')}</div>
 <h3 class="rules-title">Conditions, special cases &amp; exam rules</h3>
 <div class="rule-list">${r.key.map(x=>`<div class="rule-row"><strong>${e(x.title)}</strong><span>${mathify(x.text)}${x.sourceRef?`<small class="rule-origin">${e(x.sourceRef)}</small>`:''}</span></div>`).join('')}</div>
 <div class="rule-footer"><strong>Ready?</strong> The quiz below contains only digitized questions from past exam papers. Each answer is checked instantly when you select it. One attempt per question; use Try again to restart.</div></section>`;
}
function renderQuestionCard(scope,q,i,total,st){
 const chosen=st.answers[q.id],answered=hasAnswer(st,q),isCorrect=chosen===q.answer;
 const opts=q.options.map((opt,k)=>`<label class="choice ${chosen===k?'selected':''} ${answered&&k===q.answer?'correct':''} ${answered&&chosen===k&&!isCorrect?'wrong':''} ${answered?'locked':''}"><input type="radio" name="question-${i}" data-answer="${e(scope)}" data-qid="${e(q.id)}" value="${k}" ${chosen===k?'checked':''} ${answered?'disabled':''}><span class="letter">${'ABCD'[k]}.</span><span class="choice-content">${mathify(opt)}</span></label>`).join('');
 return `<article class="question-card" data-card-qid="${e(q.id)}" data-card-index="${i}" data-card-total="${total}"><div class="q-top"><span>QUESTION ${String(i+1).padStart(2,'0')} / ${total}${scope==='bank'?` · ${e(byId[q.topic]?.title||q.topic)}`:''}</span><span class="source-tag">${e(scope==='bank'?(q.paper?'Past exam · ':'Practice · ')+sourceTag(q):sourceTag(q))}</span></div><h3>${mathify(q.question)}</h3><div class="choices">${opts}</div>${answered?`<div class="result-explain ${isCorrect?'':'error'}" role="status" aria-live="polite"><b>${isCorrect?'✓ Correct':'✕ Incorrect'} · Correct answer: ${'ABCD'[q.answer]}</b><div>${mathify(q.explanation)}</div></div>`:''}</article>`;
}
function renderFinalScore(scope,qs,st){
 const count=qs.filter(q=>hasAnswer(st,q)).length;
 if(count!==qs.length||!qs.length)return '';
 const correct=qs.filter(q=>st.answers[q.id]===q.answer).length;
 const pct=Math.round(100*correct/qs.length);
 return `<section class="result-panel" id="grade"><div class="result-number"><b>${pct}%</b><small>${correct}/${qs.length} correct</small></div><div><div class="eyebrow">QUIZ COMPLETE · INSTANT FEEDBACK</div><h2>${pct>=85?'Great work!':pct>=60?'Good progress':'Review your mistakes'}</h2><p>All ${qs.length} questions checked automatically. You got ${correct} correct. Your best score is saved; select Try again to restart.</p><div class="action-row"><button type="button" class="btn outline" data-retake="${e(scope)}">↻ Try again</button></div></div></section>`;
}
function renderQuestions(scope,qs){
 const st=attempt(scope),count=qs.filter(q=>hasAnswer(st,q)).length;
 const correct=qs.filter(q=>st.answers[q.id]===q.answer).length;
 const completed=qs.length>0&&count===qs.length;
 const rows=qs.map((q,i)=>renderQuestionCard(scope,q,i,qs.length,st)).join('');
 return `<div class="quiz-progress" id="quiz-progress"><div class="quiz-progress-line"><span>${completed?'All questions checked':`Answered ${count} of ${qs.length}`}</span><span>${correct} correct so far · ${Math.round(count/Math.max(qs.length,1)*100)}% answered</span></div><div class="progress-track"><span style="width:${Math.round(count/Math.max(qs.length,1)*100)}%"></span></div></div><div class="question-list">${rows}</div><div class="submit-row"><span class="muted" id="submit-note">${completed?'Complete! See your score below.':'Choose an option to check it instantly. Each question locks after your first answer.'}</span><button type="button" class="btn outline" data-retake="${e(scope)}">↻ Try again</button></div><div id="grade-container">${renderFinalScore(scope,qs,st)}</div>`;
}
function lesson(id){
 const l=byId[id];if(!l){home();return}const i=lessons.indexOf(l),qs=qBy(id);
 app.innerHTML=`<a class="floating-back" href="#/lessons">← All lesson names</a><section class="banner"><div><div class="eyebrow">SEVERAL VARIABLES · LESSON ${String(i+1).padStart(2,'0')} / 10</div><h1>${e(l.title)}</h1><p>${e(l.skills.join(' · '))}</p></div><div class="banner-links"><a href="#rules" data-jump="rules">Rules ↓</a><a href="#quiz" data-jump="quiz">Questions ↓</a></div></section>
 ${ruleSheet(l)}
 <section class="white-panel" id="quiz"><div class="section-head"><div><div class="eyebrow">SECTION 02 / AFTER THE RULES</div><h2>Past-exam lesson quiz</h2><p>${qs.length} ${qs.length===1?'question':'questions'} · All ${qs.length} selected from previous exam papers. No lecture or sheet exercises.</p></div><span class="count-pill">${qs.length} QUESTIONS</span></div><div class="quiz-note">Questions are sourced only from past exam papers. Tap an option to immediately see Correct / Incorrect, the right answer and explanation. Your score updates automatically; no Submit needed. Exam years are shown when known.</div><div id="quiz-content">${renderQuestions('lesson:'+id,qs)}</div></section>
 <div class="action-row"><a class="btn outline" href="#/lessons">← Lesson index</a>${lessons[i+1]?`<a class="btn main" href="#/lesson/${lessons[i+1].id}">Next lesson →</a>`:`<a class="btn main" href="#/mocks">Start Several Variables mock →</a>`}</div>`;
 $('breadcrumb').textContent='Lessons / '+l.title;
}
// Dedicated question bank: independently saved responses, with instant checking.
// All 147 existing questions are included; lesson-end quizzes remain past-paper only.
function bankFilteredQuestions(){
 const answers=attempt('bank');
 const needle=bankView.search.toLocaleLowerCase().trim();
 const visible=DB.questions.filter(q=>{
  if(bankView.topic!=='all'&&q.topic!==bankView.topic)return false;
  if(bankView.source==='exam'&&!q.paper)return false;
  if(bankView.source==='practice'&&q.paper)return false;
  const has=hasAnswer(answers,q);
  if(bankView.status==='unanswered'&&has)return false;
  if(bankView.status==='correct'&&(!has||answers.answers[q.id]!==q.answer))return false;
  if(bankView.status==='incorrect'&&(!has||answers.answers[q.id]===q.answer))return false;
  if(needle){
   const topic=byId[q.topic]?.title||'';
   const haystack=[q.question,...q.options,topic,q.number||'',q.year||''].join(' ').toLocaleLowerCase();
   if(!haystack.includes(needle))return false;
  }
  return true;
 });
 if(bankView.shuffleOrder){
  const positions=new Map(bankView.shuffleOrder.map((id,i)=>[id,i]));
  visible.sort((a,b)=>(positions.get(a.id)??999)-(positions.get(b.id)??999));
 }
 return visible;
}
function bankProgress(){
 const a=attempt('bank');
 const total=DB.questions.length;
 const answered=DB.questions.filter(q=>hasAnswer(a,q)).length;
 const correct=DB.questions.filter(q=>a.answers[q.id]===q.answer).length;
 return {total,answered,correct};
}
function updateBankStats(){
 const st=bankProgress();
 if($('bank-completed'))$('bank-completed').textContent=`${st.answered} / ${st.total}`;
 if($('bank-correct'))$('bank-correct').textContent=String(st.correct);
 if($('bank-remaining'))$('bank-remaining').textContent=String(st.total-st.answered);
 if($('bank-progress-fill'))$('bank-progress-fill').style.width=`${Math.round(st.answered/Math.max(st.total,1)*100)}%`;
}
function renderBankResults(){
 const root=$('bank-results');if(!root)return;
 const all=bankFilteredQuestions();
 const totalPages=Math.max(1,Math.ceil(all.length/BANK_PAGE_SIZE));
 bankView.page=Math.max(0,Math.min(bankView.page,totalPages-1));
 const begin=bankView.page*BANK_PAGE_SIZE;
 const pageQuestions=all.slice(begin,begin+BANK_PAGE_SIZE);
 const progress=bankProgress();
 root.innerHTML=`<div class="bank-results-head" id="bank-results-heading"><div><h2>${all.length} matching ${all.length===1?'question':'questions'}</h2><p>Answered ${progress.answered} of ${progress.total} bank questions · ${progress.correct} correct</p></div><span class="count-pill">${all.length?`${begin+1}–${begin+pageQuestions.length} of ${all.length}`:'0 results'}</span></div>
 ${pageQuestions.length?`<div class="question-list">${pageQuestions.map((q,i)=>renderQuestionCard('bank',q,begin+i,all.length,attempt('bank'))).join('')}</div>`:'<div class="empty">No questions match those filters. Try another lesson, source, or search phrase.</div>'}
 ${all.length>BANK_PAGE_SIZE?`<nav class="bank-pagination" aria-label="Question bank pages"><button class="btn outline" type="button" data-bank-page="prev" ${bankView.page===0?'disabled':''}>← Previous</button><span>Page ${bankView.page+1} of ${totalPages}</span><button class="btn main" type="button" data-bank-page="next" ${bankView.page===totalPages-1?'disabled':''}>Next →</button></nav>`:''}`;
 updateBankStats();
}
function questionBank(){
 const count=DB.questions.length;
 app.innerHTML=`<section class="bank-hero"><div><div class="eyebrow">NORMAL ONE · SEVERAL VARIABLES</div><h1>Question Bank</h1><p>Practice all course topics in one place. Your answer is checked instantly, with the correct option and explanation revealed after every choice.</p></div><div class="bank-hero-total"><strong>${count}</strong><span>Questions</span></div></section>
 <section class="bank-stats"><article><small>YOUR PROGRESS</small><strong id="bank-completed">0 / ${count}</strong><div class="progress-track"><span id="bank-progress-fill"></span></div></article><article><small>CORRECT ANSWERS</small><strong id="bank-correct">0</strong></article><article><small>UNANSWERED</small><strong id="bank-remaining">${count}</strong></article><article><small>PAST EXAM QUESTIONS</small><strong>${pastOnly.length}</strong><small>${extraOnly.length} additional practice questions</small></article></section>
 <section class="white-panel bank-controls"><div class="section-head"><div><div class="eyebrow">FIND THE RIGHT QUESTIONS</div><h2>Filter your practice</h2><p>Choose a lesson and question source, or search for a particular topic.</p></div><span class="count-pill">10 LESSONS</span></div>
 <div class="bank-filter-grid"><label><span>Lesson / topic</span><select id="bank-topic" data-bank-filter="topic"><option value="all">All 10 lessons</option>${lessons.map((l,i)=>`<option value="${e(l.id)}">${i+1}. ${e(l.title)}</option>`).join('')}</select></label>
 <label><span>Question source</span><select id="bank-source" data-bank-filter="source"><option value="all">All questions (${count})</option><option value="exam">Past exams only (${pastOnly.length})</option><option value="practice">Lecture / section practice (${extraOnly.length})</option></select></label>
 <label><span>Answer status</span><select id="bank-status" data-bank-filter="status"><option value="all">All questions</option><option value="unanswered">Unanswered</option><option value="incorrect">Incorrect answers</option><option value="correct">Correct answers</option></select></label>
 <label><span>Search questions</span><input id="bank-search" type="search" placeholder="e.g. Stokes, gradient, integral…" autocomplete="off"></label></div>
 <div class="bank-toolrow"><p><b>Past exam</b> and <b>practice</b> questions are clearly labelled. Lesson-end quizzes still use past exams only.</p><div class="bank-tool-buttons"><button type="button" class="btn outline" data-bank-action="shuffle">⇄ Shuffle questions</button><button type="button" class="btn outline" data-bank-action="clear">Clear filters</button><button type="button" class="btn bank-reset" data-bank-action="reset">Reset bank progress</button></div></div></section>
 <section id="bank-results" class="white-panel bank-results" aria-live="polite"></section>`;
 $('bank-topic').value=bankView.topic;
 $('bank-source').value=bankView.source;
 $('bank-status').value=bankView.status;
 $('bank-search').value=bankView.search;
 renderBankResults();
 $('breadcrumb').textContent='Study / Question Bank';
}
function pastExams(){
 app.innerHTML=header('Digital past exams','Several Variables questions from your uploaded exam papers. Choose an answer to see the correct choice and explanation immediately. Your score updates as you go.','PAST PAPERS / SEVERAL VARIABLES')+
 `<div class="alert"><b>Several Variables questions only.</b> Some digital sets are selections from larger Math 3 papers, not full reproductions. The undated Electrical paper is labelled “Year not shown” rather than assigned a year.</div><section class="cards-three">${examPapers.map(p=>{
  const n=scopeQuestions('past:'+p.id).length,s=best('past:'+p.id);
  return `<article class="paper-card"><span class="badge">${e(p.year)}</span><h3>${e(p.title)}</h3><p>Multiple-choice, instant corrections and explanations after each answer.</p><div class="question-count">${n} questions · 1 mark each${s?` · Best ${s.correct}/${s.total}`:''}</div><a class="btn main" href="#/paper/${p.id}">${isScopeComplete('past:'+p.id)?'Review / retake':'Start digital exam'} →</a></article>`;
 }).join('')}</section>`;
 $('breadcrumb').textContent='Exams / Digital past exams';
}
function mocks(){
 const configs=[{id:'a',name:'Practice Exam A',desc:'20 questions, two lecture-based questions from each of the 10 lessons.'},{id:'b',name:'Practice Exam B',desc:'20 questions, a mixed selection from all 10 lessons, including previous exam questions.'}];
 app.innerHTML=header('Several Variables practice exams','Two full-part digital exams. All questions and grades stay inside this site.','MOCK EXAM CENTRE')+
 `<div class="cards-three">${configs.map(c=>{const s=best('mock:'+c.id);return `<article class="mock-card"><span class="count-pill">SEVERAL VARIABLES</span><h3>${c.name}</h3><p>${c.desc}</p><div class="question-count">${scopeQuestions('mock:'+c.id).length} multiple-choice questions${s?` · Best ${s.correct}/${s.total}`:''}</div><a class="btn main" href="#/mock/${c.id}">${isScopeComplete('mock:'+c.id)?'Review / retake':'Begin exam'} →</a></article>`}).join('')}</div><div class="alert">Every answer is checked immediately. Correct choices and explanations appear as soon as you select an option; 1 mark per correct answer.</div>`;
 $('breadcrumb').textContent='Exams / Practice exams';
}
function examScreen(scope){
 const qs=scopeQuestions(scope);if(!qs.length){pastExams();return}
 const p=scope.startsWith('past:')?examPapers.find(x=>x.id===scope.slice(5)):null;
 const title=scope.startsWith('past:')?p.title:scope==='mock:a'?'Several Variables — Practice Exam A':'Several Variables — Practice Exam B';
 const type=scope.startsWith('past:')?'Digitized past paper':'Practice final exam';
 app.innerHTML=`<a class="floating-back" href="#/${p?'past-exams':'mocks'}">← All ${p?'past papers':'practice exams'}</a><section class="test-banner"><div class="eyebrow">NORMAL ONE · ${e(type.toUpperCase())}</div><h1>${e(title)}</h1><div class="tag-row"><span>${qs.length} Questions</span><span>1 mark / question</span>${p?`<span>${e(p.year)}</span>`:''}</div><p>Check each answer instantly as you choose it. No Submit button; your score updates live.</p></section><section class="white-panel" id="quiz"><div class="section-head"><div><h2>Your digital exam</h2><p>Choose an option to instantly see the correct answer and explanation.</p></div><span class="count-pill">${qs.length} MARKS</span></div><div id="quiz-content">${renderQuestions(scope,qs)}</div></section>`;
 $('breadcrumb').textContent='Assessment / '+title;
}
function route(withScroll=true){
 const bits=(location.hash||'#/home').replace(/^#\/?/,'').split('/');
 const kind=bits[0],arg=bits[1];
 if(kind==='lesson')lesson(arg);else if(kind==='lessons')lessonsIndex();else if(kind==='bank')questionBank();else if(kind==='past-exams')pastExams();else if(kind==='paper'&&arg)examScreen('past:'+arg);else if(kind==='mocks')mocks();else if(kind==='mock'&&arg)examScreen('mock:'+arg);else home();
 updateSidebar();$('sidebar').classList.remove('open');
 requestAnimationFrame(()=>{enhanceDisplayedMath();markMathOverflow();});if(withScroll)window.scrollTo(0,0);
}
function markMathOverflow(){document.querySelectorAll('.formula-view').forEach(el=>{const hint=el.nextElementSibling;if(hint?.classList.contains('math-hint'))hint.hidden=el.scrollWidth<=el.clientWidth+3;});}
window.addEventListener('resize',markMathOverflow);
function refreshProgress(scope){
 const qs=scopeQuestions(scope),a=attempt(scope),n=qs.filter(q=>hasAnswer(a,q)).length;
 const correct=qs.filter(q=>a.answers[q.id]===q.answer).length;
 const bar=$('quiz-progress');if(bar){
  bar.querySelector('.quiz-progress-line').innerHTML=`<span>${n===qs.length?'All questions checked':`Answered ${n} of ${qs.length}`}</span><span>${correct} correct so far · ${Math.round(n/Math.max(qs.length,1)*100)}% answered</span>`;
  bar.querySelector('.progress-track span').style.width=(n/Math.max(qs.length,1)*100)+'%';
 }
 const note=$('submit-note');if(note)note.textContent=n===qs.length?'Complete! See your score below.':'Choose an option to check it instantly. Each question locks after your first answer.';
 const grade=$('grade-container');if(grade)grade.innerHTML=renderFinalScore(scope,qs,a);
}
document.addEventListener('change',ev=>{
 if(ev.target.matches('[data-bank-filter]')){
  bankView[ev.target.dataset.bankFilter]=ev.target.value;
  bankView.page=0;renderBankResults();return;
 }
 const input=ev.target.closest('[data-answer]');if(!input)return;
 const scope=input.dataset.answer,a=attempt(scope),qs=scopeQuestions(scope);
 const q=qs.find(q=>q.id===input.dataset.qid);
 if(!q||hasAnswer(a,q))return; // One first answer per question, then lock.
 a.answers[q.id]=Number(input.value);
 const finished=qs.length>0&&qs.every(q=>hasAnswer(a,q));
 if(finished){
  a.submitted=true; // Backward-compatible completion flag, without any manual submission.
  const correct=qs.filter(q=>a.answers[q.id]===q.answer).length;
  const prev=best(scope);if(!prev||correct>prev.correct)put('best:'+scope,{correct,total:qs.length});
 }
 put('attempt:'+scope,a);
 const card=input.closest('.question-card'),i=qs.indexOf(q);
 if(card)card.outerHTML=renderQuestionCard(scope,q,Number(card.dataset.cardIndex??i),Number(card.dataset.cardTotal??qs.length),a);
 if(scope==='bank')updateBankStats();else refreshProgress(scope);
 if(finished&&scope!=='bank')updateSidebar();
});
document.addEventListener('click',ev=>{
const bankPageButton=ev.target.closest('[data-bank-page]');
 if(bankPageButton){
  const delta=bankPageButton.dataset.bankPage==='next'?1:-1;
  bankView.page+=delta;renderBankResults();$('bank-results-heading')?.scrollIntoView({behavior:'smooth',block:'start'});return;
 }
 const bankAction=ev.target.closest('[data-bank-action]');
 if(bankAction){
  const action=bankAction.dataset.bankAction;
  if(action==='clear'){
   Object.assign(bankView,{topic:'all',source:'all',status:'all',search:'',page:0,shuffleOrder:null});
   questionBank();return;
  }
  if(action==='shuffle'){
   const ids=DB.questions.map(q=>q.id);
   for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
   bankView.shuffleOrder=ids;bankView.page=0;renderBankResults();return;
  }
  if(action==='reset'){
   if(confirm('Reset all Question Bank answers? Your lesson and exam scores will be kept.')){
    put('attempt:bank',{answers:{},submitted:false});bankView.page=0;renderBankResults();
   }
   return;
  }
 }
 const t=ev.target.closest('[data-retake],[data-jump]');if(t){
  if(t.dataset.jump){ev.preventDefault();$(t.dataset.jump)?.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(t.dataset.retake){const scope=t.dataset.retake;put('attempt:'+scope,{answers:{},submitted:false});route(false);$('quiz')?.scrollIntoView();return}

 }
});
document.addEventListener('input',ev=>{
 if(ev.target.id==='bank-search'){bankView.search=ev.target.value;bankView.page=0;renderBankResults();return;}
 if(ev.target.id==='lesson-search'){
  const s=ev.target.value.toLowerCase().trim();let n=0;
  document.querySelectorAll('.index-row').forEach(el=>{let visible=el.dataset.search.includes(s);el.hidden=!visible;if(visible)n++});
  if(!n&&!$('no-lessons'))$('lesson-list')?.insertAdjacentHTML('beforeend','<div class="empty" id="no-lessons">No matching lesson found.</div>');
  if(n)$('no-lessons')?.remove();
 }
});
$('mobile-menu').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
document.addEventListener('click',ev=>{if(ev.target.closest('.lesson-links a,.primary-nav a'))$('sidebar').classList.remove('open')});
window.addEventListener('hashchange',()=>route());
route();
})();
