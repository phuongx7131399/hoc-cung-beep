(function(){
const A=ART,app=document.getElementById('app'),W5=['pen','pencil','rubber','ruler','book'],W10=[...W5,'bag','folder','door','window','bookcase'];
// Giọng uk | us: link có ?giong=my hoặc ?giong=anh thì theo link, không thì theo lần chọn trước, mặc định Anh-Anh
const AKEY='u1-accent';let AC='uk';try{AC=localStorage.getItem(AKEY)==='us'?'us':'uk'}catch{}
const setAC=a=>{AC=a;try{localStorage.setItem(AKEY,a)}catch{}},want={my:'us',anh:'uk'}[new URLSearchParams(location.search).get('giong')];if(want){setAC(want);history.replaceState(null,'',location.pathname+location.hash)}
// mã đồ vật giữ nguyên (rubber), chỉ chữ hiện ra đổi theo giọng
const nm=w=>AC==='us'&&w==='rubber'?'eraser':w;
const an=w=>/^[ae]/.test(nm(w))?'an':'a',shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},pick=(from,not,n)=>shuf(from.filter(x=>x!==not)).slice(0,n);
const KEY='u1-done';let done={};try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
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
// Mục lục: [mã, tên tiếng Việt, tên tiếng Anh, bé sẽ làm gì, số phút ước tính, hình, màu]
const PARTS=[['video','Xem video','Story',"Truyện \"What's in the bag?\", trả lời 3 câu",2,'cat','#FFD9B0'],
['words','Từ mới','Words',()=>'5 đồ dùng: '+W5.map(nm).join(', '),2,'pencil','#FFE08A'],
['grammar','Ghép câu','Grammar',"Hỏi What's this? Đáp It's a pen.",2,'ruler','#C4F3EF'],
['chant','Đọc theo nhịp','Chant','Thêm 5 từ: bag, folder, door, window, bookcase',2,'door','#FFC4BC'],
['phonics','Âm và chữ','Phonics','Âm đầu a, b, c, d',2,'apple','#D6F0B8'],
['reading','Đọc truyện','Reading','Đọc 4 dòng, chọn đúng hay sai',2,'book','#CFE0FF'],
['skills','Nghe, nói, viết','Skills','Nghe chọn hình, thu âm giọng bé, đếm từ',3,'bag','#E2D8FF']];
const nextPart=()=>PARTS.find(p=>!done[p[0]]);
const open=k=>k==='video'?video():nav(k);
const tocRows=cur=>PARTS.map((p,i)=>`<li><button class="part" style="--c:${p[6]}" data-k="${p[0]}"${p[0]===cur?' aria-current="step"':''}><span class="num">${i+1}</span><span class="txt"><b>${p[1]} <i lang="en">${p[2]}</i></b><small>${typeof p[3]==='function'?p[3]():p[3]}</small><small class="min">${p[0]===cur?'Đang học':'Khoảng '+p[4]+' phút'}</small></span>${done[p[0]]?star:A.svg(p[5])}</button></li>`).join('');

function go(name){cleanup?.();cleanup=null;stopAll();view++;scrollTo(0,0);app.innerHTML='';(({home,parents,words,grammar,chant,phonics,reading,skills})[name]||home)()}
const route=()=>go(location.hash.slice(1)||'home'),nav=n=>{location.hash==='#'+n?route():location.hash=n};
addEventListener('hashchange',route);
function head(k){
 const i=PARTS.findIndex(p=>p[0]===k),p=PARTS[i];
 app.innerHTML=`<header class="bar"><button class="back" aria-label="Về trang chính">←</button><div><h2>${p?p[1]:'Góc phụ huynh'}</h2><p>${p?`Phần ${i+1}/${PARTS.length} · ${p[2]}`:"Unit 1: What's this?"}</p></div><button class="toc">Mục lục</button></header><div id="b"></div>`;
 app.querySelector('.back').onclick=()=>nav('home');app.querySelector('.toc').onclick=()=>toc(k);return app.querySelector('#b')}
function toc(cur){
 const d=document.createElement('dialog');d.className='sheet';d.setAttribute('aria-label','Mục lục Unit 1');
 d.innerHTML=`<div class="top"><h2>Unit 1 có ${PARTS.length} phần</h2><button class="x" aria-label="Đóng mục lục">✕</button></div><ol class="parts">${tocRows(cur)}</ol>`;
 document.body.append(d);const off=()=>d.close();d.onclose=()=>d.remove();d.querySelector('.x').onclick=off;d.onclick=e=>{if(e.target===d)off()};
 addEventListener('hashchange',off,{once:true});
 d.querySelectorAll('.part').forEach(b=>b.onclick=()=>{off();if(b.dataset.k!==cur)open(b.dataset.k)});d.showModal()}
const wiggle=b=>{b.classList.remove('bad');void b.offsetWidth;b.classList.add('bad')};
function finish(k,box){
 save(k);ding('ding');const n=PARTS[PARTS.findIndex(p=>p[0]===k)+1]||nextPart(),all=!nextPart();
 box.innerHTML=`<section class="panel finish pop">${A.face('beep')}<h3>Great job!</h3>${all?'<p>Bé đã xong cả Unit 1 rồi!</p>':''}<div class="row"><button class="btn alt" data-a>Chơi lại</button><button class="btn" data-n>${n&&!all?'Tiếp: '+n[1]:'Về trang chính'}</button></div></section>`;
 box.querySelector('[data-a]').onclick=()=>go(k);box.querySelector('[data-n]').onclick=()=>n&&!all?open(n[0]):nav('home');
 box.querySelector('[data-n]').focus({preventScroll:true});box.scrollIntoView({block:'nearest'});later(()=>say('great'),500)}

// ---- trang chính ----
function home(){
 const n=nextPart(),c=PARTS.filter(p=>done[p[0]]).length,at=PARTS.indexOf(n)+1;
 app.innerHTML=`<section class="hero"><div><h1>What's this?</h1><p>Unit 1: học xong, con gọi tên được 10 đồ vật ở lớp và biết hỏi, đáp "Đây là cái gì?"</p></div>${A.face('beep')}</section>
 <section class="go"><p role="status">${c?`Đã xong <b>${c}/${PARTS.length}</b> phần`:`<b>${PARTS.length} phần</b>, khoảng ${PARTS.reduce((a,p)=>a+p[4],0)} phút`}</p><div class="track" aria-hidden="true">${PARTS.map(p=>`<i class="${done[p[0]]?'on':''}"></i>`).join('')}</div><button class="btn" data-go>${n?(c?'Học tiếp':'Bắt đầu')+` phần ${at}: ${n[1]}`:'Xem lại từ đầu'}</button></section>
 <fieldset class="acc"><legend>Giọng đọc</legend>${[['uk','Anh-Anh'],['us','Anh-Mỹ']].map(([k,t])=>`<label><input type="radio" name="acc" value="${k}"${k===AC?' checked':''}><span>${t}</span></label>`).join('')}</fieldset>
 <h2 class="sec">Unit 1 có gì?</h2><ol class="parts">${tocRows()}</ol>
 <button class="parent"><span>Góc phụ huynh<small>Nghĩa của từ, cách đọc, 5 phút luyện ở nhà</small></span><span aria-hidden="true">→</span></button>`;
 app.querySelector('[data-go]').onclick=()=>open(n?n[0]:'video');app.querySelectorAll('.part').forEach(b=>b.onclick=()=>open(b.dataset.k));app.querySelector('.parent').onclick=()=>nav('parents');
 app.querySelectorAll('[name=acc]').forEach(r=>r.onchange=()=>{setAC(r.value);app.querySelector('[data-k=words] small').textContent=PARTS[1][3]();say('whats')})}

// ---- video có điểm dừng ----
function video(){
 const v=document.createElement('div');v.className='player';v.setAttribute('role','dialog');v.setAttribute('aria-label','Video');
 v.innerHTML=`<div class="box"><div class="st"></div><div class="ctl"><button data-x aria-label="Đóng video">✕</button><button data-p aria-label="Tạm dừng hoặc phát tiếp">❚❚</button></div><div class="over"></div></div>`;
 document.body.append(v);document.body.style.overflow='hidden';stopAll();
 const T=TIMELINES[AC],st=Stage.make(v.querySelector('.st'),T),au=new Audio(`audio/${AC}/video.mp3`),over=v.querySelector('.over'),pb=v.querySelector('[data-p]');
 let i=0,hold=0,wrong=-1,ended=false,dead=false;
 const label=()=>pb.textContent=au.paused&&!hold?'▶':'❚❚',play=()=>au.play().catch(()=>{}).finally(label);
 const esc=e=>e.key==='Escape'&&close();
 const close=()=>{dead=true;au.pause();stopAll();v.remove();document.body.style.overflow='';removeEventListener('keydown',esc);cleanup=null;if(!app.querySelector('#b'))home()};
 addEventListener('keydown',esc);cleanup=close;v.querySelector('[data-x]').onclick=close;
 pb.onclick=()=>{if(hold||ended)return;au.paused?play():au.pause();label()};
 const interactive=on=>st.cards.forEach(c=>on?c.setAttribute('tabindex','0'):c.removeAttribute('tabindex'));
 const choose=k=>{if(!hold)return;const s=T.stops[i];
  if(st.cards[k].dataset.item===s.ans){hold=0;i++;interactive(false);stopAll();ding('ding');play()}
  else{wrong=k;ding('boing');setTimeout(()=>{wrong=-1;if(hold&&!dead)say('again')},420)}};
 st.cards.forEach((c,k)=>{c.onclick=()=>choose(k);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(k)}}});
 au.onended=()=>{ended=true;save('video');pb.style.visibility='hidden';over.innerHTML='<button class="btn alt" data-r>Xem lại</button><button class="btn" data-g>Chơi thôi!</button>';
  over.querySelector('[data-r]').onclick=()=>{i=0;ended=false;over.innerHTML='';pb.style.visibility='';au.currentTime=0;play()};over.querySelector('[data-g]').onclick=()=>{close();nav('words')}};
 // currentTime của audio nhảy bậc nên nội suy giữa hai lần cập nhật cho hình mượt
 let last=-1,at=0;
 (function loop(now){if(dead)return;const s=T.stops[i],raw=au.currentTime;if(raw!==last){last=raw;at=now}
  const t=au.paused?raw:raw+Math.min(.25,(now-at)/1000);
  if(s&&!hold&&!ended&&t>=s.at){au.pause();hold=now;interactive(true)}
  st.render(hold?s.at:Math.min(t,T.dur-.01),{hold:hold?(now-hold)/1000+.001:0,clock:now/1000,wrong});requestAnimationFrame(loop)})(performance.now());
 play()}

