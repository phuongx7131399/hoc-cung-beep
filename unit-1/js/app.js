(function(){
const A=ART,app=document.getElementById('app'),W5=['pen','pencil','rubber','ruler','book'],W10=[...W5,'bag','folder','door','window','bookcase'];
// Giọng uk | us: link có ?giong=my hoặc ?giong=anh thì theo link, không thì theo lần chọn trước, mặc định Anh-Anh
const AKEY='u1-accent';let AC='uk';try{AC=localStorage.getItem(AKEY)==='us'?'us':'uk'}catch{}
const setAC=a=>{AC=a;try{localStorage.setItem(AKEY,a)}catch{}},want={my:'us',anh:'uk'}[new URLSearchParams(location.search).get('giong')];if(want){setAC(want);history.replaceState(null,'',location.pathname+location.hash)}
// mã đồ vật giữ nguyên (rubber), chỉ chữ hiện ra đổi theo giọng
const nm=w=>AC==='us'&&w==='rubber'?'eraser':w;
const an=w=>/^[ae]/.test(nm(w))?'an':'a',shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},pick=(from,not,n)=>shuf(from.filter(x=>x!==not)).slice(0,n);
const PH=['apple','bird','cat','dog'];
// tiến độ theo bước, ví dụ {"1-2":1} là xong Lesson 1 bước 2
const KEY='u1-lessons';let done={};try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const save=k=>{done[k]=1;try{localStorage.setItem(KEY,JSON.stringify(done))}catch{}};
let view=0,cleanup=null;
// hẹn giờ tự hủy khi bé đã sang màn khác
const later=(f,ms)=>{const v=view;setTimeout(()=>v===view&&f(),ms)};

// ---- âm thanh: một thẻ audio cho lời nói, một cho hiệu ứng ----
const voice=new Audio(),fx=new Audio();let tok=0;
const stopAll=()=>{tok++;voice.pause()};
const say=(...ids)=>{const my=++tok;return ids.reduce((q,id)=>q.then(()=>my!==tok?0:new Promise(r=>{voice.src=`audio/${AC}/${id}.mp3`;voice.onended=voice.onerror=r;voice.play().catch(r)})),Promise.resolve()).then(()=>my===tok)};
const ding=n=>{fx.src=`audio/fx-${n}.mp3`;fx.play().catch(()=>{})};

const spk=`<svg viewBox="0 0 24 24" class="art" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9Z" fill="#22304F"/><path d="M16 8q4 4 0 8M18.5 5q7 7 0 14" fill="none" stroke="#22304F" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const star=`<svg class="done" viewBox="-34 -34 68 68" role="img" aria-label="Đã xong"><path d="${A.star}" fill="#FFC93C" stroke="#22304F" stroke-width="5" stroke-linejoin="round"/></svg>`;
// ---- khung bài học: đúng 6 Lesson của sách, mỗi Lesson có các bước theo thứ tự trong trang ----
// [tên trong sách, trang sách, bé học gì, hình, màu, số phút ước tính, [[tên bước, hàm]...]]
const LESSONS=[
['Words',8,()=>'Từ mới: '+W5.map(nm).join(', '),'pencil','#FFE08A',6,[['Từ mới',words1],['Chant',chantWords],['Truyện',story]]],
['Grammar',9,()=>"Mẫu câu: What's this? It's a pen.",'ruler','#C4F3EF',6,[['Nhắc truyện',retell],['Mẫu câu',learn],['Ghép câu',build],['Hỏi đáp',askBeep]]],
['Song',10,()=>'Từ mới: bag, folder, door, window, bookcase','door','#FFC4BC',5,[['Từ mới',words2],['Bài hát',song],['Động tác',actions]]],
['Phonics',11,()=>'Âm đầu a, b, c, d','apple','#D6F0B8',6,[['Nghe âm',sounds],['Chant',chantSounds],['Nối chữ',join],['Tìm âm',findSounds]]],
['Reading',12,()=>"Đọc đoạn ngắn: Beep's desk",'book','#CFE0FF',4,[['Tìm đồ vật',findFour],['Nghe và đọc',read],['Có hay không',tick]]],
['Skills',13,()=>'Nghe, nói, chuẩn bị viết','bag','#E2D8FF',6,[['Nghe',listen],['Nói',speak],['Đếm từ',count]]]];
const ok=(l,s)=>!!done[l+1+'-'+(s+1)],stepsDone=l=>LESSONS[l][6].filter((_,s)=>ok(l,s)).length,full=l=>stepsDone(l)===LESSONS[l][6].length;
// bước chưa làm đầu tiên, tính từ vị trí đang đứng rồi vòng lại từ đầu
const nextFrom=(l0,s0)=>{const all=LESSONS.flatMap((L,l)=>L[6].map((_,s)=>[l,s])),i=all.findIndex(([l,s])=>l===l0&&s===s0);return [...all.slice(i+1),...all.slice(0,i+1)].find(([l,s])=>!ok(l,s))};
const hash=(l,s)=>`lesson-${l+1}-${s+1}`,goto=(l,s)=>nav(hash(l,s)),enter=l=>goto(l,Math.max(0,LESSONS[l][6].findIndex((_,s)=>!ok(l,s))));
const tocRows=cur=>LESSONS.map((L,l)=>{const c=stepsDone(l),n=L[6].length;return `<li><button class="part" style="--c:${L[4]}" data-l="${l}"${l===cur?' aria-current="step"':''}><span class="num">${l+1}</span><span class="txt"><b lang="en">Lesson ${l+1}: ${L[0]}</b><small>${L[2]()}</small><small class="min">Sách trang ${L[1]} · ${c&&c<n?`xong ${c}/${n} bước`:`khoảng ${L[5]} phút`}</small></span>${full(l)?star:A.svg(L[3])}</button></li>`}).join('');

function go(name){cleanup?.();cleanup=null;stopAll();view++;scrollTo(0,0);app.innerHTML='';
 const m=name.match(/^lesson-(\d)(?:-(\d))?$/),l=m&&m[1]-1,L=m&&LESSONS[l];if(L)return lesson(l,Math.min((m[2]||1)-1,L[6].length-1));name==='parents'?parents():home()}
const route=()=>go(location.hash.slice(1)||'home'),nav=n=>{location.hash==='#'+n?route():location.hash=n};
addEventListener('hashchange',route);
function head(title,sub,cur){
 app.innerHTML=`<header class="bar"><button class="back" aria-label="Về trang chính">←</button><div><h2>${title}</h2><p>${sub}</p></div><button class="toc">Mục lục</button></header><div id="b"></div>`;
 app.querySelector('.back').onclick=()=>nav('home');app.querySelector('.toc').onclick=()=>toc(cur);return app.querySelector('#b')}
function lesson(l,s){const L=LESSONS[l],b=head(`Lesson ${l+1}: ${L[0]}`,`Sách trang ${L[1]} · Bước ${s+1}/${L[6].length}`,l);
 const nv=document.createElement('nav');nv.className='steps';nv.setAttribute('aria-label','Các bước');nv.innerHTML=L[6].map((x,i)=>`<button${i===s?' aria-current="step"':''} class="${ok(l,i)?'ok':''}"><i>${ok(l,i)?'✓':i+1}</i>${x[0]}</button>`).join('');b.before(nv);
 [...nv.children].forEach((x,i)=>x.onclick=()=>goto(l,i));nv.children[s].scrollIntoView({block:'nearest',inline:'center'});scrollTo(0,0);
 const mark=()=>{save(l+1+'-'+(s+1));const x=nv.children[s];x.classList.add('ok');x.firstChild.textContent='✓'},n=()=>L[6][s+1]?[l,s+1]:nextFrom(l,s)||(LESSONS[l+1]?[l+1,0]:null);
 const next=()=>{mark();const x=n();x?goto(...x):nav('home')};
 // hết trò chơi: khen rồi mời sang bước sau
 const win=()=>{const again=!nextFrom(l,s);mark();ding('ding');const x=n(),all=!again&&!nextFrom(l,s);
  b.innerHTML=`<section class="panel finish pop">${A.face('beep')}<h3>Great job!</h3>${all?'<p>Bé đã xong cả Unit 1 rồi!</p>':full(l)?`<p>Bé đã xong Lesson ${l+1}!</p>`:''}<div class="row"><button class="btn alt" data-a>Làm lại</button><button class="btn" data-n>${!x||all?'Về trang chính':x[0]===l?'Tiếp: '+L[6][x[1]][0]:`Tiếp: Lesson ${x[0]+1}`}</button></div></section>`;
  b.querySelector('[data-a]').onclick=()=>goto(l,s);b.querySelector('[data-n]').onclick=()=>!x||all?nav('home'):goto(...x);b.querySelector('[data-n]').focus({preventScroll:true});b.scrollIntoView({block:'nearest'});later(()=>say('great'),500)};
 L[6][s][1](b,win,next)}
function toc(cur){
 const d=document.createElement('dialog');d.className='sheet';d.setAttribute('aria-label','Mục lục Unit 1');
 d.innerHTML=`<div class="top"><h2>Unit 1 có 6 Lesson</h2><button class="x" aria-label="Đóng mục lục">✕</button></div><ol class="parts">${tocRows(cur)}</ol>`;
 document.body.append(d);const off=()=>d.close();d.onclose=()=>d.remove();d.querySelector('.x').onclick=off;d.onclick=e=>{if(e.target===d)off()};
 addEventListener('hashchange',off,{once:true});d.querySelectorAll('.part').forEach(b=>b.onclick=()=>{off();enter(+b.dataset.l)});d.showModal()}
const wiggle=b=>{b.classList.remove('bad');void b.offsetWidth;b.classList.add('bad')};
const nextBtn=(b,next,t='Tiếp tục')=>{const d=document.createElement('div');d.className='row';d.innerHTML=`<button class="btn" data-next>${t}</button>`;b.append(d);d.firstChild.onclick=next};

// ---- trang chính ----
function home(){
 const c=LESSONS.filter((_,l)=>full(l)).length,any=Object.keys(done).length,x=nextFrom(5,2);
 app.innerHTML=`<section class="hero"><div><h1>What's this?</h1><p>Unit 1: học xong, con gọi tên được 10 đồ vật ở lớp và biết hỏi, đáp "Đây là cái gì?"</p></div>${A.face('beep')}</section>
 <section class="go"><p role="status">${any?`Đã xong <b>${c}/6</b> Lesson`:'<b>6 Lesson</b> theo đúng sách, trang 8 đến 13'}</p><div class="track" aria-hidden="true">${LESSONS.map((L,l)=>`<i style="--p:${stepsDone(l)/L[6].length*100}%"></i>`).join('')}</div><button class="btn" data-go>${x?`${any?'Học tiếp':'Bắt đầu'} Lesson ${x[0]+1}: ${LESSONS[x[0]][6][x[1]][0]}`:'Học lại từ đầu'}</button></section>
 <fieldset class="acc"><legend>Giọng đọc</legend>${[['uk','Anh-Anh'],['us','Anh-Mỹ']].map(([k,t])=>`<label><input type="radio" name="acc" value="${k}"${k===AC?' checked':''}><span>${t}</span></label>`).join('')}</fieldset>
 <h2 class="sec">Unit 1 có gì?</h2><ol class="parts">${tocRows()}</ol>
 <button class="parent"><span>Góc phụ huynh<small>Hôm nay học trang nào thì mở Lesson nào, nghĩa của từ, 5 phút ở nhà</small></span><span aria-hidden="true">→</span></button>`;
 app.querySelector('[data-go]').onclick=()=>x?goto(...x):goto(0,0);app.querySelectorAll('.part').forEach(b=>b.onclick=()=>enter(+b.dataset.l));app.querySelector('.parent').onclick=()=>nav('parents');
 app.querySelectorAll('[name=acc]').forEach(r=>r.onchange=()=>{setAC(r.value);app.querySelector('[data-l="0"] small').textContent=LESSONS[0][2]();say('whats')})}

// ---- video có điểm dừng ----
function video(onDone){
 const v=document.createElement('div');v.className='player';v.setAttribute('role','dialog');v.setAttribute('aria-label','Video');
 v.innerHTML=`<div class="box"><div class="st"></div><div class="ctl"><button data-x aria-label="Đóng video">✕</button><button data-p aria-label="Tạm dừng hoặc phát tiếp">❚❚</button></div><div class="over"></div></div>`;
 document.body.append(v);document.body.style.overflow='hidden';stopAll();
 const T=TIMELINES[AC],st=Stage.make(v.querySelector('.st'),T),au=new Audio(`audio/${AC}/video.mp3`),over=v.querySelector('.over'),pb=v.querySelector('[data-p]');
 let i=0,hold=0,wrong=-1,ended=false,dead=false;
 const label=()=>pb.textContent=au.paused&&!hold?'▶':'❚❚',play=()=>au.play().catch(()=>{}).finally(label);
 const esc=e=>e.key==='Escape'&&close();
 const close=()=>{dead=true;au.pause();stopAll();v.remove();document.body.style.overflow='';removeEventListener('keydown',esc);cleanup=null};
 addEventListener('keydown',esc);cleanup=close;v.querySelector('[data-x]').onclick=close;
 pb.onclick=()=>{if(hold||ended)return;au.paused?play():au.pause();label()};
 const interactive=on=>st.cards.forEach(c=>on?c.setAttribute('tabindex','0'):c.removeAttribute('tabindex'));
 const choose=k=>{if(!hold)return;const s=T.stops[i];
  if(st.cards[k].dataset.item===s.ans){hold=0;i++;interactive(false);stopAll();ding('ding');play()}
  else{wrong=k;ding('boing');setTimeout(()=>{wrong=-1;if(hold&&!dead)say('again')},420)}};
 st.cards.forEach((c,k)=>{c.onclick=()=>choose(k);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(k)}}});
 au.onended=()=>{ended=true;pb.style.visibility='hidden';over.innerHTML='<button class="btn alt" data-r>Xem lại</button><button class="btn" data-g>Tiếp tục</button>';
  over.querySelector('[data-r]').onclick=()=>{i=0;ended=false;over.innerHTML='';pb.style.visibility='';au.currentTime=0;play()};over.querySelector('[data-g]').onclick=()=>{close();onDone()}};
 // currentTime của audio nhảy bậc nên nội suy giữa hai lần cập nhật cho hình mượt
 let last=-1,at=0;
 (function loop(now){if(dead)return;const s=T.stops[i],raw=au.currentTime;if(raw!==last){last=raw;at=now}
  const t=au.paused?raw:raw+Math.min(.25,(now-at)/1000);
  if(s&&!hold&&!ended&&t>=s.at){au.pause();hold=now;interactive(true)}
  st.render(hold?s.at:Math.min(t,T.dur-.01),{hold:hold?(now-hold)/1000+.001:0,clock:now/1000,wrong});requestAnimationFrame(loop)})(performance.now());
 play()}

// ---- câu hỏi nghe và chọn hình, dùng chung ----
// mỗi câu: {ans, clip, opts, ok: chữ khen, okClip}
function quiz(box,rounds,ask,win){let n=0;(function next(){const r=rounds[n];
 box.innerHTML=`<div class="ask"><button class="say" aria-label="Nghe lại">${spk}</button><span>${ask}</span></div><div class="grid ${r.opts.length<3?'two':'three'}">${r.opts.map((w,i)=>`<button class="card" data-w="${w}" aria-label="Hình ${i+1}">${A.svg(w)}</button>`).join('')}</div><p class="msg" role="status"></p><div class="dots">${rounds.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
 const play=()=>say(r.clip),m=box.querySelector('.msg');box.querySelector('.say').onclick=play;play();let lock=false;
 box.querySelectorAll('.card').forEach(b=>b.onclick=()=>{if(lock)return;
  if(b.dataset.w===r.ans){lock=true;stopAll();b.classList.add('good','pop');m.textContent=r.ok;box.querySelectorAll('.dots i')[n].classList.add('on');ding('ding');box.querySelector('.say').disabled=true;
   later(()=>say(r.okClip).then(()=>later(()=>++n<rounds.length?next():win(),350)),450)}
  else{wiggle(b);m.textContent='Try again!';say('again',r.clip)}})})()}
