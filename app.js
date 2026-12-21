'use strict';
const KEY='funtimes-testers',$app=document.getElementById('app'),HARD=['Too easy','Just right','Too hard'],STAR=['Boring','It’s OK','Good','Really fun','The best!'];
let db={me:null,players:{}},live=null;
try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.players)db=x}catch{}
const SEND_URL='https://script.google.com/macros/s/AKfycbz-4-gQoiLD0G5V5A08ZXBQRlIlM2o2pgmY-p-HkSEIy0ybklD6_tfvIqmSzcuyLt8HUA/exec'; // the web app address of the email script. Empty means share a link instead.
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{toast('This browser can’t save your stars. Try a normal window, not a private one.')}};
const me=()=>db.players[db.me];
const pid=n=>'p_'+n.trim().toLowerCase();
const blank=n=>({name:n.trim().slice(0,20),f:Array(30).fill(0),h:Array(30).fill(0),s:Array(30).fill(0)});
let tt;const toast=s=>{const t=document.getElementById('toast');t.textContent=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3200)};
const starSvg=on=>`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8 L62 38 L94 40 L69 60 L78 92 L50 74 L22 92 L31 60 L6 40 L38 38Z" fill="${on?'#FFD800':'#fff'}" stroke="#111" stroke-width="6" stroke-linejoin="round"/></svg>`;
const rated=p=>p.f.filter(Boolean).length;
const code=p=>p.f.map((f,i)=>`${f}${p.h[i]}${p.s[i]}`).join('');
const link=()=>{const p=me();return location.origin+location.pathname+'#r='+code(p)+'.'+encodeURIComponent(p.name)};
function readLink(s){const m=/^r=([0-9]{90})\.(.+)$/.exec(s);if(!m)return null;let n;try{n=decodeURIComponent(m[2]).trim().slice(0,20)}catch{return null}if(!n)return null;
  const a=m[1].match(/.../g).map(x=>[...x].map(Number));if(a.some(x=>x[0]>5||x[1]>3||x[2]>2))return null;const id=pid(n),p=db.players[id]||blank(n);
  a.forEach((x,i)=>{if(x[0])p.f[i]=x[0];if(x[1])p.h[i]=x[1];if(x[2])p.s[i]=x[2]});db.players[id]=p;save();return p}
let sending=false;
async function email(p){
  if(sending)return;sending=true;toast('Sending…');const stop=new AbortController(),t=setTimeout(()=>stop.abort(),25000);
  try{const x=await fetch(SEND_URL,{method:'POST',body:JSON.stringify({name:p.name,r:code(p)}),signal:stop.signal});if(!(await x.json()).ok)throw 0;toast('Sent! Thanks for testing.')}
  catch{toast('That didn’t send. Your stars are still saved here, so try again later.')}
  finally{clearTimeout(t);sending=false}}
async function share(){const p=me(),n=rated(p);if(!n)return toast('Give a puzzle some stars first!');if(SEND_URL)return email(p);const text=`${p.name} gave stars to ${n} of the 30 Fun Times puzzles.`,url=link();
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'Puzzle Testers',text,url});return}catch(e){if(e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(text+' '+url);toast('Copied! Now paste it in a message.')}catch{prompt('Copy this and send it:',text+' '+url)}}
const logo=()=>{const cs=['#E3001B','#FF7900','#00873A','#0057B8','#6B2C91'];return h('h1',{class:'big logo','aria-label':'Puzzle Testers'},[...'PUZZLE TESTERS!'].map((c,i)=>c===' '?' ':h('span',{'aria-hidden':'true',style:{color:cs[i%5],transform:`rotate(${[-4,3,-2,2][i%4]}deg)`}},c)))};
const paint=(...k)=>{if(live&&live.stop)live.stop();live=null;$app.replaceChildren(...k);scrollTo(0,0)};

function gate(next){
  const others=Object.entries(db.players),i=h('input',{class:'nm',id:'nm',maxlength:20,autocomplete:'off'});
  const go=n=>{if(!n.trim())return toast('Type a name first.');const id=pid(n);db.players[id]=db.players[id]||blank(n);db.me=id;save();next?next():route()};
  paint(h('div',{class:'wrap',style:{maxWidth:'680px'}},h('div',{class:'top'},logo()),h('div',{class:'card'},
    h('div',{class:'row',style:{flexWrap:'nowrap',alignItems:'center',marginBottom:'14px'}},h('div',{html:ic('zara',64)+ic('jun',64),style:{flex:'none',display:'flex'}}),h('p',{style:{fontSize:'21px'}},'Hi! We’ve got 30 puzzles, and we need to know which ones are good. Can you play them and give them stars?')),
    h('form',{on:{submit(e){e.preventDefault();go(i.value)}}},h('label',{for:'nm',class:'big',style:{fontSize:'30px',display:'block',marginBottom:'8px'}},'Who’s playing?'),h('div',{class:'row'},i,h('button',{class:'btn go',style:{minHeight:'54px'}},'Let’s go!')),h('p',{style:{marginTop:'10px'}},SEND_URL?'A nickname is best. When you tap “Send my stars”, your nickname and scores get emailed to the puzzle makers.':'Your first name or a nickname is fine. It stays on this phone or computer until you send your stars to someone.')),
    others.length?h('div',{style:{marginTop:'20px'}},h('p',{style:{marginBottom:'8px'}},'Played here before? Tap your name.'),h('div',{class:'row'},others.map(([id,p])=>h('button',{class:'btn',onclick(){db.me=id;save();next?next():route()}},p.name)))):null)))}

