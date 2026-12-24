// Sân khấu video 1080x1920. render(t) thuần theo thời gian nên web và MP4 dùng chung một nguồn.
(function(){
const A=window.ART;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),p=(t,a,d)=>cl((t-a)/d);
const ease=x=>1-Math.pow(1-x,3),back=x=>x<=0?0:x>=1?1:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2),mix=(a,b,x)=>a+(b-a)*x;
const CARDS={s1:['book','ruler','pen'],s2:['rubber','pencil','bag'],s3:['ruler','rubber','book']};
const item=(id,n)=>`<g id="${id}"><g transform="translate(-100 -100)">${A.I[n]}</g></g>`;
function make(host,T){const L=Object.fromEntries(T.lines.map(l=>[l.id,l]));
 host.innerHTML=`<svg class="stage" viewBox="0 0 1080 1920" role="img" aria-label="Video What's in the bag?">
 <rect width="1080" height="1920" fill="#BDE8FF"/><path d="M0 0h1080v1330H0Z" fill="#A9DFFB"/><g fill="#BDE8FF">${[0,1,2,3,4,5].map(i=>`<rect x="${i*200}" width="100" height="1330"/>`).join('')}</g>
 <g transform="translate(640 330) scale(1.75)">${A.I.window}</g><g transform="translate(70 360)"><rect width="330" height="22" y="180" rx="8" fill="#C98B57" stroke="${A.K}" stroke-width="6"/><g transform="translate(20 62) scale(.6)">${A.I.folder}</g><circle cx="240" cy="128" r="50" fill="#FF5E4D" stroke="${A.K}" stroke-width="6"/><path d="M192 116q48 30 96 0" fill="none" stroke="#fff" stroke-width="12"/></g>
 <rect y="1330" width="1080" height="590" fill="#F7B563"/><path d="M0 1330h1080" stroke="${A.K}" stroke-width="8"/><ellipse cx="540" cy="1700" rx="620" ry="150" fill="#FF8E7A"/><ellipse cx="540" cy="1700" rx="500" ry="112" fill="#FFB3A3"/>
 <g id="v-mina">${A.mina('vm-')}</g>
 <path d="M120 1290l-30 330M960 1290l30 330" stroke="${A.K}" stroke-width="44" stroke-linecap="round"/><path d="M120 1290l-30 330M960 1290l30 330" stroke="#D98E4A" stroke-width="30" stroke-linecap="round"/><rect x="30" y="1210" width="1020" height="90" rx="24" fill="#E9A15C" stroke="${A.K}" stroke-width="8"/>
 <g id="v-cat"><g transform="translate(-100 -100)">${A.I.cat}</g></g><g id="v-bag"><g transform="translate(-170 -330) scale(1.7)">${A.I.bag}</g></g>
 <g id="v-beep">${A.beep('vb-')}</g>
 <g id="v-paper"><rect x="-190" y="-190" width="380" height="380" rx="26" fill="#fff" stroke="${A.K}" stroke-width="8"/><g id="v-draw" fill="none" stroke="#EF4B4B" stroke-width="16" stroke-linecap="round"><path pathLength="1" d="M0-120a120 120 0 1 1-1 0"/><path pathLength="1" d="M-45-40v24"/><path pathLength="1" d="M45-40v24"/><path pathLength="1" d="M-60 34q60 66 120 0"/></g></g>
 <g id="v-glow"><circle r="215" fill="#fff" opacity=".85"/><circle r="215" fill="none" stroke="#FFC93C" stroke-width="16" stroke-dasharray="40 28"/></g>
 ${['pen','ruler','pencil','rubber','book'].map(n=>item('v-'+n,n)).join('')}<g id="v-open"><g transform="translate(-100 -110)">${A.openBook}</g></g>
 <g id="v-stars">${[0,1,2,3,4,5,6,7].map(i=>`<path d="${A.star}" fill="${['#FFC93C','#FF5E4D','#12A5A0','#8A6BE8'][i%4]}" stroke="${A.K}" stroke-width="4"/>`).join('')}</g>
 <g id="v-title"><rect x="-430" y="-105" width="860" height="210" rx="60" fill="#FF5E4D" stroke="${A.K}" stroke-width="8"/><text y="-22" class="vt" font-size="46" fill="#FFE7A8">Unit 1</text><text y="62" class="vt" font-size="84" fill="#fff">What's in the bag?</text></g>
 <g id="v-sub"><rect id="v-subbg" y="-62" height="124" rx="62" fill="#fff" stroke="${A.K}" stroke-width="8"/><text id="v-subt" class="vt" y="24" font-size="70" fill="${A.K}"></text></g>
 <g id="v-cards">${[0,1,2].map(i=>`<g class="vcard" data-i="${i}" role="button"><rect x="-155" y="-155" width="310" height="310" rx="48" fill="#fff" stroke="${A.K}" stroke-width="8"/><g class="vci" transform="translate(-120 -120) scale(1.2)"></g></g>`).join('')}</g>
 <g id="v-count"><circle r="86" fill="#FFC93C" stroke="${A.K}" stroke-width="8"/><text class="vt" y="38" font-size="110" fill="${A.K}"></text></g>
 <g id="v-end"><rect width="1080" height="1920" fill="#12A5A0"/><circle cx="540" cy="1000" r="430" fill="#19B9B3"/><text class="vt" x="540" y="330" font-size="84" fill="#fff">Con trả lời được</text><text class="vt" x="540" y="430" font-size="84" fill="#FFE27A">mấy câu?</text><g id="v-eb">${A.beep('ve-')}</g><rect x="110" y="1360" width="860" height="180" rx="90" fill="#FFC93C" stroke="${A.K}" stroke-width="8"/><text class="vt" x="540" y="1472" font-size="62" fill="${A.K}">Bấm link chơi cùng Beep!</text></g></svg>`;
 const E={};host.querySelector('#vb-head').insertAdjacentHTML('afterbegin',`<g id="v-hat" transform="translate(0 -465) rotate(-45) scale(.95) translate(-100 -100)">${A.I.pen}</g>`);host.querySelectorAll('[id]').forEach(e=>E[e.id]=e);
 const set=(id,x,y,s=1,r=0,o=1)=>{const e=E[id];e.setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${s})`);e.style.display=o<=0||s<=.001?'none':'';e.setAttribute('opacity',o)};
 const rot=(id,a,x,y,sy=1)=>E[id].setAttribute('transform',`rotate(${a} ${x} ${y})`+(sy!==1?` translate(0 ${y*(1-sy)}) scale(1 ${sy})`:''));
 const cards=[...host.querySelectorAll('.vcard')];let cardKey='',subKey='';
 // t: thời gian truyện; o.hold: số giây đã chờ ở điểm dừng; o.clock: đồng hồ cho nhịp thở; o.count: có đếm ngược (MP4); o.end: giây trong màn kết
 function render(t,o={}){const c=o.clock??t,X=540,Y=600;
  const cur=T.lines.find(l=>t>=l.s-.05&&t<l.e+.25),talk=w=>!o.hold&&cur&&t>=cur.s&&t<cur.e&&(cur.who===w||cur.who==='both');
  const mouth=(q,on)=>{const v=on?.35+.65*Math.abs(Math.sin(t*13)):0;E[q+'mouth'].style.display=on?'':'none';E[q+'smile'].style.display=on?'none':'';const y=q==='vm-'?8:-271;E[q+'mouth'].setAttribute('transform',`translate(0 ${y*(1-v)}) scale(1 ${v})`)};
  const blink=(q,y,off)=>{const k=(c+off)%3.4,s=k<.14?.1:1;E[q+'eyes'].setAttribute('transform',`translate(0 ${y*(1-s)}) scale(1 ${s})`)};
  const wave=(a,d)=>t>a&&t<a+d?Math.sin((t-a)*11)*16:0;
  // Mina
  set('v-mina',285,940+Math.sin(c*2)*5,1.02);rot('vm-head',Math.sin(c*1.3)*2+(talk('mina')?Math.sin(t*7)*2.5:0),0,60);mouth('vm-',talk('mina'));blink('vm-',-48,0);
  const hi=p(t,L.l1.s-.4,.3)*(1-p(t,L.l1.e+.3,.3));rot('vm-armL',130*hi+wave(L.l1.s,1.4),-96,96);
  const yes=t>L.l9.s&&t<L.l9.e||t>L.l14.s&&t<L.l14.e+.6?1:0;rot('vm-armR',-70*yes*Math.abs(Math.sin((t-L.l9.s)*6))-8,96,96);
  // Beep: lăn vào, ngã vì quyển sách, giật mình
  const inn=ease(p(t,.7,1.3)),fall=back(p(t,L.l13.s-.75,.35))*(1-ease(p(t,L.l14.e+1,.6))),jump=Math.sin(Math.PI*p(t,L.l12.s-.1,.5))*70+Math.sin(Math.PI*p(t,L.l15.e+.25,.5))*60+(t>L.l9.s&&t<L.l9.e?Math.abs(Math.sin((t-L.l9.s)*7))*40:0);
  set('v-beep',mix(1300,835,inn)-55*fall,1212-jump,1,20*fall+(1-inn)*-8);rot('vb-head',Math.sin(c*1.7+1)*3+(/l7|l11|l15/.test(cur?.id)?-10:0),0,-210);mouth('vb-',talk('beep'));blink('vb-',-314,1.6);
  const bw=p(t,L.l2.s-.2,.3)*(1-p(t,L.l2.e+.2,.3)),arm=t>L.l5.s-.4&&t<L.l6.e+.2||t>L.l7.s-.4&&t<L.s1.s||t>L.l13.s&&t<L.l14.e?1:0;rot('vb-armR',-120*bw+wave(L.l2.s,1.2),84,-150);rot('vb-armL',95*arm,-84,-150);
  // cặp rung, mèo thò đầu
  const shake=(t>L.l2.e+.4&&t<L.l3.e||t>L.l15.s-1.1&&t<L.l15.e+.3)?Math.sin(t*42)*5:0;set('v-bag',540,1212,1,shake);
  const cat=back(p(t,L.l15.e+.25,.45));set('v-cat',540,mix(1080,850,cat),1.35,Math.sin(c*3)*4*cat,cat>0?1:0);
  // đồ vật: bay từ cặp lên giữa màn hình rồi đi chỗ khác
  const show=(n,a,b,to,s=1.7)=>{const u=back(p(t,a,.5)),v=ease(p(t,b,.5));set('v-'+n,mix(X,to[0],v),mix(mix(980,Y,u),to[1],v)+Math.sin(c*2.4)*8,mix(mix(.2,s,u),to[2],v),to[3]*v+Math.sin(c*2)*4,t<a?0:1)};
  show('pen',L.l5.s-.3,L.l6.e+.2,[835,745,.95,-45]);
  const hat=t>L.l6.e+.7;if(hat)E['v-pen'].style.display='none';E['v-hat'].style.display=hat?'':'none';E['vb-ant'].style.display=t>L.l6.e+.5?'none':'';
  const bye=[540,1000,0,0];show('ruler',L.l7.s-.6,L.l9.e+.7,bye);
  const pa=t>L.l9.e+1&&t<L.l13.s-1.1,pin=back(p(t,L.l9.e+1,.5)),pout=p(t,L.l13.s-1.6,.4);set('v-paper',X,Y,pin*(1-pout),Math.sin(c)*2,pa?1:0);
  const d0=L.l9.e+1.4,dr=p(t,d0,1.9)*4;[...E['v-draw'].children].forEach((e,i)=>{e.setAttribute('stroke-dasharray','1 1.1');e.setAttribute('stroke-dashoffset',1.05*(1-cl(dr-i)));e.style.display=dr>i?'':'none'});
  const er=p(t,L.l12.s-1.1,1);E['v-draw'].setAttribute('opacity',1-er);
  const a4=cl(dr)*Math.PI*2-Math.PI/2,pos=dr<1?[Math.cos(a4)*120,Math.sin(a4)*120]:dr<3?[dr<2?-45:45,-30]:[mix(-60,60,cl(dr-3)),34+33*Math.sin(Math.PI*cl(dr-3))],pout2=p(t,L.l10.e+.3,.5);
  // đầu bút chì nằm ở góc dưới bên trái của hình (60°,…), bù để đầu bút chạm nét vẽ
  const done=ease(p(t,d0+1.9,.4));set('v-pencil',mix(X+pos[0]+77,X,done),mix(Y+pos[1]-77,Y+20,done),mix(1.3,1.6,done)*back(p(t,L.l9.e+1.2,.3))*(1-pout2),0,t>L.l9.e+1.1&&pout2<1?1:0);
  const rin=t>L.l11.s-.5&&t<L.l13.s-1.1,go=ease(p(t,L.l12.s-1.3,.25)),fin=p(t,L.l12.s-.2,.2),sw=X+Math.sin(t*16)*110;set('v-rubber',mix(mix(X+170,sw,go),X,fin),mix(mix(Y+170,mix(Y-110,Y+110,er),go),Y,fin)+(go?0:Math.sin(c*4)*10),1.5*back(p(t,L.l11.s-.5,.3))*(1-pout),0,rin?1:0);
  // sách: rơi vào Beep, rồi mở ra
  const bk=t>L.l13.s-1.3&&t<L.l14.e+.4;const op=back(p(t,L.l14.e+.3,.4)),oo=p(t,L.l15.s-1.3,.4);set('v-book',X,mix(900,Y,back(p(t,L.l13.s-1.3,.6))),1.9,Math.sin(c*2)*4,bk?1:0);set('v-open',X,Y,2.1*op*(1-oo),0,op>0&&oo<1?1:0);
  const st=p(t,L.l14.e+.4,1.7);[...E['v-stars'].children].forEach((e,i)=>{const an=i/8*6.283-.3,R=mix(60,470,ease(st));e.setAttribute('transform',`translate(${X+Math.cos(an)*R} ${Y+Math.sin(an)*R*.85}) rotate(${st*200+i*40}) scale(${1.7*Math.sin(Math.PI*st)})`)});E['v-stars'].style.display=st>0&&st<1?'':'none';
  const g=(a,b)=>back(p(t,a,.4))*(1-p(t,b,.3)),gl=Math.max(g(L.l5.s-.3,L.l6.e+.2),g(L.l7.s-.6,L.l9.e+.6),g(L.l13.s-1.3,L.l14.e+.2));set('v-glow',X,Y,gl,c*14,gl>0?1:0);
  // tiêu đề, phụ đề
  set('v-title',540,250,back(p(t,.15,.5))*(1-p(t,L.l3.s-.6,.3)));
  const stop=T.stops.find(s=>t>=L[s.line].s-.1&&t<s.at+.35),key=cur&&cur.who!=='cat'?cur.id:cur?'meow':(stop&&o.hold?stop.line:'');
  if(key!==subKey){subKey=key;const l=L[key];if(l){E['v-subt'].textContent=l.text;const w=Math.max(300,l.text.length*32+130);E['v-subbg'].setAttribute('x',-w/2);E['v-subbg'].setAttribute('width',w);E['v-subbg'].setAttribute('fill',{mina:'#FFE9A8',beep:'#C4F3EF',both:'#fff',cat:'#FFD9B0'}[l.who])}}
  set('v-sub',540,1400,1,0,key?1:0);
  // thẻ trả lời
  if(stop){if(cardKey!==stop.line){cardKey=stop.line;cards.forEach((e,i)=>{const n=CARDS[stop.line][i];e.dataset.item=n;e.setAttribute('aria-label',n==='rubber'&&/eraser/.test(L.s2.text)?'eraser':n);e.querySelector('.vci').innerHTML=A.I[n]})}
   const out=p(t,stop.at+.02,.3);cards.forEach((e,i)=>{const right=e.dataset.item===stop.ans,s=back(p(t,L[stop.line].s-.1+i*.09,.35))*(1-(right?p(t,stop.at+.15,.2):out)),w=o.wrong===i?Math.sin(c*40)*7:0;e.setAttribute('transform',`translate(${200+i*340} 1645) rotate(${w}) scale(${Math.max(.001,s*(right&&out>0?1.15:1))})`)})}
  E['v-cards'].style.display=stop?'':'none';
  const cd=o.count&&o.hold>0?Math.min(3,1+Math.floor(o.hold)):0;if(cd)E['v-count'].lastElementChild.textContent=4-cd;set('v-count',540,1180,cd?1+.25*(1-(o.hold%1)):0,0,cd?1:0);
  // màn kết của MP4
  const en=o.end>0;E['v-end'].style.display=en?'':'none';if(en){const y=back(p(o.end,0,.4));E['v-end'].setAttribute('opacity',cl(o.end*4));set('v-eb',540,1300-Math.abs(Math.sin(o.end*4))*40,1.5*y);rot('ve-armR',-130+Math.sin(o.end*10)*18,84,-150);E['ve-mouth'].style.display='none'}
 }
 render(0);return {render,cards,svg:host.firstChild};
}
window.Stage={make};
})();