const cardGrid=(ws,c='')=>`<div class="grid ${c}">${ws.map(w=>`<button class="card" data-w="${w}">${A.svg(w)}${nm(w)}</button>`).join('')}</div>`;
const tapCards=(box,pre='w-')=>box.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{box.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');say(pre+b.dataset.w)});

// ==== Lesson 1: Words ====
function words1(b,win){b.innerHTML=`<section class="panel"><h3>Nghe, chỉ và nhắc lại</h3>${cardGrid(W5)}</section><div class="row"><button class="btn">Chơi nghe và chọn</button></div>`;tapCards(b);
 b.querySelector('.btn').onclick=()=>{b.innerHTML='<section class="panel"></section>';quiz(b.firstChild,shuf(W5).map(w=>({ans:w,clip:'touch-'+w,opts:shuf([w,...pick(W5,w,2)]),ok:`It's ${an(w)} ${nm(w)}!`,okClip:'its-'+w})),'Nghe và chạm đúng hình',win)}}
// phát chant hoặc bài hát, chữ sáng theo nhịp
function karaoke(b,name,title,win){const C=TIMELINES[AC].chants[name];
 b.innerHTML=`<section class="panel"><h3>${title}</h3><div class="pic"></div><p class="lyrics"></p><p class="hint"></p><div class="row"><button class="btn">▶ Bắt đầu</button></div></section>`;
 const au=new Audio(`audio/${AC}/ch-${name}.mp3`),btn=b.querySelector('.btn'),pic=b.querySelector('.pic'),ly=b.querySelector('.lyrics'),hi=b.querySelector('.hint');let row=-1,raf;
 const show=k=>{row=k;const r=C.rows[k];pic.innerHTML=A.svg(r.item);ly.innerHTML=r.parts.map(p=>`<span>${p.t}</span>`).join(' ');hi.textContent={open:'Bé làm động tác mở ra',close:'Bé làm động tác đóng lại'}[r.act]||''};show(0);
 const tick=()=>{const t=au.currentTime,k=C.rows.findIndex(r=>t>=r.s-.3&&t<r.e-.3);if(k>=0){if(k!==row)show(k);[...ly.children].forEach((s,i)=>s.classList.toggle('on',t>=C.rows[k].parts[i].at-.05))}raf=requestAnimationFrame(tick)};
 au.onplay=()=>{stopAll();btn.textContent='❚❚ Tạm dừng';cancelAnimationFrame(raf);tick()};au.onpause=()=>{btn.textContent='▶ Tiếp tục';cancelAnimationFrame(raf)};au.onended=win;
 btn.onclick=()=>au.paused?au.play().catch(()=>{}):au.pause();cleanup=()=>{au.onpause=au.onended=null;au.pause();cancelAnimationFrame(raf)}}
function chantWords(b,win){karaoke(b,'words','Nghe và đọc theo nhịp',win)}
function story(b,win){b.innerHTML=`<section class="panel"><h3>Nghe và đọc truyện</h3><button class="poster" aria-label="Xem truyện What's in the bag?"><div></div><b>▶ Xem truyện</b></button><p class="note">What's in the bag? Truyện dừng 3 lần để bé trả lời.</p></section>`;
 const T=TIMELINES[AC];Stage.make(b.querySelector('.poster div'),T).render(T.lines[2].s-.7);b.querySelector('.poster').onclick=()=>video(win)}

// ==== Lesson 2: Grammar ====
function retell(b,win,next){const T=TIMELINES[AC],at=id=>T.lines.find(l=>l.id===id),R=[['l5','l6'],['l7','l9'],['l13','l14'],['l15','l16']];
 b.innerHTML=`<section class="panel"><h3>Nghe lại truyện và nhắc theo</h3><div class="grid comic">${R.map(([q,a],i)=>`<div class="cell"><div class="crop"><div></div></div><button data-c="q${i+1}">${at(q).text}</button><button class="me" data-c="a${i+1}">${at(a).text}</button></div>`).join('')}</div><p class="msg" role="status">Chạm vào câu để nghe</p><div class="row"><button class="btn alt" data-act>Bé đóng vai Mina</button></div></section>`;
 b.querySelectorAll('.crop div').forEach((d,i)=>Stage.make(d,T).render(at(R[i][1]).s+.25));
 const msg=b.querySelector('.msg'),B=[...b.querySelectorAll('[data-c]')],on=x=>B.forEach(y=>y.classList.toggle('on',y===x));let run=0;const act=b.querySelector('[data-act]');
 B.forEach(x=>x.onclick=()=>{run++;act.textContent='Bé đóng vai Mina';on(x);msg.textContent='Bé nhắc lại nhé!';say('st-'+x.dataset.c)});
 act.onclick=async()=>{const me=++run,v=view,live=()=>me===run&&v===view;act.textContent='Diễn lại từ đầu';for(let i=0;i<4;i++){on(B[i*2]);msg.textContent='Beep hỏi…';await say('st-q'+(i+1));if(!live())return;on(B[i*2+1]);msg.textContent='Đến lượt bé nói!';await new Promise(r=>setTimeout(r,2600));if(!live())return;msg.textContent='Mina nói:';await say('st-a'+(i+1));if(!live())return}on();msg.textContent='Well done!';act.textContent='Bé đóng vai Mina'};
 nextBtn(b,next)}
function learn(b,win,next){const R=[["What's",'What is',"What's this?",'What is this?','whats','wi','Đây là cái gì?'],["It's",'It is',"It's a pen.",'It is a pen.','its-pen','ii','Đây là cây bút.']];
 b.innerHTML=`<section class="panel"><h3>Let's learn!</h3><div class="pic">${A.svg('pen')}</div>${R.map((r,i)=>`<div class="pat"><button data-i="${i}" class="say" aria-label="Nghe ${r[2]}">${spk}</button><p><b>${r[2]}</b><small>${r[6]}</small></p></div>`).join('')}</section><section class="panel"><h3>Chạm để tách và ghép lại</h3>${R.map((r,i)=>`<button class="split" data-s="${i}" aria-live="polite"><span>${r[0]}</span> = <span>${r[1]}</span></button>`).join('')}<p class="msg" role="status"></p></section>`;
 b.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>say(R[x.dataset.i][4]));
 b.querySelectorAll('[data-s]').forEach(x=>{let long=false;x.onclick=()=>{const r=R[x.dataset.s];long=!long;x.children[0].classList.toggle('on',!long);x.children[1].classList.toggle('on',long);b.querySelector('.msg').textContent=long?r[3]:r[2];say(long?r[5]:r[4])}});nextBtn(b,next)}