function home(){
  const p=me(),n=rated(p),nx=p.f.findIndex(x=>!x);
  paint(h('div',{class:'wrap'},h('div',{class:'top'},logo(),h('div',{class:'row'},h('span',null,`Hi, ${p.name}!`),h('button',{class:'btn sm',onclick(){gate()}},'Change player'))),
    h('div',{class:'card'},h('p',{style:{fontSize:'21px',marginBottom:'12px'}},n===30?'You gave stars to all 30 puzzles. Thank you! Now send them in.':'Play a puzzle, then give it stars. You can do them in any order.'),
      h('div',{class:'row'},h('div',{class:'bar',role:'img','aria-label':`${n} of 30 puzzles have stars`},h('i',{style:{width:n/.3+'%'}})),h('span',null,`${n} of 30 done`)),
      h('div',{class:'row',style:{marginTop:'14px'}},nx>=0&&h('a',{class:'btn go',href:'#p'+(nx+1)},n?`Play puzzle ${nx+1}`:'Start with puzzle 1'),h('button',{class:'btn'+(n===30?' go':''),onclick:share},'Send my stars'),h('a',{class:'btn',href:'#scores'},'See the scores'))),
    times(10,k=>h('section',{class:'lvl'},h('h2',null,'Level ',h('b',null,k+1)),PZ.filter(z=>z.l===k+1).map(z=>{const i=z.n-1;return h('a',{class:'pz'+(p.f[i]?' done':''),href:'#p'+z.n},h('span',{html:ic(z.i),style:{display:'flex'}}),h('div',{style:{minWidth:0}},h('h3',null,`${z.n}. ${z.t}`),h('small',null,p.f[i]?[`You gave it ${p.f[i]} star${p.f[i]>1?'s':''}`]:z.s)))})))))}

function play(n){
  const z=PZ[n-1],p=me(),i=n-1,say=h('p',{class:'say',role:'status','aria-live':'polite'}),bd=h('div',{style:{width:'100%',display:'flex',flexDirection:'column',alignItems:'center',gap:'14px'}}),tip=h('div',{class:'tip',hidden:true});let won=false,shown=false;
  const api={say(s,ok){say.textContent=s;say.className='say'+(ok===1?' ok':ok===0?' no':'')},win(s){if(won)return;won=true;if(!shown){p.s[i]=1;save()}api.say('You did it! '+(s||''),1);if(!p.f[i])setTimeout(()=>toast('Nice one! Now give it some stars.'),700)},check(){run()}};
  const w=W[z.w](bd,api,z.o?z.o():null);
  const run=()=>{const r=w.check();if(r===true)api.win();else api.say(r,0)};
  const add=(t,s)=>{tip.hidden=false;tip.querySelector(`[data-k=${t}]`)?.remove();tip.append(h('p',{'data-k':t,html:`<b>${t==='Hint'?'Hint: ':'Answer: '}</b>${s}`}))};
  const why=z.w==='lights'?`Number the windows 1 to 16, starting at the top left and going across. Press ${D.lights.sol.map(x=>x+1).sort((a,b)=>a-b).join(', ')}. You can press them in any order.`:z.w==='logic'?z.why+' '+['Gia','Max','Ravi'].map((f,k)=>{const s=D.logic.sols[0];return`${f} came ${['1st','2nd','3rd','4th'][s[0][k]]}, played ${D.logic.games[s[1][k]]} and ate ${D.logic.snacks[s[2][k]]}.`}).join(' '):z.why;
  const acts=h('div',{class:'acts'},w.check&&h('button',{class:'btn go',onclick:run},'Check it'),h('button',{class:'btn',onclick(){won=false;api.say('');w.reset()}},'Start again'),h('button',{class:'btn',onclick(){add('Hint',z.hint)}},'Hint'),h('button',{class:'btn',onclick(){shown=true;if(!p.s[i]){p.s[i]=2;save()}won=true;w.solve();api.say('');add('Answer',why)}},'Show answer'));
  const st=h('div',{class:'st',role:'group','aria-label':'How many stars?'}),sl=h('p',{style:{minHeight:'27px'}}),hd=h('div',{class:'hd',role:'group','aria-label':'How hard was it?'});
  const rs=()=>{st.replaceChildren(...times(5,k=>h('button',{type:'button','aria-label':`${k+1} star${k?'s':''}: ${STAR[k]}`,'aria-pressed':p.f[i]===k+1,html:starSvg(k<p.f[i]),onclick(){p.f[i]=k+1;save();rs();st.children[k].focus();nxt()}})));sl.textContent=p.f[i]?STAR[p.f[i]-1]:'Tap a star';hd.replaceChildren(...HARD.map((t,k)=>h('button',{type:'button','aria-pressed':p.h[i]===k+1,onclick(){p.h[i]=k+1;save();rs();hd.children[k].focus();nxt()}},t)))};
  const nx=h('a',{class:'btn'});const nxt=()=>{const last=n===30;nx.href=last?'#':'#p'+(n+1);nx.textContent=last?'All puzzles':'Next puzzle';nx.classList.toggle('go',!!p.f[i])};rs();nxt();
  const ex=typeof z.ex==='function'?z.ex():z.ex;
  paint(h('div',{class:'phead',style:{background:lvc[z.l-1]}},h('div',{class:'wrap'},h('a',{class:'btn sm',href:'#'},'All puzzles'),h('h1',{class:'big logo',style:{color:'#FFD800'}},`${n}. ${z.t}`),h('div',{class:'meter'},h('span',null,`Level ${z.l} of 10`),h('span',{class:'pips','aria-hidden':'true'},times(10,k=>h('i',{class:k<z.l?'on':''})))))),
    h('div',{class:'wrap'},h('div',{class:'play'},h('section',{class:'card','aria-label':'How to play'},h('ol',{class:'how'},z.how.map((s,k)=>h('li',null,h('span',{class:'num','aria-hidden':'true'},k+1),h('div',{html:s})))),ex&&h('div',{class:'ex'},h('h2',{class:'big'},z.ext||'For example'),h('div',{html:ex}))),
      h('section',{class:'card','aria-label':'Puzzle'},h('div',{class:'board'},bd,say,acts),tip)),
    h('section',{class:'card rate'},h('h2',{class:'big'},'What did you think?'),h('div',null,h('h3',null,'How many stars?'),st,sl),h('div',null,h('h3',null,'How hard was it?'),hd),h('p',{style:{gridColumn:'1/-1'}},'Didn’t finish? You can still give it stars.')),
    h('div',{class:'foot'},n>1?h('a',{class:'btn',href:'#p'+(n-1)},'Puzzle before'):h('span'),nx)));
  live=w;document.title=`${n}. ${z.t} | Puzzle Testers`}