// ---- câu hỏi nghe và chọn hình, dùng chung ----
function quiz(box,rounds,o){let n=0;(function next(){const r=rounds[n];
 box.innerHTML=`<div class="ask"><button class="say" aria-label="Nghe lại">${spk}</button><span>${o.q}</span></div><div class="grid three">${r.opts.map((w,i)=>`<button class="card" data-w="${w}" aria-label="Hình ${i+1}">${A.svg(w)}</button>`).join('')}</div><p class="msg" role="status"></p><div class="dots">${rounds.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
 const play=()=>say(r.clip),m=box.querySelector('.msg');box.querySelector('.say').onclick=play;play();let lock=false;
 box.querySelectorAll('.card').forEach(b=>b.onclick=()=>{if(lock)return;
  if(b.dataset.w===r.ans){lock=true;stopAll();b.classList.add('good','pop');m.textContent=o.ok(r.ans);box.querySelectorAll('.dots i')[n].classList.add('on');ding('ding');box.querySelector('.say').disabled=true;
   later(()=>say(o.okClip(r.ans)).then(()=>later(()=>++n<rounds.length?next():o.done(),350)),450)}
  else{wiggle(b);m.textContent='Try again!';say('again',r.clip)}})})()}
const cardGrid=(ws,c='')=>`<div class="grid ${c}">${ws.map(w=>`<button class="card" data-w="${w}">${A.svg(w)}${nm(w)}</button>`).join('')}</div>`;
const tapCards=(box,pre='w-')=>box.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{box.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');say(pre+b.dataset.w)});

function words(){const b=head('words');
 b.innerHTML=`<section class="panel"><h3>Chạm để nghe, rồi đọc theo</h3>${cardGrid(W5)}</section><div class="row"><button class="btn">Chơi nghe và chọn</button></div>`;tapCards(b);
 b.querySelector('.btn').onclick=()=>{b.innerHTML='<section class="panel"></section>';quiz(b.firstChild,shuf(W5).map(w=>({ans:w,clip:'touch-'+w,opts:shuf([w,...pick(W5,w,2)])})),{q:'Nghe và chạm đúng hình',ok:w=>`It's ${an(w)} ${nm(w)}!`,okClip:w=>'its-'+w,done:()=>finish('words',b)})}}

// ---- ghép câu: kéo thả hoặc chạm ----
function grammar(){const b=head('grammar'),R=[['ruler',["What's",'this?'],'whats'],['ruler',["It's",'a','ruler.'],'its-ruler'],['pen',["It's",'a','pen.'],'its-pen'],['rubber',["It's",an('rubber'),nm('rubber')+'.'],'its-rubber']];let n=0;
 (function next(){const [it,ans,clip]=R[n];let mixd;do mixd=shuf(ans);while(mixd.join()===ans.join());
  b.innerHTML=`<section class="panel"><div class="ask"><button class="say" aria-label="Nghe câu">${spk}</button><span>${n?'Kéo từ vào ô để trả lời':'Kéo từ vào ô để hỏi'}</span></div><div class="pic">${A.svg(it)}</div><div class="slots">${ans.map(()=>'<div class="slot"></div>').join('')}</div><div class="tiles">${mixd.map(w=>`<button class="tile">${w}</button>`).join('')}</div><p class="msg" role="status"></p><div class="dots">${R.map((_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div></section>`;
  const slots=[...b.querySelectorAll('.slot')],pool=b.querySelector('.tiles'),msg=b.querySelector('.msg');let lock=false;
  b.querySelector('.say').onclick=()=>{if(!lock)say(clip)};if(n)say('whats');
  const mark=()=>slots.forEach(s=>s.classList.toggle('full',!!s.firstChild));
  const upd=()=>{mark();if(slots.some(s=>!s.firstChild)){msg.textContent='';return}lock=true;
   if(slots.every((s,i)=>s.firstChild.textContent===ans[i])){msg.textContent=ans.join(' ');ding('ding');b.querySelectorAll('.dots i')[n].classList.add('on');later(()=>say(clip).then(()=>later(()=>++n<R.length?next():finish('grammar',b),500)),450)}
   else{msg.textContent='Try again!';say('again');later(()=>{slots.forEach((s,i)=>{if(s.firstChild.textContent!==ans[i])pool.append(s.firstChild)});mark();lock=false},700)}};
  const put=(t,s)=>{if(!s)pool.append(t);else{if(s.firstChild&&s.firstChild!==t)pool.append(s.firstChild);s.append(t)}ding('pop');upd()};
  b.querySelectorAll('.tile').forEach(t=>{let x,y,on=false,mv=false;
   t.onpointerdown=e=>{if(lock)return;on=true;mv=false;x=e.clientX;y=e.clientY;t.setPointerCapture(e.pointerId)};
   t.onpointermove=e=>{if(!on)return;const dx=e.clientX-x,dy=e.clientY-y;if(!mv&&Math.hypot(dx,dy)<8)return;mv=true;t.classList.add('drag');t.style.transform=`translate(${dx}px,${dy}px)`};
   const end=e=>{if(!on)return;on=false;t.style.transform='';t.classList.remove('drag');if(!mv)return;
    const s=slots.find(q=>{const r=q.getBoundingClientRect();return e.clientX>r.left-5&&e.clientX<r.right+5&&e.clientY>r.top-25&&e.clientY<r.bottom+25});if(!lock)put(t,s)};
   t.onpointerup=end;t.onpointercancel=end;
   t.onclick=()=>{if(mv){mv=false;return}if(!lock)put(t,t.parentNode===pool?slots.find(s=>!s.firstChild):null)}})})()}

function chant(){const b=head('chant');
 b.innerHTML=`<section class="panel"><h3>Chạm để nghe</h3>${cardGrid(W10.slice(5),'strip')}</section><section class="panel"><div class="pic"></div><p class="lyrics">What's this?</p><div class="row"><button class="btn">▶ Bắt đầu</button></div></section>`;tapCards(b);
 const T=TIMELINES[AC],au=new Audio(`audio/${AC}/chant.mp3`),btn=b.querySelector('.btn'),pic=b.querySelector('.pic'),ly=b.querySelector('.lyrics');let row=-1,raf;pic.innerHTML=A.svg('bag');
 const tick=()=>{const t=au.currentTime,k=T.chant.findIndex(r=>t>=r.s-.4&&t<r.e-.4);
  if(k>=0&&k!==row){row=k;const r=T.chant[k];pic.innerHTML=A.svg(r.item);ly.innerHTML=r.parts.map((p,i)=>`<span>${p.t}</span>${i?' ':'<br>'}`).join('')}
  if(k>=0)[...ly.querySelectorAll('span')].forEach((s,i)=>s.classList.toggle('on',t>=T.chant[k].parts[i].at-.05));raf=requestAnimationFrame(tick)};
 b.querySelectorAll('.card').forEach(c=>c.addEventListener('click',()=>au.pause()));
 au.onplay=()=>{stopAll();btn.textContent='❚❚ Tạm dừng';cancelAnimationFrame(raf);tick()};au.onpause=()=>{btn.textContent='▶ Tiếp tục';cancelAnimationFrame(raf)};au.onended=()=>finish('chant',b.lastChild);
 btn.onclick=()=>au.paused?au.play().catch(()=>{}):au.pause();cleanup=()=>{au.onpause=au.onended=null;au.pause();cancelAnimationFrame(raf)}}

function phonics(){const P=['apple','bird','cat','dog'],b=head('phonics');
 b.innerHTML=`<section class="panel"><h3>Chạm để nghe âm và từ</h3><div class="grid">${P.map(w=>`<button class="card" data-w="${w}"><span class="letter">${w[0].toUpperCase()}${w[0]}</span>${A.svg(w)}<span><b style="color:#C22F20">${w[0]}</b>${w.slice(1)}</span></button>`).join('')}</div></section><div class="row"><button class="btn">Chơi nghe âm đầu</button></div>`;tapCards(b,'p-');
 b.querySelector('.btn').onclick=()=>{b.innerHTML='<section class="panel"></section>';quiz(b.firstChild,shuf(P).map(w=>({ans:w,clip:'s-'+w,opts:shuf([w,...pick(P,w,2)])})),{q:'Từ nào bắt đầu bằng âm này?',ok:w=>`${w[0]}, ${w[0]}, ${w}!`,okClip:w=>'p-'+w,done:()=>finish('phonics',b)})}}

function reading(){const b=head('reading'),TX=["Hello! I'm Beep. This is my desk.","This is my book. It's blue.","This is my pencil. It's red.","What's this? Oh! It's the cat!"],Q=[['The book is blue.',1],['The pencil is green.',0],['The cat is on the desk.',1]];
 const at=(n,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${A.I[n]}</g>`;
 b.innerHTML=`<section class="panel"><svg class="scene" viewBox="0 0 800 520" role="img" aria-label="Beep đứng sau bàn. Trên bàn có sách xanh, bút chì đỏ và một con mèo."><rect width="800" height="520" fill="#DDF4FF"/><rect y="440" width="800" height="80" fill="#F7B563"/>${at('window',400,8,.78)}<g transform="translate(170 452) scale(.82)">${A.beep('rd-')}</g><path d="M90 380v110M710 380v110" stroke="${A.K}" stroke-width="26"/><rect x="40" y="330" width="720" height="56" rx="16" fill="#E9A15C" stroke="${A.K}" stroke-width="6"/>${at('book',320,152,.94)}${at('pencil',476,206,.7)}<path d="M604 330q-14-90 56-90t56 90Z" fill="#F59A3C" stroke="${A.K}" stroke-width="6"/>${at('cat',580,118,.8)}</svg>
 <div style="margin-top:12px">${TX.map((t,i)=>`<button class="line" data-i="${i}">${t}</button>`).join('')}</div><div class="row" style="margin-top:8px"><button class="btn">▶ Nghe cả bài</button></div></section>
 <section class="panel"><h3>Đúng hay sai?</h3>${Q.map((q,i)=>`<div class="tf"><span>${q[0]}</span><div><button data-q="${i}" data-v="1" aria-label="Đúng">✓</button><button data-q="${i}" data-v="0" aria-label="Sai">✗</button></div></div>`).join('')}</section>`;
 b.querySelector('#rd-mouth').style.display='none';
 const L=[...b.querySelectorAll('.line')],mark=i=>L.forEach((l,k)=>l.classList.toggle('on',k===i));L.forEach((l,i)=>l.onclick=()=>{mark(i);say('r'+(i+1))});
 b.querySelector('.btn').onclick=async()=>{for(let i=0;i<4;i++){mark(i);if(!await say('r'+(i+1)))return}mark(-1)};
 const ok=new Set();b.querySelectorAll('[data-q]').forEach(x=>x.onclick=()=>{const i=+x.dataset.q;if(ok.has(i))return;
  if(+x.dataset.v===Q[i][1]){ok.add(i);x.classList.add('good');mark(-1);stopAll();ding('ding');if(ok.size===3)later(()=>finish('reading',b.lastChild),900)}else{wiggle(x);mark(-1);say('again','q'+(i+1))}})}

// ---- nghe, nói, viết ----
function skills(){const b=head('skills');b.innerHTML='<section class="panel"></section>';
 quiz(b.firstChild,shuf(W10).slice(0,4).map(w=>({ans:w,clip:'its-'+w,opts:shuf([w,...pick(W10,w,2)])})),{q:'Nghe và chọn hình',ok:w=>`It's ${an(w)} ${nm(w)}.`,okClip:()=>'yes',done:speak});
 function speak(){const ws=shuf(W5).slice(0,3);let n=0,rec,stream,url;const own=new Audio();
  const off=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null},quit=()=>{if(rec?.state==='recording'){rec.onstop=null;rec.stop()}off();own.pause()};
  cleanup=()=>{quit();if(url)URL.revokeObjectURL(url)};
  (function next(){const w=ws[n];
   b.innerHTML=`<section class="panel"><h3>Bé nói: It's ${an(w)} ${nm(w)}.</h3><div class="rec"><div class="pic">${A.svg(w)}</div><div class="row"><button class="btn alt" data-l>Nghe mẫu</button><button class="btn" data-r>Thu âm</button><button class="btn alt" data-p disabled>Nghe giọng bé</button></div></div><p class="msg" role="status">Tiếng thu chỉ nằm trên máy này, thoát ra là mất.</p><div class="row"><button class="btn alt" data-n>${n<2?'Câu tiếp theo':'Sang phần viết'}</button></div></section>`;
   const g=q=>b.querySelector(`[data-${q}]`),msg=b.querySelector('.msg'),R=g('r');let busy=false;
   g('l').onclick=()=>say('its-'+w);g('p').onclick=()=>{stopAll();own.src=url;own.play().catch(()=>{})};g('n').onclick=()=>{quit();stopAll();++n<3?next():write()};
   R.onclick=async()=>{if(busy)return;if(rec?.state==='recording')return rec.stop();
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){msg.textContent='Trình duyệt này chưa thu âm được. Bé đọc to theo mẫu nhé!';return}
    busy=true;const my=view,nn=n;
    try{stopAll();const s=await navigator.mediaDevices.getUserMedia({audio:true});if(my!==view||nn!==n){s.getTracks().forEach(t=>t.stop());return}
     stream=s;const ch=[],me=rec=new MediaRecorder(s);me.ondataavailable=e=>ch.push(e.data);
     me.onstop=()=>{off();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(ch,{type:me.mimeType}));R.textContent='Thu lại';R.classList.remove('live');g('p').disabled=false;msg.textContent='Well done! Nghe lại giọng của bé nhé.'};
     me.start();setTimeout(()=>me.state==='recording'&&me.stop(),6000);R.textContent='■ Dừng';R.classList.add('live');msg.textContent=`Nói đi nào: It's ${an(w)} ${nm(w)}.`}
    catch{off();msg.textContent='Chưa mở được micro. Ba mẹ cho phép dùng micro, hoặc bé đọc to theo mẫu nhé!'}finally{busy=false}}})()}
 function write(){cleanup?.();cleanup=null;const S=[["It's a pen.",3],['This is my bag.',4],['Open the door.',3]],ok=new Set();
  b.innerHTML=`<section class="panel"><h3>Câu có mấy từ?</h3>${S.map((s,i)=>`<div style="margin:0 0 20px"><button class="line" data-s="${i}">${s[0]}</button><div class="nums">${[2,3,4,5].map(v=>`<button data-q="${i}" data-v="${v}" aria-label="${s[0]} có ${v} từ">${v}</button>`).join('')}</div></div>`).join('')}</section>`;
  b.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>say('n'+(+x.dataset.s+1)));
  b.querySelectorAll('[data-q]').forEach(x=>x.onclick=()=>{const i=+x.dataset.q;if(ok.has(i))return;if(+x.dataset.v===S[i][1]){ok.add(i);x.classList.add('good');ding('ding');if(ok.size===3)later(()=>finish('skills',b),900)}else{wiggle(x);say('again')}})}}