function build(b,win){const R=[['ruler',["What's",'this?'],'whats'],['ruler',["It's",'a','ruler.'],'its-ruler'],['pen',["It's",'a','pen.'],'its-pen'],['rubber',["It's",an('rubber'),nm('rubber')+'.'],'its-rubber']];let n=0;
 (function next(){const [it,ans,clip]=R[n];let mixd;do mixd=shuf(ans);while(mixd.join()===ans.join());
  b.innerHTML=`<section class="panel"><div class="ask"><button class="say" aria-label="Nghe câu">${spk}</button><span>${n?'Kéo từ vào ô để trả lời':'Kéo từ vào ô để hỏi'}</span></div><div class="pic">${A.svg(it)}</div><div class="slots">${ans.map(()=>'<div class="slot"></div>').join('')}</div><div class="tiles">${mixd.map(w=>`<button class="tile">${w}</button>`).join('')}</div><p class="msg" role="status"></p><div class="dots">${R.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div></section>`;
  const slots=[...b.querySelectorAll('.slot')],pool=b.querySelector('.tiles'),msg=b.querySelector('.msg');let lock=false;
  b.querySelector('.say').onclick=()=>{if(!lock)say(clip)};if(n)say('whats');
  const mark=()=>slots.forEach(s=>s.classList.toggle('full',!!s.firstChild));
  const upd=()=>{mark();if(slots.some(s=>!s.firstChild)){msg.textContent='';return}lock=true;
   if(slots.every((s,i)=>s.firstChild.textContent===ans[i])){msg.textContent=ans.join(' ');ding('ding');b.querySelectorAll('.dots i')[n].classList.add('on');later(()=>say(clip).then(()=>later(()=>++n<R.length?next():win(),500)),450)}
   else{msg.textContent='Try again!';say('again');later(()=>{slots.forEach((s,i)=>{if(s.firstChild.textContent!==ans[i])pool.append(s.firstChild)});mark();lock=false},700)}};
  const put=(t,s)=>{if(!s)pool.append(t);else{if(s.firstChild&&s.firstChild!==t)pool.append(s.firstChild);s.append(t)}ding('pop');upd()};
  b.querySelectorAll('.tile').forEach(t=>{let x,y,on=false,mv=false;
   t.onpointerdown=e=>{if(lock)return;on=true;mv=false;x=e.clientX;y=e.clientY;t.setPointerCapture(e.pointerId)};
   t.onpointermove=e=>{if(!on)return;const dx=e.clientX-x,dy=e.clientY-y;if(!mv&&Math.hypot(dx,dy)<8)return;mv=true;t.classList.add('drag');t.style.transform=`translate(${dx}px,${dy}px)`};
   const end=e=>{if(!on)return;on=false;t.style.transform='';t.classList.remove('drag');if(!mv)return;
    const s=slots.find(q=>{const r=q.getBoundingClientRect();return e.clientX>r.left-5&&e.clientX<r.right+5&&e.clientY>r.top-25&&e.clientY<r.bottom+25});if(!lock)put(t,s)};
   t.onpointerup=end;t.onpointercancel=end;
   t.onclick=()=>{if(mv){mv=false;return}if(!lock)put(t,t.parentNode===pool?slots.find(s=>!s.firstChild):null)}})})()}