let sortBy='n';
function scores(from){
  const E=Object.entries(db.players).filter(([,p])=>rated(p)||p.h.some(Boolean)),tot=i=>{const a=E.map(([,p])=>p.f[i]).filter(Boolean);return a.length?a.reduce((x,y)=>x+y)/a.length:0};
  const L=PZ.slice();if(sortBy==='f')L.sort((a,b)=>tot(b.n-1)-tot(a.n-1)||a.n-b.n);
  const cell=(p,i)=>h('td',null,p.f[i]?h('span',{role:'img','aria-label':`${p.f[i]} stars`,class:'stars'},`${p.f[i]} ★`):h('span',{'aria-label':'No stars yet'},'–'),h('small',null,[p.h[i]?HARD[p.h[i]-1]:'',p.s[i]===2?'Saw the answer':p.s[i]===1?'Solved it':''].filter(Boolean).join('. ')));
  paint(h('div',{class:'wrap'},h('div',{class:'top'},h('h1',{class:'big logo',style:{color:'#fff'}},'Scores'),h('a',{class:'btn sm',href:'#'},db.me?'All puzzles':'Play the puzzles')),
    from?h('div',{class:'card',style:{marginBottom:'14px'}},h('p',null,`${from.name}’s stars are in! They’re saved on this phone or computer. Open links from other players here too, and you’ll see everyone side by side.`)):null,
    h('div',{class:'card'},E.length?[h('div',{class:'row',style:{marginBottom:'12px'}},h('button',{class:'btn sm',onclick(){sortBy=sortBy==='n'?'f':'n';scores()}},sortBy==='n'?'Show favourites first':'Show in order'),me()&&rated(me())?h('button',{class:'btn sm',onclick:share},'Send my stars'):null),
      h('div',{class:'scroll'},h('table',{class:'sc'},h('thead',null,h('tr',null,h('th',null,'Puzzle'),E.map(([id,p])=>h('th',null,p.name)))),h('tbody',null,L.map(z=>h('tr',null,h('td',null,h('a',{href:'#p'+z.n},`${z.n}. ${z.t}`),h('small',null,`Level ${z.l}`)),E.map(([,p])=>cell(p,z.n-1)))))))]
      :h('p',null,'No stars yet! Play a puzzle and give it some.'))));document.title='Scores | Puzzle Testers'}

function route(){
  const s=location.hash.slice(1);document.title='Puzzle Testers | The Fun Times';
  if(s.startsWith('r=')){const p=readLink(s);history.replaceState(null,'','#scores');if(!p){toast('That link looks broken. Ask them to send it again.')}return scores(p)}
  if(s==='scores')return scores();
  if(!me())return gate();
  const m=/^p(\d+)$/.exec(s);if(m&&PZ[m[1]-1])return play(+m[1]);home()}
addEventListener('hashchange',route);route();