function parents(){const b=head('parents'),US={pencil:'/ˈpensl/',rubber:'/ɪˈreɪsər/',ruler:'/ˈruːlər/',folder:'/ˈfoʊldər/',door:'/dɔːr/',window:'/ˈwɪndoʊ/'},D=[['pen','bút mực','/pen/'],['pencil','bút chì','/ˈpensl/'],['rubber','cục tẩy','/ˈrʌbə/'],['ruler','thước kẻ','/ˈruːlə/'],['book','quyển sách','/bʊk/'],['bag','cái cặp','/bæɡ/'],['folder','bìa đựng tài liệu','/ˈfəʊldə/'],['door','cửa ra vào','/dɔː/'],['window','cửa sổ','/ˈwɪndəʊ/'],['bookcase','tủ sách','/ˈbʊkkeɪs/']],e=s=>`<span class="en">${s}</span>`;
 b.innerHTML=`<section class="panel"><h3>Hôm nay con học</h3><p>Gọi tên 10 đồ dùng, đồ vật quanh lớp. Hỏi ${e("What's this?")} (Đây là cái gì?) và trả lời ${e("It's a pen.")} (Đây là cây bút.)</p></section>
 <section class="panel"><h3>5 phút ở nhà</h3><ol><li>Giơ cây bút và hỏi ${e("What's this?")} Con đáp ${e("It's a pen.")}</li><li>Chỉ cửa ra vào hoặc cửa sổ rồi hỏi tương tự.</li><li>Đổi vai: con hỏi, ba mẹ trả lời. Thử cố tình nói sai để con sửa.</li></ol></section>
 <section class="panel"><h3>Từ và cách đọc</h3><table class="words">${D.map(d=>`<tr><td><b>${nm(d[0])}</b><br><small>${AC==='us'&&US[d[0]]||d[2]}</small></td><td>${d[1]}</td><td style="width:54px"><button class="say" data-w="${d[0]}" aria-label="Nghe ${nm(d[0])}">${spk}</button></td></tr>`).join('')}</table><p style="margin-top:10px">${AC==='us'?'Đang là giọng Anh-Mỹ. <b>eraser</b> là tiếng Mỹ, giọng Anh-Anh gọi là <b>rubber</b>.':'Đang là giọng Anh-Anh. <b>rubber</b> là tiếng Anh-Anh, giọng Anh-Mỹ gọi là <b>eraser</b>.'} Đổi giọng ở trang chính.</p></section>
 <section class="panel"><h3>Mẹo nhỏ</h3><p>Nhắc con bật rõ âm cuối, như boo<b>k</b>, ba<b>g</b>.</p><p>Con nói sai thì ba mẹ nói lại câu đúng, không cần chê.</p></section>`;
 b.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>say('w-'+x.dataset.w))}
route();
})();