function askBeep(b,win){const left=new Set(W5);let pickd=null;
 b.innerHTML=`<section class="panel"><h3>Chạm một đồ vật. Beep hỏi, bé trả lời!</h3><div class="grid three">${W5.map(w=>`<button class="card" data-w="${w}" aria-label="Đồ vật ${W5.indexOf(w)+1}">${A.svg(w)}</button>`).join('')}</div><p class="msg" role="status"></p><div class="answers"></div></section>`;
 const msg=b.querySelector('.msg'),an_=b.querySelector('.answers');
 b.querySelectorAll('.card').forEach(c=>c.onclick=()=>{const w=c.dataset.w;if(!left.has(w)){say('its-'+w);return}pickd=w;b.querySelectorAll('.card').forEach(x=>x.classList.toggle('on',x===c));msg.textContent="Beep: What's this?";say('whats');
  an_.innerHTML=shuf([w,...pick(W5,w,2)]).map(o=>`<button class="line" data-o="${o}">It's ${an(o)} ${nm(o)}.</button>`).join('');
  an_.querySelectorAll('button').forEach(o=>o.onclick=()=>{if(pickd!==w)return;if(o.dataset.o!==w){wiggle(o);say('again','whats');return}pickd=null;left.delete(w);o.classList.add('good');c.classList.remove('on');c.classList.add('good');msg.textContent=`Bé: It's ${an(w)} ${nm(w)}.`;ding('ding');later(()=>say('its-'+w).then(()=>{if(!left.size)later(win,500)}),400)})})}

// ==== Lesson 3: Song ====
function words2(b,win,next){b.innerHTML=`<section class="panel"><h3>Nghe, chỉ và nhắc lại</h3>${cardGrid(W10.slice(5))}</section>`;tapCards(b);nextBtn(b,next)}
function song(b,win){karaoke(b,'song','Let\'s sing: Open, close!',win)}
function actions(b,win){const R=[['door',1],['window',0],['book',1],['bag',0],['folder',1]];b.innerHTML='<section class="panel"></section>';
 quiz(b.firstChild,shuf(R).map(([w,o],i,all)=>{const other=all[(i+1)%all.length][0],k=o?w+'-open':w;return {ans:k,clip:(o?'op-':'cl-')+w,opts:shuf([w,w+'-open',o?other+'-open':other]),ok:`${o?'Open':'Close'} the ${w}!`,okClip:'yes'}}),'Nghe, làm động tác, rồi chọn hình',win)}

// ==== Lesson 4: Phonics ====
function sounds(b,win){b.innerHTML=`<section class="panel"><h3>Nghe, chỉ và nhắc lại</h3><div class="grid two">${PH.map(w=>`<button class="card" data-w="${w}"><span class="letter">${w[0].toUpperCase()}${w[0]}</span>${A.svg(w)}<span><b class="snd">${w[0]}</b>${w.slice(1)}</span></button>`).join('')}</div></section><div class="row"><button class="btn">Chơi nghe âm đầu</button></div>`;tapCards(b,'p-');
 b.querySelector('.btn').onclick=()=>{b.innerHTML='<section class="panel"></section>';quiz(b.firstChild,shuf(PH).map(w=>({ans:w,clip:'s-'+w,opts:shuf([w,...pick(PH,w,2)]),ok:`${w[0]}, ${w[0]}, ${w}!`,okClip:'p-'+w})),'Từ nào bắt đầu bằng âm này?',win)}}
function chantSounds(b,win){karaoke(b,'sounds','Nghe và đọc theo nhịp',win)}
function join(b,win){const G=[['dog','apple'],['cat','bird']];let n=0;
 (function round(){const [who,gift]=G[n],seq=shuf(PH),X=[114,198,282,366],Y=[60,165,270];let col=0,prev=[36,165];
  const cols=seq.map(w=>shuf([w,...pick(PH,w,2)]));
  b.innerHTML=`<section class="panel"><div class="ask"><button class="say" aria-label="Nghe lại âm">${spk}</button><span>Nghe âm, nối đúng chữ. What has the ${who} got?</span></div><svg class="maze" viewBox="0 0 480 330"><g class="path"></g><g transform="translate(-4 130) scale(.36)">${A.I[who]}</g><g class="gift" transform="translate(414 131) scale(.33)"><rect x="10" y="10" width="180" height="180" rx="40" fill="#FFC93C" stroke="${A.K}" stroke-width="10"/><text x="100" y="140" text-anchor="middle" font-size="120" font-weight="800" fill="${A.K}">?</text></g>${cols.map((c,i)=>c.map((w,j)=>`<g class="node" role="button" tabindex="0" aria-label="${w[0]}" data-i="${i}" data-j="${j}" data-w="${w}"><circle cx="${X[i]}" cy="${Y[j]}" r="34"/><text x="${X[i]}" y="${Y[j]+14}" text-anchor="middle">${w[0]}</text></g>`).join('')).join('')}</svg><p class="msg" role="status"></p></section>`;
  const msg=b.querySelector('.msg'),path=b.querySelector('.path'),N=[...b.querySelectorAll('.node')],play=()=>col<4&&say('s-'+seq[col]),lit=()=>N.forEach(x=>x.classList.toggle('now',+x.dataset.i===col));
  const line=(x,y)=>{path.insertAdjacentHTML('beforeend',`<path d="M${prev} L${x} ${y}"/>`);prev=[x,y]};b.querySelector('.say').onclick=play;lit();later(play,300);
  N.forEach(x=>{x.onclick=()=>{if(+x.dataset.i!==col)return;if(x.dataset.w!==seq[col]){wiggle(x);msg.textContent='Try again!';say('again','s-'+seq[col]);return}
    msg.textContent='';x.classList.add('good');line(X[col],Y[x.dataset.j]);ding('pop');col++;lit();if(col<4){later(play,350);return}
    line(440,165);b.querySelector('.gift').innerHTML=A.I[gift];msg.textContent=`It's ${an(gift)} ${gift}!`;ding('ding');later(()=>say('its-'+gift).then(()=>later(()=>++n<G.length?round():win(),600)),450)};
   x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();x.onclick()}}})})()}
function findSounds(b,win){const F=['The bird is big.','The dog is in the bag.','The cat likes the apple.','Close the big door.'],hit=w=>/^[abcd]/i.test(w);let left=F.join(' ').split(' ').filter(hit).length;
 b.innerHTML=`<section class="panel"><h3>Chạm vào từ bắt đầu bằng <b class="snd">a, b, c, d</b></h3>${F.map((f,i)=>`<div class="sent"><button class="say" data-i="${i+1}" aria-label="Nghe câu ${i+1}">${spk}</button><p>${f.split(' ').map(w=>`<button>${w}</button>`).join(' ')}</p></div>`).join('')}<p class="msg" role="status">Còn ${left} từ</p></section>`;
 const msg=b.querySelector('.msg');b.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>say('f'+x.dataset.i));
 b.querySelectorAll('.sent p button').forEach(x=>x.onclick=()=>{if(x.classList.contains('good'))return;const w=x.textContent;if(!hit(w)){wiggle(x);say('again');return}x.classList.add('good');x.innerHTML=`<b class="snd">${w[0]}</b>${w.slice(1)}`;ding('pop');left--;msg.textContent=left?`Còn ${left} từ`:'Well done!';if(!left)later(win,900)})}

// ==== Lesson 5: Reading ====
const thing=(n,x,y,s,extra='')=>`<g data-w="${n}"><g transform="translate(${x} ${y}) scale(${s})">${A.I[n]}</g>${extra}</g>`;
const desk=()=>`<svg class="scene" viewBox="0 0 900 520" role="img" aria-label="Beep đứng sau bàn. Trên bàn có cặp, sách xanh, bút chì đỏ, thước xanh lá và một con mèo."><rect width="900" height="520" fill="#DDF4FF"/><rect y="440" width="900" height="80" fill="#F7B563"/><g transform="translate(160 452) scale(.8)">${A.beep('rd-')}</g><path d="M90 380v110M810 380v110" stroke="${A.K}" stroke-width="26"/><rect x="30" y="330" width="840" height="56" rx="16" fill="#E9A15C" stroke="${A.K}" stroke-width="6"/>${thing('bag',262,176,.85)}${thing('book',400,176,.86)}${thing('pencil',508,200,.72)}${thing('ruler',600,206,.72)}${thing('cat',724,118,.8,`<path d="M748 330q-14-90 56-90t56 90Z" fill="#F59A3C" stroke="${A.K}" stroke-width="6"/>`)}</svg>`;
const drawDesk=b=>{const c=b.querySelector('.scene [data-w=cat]');c.append(c.firstChild);b.querySelector('#rd-mouth').style.display='none'};
function findFour(b,win){const R=shuf(['bag','book','pencil','ruler']);let n=0;b.innerHTML=`<section class="panel"><div class="ask"><button class="say" aria-label="Nghe lại">${spk}</button><span></span></div>${desk()}<p class="msg" role="status"></p></section>`;drawDesk(b);
 const q=b.querySelector('.ask span'),play=()=>n<4&&say('touch-'+R[n]),set=()=>q.textContent=`Nghe và chạm đồ vật trong tranh (${n+1}/4)`;b.querySelector('.say').onclick=play;set();play();let lock=false;
 b.querySelectorAll('.scene [data-w]').forEach(g=>{g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',g.dataset.w);g.style.cursor='pointer';
  g.onclick=()=>{if(lock)return;const m=b.querySelector('.msg');if(g.dataset.w!==R[n]){wiggle(g);m.textContent='Try again!';say('again','touch-'+R[n]);return}lock=true;m.textContent=`It's a ${R[n]}!`;ding('ding');later(()=>say('its-'+R[n]).then(()=>later(()=>{if(++n<4){lock=false;m.textContent='';set();play()}else win()},350)),400)};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick()}}})}
function read(b,win,next){const TX=["Hello! I'm Beep. This is my desk.","This is my book. It's blue.","This is my pencil. It's red.","This is my ruler. It's green.","What's this? Oh! It's the cat!"],W=['','book','pencil','ruler','cat'];
 b.innerHTML=`<section class="panel"><h3>Beep's desk</h3>${desk()}<div class="text">${TX.map((t,i)=>`<button class="line" data-i="${i}">${t}</button>`).join('')}</div><div class="row"><button class="btn alt" data-all>▶ Nghe cả bài</button></div></section>`;drawDesk(b);
 const L=[...b.querySelectorAll('.line')],G=[...b.querySelectorAll('.scene [data-w]')],mark=i=>{L.forEach((l,k)=>l.classList.toggle('on',k===i));G.forEach(g=>g.style.opacity=W[i]&&g.dataset.w!==W[i]?.3:1)};
 L.forEach((l,i)=>l.onclick=()=>{mark(i);say('r'+(i+1))});b.querySelector('[data-all]').onclick=async()=>{for(let i=0;i<TX.length;i++){mark(i);if(!await say('r'+(i+1)))return}mark(-1)};nextBtn(b,next)}
function tick(b,win){const Q=[['pencil',1],['pen',0],['book',1],['folder',0],['ruler',1],['door',0]],got=new Set();
 b.innerHTML=`<section class="panel"><h3>Trong bài đọc có đồ này không?</h3>${desk()}<div class="tfs">${Q.map(([w],i)=>`<div class="tf"><button class="w" data-s="${w}" aria-label="Nghe ${w}">${A.svg(w)}<span>${w}</span></button><div><button data-q="${i}" data-v="1" aria-label="${w}: có">✓</button><button data-q="${i}" data-v="0" aria-label="${w}: không">✗</button></div></div>`).join('')}</div></section>`;drawDesk(b);
 b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>say('w-'+x.dataset.s));b.querySelectorAll('[data-q]').forEach(x=>x.onclick=()=>{const i=+x.dataset.q;if(got.has(i))return;if(+x.dataset.v===Q[i][1]){got.add(i);x.classList.add('good');ding('ding');if(got.size===Q.length)later(win,900)}else{wiggle(x);say('again','w-'+Q[i][0])}})}

// ==== Lesson 6: Skills ====
function listen(b,win){b.innerHTML='<section class="panel"></section>';quiz(b.firstChild,shuf(W10).slice(0,4).map(w=>({ans:w,clip:'its-'+w,opts:shuf([w,...pick(W10,w,1)]),ok:`It's ${an(w)} ${nm(w)}.`,okClip:'yes'})),'Nghe và chọn hình đúng',win)}
function speak(b,win){const ws=shuf(W5).slice(0,4);let n=0,rec,stream,url;const own=new Audio();
 const off=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null},quit=()=>{if(rec?.state==='recording'){rec.onstop=null;rec.stop()}off();own.pause()};
 cleanup=()=>{quit();if(url)URL.revokeObjectURL(url)};
 // lượt lẻ: Beep hỏi, bé đáp. Lượt chẵn: bé hỏi, Beep đáp
 (function round(){const w=ws[n],ask=n%2===1,line=ask?"What's this?":`It's ${an(w)} ${nm(w)}.`;
  b.innerHTML=`<section class="panel"><h3>${ask?'Bé hỏi, Beep trả lời':'Beep hỏi, bé trả lời'}</h3><div class="pic">${A.svg(w)}</div><div class="talk"><button data-b class="${ask?'r':''}">${ask?'Beep: …':"Beep: What's this?"}</button><p class="${ask?'':'r'}">Bé: ${line}</p></div><div class="row"><button class="btn alt" data-l>Nghe mẫu</button><button class="btn" data-r>Thu âm</button><button class="btn alt" data-p disabled>Nghe giọng bé</button></div><p class="msg" role="status">Tiếng thu chỉ nằm trên máy này, thoát ra là mất.</p></section><div class="row"><button class="btn" data-n>${ask?'Bé hỏi xong rồi':n<3?'Lượt tiếp theo':'Xong phần nói'}</button></div>`;
  const g=q=>b.querySelector(`[data-${q}]`),msg=b.querySelector('.msg'),R=g('r');let busy=false,told=!ask;
  const beep=()=>{if(ask){told=true;g('b').textContent=`Beep: It's ${an(w)} ${nm(w)}.`;g('n').textContent=n<3?'Lượt tiếp theo':'Xong phần nói';say('ba-'+w)}else say('whats')};
  g('b').onclick=()=>{quit();beep()};if(!ask)later(beep,300);g('l').onclick=()=>say(ask?'whats':'its-'+w);g('p').onclick=()=>{stopAll();own.src=url;own.play().catch(()=>{})};
  g('n').onclick=()=>{quit();stopAll();if(!told){R.textContent='Thu âm';R.classList.remove('live');beep();return}if(++n<ws.length)round();else{cleanup?.();cleanup=null;win()}};
  R.onclick=async()=>{if(busy)return;if(rec?.state==='recording')return rec.stop();
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){msg.textContent='Trình duyệt này chưa thu âm được. Bé nói to theo mẫu nhé!';return}
   busy=true;const my=view,nn=n;
   try{stopAll();const s=await navigator.mediaDevices.getUserMedia({audio:true});if(my!==view||nn!==n){s.getTracks().forEach(t=>t.stop());return}
    stream=s;const ch=[],me=rec=new MediaRecorder(s);me.ondataavailable=e=>ch.push(e.data);
    me.onstop=()=>{off();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(ch,{type:me.mimeType}));R.textContent='Thu lại';R.classList.remove('live');g('p').disabled=false;msg.textContent='Well done! Nghe lại giọng của bé nhé.'};
    me.start();setTimeout(()=>me.state==='recording'&&me.stop(),6000);R.textContent='■ Dừng';R.classList.add('live');msg.textContent='Nói đi nào: '+line}
   catch{off();msg.textContent='Chưa mở được micro. Ba mẹ cho phép dùng micro, hoặc bé nói to theo mẫu nhé!'}finally{busy=false}}})()}
function count(b,win){const S=[["It's a pen.",3],['Hello, Beep!',2],['This is my blue bag.',5],["What's this?",2]],got=new Set();
 b.innerHTML=`<section class="panel"><h3>Mỗi câu có mấy từ?</h3>${S.map((s,i)=>`<div class="cnt"><button class="line" data-s="${i}">${s[0]}</button><div class="nums">${[2,3,4,5].map(v=>`<button data-q="${i}" data-v="${v}" aria-label="${s[0]} có ${v} từ">${v}</button>`).join('')}</div></div>`).join('')}</section>`;
 b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>say('n'+(+x.dataset.s+1)));b.querySelectorAll('[data-q]').forEach(x=>x.onclick=()=>{const i=+x.dataset.q;if(got.has(i))return;if(+x.dataset.v===S[i][1]){got.add(i);x.classList.add('good');ding('ding');if(got.size===S.length)later(win,900)}else{wiggle(x);say('again')}})}

function parents(){const b=head('Góc phụ huynh',"Unit 1: What's this?"),US={pencil:'/ˈpensl/',rubber:'/ɪˈreɪsər/',ruler:'/ˈruːlər/',folder:'/ˈfoʊldər/',door:'/dɔːr/',window:'/ˈwɪndoʊ/'},D=[['pen','bút mực','/pen/'],['pencil','bút chì','/ˈpensl/'],['rubber','cục tẩy','/ˈrʌbə/'],['ruler','thước kẻ','/ˈruːlə/'],['book','quyển sách','/bʊk/'],['bag','cái cặp','/bæɡ/'],['folder','bìa đựng tài liệu','/ˈfəʊldə/'],['door','cửa ra vào','/dɔː/'],['window','cửa sổ','/ˈwɪndəʊ/'],['bookcase','tủ sách','/ˈbʊkkeɪs/']],e=s=>`<span class="en">${s}</span>`;
 b.innerHTML=`<section class="panel"><h3>Hôm nay lớp học trang nào?</h3><p>Web theo đúng thứ tự trong sách. Lớp học trang nào, về nhà mở Lesson đó. Truyện, bài hát và bài đọc là bản luyện thêm do trung tâm soạn, nên khác lời trong sách.</p><table class="words pages">${LESSONS.map((L,l)=>`<tr><td>Trang <b>${L[1]}</b></td><td><b>Lesson ${l+1}: ${L[0]}</b><br><small>${L[2]()}</small></td></tr>`).join('')}</table></section>
 <section class="panel"><h3>Hôm nay con học</h3><p>Gọi tên 10 đồ dùng, đồ vật quanh lớp. Hỏi ${e("What's this?")} (Đây là cái gì?) và trả lời ${e("It's a pen.")} (Đây là cây bút.)</p></section>
 <section class="panel"><h3>5 phút ở nhà</h3><ol><li>Giơ cây bút và hỏi ${e("What's this?")} Con đáp ${e("It's a pen.")}</li><li>Chỉ cửa ra vào hoặc cửa sổ rồi hỏi tương tự.</li><li>Đổi vai: con hỏi, ba mẹ trả lời. Thử cố tình nói sai để con sửa.</li></ol></section>
 <section class="panel"><h3>Từ và cách đọc</h3><table class="words">${D.map(d=>`<tr><td><b>${nm(d[0])}</b><br><small>${AC==='us'&&US[d[0]]||d[2]}</small></td><td>${d[1]}</td><td style="width:54px"><button class="say" data-w="${d[0]}" aria-label="Nghe ${nm(d[0])}">${spk}</button></td></tr>`).join('')}</table><p style="margin-top:10px">${AC==='us'?'Đang là giọng Anh-Mỹ. <b>eraser</b> là tiếng Mỹ, giọng Anh-Anh gọi là <b>rubber</b>.':'Đang là giọng Anh-Anh. <b>rubber</b> là tiếng Anh-Anh, giọng Anh-Mỹ gọi là <b>eraser</b>.'} Đổi giọng ở trang chính.</p></section>
 <section class="panel"><h3>Mẹo nhỏ</h3><p>Nhắc con bật rõ âm cuối, như boo<b>k</b>, ba<b>g</b>.</p><p>Con nói sai thì ba mẹ nói lại câu đúng, không cần chê.</p></section>`;
 b.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>say('w-'+x.dataset.w))}
route();
})();
