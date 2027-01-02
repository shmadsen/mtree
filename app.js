// app.js
// Shared helpers, data loading, search and routing.
const $=(s,r=document)=>r.querySelector(s),main=$('#main')
const RATING=['Found in records','Probable','Lead','Conflict','Not checked yet'],MEANS=['Records or published research name the relationship','The evidence points this way, but no record settles it','An idea to check','Records disagree','A side-branch link that nobody has checked yet'],LINE=['Madsen','Tarum','Lake','Hepola']
// h('a.btn',{href:'#x'},'text',node) builds elements; strings always become text.
function h(tag,props,...kids){
 const [name,...cls]=tag.split('.'),e=document.createElement(name);if(cls.length)e.className=cls.join(' ')
 if(props instanceof Node||typeof props!=='object'||Array.isArray(props)){kids.unshift(props);props={}}
 for(const k in props||{}){const v=props[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='style')e.style.cssText=v;else e.setAttribute(k,v===true?'':v)}
 e.append(...kids.flat(3).filter(k=>k!=null&&k!==false&&k!==''));return e
}
// A copy opened straight from a folder can't fetch files, so open.html carries the data in data.js.
const PACK=new Set(['health','notables','lines','world','open','years','clans','about','find','tales','tour','learn']),cache={},load=n=>cache[n]??=window.DATA?.[n]?Promise.resolve(window.DATA[n]):PACK.has(n)?load('pack').then(p=>p[n]):fetch('data/'+n+'.json?v=map39').then(r=>{if(!r.ok)throw Error('Could not load '+n);return r.json()}).catch(e=>{delete cache[n];throw e})
// Replace an element's children, leaving out anything empty or false.
const setKids=(el,...kids)=>(el.replaceChildren(...kids.flat(3).filter(k=>k!=null&&k!==false&&k!=='')),el)
let P=[],down=[]
const color=p=>`--c:var(--l${p.l>=0&&p.l<4?p.l:4})`
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o').replace(/æ/g,'ae')
const rate=(g,all)=>g==null||(!g&&!all)?null:h('span.r.r'+g,{title:MEANS[g]},RATING[g])
// Two marks say how a person is tied to the tree. 📜: a record names this person as the parent (the link is rated Reported).
// 🧬: DNA matches agree as well (people.json carries dna:true). Only the mark is shown for DNA. Match names, kits and amounts
// are never drawn, even if a data file holds them.
const VER={paper:['📜','Paper confirmed','A record names this person as the parent'],dna:['🧬','DNA + paper confirmed','Records name this person as the parent, and DNA matches agree'],
 // The 🧬 shows wherever the flag is set, but the words don't claim a paper link that is only Probable or Lead.
 prob:['🧬','DNA match (paper still probable)','DNA matches point to this person. The paper link to the child is still Probable'],
 lead:['🧬','DNA match (paper still lead)','DNA matches point to this person. The paper link to the child is still a Lead']}
const papered=i=>down[i].some(([k,g])=>g===0&&(k===364||P[k].g!=null))
// g is the rating of the link being shown, where the page shows one link; without it the person's own links to Scott's line decide.
const verOf=(i,g)=>{const p=P[i];return !p||i===364?null:p.dna?(papered(i)?'dna':down[i].some(([k,g])=>g===1&&P[k].g!=null)?'prob':'lead'):(g!=null?g===0:papered(i))?'paper':null}
// The paper mark is on nearly every close relative, so lists and the tree show it from great-grandparents back; the profile always shows it.
const vmark=(i,g,long)=>{const k=verOf(i,g);return k&&(long||k!=='paper'||!(P[i].g<3))?h('span.vf'+(long?'.long':''),{title:VER[k][2]},h('span',{role:'img','aria-label':VER[k][1]},VER[k][0]),long?' '+VER[k][1]:''):null}
const vtext=(i,g)=>{const k=verOf(i,g);return k?VER[k][0]+' '+VER[k][1]:''}
const vkey=()=>h('span.vkey',[VER.paper,['🧬','DNA match','DNA matches point to this person. Each person’s own label says whether the paper link is confirmed, probable or a lead']].map(v=>h('span',{title:v[2]},h('span',{'aria-hidden':'true'},v[0]),' '+v[1])))
// A page opens with the life. Sentences that argue about who the biological father was wait under How sure are we.
const openingOf=t=>{if(!t||!/biological (?:father|mother|parent)/.test(t))return [t,''];const s=t.split(/(?<=\.)\s+(?=[A-Z])/),k=s.findIndex(x=>/names (?:her|his) (?:father|mother)|biological/.test(x));return k>0?[s.slice(0,k).join(' '),s.slice(k).join(' ')]:[t,'']}
// A first name for a label: "Ungk. Lars Johansen" is Lars.
const firstName=i=>P[i].n.split(/\s+/).find(w=>!/\.$/.test(w))||P[i].n
const ORD=['','Parent','Grandparent','Great-grandparent']
// Grandmother or grandfather where the record tells, grandparent where it does not.
const kin=p=>{const t=kin0(p);return p.w&&/parent$/i.test(t)?t.replace(/(p)arent$/i,(m,c)=>{const w=p.w==='f'?'mother':'father';return c==='P'?w[0].toUpperCase()+w.slice(1):w}):t}
const kin0=p=>p.i===364?'Start of the tree':p.o!=null?'Not an ancestor':p.g==null?'Wider family':p.g<4?ORD[p.g]:p.g-2+({1:'st',2:'nd',3:'rd'}[(p.g-2)%10*((p.g-2<11||p.g-2>13)&&1)]||'th')+' great-grandparent'
const about=p=>[kin(p),p.l>=0&&p.i!==364&&LINE[p.l]].filter(Boolean).join(', ')
const dates=p=>/unknown/.test(p.d||'')?'':(p.d||'').replace(/^living$/,'Living').replace(/^living (?:in )?(\d{4})(?: – by (\d{4}))?/i,(m,a,b)=>'alive in '+a+(b?', died by '+b:'')).replace(/\bb\. /,'born ').replace(/\bd\. /,'died ').replace(/\bbapt?\. /,'baptized ')
// A face's small picture, or the picture itself where that is light already.
const small=p=>'img/'+p.p+(p.pf?'':'-s')+'.jpg'
const face=(p,cls='')=>h('span.av'+cls,{style:color(p)},p.p?h('img',{src:small(p),alt:'',loading:'lazy'}):initials(p.n))
const initials=n=>{const w=n.split(/[\s/]+/).filter((x,k,a)=>/^\p{L}/u.test(x)&&!(k===0&&a.length>2&&/^\p{L}{3,}\.$/u.test(x)));return ((w[0]||'')[0]||'')+(w.length>1?w.at(-1)[0]:'')}
const plink=(i,extra,g,m)=>{const p=P[i];return h('a.pl',{href:'#person-'+i},face(p),h('span',h('b',p.n,vmark(i,m)),h('small',[dates(p),extra].filter(Boolean).join(', '))),rate(g))}
const plist=a=>h('ul.plist',a.map(x=>h('li',x)))
const detail=async i=>(await load('d'+Math.floor(i/200))).find(x=>x.i===i)||{i}
const ext=(t,u)=>/^https?:\/\//.test(u||'')?h('a',{href:u,target:'_blank',rel:'noopener'},t||u):document.createTextNode(t||'')
// Story text: [[id|name]] is a person, {{id|name}} is a place.
function rich(t){const out=[];let at=0;for(const m of t.matchAll(/\[\[(\d+)\|(.*?)\]\]|\{\{(\d+)\|(.*?)\}\}/g)){out.push(t.slice(at,m.index),m[1]?h('a',{href:'#person-'+m[1]},m[2]):h('a',{href:'#atlas-'+m[3]},m[4]));at=m.index+m[0].length}out.push(t.slice(at));return out}
let reel=[];function photo(m,list){const d=$('#photo');if(list)reel=list;const at=reel.indexOf(m);$('#photoprev').hidden=at<1;$('#photonext').hidden=at<0||at>reel.length-2;$('#photoimg').src='img/'+m.n+'.jpg';$('#photoimg').alt=m.t;$('.zoomer').classList.remove('big')
 $('#photocap').replaceChildren(...[label(m)===m.t&&h('b',m.t)||'',h('span',m.c||m.t),m.lim&&h('span.soft',m.lim),m.by&&h('span.soft.small',m.by),h('span.row',m.ids.filter(i=>P[i]).map(i=>h('a',{href:'#person-'+i},P[i].n))),m.src&&/^https?:/.test(m.src)?h('span',ext('Where this came from',m.src)):''].filter(Boolean));if(!d.open)d.showModal()}
const flip=n=>{const m=reel[reel.findIndex(x=>$('#photoimg').src.endsWith('/'+x.n+'.jpg'))+n];if(m)photo(m)}
$('#photoprev').addEventListener('click',()=>flip(-1));$('#photonext').addEventListener('click',()=>flip(1));$('#photo').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')flip(-1);if(e.key==='ArrowRight')flip(1)})
$('#photoclose').addEventListener('click',()=>$('#photo').close());$('#photo').addEventListener('click',e=>{if(e.target===e.currentTarget||e.target.closest('a'))e.currentTarget.close()})
// A sideways swipe turns to the next picture.
{let x0=null;const z=$('.zoomer');z.addEventListener('touchstart',e=>{x0=e.touches.length===1&&!z.classList.contains('big')?e.touches[0].clientX:null},{passive:true});z.addEventListener('touchend',e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>45)flip(d<0?1:-1)})}
$('#photoimg').addEventListener('click',()=>$('.zoomer').classList.toggle('big'))
// The small size of a picture. Pictures that are small already have only one.
const thumb=m=>'img/'+m.n+(m.one?'':'-s')+'.jpg'
// Pictures of handwritten or printed pages, as opposed to photographs of people and places.
const scan=m=>!m.k&&!/^Tarum-(studio|outdoors|portrait|Annie-portrait)|olaf-photo|^farm$|stone|^(fjord|bergen|oulu|viborg)$|Munthe|Daae/i.test(m.n)
// Many record scans have a purely visual description, so their caption makes the better label.
const label=m=>/^(Handwritten|Norwegian|Danish|Brown|Page of|Five|Two hand|A handwritten|Gray|Flat|Black)/.test(m.t)&&m.c?(m.c.length>120?m.c.slice(0,m.c.lastIndexOf(' ',118)).replace(/[,;:]$/,'')+'…':m.c):m.t
const pics=(a,all=a)=>h('div.pics.just',a.map(m=>h('button',{type:'button',style:m.w?`--r:${Math.max(.6,Math.min(2.6,m.w/m.h)).toFixed(3)}`:null,onclick:()=>photo(m,all)},h('img',{src:thumb(m),alt:m.t,loading:'lazy'}),h('span',label(m),m.lim&&h('small.soft',m.lim)))))
// Pan and zoom for the tree and the atlas. cam: x,y = offset, k = scale.
function camera(el,cam,draw,{min=.2,max=2.5}={}){
 const pts=new Map;let moved=0,dist=0
 const zoom=(f,cx,cy)=>{const top=typeof max==='function'?Math.max(cam.k,max(cx,cy)):max,k=Math.max(min,Math.min(top,cam.k*f)),q=k/cam.k;if(f>1.001&&k<=cam.k*1.0005)el.dispatchEvent(new Event('limit'));cam.x=cx-(cx-cam.x)*q;cam.y=cy-(cy-cam.y)*q;cam.k=k;draw()}
 const at=e=>{const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 el.addEventListener('pointerdown',e=>{if(!pts.size)moved=0;if(e.button||e.target.closest('.zoom,.float,.mini-map'))return;el.dispatchEvent(new Event('grab'));pts.set(e.pointerId,at(e));moved=0;dist=0})
 el.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const n=at(e);pts.set(e.pointerId,n)
  if(pts.size===1){cam.x+=n[0]-o[0];cam.y+=n[1]-o[1];moved+=Math.abs(n[0]-o[0])+Math.abs(n[1]-o[1]);if(moved>5&&!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);draw()}
  else{const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(dist)zoom(d/dist,(a[0]+b[0])/2,(a[1]+b[1])/2);dist=d;moved=9}})
 const up=e=>{pts.delete(e.pointerId);dist=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up)
 el.addEventListener('click',e=>{if(moved>5){e.stopPropagation();e.preventDefault();moved=0}},true)
 el.addEventListener('wheel',e=>{if(e.target.closest('.float'))return;e.preventDefault();el.dispatchEvent(new Event('grab'));zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.004),...at(e))},{passive:false})
 return {zoom:(f,cx=el.clientWidth/2,cy=el.clientHeight/2)=>zoom(f,cx,cy)}
}
const phone=()=>innerWidth<=700
// On a phone these controls wait behind one button; on a wider screen they stay in the row. set() counts the choices that differ from the start.
const folded=(set,...kids)=>{const name=typeof kids[0]==='string'?kids.shift():'Filters';const box=h('div.fold',...kids),b=h('button.btn.foldbtn',{type:'button','aria-expanded':'false',onclick:()=>{const o=box.classList.toggle('open');b.setAttribute('aria-expanded',o)}}),say=()=>{const n=set();b.replaceChildren(name,n?h('i.num',String(n)):'');b.classList.toggle('set',n>0)};for(const t of ['click','change'])box.addEventListener(t,()=>setTimeout(say));say();return [b,box]}
document.addEventListener('pointerdown',e=>{for(const x of document.querySelectorAll('.bar1 .fold.open'))if(!e.target.closest('.bar1')){x.classList.remove('open');x.previousElementSibling.setAttribute('aria-expanded','false')}})
const zoomer=(c,fit)=>h('div.zoom',h('button',{type:'button','aria-label':'Zoom in',onclick:()=>c.zoom(1.4)},'+'),h('button',{type:'button','aria-label':'Zoom out',onclick:()=>c.zoom(1/1.4)},'−'),h('button',{type:'button',onclick:fit},'Fit'))
// Old spellings vary: aa/å, oe/ø, ae/æ, w/v, ck/k and doubled letters count as the same.
const fold=s=>s.replace(/aa/g,'a').replace(/oe/g,'o').replace(/ae/g,'a').replace(/w/g,'v').replace(/ck/g,'k').replace(/th/g,'t').replace(/ph/g,'f').replace(/([a-z])\1/g,'$1')
// The number of single-letter changes between two words, giving up past max.
function apart(a,b,max){if(Math.abs(a.length-b.length)>max)return 9;let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(r[j]+1,n[j-1]+1,r[j-1]+(a[i-1]!==b[j-1]));if(Math.min(...n)>max)return 9;r=n}return r[b.length]}
// A theme color as a plain value a canvas can use.
const tones={};function tone(n){const k=n+(document.documentElement.dataset.theme||'')+matchMedia('(prefers-color-scheme:dark)').matches;if(!tones[k]){const e=h('i',{style:`display:none;color:var(${n})`});document.body.append(e);tones[k]=getComputedStyle(e).color;e.remove()}return tones[k]}
// Glide a camera to a new position.
const calm=matchMedia('(prefers-reduced-motion:reduce)')
function glide(el,cam,to,draw,ms=520){let on=true;const from={...cam},t0=performance.now(),stop=()=>{on=false};el.addEventListener('grab',stop,{once:true});if(calm.matches||!isFinite(cam.k)){Object.assign(cam,to);return draw()}
 // Follow the point at the middle of the view so zooming and panning feel like one movement.
 const w=el.clientWidth/2,hh=el.clientHeight/2,a=[(w-from.x)/from.k,(hh-from.y)/from.k],b=[(w-to.x)/to.k,(hh-to.y)/to.k]
 const step=()=>{if(!on||!el.isConnected)return;const t=Math.min(1,(performance.now()-t0)/ms),q=t<.5?4*t*t*t:1-Math.pow(2-2*t,3)/2,k=from.k*Math.pow(to.k/from.k,q),r=Math.abs(to.k/from.k-1)<.001?q:(1/k-1/from.k)/(1/to.k-1/from.k),cx=a[0]+(b[0]-a[0])*r,cy=a[1]+(b[1]-a[1])*r;cam.k=k;cam.x=w-cx*k;cam.y=hh-cy*k;if(t===1)Object.assign(cam,to);draw();if(t<1)requestAnimationFrame(step)};step()}
// One small floating label for charts.
const tip=(e,...kids)=>{const t=$('#tip');if(!e){t.hidden=true;return}t.replaceChildren(...kids);t.style.left=t.style.top='0px';t.hidden=false;const w=t.offsetWidth,hh=t.offsetHeight;t.style.left=Math.max(8,Math.min(innerWidth-w-8,e.clientX+16))+'px';t.style.top=(e.clientY+hh+24>innerHeight?e.clientY-hh-14:e.clientY+18)+'px'}
// Best line of descent back to Scott.
function route(i){const way=[i],on=onWay(i);let at=i;while(at!==364&&way.length<40){const c=down[at].filter(([k,g])=>on(k)&&P[k].g!=null&&Math.max(g,P[k].b)<=P[at].b).sort((a,b)=>P[a[0]].g-P[b[0]].g)[0];if(!c||way.includes(c[0]))break;way.push(at=c[0])}return at===364?way:null}
// Cousins married, so some ancestors are reached by more than one line. Lists every settled line back to Scott.
const ways=(()=>{let m=new Map,at=null;return i=>{if(at!==VIEW){at=VIEW;m=new Map}const on=onWay(i);if(i===364)return[[364]];if(m.has(i))return m.get(i);m.set(i,[]);const out=[];for(const [k,g] of down[i])if(on(k)&&g<2&&P[k].g!=null)for(const w of ways(k))if(out.length<40&&!w.includes(i))out.push([i,...w]);m.set(i,out);return out}})()
const waysBox=i=>{const a=ways(i);return a.length>1?h('details',h('summary',`${a.length>=40?'At least 40':a.length} lines lead back to Scott`),h('div',h('p.soft.small',{style:'margin-bottom:8px'},'Relatives married each other along the way, so the same ancestor appears more than once in the tree.'),h('ol.ways',a.slice(0,8).map(w=>h('li.small',w.slice(1,-1).map((k,n)=>[n?', ':'',h('a',{href:'#person-'+k},P[k].n.split(' ').slice(0,2).join(' '))])))),a.length>8&&h('p.soft.small',`And ${a.length-8} more.`))):''}
// The summary shown beside the tree, the fan and the lives chart.
async function drawer(box,i,extra){
 const p=P[i],d=p.x?{}:await detail(i),way=p.g>0?route(i):null
 box.replaceChildren(h('button.close.x',{type:'button','aria-label':'Close',onclick:()=>{box.hidden=true;box.dispatchEvent(new Event('shut'))}},'×'),
  h('div.dhead',{style:color(p)},face(p,'.big'),h('div',h('h2',p.n),h('p',dates(p)||(p.x&&i!==364?'Living':'')),h('p.soft',about(p)),vmark(i,undefined,1)&&h('p.vline',vmark(i,undefined,1)))),
  h('div.dbody',h('div.row',h('a.btn.solid',{href:'#person-'+i},'Full profile'),p.t?h('a.btn',{href:'#story-'+i},'Life story'):p.s?h('a.btn',{href:'#life-'+i},'Follow this life'):p.j!=null&&h('a.btn',{href:'#atlas-'+p.j},'On the map'),...(extra||[])),
  d.life?h('p.dlife',openingOf(d.life)[0]):'',
  h('ul.facts',[['Born',d.born],['Baptized',!d.born&&d.baptized],['Died',d.died],['Work',d.work]].filter(x=>x[1]).map(x=>h('li',h('span',x[0]),h('b',x[1].length>150?x[1].slice(0,147)+'…':x[1])))),
  p.x&&i!==364?h('p.soft','Details of living people are left out.'):'',
  p.b>0?h('p.small',rate(p.b),h('span.soft',' is the weakest rating between here and Scott.')):'',
  p.u.length?h('div',h('h3','Parents'),plist(p.u.map(([a,g])=>plink(a,'',g)))):h('p.soft','No parents found yet.'),
  d.rec?h('div.recslot'):'',waysBox(i),
  way&&way.length>2?h('div',h('h3','Line to Scott'),h('ol.way',way.slice(1,-1).map(k=>h('li',{style:color(P[k])},h('a',{href:'#person-'+k},P[k].n),h('small',dates(P[k])))),h('li',{style:color(P[364])},'Scott'))):''))
 if(d.rec)load('records').then(R=>{const s=box.querySelector('.recslot');s?.append(h('h3','In the records'),recCard(R[d.rec[0]],i),d.rec.length>1?h('p.small',{style:'margin-top:10px'},h('a',{href:'#person-'+i},`${d.rec.length-1} more on the full profile`)):'')})
 box.hidden=false;box.scrollTop=0
}
// Search box
function search(q,n=12){const w=norm(q).split(/\s+/).filter(Boolean);if(!w.length)return[]
 const id=/^#?\d+$/.test(q.trim())&&P[+q.trim().replace('#','')]
 const hit=P.filter(p=>p.m==null&&inV(p.i)&&w.every(x=>p.key.includes(x))).sort((a,b)=>(w.every(x=>norm(b.n).includes(x))-w.every(x=>norm(a.n).includes(x)))||(a.g??99)-(b.g??99))
 if(hit.length||id)return (id?[id,...hit.filter(x=>x!==id)]:hit).slice(0,n)
 // Nobody matches as typed, so look for the nearest spellings.
 const f=w.map(fold),near=[];for(const p of P){if(p.m!=null||!inV(p.i))continue;p.words??=fold(norm(p.n+' '+(p.f||''))).split(/[^a-z0-9]+/).filter(Boolean);let sum=0;for(const x of f){const max=/\d/.test(x)||x.length<4?0:x.length<8?1:2,d=Math.min(9,...p.words.map(y=>y.startsWith(x)?0:apart(x,y,max)));sum+=d;if(d>max){sum=99;break}}if(sum<99)near.push([sum,p])}
 near.sort((a,b)=>a[0]-b[0]||(a[1].g??99)-(b[1].g??99));const out=near.map(x=>x[1]).slice(0,n);out.near=out.length>0;return out}
// The one goal for every line: generation 23, with Scott’s parents as generation 1.
// People whose own origins are accepted as unknown for now, so their missing forebears don't hold a generation open.
// Scott, 1 Jan 2027, about Mabel Hanson's father. A row in people.json can carry unk:true for the same effect.
const UNKNOWN_OK=new Set([2760]),unknownOk=i=>UNKNOWN_OK.has(i)||!!P[i].unk
const GOAL=23
// The search box itself is in find.js.
// On small screens the header is one row: a search button and a menu with every page.
{const top=$('.top'),m=$('#menubtn'),s=$('#findbtn'),set=(k,on)=>{top.classList.toggle(k,on);(k==='menu'?m:s).setAttribute('aria-expanded',on)}
 m.addEventListener('click',()=>{set('search',false);set('menu',!top.classList.contains('menu'))})
 s.addEventListener('click',()=>{set('menu',false);const on=!top.classList.contains('search');set('search',on);if(on)$('#find').focus()})
 document.addEventListener('click',e=>{if(!e.target.closest('.top')||e.target.closest('.top nav a,#found a'))for(const k of ['menu','search'])set(k,false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const k of ['menu','search'])if(top.classList.contains(k)){set(k,false);(k==='menu'?m:s).focus()}})}
// The website can send a link to family through the phone's own share sheet, or copy it. what() gives the title and the page. Not shown in the private copies.
const LIVE1=()=>!!$('meta[name=map][content=live]')
const sendIt=(what,cls='btn.glass',name='Send this')=>LIVE1()&&(navigator.share||navigator.clipboard)?h('button.'+cls,{type:'button',onclick:async e=>{const b=e.currentTarget,{title,hash}=what(),url=location.origin+location.pathname+viewQuery(1)+'#'+hash;try{if(navigator.share)await navigator.share({title,url});else{await navigator.clipboard.writeText(url);b.textContent='Link copied';setTimeout(()=>{b.textContent=name},2500)}}catch{}}},name):''
// Routing: #page or #page-id
const routes={};let turn=0,leave=null
// Each step inside the site gets a number, so the Back button knows whether there is a page to go back to, and a page you return to opens where you left it.
const past={at:0,top:0,y:[]}
const stepIn=()=>{let n=null;try{n=history.state?.n??null}catch{}const back=n!=null&&n!==past.at;if(n==null){n=past.top?past.at+1:0;past.y.length=n;try{history.replaceState({n},'')}catch{}}past.at=n;past.top=Math.max(past.top,n,1);return back?past.y[n]||0:0}
addEventListener('scroll',()=>{if(!past.busy)past.y[past.at]=scrollY},{passive:true})
$('#backbtn').addEventListener('click',()=>{if(past.at>0)history.back();else location.hash='home'})
// Pages that belong to one person or thing: on a phone they show no row of sibling pages.
const DEEP=/^(person|story|record|trip|life|walk|tree|root|fan|lives|atlas|tour|search|tale|follow|longest|parishes|visit)$/
async function go(){
 const m=(location.hash.slice(1)||'home').match(/^([a-z]+)(?:-(.+))?$/)||[0,'home'],page=routes[m[1]]?m[1]:'home',my=++turn
 past.busy=1;const y0=stepIn();keepUrl();leave?.();leave=null;tip()
 for(const a of document.querySelectorAll('.top nav a')){const on=a.dataset.on.split(' ');on.includes(page)||on.includes(page+'-'+m[2])?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
 // The pages of the open group sit in a slim row under the header.
 {const sub=$('.top nav .grp>.g[aria-current]')?.nextElementSibling,strip=$('#strip');strip.hidden=!sub;strip.classList.toggle('deep',DEEP.test(page));strip.replaceChildren(...sub?[...sub.children].filter(x=>!x.hidden).map(x=>x.cloneNode(true)):[]);const c=strip.querySelector('[aria-current]');strip.scrollLeft=c&&!strip.hidden?c.offsetLeft-strip.clientWidth/2+c.offsetWidth/2:0}
 $('#backbtn').hidden=page==='home';{const g=$('.top nav .g[aria-current]'),n=g?[...document.querySelectorAll('.top nav .g')].indexOf(g):-1;[...$('#tabs').children].forEach((a,k)=>k===n?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}
 try{const v=await routes[page](m[2]);if(my!==turn)return
  document.body.classList.toggle('full',!!v.full);document.body.dataset.page=page;main.replaceChildren(...[/^(person|story|tree|root|fan|walk|depth|life)$/.test(page)&&m[2]&&outside(+m[2]),v.view].flat().filter(Boolean));document.title=[main.querySelector('h1')?.textContent,'Madsen Tree and Atlas'].filter((x,i)=>x&&!(page==='home'&&!i)).join(' · ');scrollTo(0,y0);past.busy=0;leave=v.leave;v.ready?.();if(y0)requestAnimationFrame(()=>scrollTo(0,y0))}
 catch(e){past.busy=0;if(my===turn)main.replaceChildren(h('div.band',h('h1','This page did not load'),h('p.lede',String(e.message||e)),h('p',h('button.btn',{type:'button',onclick:go},'Try again'))))}
}
async function start(){
 P=await load('people');down=P.map(()=>[]);for(const p of P){p.key=norm(p.n+' '+(p.f||'')+' '+(p.d||''));for(const [a,g] of p.u)down[a].push([p.i,g])}
 // A person who still carries a generation number but is no longer reached from Scott by any parent link is wider family:
 // a parent link was taken away, and the person and the people behind them stay in the record.
 {const seen=new Set([364]);for(const i of seen)for(const [a] of P[i].u)seen.add(a);for(const p of P)if(p.g!=null&&!seen.has(p.i)){p.was=p.g;delete p.g;delete p.b}}
 makeViews();firstView();addEventListener('hashchange',go);addEventListener('popstate',()=>{if(location.search===viewQuery())return;keepUrl();let came=0;const on=()=>came=1;addEventListener('hashchange',on,{once:true});setTimeout(()=>{removeEventListener('hashchange',on);if(!came)go()})});go()
}
addEventListener('load',()=>start().catch(e=>main.replaceChildren(h('div.band',h('h1','The record did not load'),h('p.lede',String(e.message||e)),h('p',h('button.btn',{type:'button',onclick:()=>location.reload()},'Try again'))))))

// One fact card, used on Learn and Home.
const FACTKIND={fun:'Fun',sad:'Sad',tie:'Ties it together'}
// Long pages on a phone keep the heading and the first lines of each section; a button opens the rest.
const narrow=matchMedia('(max-width:700px)'),tuck=(sec,label,keep)=>{if(!narrow.matches)return sec;const rest=[...sec.children].filter(e=>!keep(e));if(!rest.length)return sec;const box=h('div.tucked',rest),b=h('button.btn.tuckbtn',{type:'button','aria-expanded':'false',onclick:()=>sec.untuck(box.hidden)},label);box.hidden=true;sec.append(b,box);sec.untuck=(on=true)=>{box.hidden=!on;b.setAttribute('aria-expanded',on);b.textContent=on?'Close this part':label;if(on)dispatchEvent(new Event('resize'));else sec.scrollIntoView()};return sec}
// Facts as a row of cards to swipe on a phone. They start at a different card each day.
const deck=(list,box)=>{const n=h('span',{role:'status'}),day=Math.floor(Date.now()/864e5),k=list.length?(day*37)%list.length:0,a=narrow.matches?[...list.slice(k),...list.slice(0,k)]:list,at=()=>{const c=box.firstElementChild;return c?Math.min(a.length-1,Math.round(box.scrollLeft/(c.offsetWidth+12))):0},say=()=>n.textContent=`${at()+1} of ${a.length}`,to=i=>box.scrollTo({left:i*(box.firstElementChild.offsetWidth+12),behavior:calm.matches?'auto':'smooth'})
 box.replaceChildren(...a.map(factCard));box.scrollLeft=0;box.onscroll=say;n.textContent='1 of '+a.length
 return h('div.deckbar',n,h('button.btn',{type:'button',onclick:()=>{let i=at();while(a.length>1&&i===at())i=Math.floor(Math.random()*a.length);to(i)}},'Surprise me'),h('button.btn.solid',{type:'button',onclick:()=>to((at()+1)%a.length)},'Next'))}
const factCard=x=>h('article.fact.'+x.k,h('p.fk',FACTKIND[x.k]),h('h3',x.t),h('p',x.b),h('div.ff',(x.who||[]).map(i=>h('a.who1',{href:'#person-'+i,style:color(P[i])},P[i].n)),x.stop&&h('a',{href:'#tour-'+x.stop},'See the place'),x.rec&&!x.src?.length?h('span.soft','From your own records'):x.src.map(([t,u])=>h('a.soft',{href:u,target:'_blank',rel:'noopener'},'Source: '+t))))

;
// whose.js
// Whose tree: everyone, one parent's side, or one grandparent's line. Scott, 1 Jan 2027: "if you picked madsen, it starts at howard
// and only shows information related to this tree. otherwise brian is brians only and deb is debs only. scott is base everyone".
// Relatives of a line show with it, and someone on two lines shows in both. Life stories, picture stories and the tour always show.
const PAIR=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1)
let VIEW={k:'scott',all:true,root:364,lines:[0,1,2,3],A:new Set},VIEWS=[],LS=[],LG=[]
// Is this person part of the tree that is chosen? Is this person on line l (a relative counts, and so does a second line)?
const inV=i=>VIEW.all||VIEW.set.has(i),anyV=a=>VIEW.all||(a||[]).some(inV),inL=(i,l)=>l<0||LS[l].has(i)
// Everyone reached from a person by parent links, with the generation counted from Scott and the weakest link of the best way there.
function climb(root){const out=new Map([[root,[P[root].g||0,0]]]),walk=t=>{const d=new Map([[root,P[root].g||0]]);for(const [c,n] of d)for(const [a,g] of P[c].u)if(g<=t&&!d.has(a))d.set(a,n+1);return d},by=[0,1,2,3,4].map(walk)
 by.forEach((d,t)=>{for(const [i,n] of d)if(!out.has(i))out.set(i,[t?n:by[1].get(i)??n,t])});return out}
function makeViews(){
 const G=new Set([364]);for(const i of G)for(const [a] of P[i].u)G.add(a)
 // An ancestor whose row has no generation or rating yet takes them from the links themselves, so every view can place and count them.
 {const C=climb(364);for(const i of G){const [g,b]=C.get(i);if(P[i].g==null)P[i].g=g;if(P[i].b==null)P[i].b=b}}
 // Brothers, sisters, husbands, wives and their families, as far as the record follows them without touching another ancestor.
 const kinOf=A=>{const s=new Set(A);for(const c of s){for(const [k] of down[c])if(!G.has(k))s.add(k);if(!G.has(c))for(const [a] of P[c].u)if(!G.has(a))s.add(a)}return s}
 const folks=P[364].u.map(x=>x[0]),roots=[];for(const f of folks)for(const [r] of P[f].u)roots[P[r].l]=r
 for(let l=0;l<4;l++){LG[l]=climb(roots[l]);LS[l]=kinOf(LG[l].keys());for(const p of P)if(p.l===l&&!G.has(p.i))LS[l].add(p.i)}
 for(const p of P)p.own=[p.g,p.b,p.l]
 VIEWS=[{...VIEW,A:G,t:'Everyone',s:'Everyone',b:'All four families, starting at Scott'},
  ...folks.map(f=>{const lines=P[f].u.map(([r])=>P[r].l),n=firstName(f);return {k:n.toLowerCase(),root:f,lines,t:n+'’s side',s:n,b:PAIR(lines.map(l=>LINE[l])),grades:climb(f),set:new Set([f,...lines.flatMap(l=>[...LS[l]])])}}),
  ...roots.map((r,l)=>({k:LINE[l].toLowerCase(),root:r,lines:[l],one:l,t:LINE[l]+' line',s:LINE[l],b:'Starting at '+firstName(r),grades:LG[l],set:LS[l]}))]
 for(const v of VIEWS){v.grades&&(v.A=new Set(v.grades.keys()));v.up=new Set([v.root]);for(const i of v.up)for(const [k] of down[i])if(G.has(k))v.up.add(k);v.n=v.all?P.filter(p=>p.g>0&&p.b<2).length:[...v.grades].filter(([i,x])=>x[1]<2&&(v.one!=null||i!==v.root)).length}
 VIEW=VIEWS[0]}
// An ancestor of the chosen tree. Howard counts on his own line; Brian does not count among his own ancestors.
const counted=i=>VIEW.A.has(i)&&(VIEW.one!=null||i!==VIEW.root)
// The step from a person to a child stays inside the chosen tree, and then goes down to Scott.
const onWay=i=>{const V=VIEW.A.has(i)?VIEW:VIEWS[0];return k=>V.all||V.A.has(k)||V.up.has(k)}
// The part of a line of descent that starts at the top of the chosen tree.
const cutWay=w=>{const n=w?.indexOf(VIEW.root)??-1;return n<0?null:w.slice(0,n+1)}
const WHOSE={get:()=>{try{return localStorage.getItem('whose')}catch{return null}},set:k=>{try{k==='scott'?localStorage.removeItem('whose'):localStorage.setItem('whose',k)}catch{}}}
function useView(k){const v=VIEWS.find(x=>x.k===k)||VIEWS[0];VIEW=v
 for(const p of P)[p.g,p.b,p.l]=p.own
 if(!v.all){for(const [i,[g,b]] of v.grades){P[i].g=g;P[i].b=b}if(v.one!=null)for(const i of v.set)P[i].l=v.one}
 const b=$('#whosebtn');b.hidden=false;b.lastChild.textContent=v.all?'Everyone':v.t;b.classList.toggle('set',!v.all);b.style.cssText=v.one!=null?`--c:var(--f${v.one})`:'';b.setAttribute('aria-label',`Whose tree: ${v.t}. Change it`)
 for(const a of document.querySelectorAll('.top nav a[href^="#line-"]'))a.hidden=!v.lines.includes(LINE.findIndex(n=>'#line-'+n.toLowerCase()===a.getAttribute('href')))}
// The choice travels in the address (?for=madsen), so a link sent to family opens the same tree.
// A sent link always says whose tree it is, Everyone too. In the reader's own address bar Everyone is named only when this device
// remembers another choice, so that a reload stays on the tree the link opened.
const viewQuery=sent=>VIEW.all&&!sent&&!WHOSE.get()?'':'?for='+(VIEW.all?'everyone':VIEW.k)
const keepUrl=()=>{if(location.search!==viewQuery())try{history.replaceState(history.state,'',location.pathname+viewQuery()+location.hash)}catch{}}
function firstView(){let q=null;try{q=new URLSearchParams(location.search).get('for')}catch{}useView(q==='everyone'?'scott':VIEWS.some(v=>v.k===q)?q:WHOSE.get())}
function pickView(k){WHOSE.set(k);useView(k);const m=location.hash.match(/^#([a-z]+)(?:-(.+))?$/)||[],to=m[1]==='line'?VIEW.one!=null?'line-'+VIEW.s.toLowerCase():'families':/^(tree|root|fan|depth|walk|thread)$/.test(m[1])&&m[2]&&!VIEW.A.has(parseInt(m[2].split('-').pop()))?(m[1]==='root'?'tree':m[1]):null
 if(to)try{history.replaceState(history.state,'',location.pathname+viewQuery()+'#'+to)}catch{}
 past.y[past.at]=0;go()}
function whoseSheet(){const d=$('#whose')||document.body.appendChild(h('dialog',{id:'whose','aria-labelledby':'whoseh',onclick:e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}))
 const row=v=>h('button.wrow',{type:'button','aria-pressed':String(v===VIEW),style:v.one!=null?`--c:var(--f${v.one})`:'',onclick:()=>{d.close();pickView(v.k)}},h('i',{'aria-hidden':'true'},v.lines.map(l=>h('u',{style:`background:var(--f${l})`}))),h('span',h('b',v.t),h('small',v.b)),h('span.wn',v.n.toLocaleString()+' ancestors'))
 setKids(d,h('div.whead1',h('h2',{id:'whoseh'},'Choose a family'),h('button.x',{type:'button','aria-label':'Close',onclick:()=>d.close()},'×')),h('p.soft','The tree, map, photos and dates follow your choice. Stories and the tour always show everyone.'),
  VIEWS.slice(0,1).map(row),h('h3','One side'),h('div.wpair',VIEWS.slice(1,3).map(row)),h('h3','One family'),h('div.wpair',VIEWS.slice(3).map(row)))
 d.showModal()}
$('#whosebtn').addEventListener('click',whoseSheet)
// The family buttons of a page: only the families of the chosen tree, and none at all when there is just one.
const lineOpts=all=>VIEW.lines.length<2?[]:[[-1,all],...VIEW.lines.map(n=>[n,LINE[n],`var(--l${n})`])]
// A profile reached from a story or a link can sit outside the chosen tree. It opens all the same, and says so.
const outside=i=>VIEW.all||!P[i]||inV(P[i].m??i)||P[i].i===364||VIEW.up.has(i)?'':h('p.outv',{role:'note'},h('span',`${P[P[i].m??i].n} is not part of the ${VIEW.one!=null?VIEW.s+' line':VIEW.s+'’s side'}.`),h('button.btn',{type:'button',onclick:()=>pickView('scott')},'Show everyone'))
// Map data with only the people, families and marks of the chosen tree. Places keep their numbers.
function placesOf(d){d=livePlaces(d);if(VIEW.all)return d;const c=d.forView??={};return c[VIEW.k]??={...d,places:d.places.map(p=>{
 const who=p.who.filter(x=>x[0]!=null&&inV(x[0]));if(!who.length)return {...p,who,l:[],ks:'',k:'',m:{},off:true}
 const ks=[...(p.ks||'')].filter(k=>who.some(x=>x[4]?.includes(k))).join(''),m={}
 for(const [k,a] of Object.entries(p.m||{})){const b=k==='y'?a.map(x=>({...x,at:x.at.filter(y=>inV(y[0]))})).filter(x=>x.at.length):k==='n'?a.filter(x=>inV(x.i)):k==='l'?a.map(x=>{if(x.b||x.t)return x.l.every(n=>VIEW.lines.includes(n))?x:null;const k=x.l.map((n,i)=>VIEW.lines.includes(n)?i:-1).filter(i=>i>=0);return k.length>1?{...x,l:k.map(i=>x.l[i]),n:k.map(i=>x.n[i]),pos:k.map(i=>x.pos[i])}:null}).filter(Boolean):k==='e'||k==='m'?a.filter(x=>!x.who||anyV(x.who)):a;if(b.length)m[k]=b}
 return {...p,who,ks,k:ks.includes(p.k)?p.k:ks[0]||'o',m,poss:isPoss(who,p.g),l:(l=>l.length?l:VIEW.lines)(VIEW.lines.map(l=>[l,who.filter(x=>LS[l].has(x[0])).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]))}})}}

;
// words.js
// Old words in plain English. The page shows the English word; a tap shows the word the record uses and what it meant.
// Each row: forms, English, language, meaning, and a mark. k: an English or measuring word that stays as it is and only gets its meaning. n: also a surname, so only its lower-case form counts. l: stays lower case after a name (Viborg county).
const WORDS=[
 ['husmann|husmand','cottager','Norwegian and Danish','A man who lived in a small house on someone else’s farm. He had little or no land and paid with his work.'],
 ['husmann med jord|husmand med jord','cottager with land','Norwegian and Danish','A man with a rented house and a small plot on someone else’s farm. He paid with his work.'],
 ['husmænd|husmenn','cottagers','Norwegian and Danish','Men who lived in small houses on someone else’s farm and paid with their work.'],
 ['gaardmand|gårdmand|gaardmann|gårdmann','farmer','Danish and Norwegian','A man with a whole farm. He either owned it or leased it for life.'],
 ['bonde','farmer','Swedish, Danish and Norwegian','A farmer with his own holding.','n'],
 ['husbonde|husbond','farmer','Swedish','The man in charge of a farm and everyone living on it.'],
 ['selveier|selvejer','farm owner','Norwegian and Danish','A farmer who owned his land. Most farmers were tenants.'],
 ['leilending','tenant farmer','Norwegian','A farmer who leased his farm, often for life, from the Crown, the church or a landowner.'],
 ['forpakter','tenant','Norwegian and Danish','Someone who rented a farm for a set number of years.'],
 ['copyholder','tenant for life','an English term for the Danish “fæster”','A farmer who leased his farm for life. The estate kept the ownership.'],
 ['copyholders','tenants for life','an English term for the Danish “fæstere”','Farmers who leased their farms for life. The estate kept the ownership.'],
 ['nybyggare','new settler','Swedish','Someone who cleared a new farm in the wilderness. The Crown gave some years free of tax in return.'],
 ['backstugusittare','cottager without land','Swedish','Someone who lived in a hut on another person’s land.'],
 ['itsellinen','lodger without land','Finnish','A person without land who lived in someone else’s house and worked by the day.'],
 ['inderst','lodger','Norwegian and Danish','Someone who rented a room in another family’s house and worked for wages.'],
 ['boelsmand','smallholder','Danish','A man with a farm smaller than a full one.'],
 ['føderaadsmand|aftægtsmand','retired farmer','Danish','An old farmer who had handed over the farm. In return he got a room, food and fuel for life.'],
 ['aftægt','old-age support','Danish','A room, food and fuel for life, promised to the old couple by whoever took over the farm.'],
 ['cottar','cottager','Scottish English','The record’s translators used this word for a man in a small house on someone else’s farm.'],
 ['lensmann|lensmand','sheriff','Norwegian and Danish','The local law officer. He was usually a respected farmer.'],
 ['fogd','bailiff','Norwegian and Swedish','The king’s officer in a district. He collected the taxes.','n'],
 ['nämndeman','lay judge','Swedish','A trusted farmer who sat with the judge in the local court.'],
 ['sognefoged','parish bailiff','Danish','A farmer chosen to keep order in the parish.'],
 ['delefoged','estate officer','Danish','The man who collected rent and called in work for an estate.'],
 ['postbonde','post farmer','Norwegian','A farmer who had to carry the royal mail to the next farm on the route. He was spared some duties in return.'],
 ['skoleholder','teacher','Danish','The man who kept the village school, usually without formal training.'],
 ['skolelærer','schoolteacher','Danish','A village teacher.'],
 ['kirkesanger','church singer','Danish','The man who led the singing in church. The teacher often did it.'],
 ['smed','smith','Danish and Norwegian','A blacksmith.','n'],
 ['væver','weaver','Danish','Someone who wove cloth for a living.','n'],
 ['tømmermand','carpenter','Danish','A carpenter who built house frames.','n'],
 ['teglbrænder','brickmaker','Danish','A man who made and fired bricks.','n'],
 ['forlover','sponsor','Danish and Norwegian','A man who vouched that nothing stood in the way of a marriage.'],
 ['ungkarl','bachelor','Danish and Norwegian','An unmarried man.'],
 ['rippikirja','communion book','Finnish','The parish list of each household. The priest noted births, moves, reading and communion in it.'],
 ['henkikirja','poll tax roll','Finnish','The yearly list of everyone who had to pay tax for themselves.'],
 ['maakirja','land tax roll','Finnish','The Crown’s list of farms and the tax each one owed.'],
 ['syntyneet','births','Finnish','The church book of births and baptisms.'],['vihityt','marriages','Finnish','The church book of marriages.'],['kuolleet','deaths','Finnish','The church book of deaths and burials.'],
 ['bygdebok','local history book','Norwegian','A book on the farms of one district and the families who lived on them.'],['bygdebøker','local history books','Norwegian','Books on the farms of a district and the families who lived on them.'],
 ['ættebok','family history book','Norwegian','A book that follows the families of a district from father to child.'],
 ['klokkerbok','parish clerk’s book','Norwegian','The second copy of the church book, kept by the clerk.','l'],
 ['matrikel','land register','Danish','The state’s list of every farm and how much it could yield.','l'],
 ['manntall','census','Norwegian','A count of the people, sometimes only the men, taken for tax or war.'],
 ['skifteprotokol|skifteprotokoll|skifte','estate book','Danish and Norwegian','The court’s book of what people left when they died and who got it.','n'],
 ['fæsteprotokol','lease book','Danish','An estate’s book of who leased which farm.'],['fæste','lease','Danish','A lease for life.'],
 ['tugthus','prison','Danish','Literally “house of discipline”. Prisoners worked there, often at spinning and weaving.','l'],
 ['amt','county','Danish','A Danish county.','l'],['herred','district','Danish','An old court district made up of several parishes.','l'],['sogn','parish','Danish','A church district. In Norway, Sogn with a capital S is also the name of a region.','n'],['kylä','village','Finnish','A village.','n'],
 ['cottager','cottager','','Someone who lived in a small house on another person’s farm, with little or no land, and paid with work.','k'],['cottagers','cottagers','','People who lived in small houses on someone else’s farm and paid with work.','k'],
 ['crofter','crofter','','Someone with a small rented plot on a larger farm, paid for with days of work.','k'],
 ['patronymic','patronymic','','A last name made from the father’s first name. Jens’s son was Jensen and his daughter Jensdatter, so it changed with every generation.','k'],
 ['byname','byname','','An extra name people used to tell neighbors apart. It could come from a trade, a farm or a village.','k'],
 ['banns','banns','','The announcement of a coming wedding, read out in church three Sundays in a row.','k'],['provost','provost','','A priest in charge of several parishes.','k'],
 ['rigsdaler|riksdaler|daler','','','The main silver coin of Denmark, Norway and Sweden. In Denmark and Norway one rigsdaler was 6 marks or 96 skilling. “Daler” is the same word as “dollar”.','k'],['slettedaler','','','An older Danish unit of money, worth less than a rigsdaler.','k'],['skilling','','','A small coin. In Denmark and Norway 16 skilling made a mark and 96 made a rigsdaler. It is the same word as “shilling”.','k'],
 ['hartkorn','','','“Hard grain”. A measure of how much a farm could yield, used to set its tax. More hartkorn meant a bigger farm.','k'],['mantal','','','The tax size of a farm in Sweden and Finland. One mantal was a full farm, and many families held a half or a quarter.','k'],['lispund','','','An old weight of about 8 kilograms, or 18 pounds. In Norway it also measured the rent of a farm.','k'],
 // English words for old things, explained on a tap. Scott, 1 Jan 2027: "explain in plain concsise english - dont assume we know the terminology from the past".
 ['betrothal|betrothals|betrothed','','','A formal promise to marry, made before the pastor and witnesses some weeks before the wedding.','k'],
 ['probate|probates','','','The official list of what a dead person owned and owed, made so that it could be shared among the heirs.','k'],
 ['communion book|communion books|household book|household books','','','The pastor’s list of every household in a Finnish or Swedish parish, farm by farm. He noted births, deaths, moves, reading and who came to communion.','k'],
 ['poll tax|poll roll|poll rolls','','','A tax of the same sum on every adult. The rolls name each household that paid.','k'],
 ['land register|land registers','','','The Crown’s list of farms and what each one owed in tax.','k'],
 ['tithe list|tithe lists','','','A tithe was a tenth of the harvest, owed to the church and the Crown. The lists name the farmers who paid.','k'],
 ['muster roll|muster rolls','','','The army’s list of its soldiers, company by company, made when the men were counted.','k'],
 ['reserve soldier','','','A man signed up to take a soldier’s place if the soldier died or was discharged.','k'],
 ['emergency baptism|home baptism','','','A baptism at home by the midwife or a neighbor, because the baby was weak. The pastor confirmed it in church later.','k'],
 ['lodger|lodgers','','','Someone without land who lived in another family’s house and worked by the day.','k'],
 ['almsman|almswoman','','','A poor person kept by the parish.','k'],
 ['lay judge|lay judges','','','A trusted farmer who sat with the judge in the local court.','k'],
 ['godparents|godparent','','','The adults who stood by a child at baptism and promised to see to its upbringing. They were usually relatives and neighbors.','k'],
 ['epitaph','','','The words on a memorial in a church or on a gravestone.','k'],
 ['commandant','','','The officer in charge of a fortress.','k'],
 ['farmhand|farmhands','','','A hired worker who lived on the farm, usually taken on for a year at a time.','k'],
 ['tenant farmer|tenant farmers','','','A farmer who leased his farm, often for life, and did not own it.','k'],
 ['militia','','','Part-time soldiers chosen from the farms of a district. They trained a few days a year and were called up in war.','k'],
 // Illness words. Meanings checked 1 Jan 2027 against the Swedish Finn Historical Society's medical dictionary (June Pelo) and Hans Högman's list of old Swedish disease names.
 ['consumption','','','Tuberculosis, a slow infection of the lungs. The records say lungsot in Swedish and tæring or svindsot in Danish, all meaning a wasting away.','k'],
 ['nervous fever','','','Nervfeber in the record. A long, heavy fever with confusion. The old name most often meant typhoid fever.','k'],
 ['putrid fever','','','Rötfeber in the record. A name used for several severe fevers that spread from person to person. The word does not say which one.','k'],
 ['catarrhal fever','','','Flussfeber in the record. A fever with a cold, a cough or aching joints. It has no exact name today.','k'],
 ['acute fever','','','Hetsig feber in the record, “heated fever”. A sudden high fever. The word does not say which illness caused it.','k'],
 ['spotted fever','','','Fläckfeber in the record. A fever with a rash, bad headache and confusion. It usually meant typhus, which lice spread in crowded and hungry times.','k'],
 ['stabbing pain in the side|stabbing pain','','','Styng or håll och styng in the record. A sharp pain in the chest with fever. Today it would most likely be called pneumonia or pleurisy, an inflamed lining of the lungs.','k'],
 ['dropsy','','','Vattusot in the record, “water sickness”. Swelling from fluid in the body. It is a sign of another illness and not a disease of its own.','k'],
 ['dysentery','','','Rödsot in the record, “red sickness”. Severe, bloody diarrhea from an infection. It spread through bad water and in hungry years.','k'],
 ['apoplexy','','','A stroke. The record says slag, “a blow”: a sudden collapse from bleeding or a clot in the brain.','k'],
 ['colic','','','Severe pain in the belly. The word names the pain and not its cause.','k'],
 ['bailiff|bailiffs','','','The Crown’s official for a district. He collected the taxes and saw that the law was kept.','k'],
 ['burgher|burghers','','','A townsman with citizen’s rights. Only a burgher could trade or run a craft in the town.','k'],
 ['dragoon|dragoons','','','A soldier who rode a horse.','k'],
 ['rote','','','A group of farms in Sweden and Finland that together paid for one soldier and gave him a cottage.','k'],
 ['Forest Finns|Forest Finn','','','Finns who settled the forests between Sweden and Norway from about 1600. They burned the woods and sowed rye in the ashes.','k']]
{const by=new Map;for(const [f,e,l,m,k] of WORDS)for(const w of f.split('|'))by.set(w.toLowerCase(),{w,e:e||w,l,m,k:k||''})
const up=s=>s[0].toUpperCase()+s.slice(1),any='(?:'+[...by.keys()].sort((a,b)=>b.length-a.length).join('|')+')',L='A-Za-zÆØÅæøåÄÖäöÉéÜü',re=new RegExp(`(?<![${L}])${any}(?![${L}])`,'gi')
// "Farmer (bonde)" keeps only Farmer; "Husmand (cottager)" keeps only Cottager.
const tail=new RegExp(`([${L}]+) \\((?:gl\\. )?(${any})(?:(?: / | og | or )[a-zæøåäö]+)*\\)`,'gi'),gloss=new RegExp(`(?<![${L}])(${any})(?: / ${any})? \\(([a-z][a-z ]{3,28})\\)`,'gi')
const SKIP='h1,.orig,blockquote,q,input,textarea,select,option,svg,canvas,script,style,.wd,[data-raw],a[target=_blank],.back,.pl b,#found b,.rquote,.nw'
const quoted=t=>[...t.matchAll(/“[^”]*”|‘[^’]*’(?![a-z])|"[^"]*"|(?<![A-Za-zæøåäö])'[^']{2,160}?'(?![a-zæøåäö])|https?:\/\/\S+/g)].map(m=>[m.index,m.index+m[0].length])
let seen=new Set
// One piece of text becomes a list of plain strings and tappable words, or null when there is nothing to change.
const cut=(t,first)=>{const Q=quoted(t),inQ=i=>Q.some(q=>i>=q[0]&&i<q[1]),hits=[],free=(a,b)=>!inQ(a)&&!hits.some(x=>a<x.b&&b>x.a)
 for(const m of t.matchAll(gloss)){const o=by.get(m[1].toLowerCase());if(o.k!=='k'&&free(m.index,m.index+m[0].length)&&!by.has(m[2]))hits.push({a:m.index,b:m.index+m[0].length,o,raw:m[1],say:/^[A-ZÆØÅÄÖ]/.test(m[1])?up(m[2]):m[2]})}
 for(const m of t.matchAll(tail)){const o=by.get(m[2].toLowerCase());if(o.k!=='k'&&free(m.index,m.index+m[0].length))hits.push({a:m.index,b:m.index+m[0].length,o,raw:m[2],say:m[1]})}
 for(const m of t.matchAll(re)){const o=by.get(m[0].toLowerCase()),a=m.index,b=a+m[0].length,cap=m[0][0]!==m[0][0].toLowerCase(),pre=t.slice(Math.max(0,a-34),a),post=t.slice(b,b+30);if(!free(a,b))continue
  if(o.k==='n'&&cap||/-$/.test(pre)&&!/syntyneet|vihityt|kuolleet/i.test(m[0]))continue
  // Where the sentence is about the word itself, or explains it right away, the word stays.
  const about=/\b(?:words?|uses|calls it|called|named|means|says|reads(?: as)?|byname)\s(?:\S+ )?$/i.test(pre)&&o.k!=='k'||/^ means/.test(post)||o.k!=='l'&&/^, (?:an?|the) [a-z]/.test(post)||post.slice(0,8+o.e.length).toLowerCase().includes(o.e.toLowerCase())
  if(o.k==='k'||about){if(first(o.w))hits.push({a,b,o,raw:m[0],say:m[0]});continue}
  hits.push({a,b,o,raw:m[0],say:cap&&!/[a-zæøåäö0-9,] $/.test(pre)?up(o.e):o.e})}
 if(!hits.length)return null;hits.sort((x,y)=>x.a-y.a);const out=[];let i=0;for(const x of hits){let s=t.slice(i,x.a);const v=/^[aeiou]/i.test(x.say);if(x.say!==x.raw)s=s.replace(/\b([Aa])n? $/,(m,a)=>a+(v?'n ':' '));if(out.length&&s===' og ')s=' and ';out.push(s,x);i=x.b}out.push(t.slice(i));return out}
window.plainWords=(t,first=()=>false)=>{const a=cut(String(t),first);return a?a.map(x=>typeof x==='string'?x:x.say).join(''):t}
const box=h('div',{id:'word',hidden:true,role:'dialog','aria-label':'What the word means'});document.body.append(box);let from=null
const shut=()=>{if(!box.hidden){box.hidden=true;from?.setAttribute('aria-expanded','false')}}
const show=(e,x)=>{e.preventDefault();e.stopPropagation();const s=e.currentTarget;if(!box.hidden&&from===s)return shut();shut();from=s;s.setAttribute('aria-expanded','true');const same=x.say.toLowerCase()===x.raw.toLowerCase()
 box.replaceChildren(h('b',up(x.o.e||x.say)),same?'':h('p.wo','The record says ',h('i',x.raw),x.o.l?` (${x.o.l}).`:'.'),h('p',x.o.m),h('a',{href:'#learn-oldwords',onclick:shut},'All the old words'));box.hidden=false
 const r=s.getBoundingClientRect(),w=box.offsetWidth,hh=box.offsetHeight,dlg=s.closest('dialog');(dlg||document.body).append(box);box.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px';box.style.top=(r.bottom+hh+14>innerHeight-(phone()?66:0)?Math.max(8,r.top-hh-9):r.bottom+9)+'px'}
addEventListener('click',e=>{if(!box.contains(e.target))shut()},true);addEventListener('keydown',e=>{if(e.key==='Escape')shut()});addEventListener('scroll',()=>shut(),{passive:true,capture:true});addEventListener('hashchange',()=>{shut();seen=new Set})
const go=n=>{const p=n.parentElement;if(!p||n.data.length<3||p.closest(SKIP))return;const inLink=p.closest('a,button,summary,label'),once=w=>inLink||p.closest('h2,h3')?false:!seen.has(w)&&!!seen.add(w),a=cut(n.data,once);if(!a)return
 n.replaceWith(...a.filter(x=>x!=='').map(x=>{if(typeof x==='string')return x;const same=x.say===x.raw;if(inLink)return h('span.wd.in',{title:same?null:'The record says '+x.raw},x.say);const s=h('span.wd',{role:'button',tabindex:0,'aria-expanded':'false',onclick:e=>show(e,x),onkeydown:e=>{if(e.key==='Enter'||e.key===' ')show(e,x)}},x.say);return s}))}
const walk=r=>{if(r.nodeType===3)return go(r);if(r.nodeType!==1||r.closest(SKIP))return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())a.push(w.currentNode);for(const n of a)go(n)}
const watch=new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.isConnected&&!n.parentElement?.closest('.wd'))walk(n)});for(const e of [document.getElementById('main'),document.getElementById('photocap')])if(e)watch.observe(e,{childList:true,subtree:true})
// The list for Learn: only words the record really uses, sorted by the English.
window.oldWords=()=>WORDS.filter(w=>w[4]!=='k').map(([f,e,l,m])=>({f:f.split('|'),e,l,m})).sort((a,b)=>a.e.localeCompare(b.e))
window.keptWords=()=>WORDS.filter(w=>w[4]==='k'&&w[0]!=='cottagers').map(([f,e,l,m])=>({f:f.split('|'),e:f.split('|')[0],m}))
}

;
// tree.js
// Ancestor tree and fan chart.
// Scott, 1 Jan 2027: "the FAN MUST contain probable ancestors too". Every ancestor with a link of any rating shows from the start; the box hides them again.
{let leads=true
const parents=i=>P[i].u.filter(([,g])=>leads||g<2)
const behind=(()=>{const m=new Map;return i=>{const k=i+(leads?'L':'');if(!m.has(k)){const s=new Set([i]);for(const c of s)for(const [a] of parents(c))s.add(a);m.set(k,s.size-1)}return m.get(k)}})()
const GEN=['','Parents','Grandparents','Great-grandparents'],genName=g=>GEN[g]??(g-2)+(['th','st','nd','rd'][(g-2)%100>10&&(g-2)%100<14?0:(g-2)%10]||'th')+' great-grandparents'
const headName=g=>VIEW.all?genName(g):'Scott’s '+genName(g).toLowerCase()
// One family on its own (Scott, 1 Jan 2027: "if i select lake - only lake shows"). The chart starts again at the first person of that
// family, so the line fills the space. This changes the chart only; the chooser at the top of the page changes the whole site.
const lineRoot=l=>VIEWS.find(v=>v.one===l)?.root,lineAt=i=>i===VIEW.root?-1:VIEW.lines.length>1?VIEW.lines.find(l=>lineRoot(l)===i)??-1:-1
const linePick=(kind,i)=>VIEW.lines.length>1&&h('div.lpick',{role:'group','aria-label':'Show one family'},[[-1,VIEW.lines.length>2?'All four':'Both'],...VIEW.lines.map(l=>[l,LINE[l]])].map(([l,n])=>h('a',{href:'#'+(l<0?kind:(kind==='tree'?'root-':'fan-')+lineRoot(l)),style:l<0?null:`--c:var(--l${l})`,'aria-current':lineAt(i)===l&&'true',title:l<0?'Show every family':`Show only the ${n} family`},n)))
const views=(on,i=VIEW.root)=>h('div.seg.views',[['walk','Walk','#walk'+(i===VIEW.root?'':'-'+i)],['tree','Tree',lineAt(i)<0?'#tree':'#root-'+i],['fan','Fan','#fan'+(i===VIEW.root?'':'-'+i)],['lives','Lifetimes','#lives']].map(([k,t,u])=>h('a',{href:u,'aria-current':on===k&&'page'},t)))
window.treeViews=views
const dash=['','8 6','2 6','2 6','1 5']
const key=()=>h('div.key',...RATING.slice(0,leads?5:2).map((t,g)=>{const s=h('span');s.innerHTML=`<svg width="30" height="8"><path d="M0 4H30" stroke="currentColor" stroke-width="2.4" stroke-dasharray="${dash[g]}"/></svg>`;s.append(t);return s}),h('span.kend',h('i.stop'),'Line stops here'),h('span.kend',h('i.stop.lead'),'Line stops here, but a possible parent is named'),h('span.kend',h('i.kfade'),'More behind this. Open the branch or raise the generations.'),vkey())
const toggle=redraw=>h('label.chip',{title:'Show or hide ancestors whose link is not proven yet'},h('input',{type:'checkbox',id:'leads',checked:leads,onchange:e=>{leads=e.target.checked;redraw()}}),'Possible ancestors')
// Card sizes: close generations get a full card, the rest a slim one.
// On a phone every card is narrow, so a person and their parents fit side by side.
let slim=false;const wide=g=>slim||g<4,CW=g=>slim?128:wide(g)?304:276,CH=g=>slim?92:wide(g)?76:44,X=g=>slim?g*154:g<4?g*378:4*378+(g-4)*344
const memo={open:null,depth:4}
routes.root=id=>routes.tree(id,true)
routes.tree=async(id,reroot)=>{
 slim=phone()
 let goal=P[+id]&&id!=null&&id!==''?+id:null,way=goal!=null&&!reroot&&P[goal].g!=null&&VIEW.A.has(goal)?cutWay(route(goal)):null
 const i=reroot&&goal!=null?goal:way||goal==null?VIEW.root:goal,top=i===VIEW.root,g0=top?P[i].g||0:0
 if(way&&way.some((c,n)=>n&&P[c].u.find(u=>u[0]===way[n-1])[1]>1))leads=true
 const target=way?[...way].reverse().join():null
 const world=h('div.world'),view=h('div.canvas.treebg'+(slim?'.pocket':'')),box=h('aside.panel',{hidden:true}),heads=h('div.heads'),mm=h('canvas.mini-map',{'aria-label':'Overview of the tree. Click to move.'}),cam={x:0,y:0,k:1}
 const open=new Map;let depth=innerWidth<700?2:memo.depth,sel=target,over=null,nodes=[],ties=[],byPath=new Map,bands=[],size={w:0,h:0},live=new Map
 if(way){const r=[...way].reverse();for(let n=1;n<r.length;n++)open.set(r.slice(0,n).join(),true)}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),under=h('div.bands');world.append(under,svg)
 const kids=top?[]:down[i].filter(([,g])=>leads||g<2),off=kids.length?250:0
 function layout(){
  nodes=[];ties=[];byPath=new Map;bands=[];let row=0
  const walk=(n,g,rt,path,trail)=>{
   const u=parents(n).filter(([a])=>!trail.includes(a)),isOpen=u.length>0&&(open.get(path)??g<depth),v={n,g,rt,path,u:u.length,o:isOpen,x:off+X(g),w:CW(g),h:CH(g)};nodes.push(v);byPath.set(path,v);const y0=row
   if(isOpen){const c=u.map(([a,r])=>walk(a,g+1,r,path+','+a,[...trail,a]));v.y=(c[0].y+c.at(-1).y)/2;for(const x of c)ties.push([v,x]);row+=[0,16,9,3][g]??3}else{v.y=row+CH(g)/2;row+=CH(g)+(wide(g)?14:5)}
   if(top&&g+g0===2)bands.push({l:P[n].l,y0:y0-5,y1:row-(isOpen?5:0)});return v}
  walk(i,0,0,String(i),[i]);size={w:Math.max(...nodes.map(v=>v.x+v.w))+60,h:row}
  under.replaceChildren(...bands.map(b=>h('div',{style:`left:${X(2-g0)-(slim?14:24)}px;top:${b.y0}px;width:${size.w-X(2-g0)+60}px;height:${b.y1-b.y0}px;--c:var(--l${b.l})`})));live.forEach(e=>e.remove());live.clear();lines=null}
 let lines=null
 const chain=()=>{const a=over??sel,s=new Set;if(a){const p=a.split(',');for(let n=1;n<=p.length;n++)s.add(p.slice(0,n).join())}return s}
 const card=v=>{const p=P[v.n],w=wide(v.g),e=h('div.card'+(w?'':'.slim')+(v.g?'':'.root'),{style:`left:${v.x}px;top:${v.y-v.h/2}px;width:${v.w}px;height:${v.h}px;${color(p)}`,'data-p':v.path},
   h('button.who',{type:'button',title:p.n+(v.rt?' ('+RATING[v.rt]+')':'')+(v.g&&verOf(v.n,v.rt)?' · '+VER[verOf(v.n,v.rt)][1]:''),onclick:()=>pick(v)},face(p),h('span',h('b',p.n),h('small',v.g?vmark(v.n,v.rt):null,[v.n===364?'Start of the tree':dates(p)||(p.x?'Living':''),w&&!slim&&p.h].filter(Boolean).join(', ')))),
   v.u?h('button.more'+(v.o?'':'.shut'),{type:'button','aria-label':(v.o?'Hide':'Show')+' parents of '+p.n,title:v.o?'Hide this branch':behind(v.n)+' ancestors behind '+p.n,onclick:()=>{const y=v.y*cam.k+cam.y;open.set(v.path,!v.o);const was=v.o;layout();const q=byPath.get(v.path);cam.y=y-q.y*cam.k;move();if(!was){const r=(q.x+q.w+300)*cam.k+cam.x;if(r>view.clientWidth-10)glide(view,cam,{...cam,x:cam.x-(r-view.clientWidth+30)},move,380)}}},v.o?'−':'+'+behind(v.n)):lineEnd(p)?lineLead(p)?h('button.stop.lead',{type:'button',title:'No parent known yet. Show the lead.','aria-label':'Show the lead beyond '+p.n,onclick:()=>{const c=view.closest('.stage').querySelector('#leads');open.set(v.path,true);if(!c.checked)c.click();else{layout();move()}}}):h('i.stop',{title:'This line ends here for now'}):null)
  e.addEventListener('mouseenter',()=>{over=v.path;mark()});e.addEventListener('mouseleave',()=>{over=null;mark()});return e}
 const mark=()=>{const s=chain();for(const [p,e] of live){e.classList.toggle('on',s.has(p));e.classList.toggle('sel',p===sel)}for(const e of svg.children)e.classList.toggle('on',s.has(e.dataset.p))}
 // Only the cards near the visible area are kept in the page, so the whole tree can stay open.
 function move(){
  world.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.k})`;view.classList.toggle('far',cam.k<.5)
  const m=300,x0=(-cam.x-m)/cam.k,x1=(view.clientWidth-cam.x+m)/cam.k,y0=(-cam.y-m)/cam.k,y1=(view.clientHeight-cam.y+m)/cam.k,see=v=>v.x<x1&&v.x+v.w>x0&&v.y-40<y1&&v.y+40>y0
  let changed=false;for(const v of nodes){const s=see(v),e=live.get(v.path);if(s&&!e){const c=card(v);live.set(v.path,c);world.append(c);changed=true}else if(!s&&e){e.remove();live.delete(v.path);changed=true}}
  if(!lines){lines=ties.map(([a,b])=>{const x1=a.x+a.w,x2=b.x,m=x2-(slim?8:24),r=Math.min(slim?8:12,Math.abs(b.y-a.y)),s=Math.sign(b.y-a.y);return {a,b,d:r<1?`M${x1} ${a.y}H${x2}`:`M${x1} ${a.y}H${m-r}Q${m} ${a.y} ${m} ${a.y+s*r}V${b.y-s*r}Q${m} ${b.y} ${m+r} ${b.y}H${x2}`}});changed=true}
  if(changed){svg.replaceChildren(...lines.filter(l=>l.b.x-120<x1&&l.b.x>x0&&Math.min(l.a.y,l.b.y)<y1&&Math.max(l.a.y,l.b.y)>y0).map(l=>{const e=document.createElementNS(ns,'path');e.setAttribute('d',l.d);e.dataset.p=l.b.path;e.style.cssText=color(P[l.b.n]);if(dash[l.b.rt])e.setAttribute('stroke-dasharray',dash[l.b.rt]);return e}));mark()}
  heads.replaceChildren(...[...Array(1+Math.max(...nodes.map(v=>v.g))).keys()].filter(g=>g&&top).map(g=>[g,(off+X(g))*cam.k+cam.x]).filter(([g,x])=>x>-150&&x<view.clientWidth&&(cam.k>.42||g%2)).map(([g,x])=>h('span',{style:`left:${x}px;max-width:${Math.max(120,(slim?146:290)*cam.k)}px`},headName(g+g0))))
  over_view()}
 const over_view=()=>{const w=mm.clientWidth,hh=mm.clientHeight,d=devicePixelRatio||1;if(!w)return;if(mm.width!==w*d){mm.width=w*d;mm.height=hh*d}const c=mm.getContext('2d'),kx=(w-12)/size.w,ky=(hh-12)/size.h,k=Math.min(kx,ky*3),y=Math.min(ky,k),ox=(w-size.w*k)/2,oy=(hh-size.h*y)/2;mm.t=[k,y,ox,oy];c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,hh);for(const v of nodes){c.fillStyle=tone('--m'+(P[v.n].l>=0&&v.g?P[v.n].l:4));c.fillRect(ox+v.x*k,oy+(v.y-v.h/2)*y,Math.max(2,v.w*k),Math.max(1,v.h*y*.7))}
  c.strokeStyle=tone('--mv');c.lineWidth=2;const a=Math.max(1,ox-cam.x/cam.k*k),b=Math.max(1,oy-cam.y/cam.k*y);c.strokeRect(a,b,Math.min(w-1,ox+(view.clientWidth-cam.x)/cam.k*k)-a,Math.min(hh-1,oy+(view.clientHeight-cam.y)/cam.k*y)-b)}
 const jump=e=>{const r=mm.getBoundingClientRect(),[k,y,ox,oy]=mm.t,wx=(e.clientX-r.left-ox)/k,wy=(e.clientY-r.top-oy)/y;cam.x=view.clientWidth/2-wx*cam.k;cam.y=view.clientHeight/2-wy*cam.k;move()}
 mm.addEventListener('pointerdown',e=>{jump(e);mm.setPointerCapture(e.pointerId);mm.onpointermove=jump});mm.addEventListener('pointerup',()=>{mm.onpointermove=null})
 const pick=async v=>{sel=v.path;mark();const w=view.clientWidth;await drawer(box,v.n,[v.n!==i&&P[v.n].u.length?h('a.btn',{href:'#root-'+v.n},'Start here'):null]);await new Promise(requestAnimationFrame)
  const W=view.clientWidth,phone=innerWidth<700,x=v.x*cam.k+cam.x,y=v.y*cam.k+cam.y,to={...cam};if(phone){to.x+=16-x;to.y+=view.clientHeight*.2-y}else{if(x+v.w*cam.k>W-30)to.x-=x+v.w*cam.k-W+60;if(x<20)to.x+=30-x;if(y<70)to.y+=90-y}glide(view,cam,to,move,350)}
 box.addEventListener('shut',()=>{sel=null;mark()})
 const fitCam=()=>{const w=view.clientWidth,hh=view.clientHeight,foot=slim?0:64,k=Math.min(.95,(w-40)/(size.w-20),(hh-56-foot)/size.h),K=Math.max(slim?Math.min(.95,(w-14)/(X(2)+CW(2)+40)):.56,k),fits=k>=K,r=byPath.get(String(i));return {k:K,x:fits?Math.max(20,(w-(size.w-20)*K)/2-(slim?0:50)):(slim?10:28)-(slim?off*K:0),y:fits?42+(hh-50-foot-size.h*K)/2:hh/2-r.y*K}}
 const fit=()=>glide(view,cam,fitCam(),move)
 const cm=camera(view,cam,move,{min:.12,max:2})
 const dsel=h('select',{id:'depth','aria-label':'Generations to open',onchange:e=>{depth=memo.depth=+e.target.value;open.clear();layout();Object.assign(cam,fitCam());move()}},[...upTo20(2).map(n=>[n,'Up to generation '+((P[i].g||0)+n)]),[99,'Every generation']].map(([v,t])=>h('option',{value:v,selected:v===depth},t)))
 const bar=h('div.float.bar1',h('h1',i===VIEW.root?'Family tree':lineAt(i)<0?'Ancestors of '+P[i].n:LINE[lineAt(i)]+' family tree'),views('tree',i),linePick('tree',i),...folded(()=>leads?0:1,dsel,toggle(()=>{layout();move();view.querySelector('.key').replaceWith(key())})),
  !top&&lineAt(i)<0&&h('a.btn',{href:'#tree'},'Back to '+firstName(VIEW.root)))
 layout();view.append(world,heads,zoomer(cm,fit),key(),mm)
 if(kids.length)world.append(...kids.map(([c],n)=>{const y=byPath.get(String(i)).y+(n-(kids.length-1)/2)*54;return h('div.card.slim',{style:`left:0;top:${y-23}px;width:206px;height:46px;${color(P[c])}`},h('a.who',{href:'#root-'+c},face(P[c]),h('span',h('b',P[c].n),h('small','Child'))))}))
 const ro=new ResizeObserver(()=>move())
 return {full:true,view:h('div.stage',bar,h('div.split',view,box)),leave:()=>ro.disconnect(),ready:()=>{ro.observe(view);Object.assign(cam,fitCam());move();const v=target&&byPath.get(target);if(v&&v.g){const k=Math.max(cam.k,.85);Object.assign(cam,{k,x:view.clientWidth*.42-(v.x+v.w/2)*k,y:view.clientHeight/2-v.y*k});move();pick(v)}}}
}
// Scott, 1 Jan 2027: pick any number of generations up to 20.
function upTo20(from){return Array.from({length:21-from},(x,n)=>n+from)}
routes.fan=async id=>{
 const i=id&&P[+id]?+id:VIEW.root,g0=i===VIEW.root?P[i].g||0:0,box=h('aside.panel',{hidden:true}),view=h('div.canvas.treebg'),cam={x:0,y:0,k:1},ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),gr=document.createElementNS(ns,'g'),fine=document.createElementNS(ns,'g');svg.setAttribute('class',phone()?'fan pk':'fan');svg.append(gr)
 const ALL=30,half=innerWidth>700,G0=P[i].g||0;let rings=half?ALL:4,mode='family',sel=null,anyWeak=false,capped=0,stops=[0,0],tall=8,box4=[0,0,0,0];const R0=58,D=g=>g<4?70:g<6?74:g<9?62:50,out=g=>{let r=R0;for(let n=1;n<=g;n++)r+=D(n);return r}
 // Names are sized for the screen, not for the drawing, so they never balloon. Every name in a ring has the same size (Scott, 1 Jan 2027:
 // "these look randomly sized"). The size comes from the ring: what fits in about seven blocks of ten, never more than the ring inside it.
 // A block too thin for that size stays empty until the fan is zoomed in, and a long name is cut short, never shrunk.
 const move=()=>{gr.setAttribute('transform',`translate(${cam.x} ${cam.y}) scale(${cam.k})`);if(!due)due=setTimeout(()=>{due=0;names()},drawn?70:0)}
 let blocks=[],ringArc=[],due=0,drawn=false;const WIDE=.57,names=()=>{drawn=true;const w=view.clientWidth,hh=view.clientHeight,k=cam.k,put=[],size=[];let left=900
  for(let g=1;g<ringArc.length;g++){const a=ringArc[g]||[],L=D(g)*k,top=Math.min(g<3?17:15,Math.max(9,L*.27));size[g]=Math.min(size[g-1]??99,Math.max(7.5,Math.min(top,(a[Math.floor(a.length*.3)]||0)*k/1.08)))}
  for(const b of blocks){const A=b.arc*k,x=b.x*k+cam.x,y=b.y*k+cam.y,L=(b.r1-b.r0)*k,far=Math.max(A,L)/2;if(x<-far||y<-far||x>w+far||y>hh+far)continue
   const p=P[b.n],first=b.w[0],last=b.w.length>1?b.w.at(-1):'',mk=(v=>v&&(v!=='paper'||!(p.g<3))?VER[v][0]:'')(verOf(b.n,b.rt)),when=dates(p),yr=[p.y,mk].filter(Boolean).join(' '),f=b.g?size[b.g]:22*Math.min(1.1,Math.max(.7,k))
   if(A<f*1.06)continue;if(!left--)break
   // Across the block where it is wider than it is tall, along it where it is not.
   const across=A>L*.95&&A>58,gap=Math.min(10,L*.1),W=(across?A*.94:L)-gap,H=(across?L:A)-(across?gap:0),R=(b.r0+b.r1)/2*k,sets=b.g?[[p.n,[when,mk].filter(Boolean).join(' '),p.h||''],[p.n,[when,mk].filter(Boolean).join(' ')],...(across?[[first,last,yr],[first,last]]:[[[first,last,yr].filter(Boolean).join(' ')],[p.n],[[first,last].filter(Boolean).join(' ')]]),[first]]:[[first]]
   let s=sets.map(x=>x.filter(Boolean)).find(x=>{const long=Math.max(...x.map(t=>t.length))*f*WIDE;return long<=W&&x.length*f*(x.length>1?1.22:1.06)<=H&&(!across||long*long/(8*R)+f*x.length*1.15<=L)})
   if(!s){const n=Math.floor(W/f/WIDE);if(n<3)continue;s=[first.slice(0,n-1)+'…']}
   const deg=b.m*180/Math.PI,turn=across?deg+(Math.sin(b.m)>0?-90:90):deg+(Math.cos(b.m)<-1e-6?180:0)
   s.forEach((t,j)=>{const e=document.createElementNS(ns,'text');e.setAttribute('transform',b.g?`translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) rotate(${turn.toFixed(2)}) translate(0 ${((j-(s.length-1)/2)*f*1.2/k).toFixed(2)})`:'');e.setAttribute('class',!b.g?'mid':j&&!(t===last)?'yr':'');e.dataset.g=b.g;e.style.fontSize=((j&&t!==last?f*.9:f)/k).toFixed(3)+'px';e.textContent=t;put.push(e)})}
  fine.replaceChildren(...put)}
 const pt=(r,a)=>[r*Math.cos(a),r*Math.sin(a)].map(v=>v.toFixed(1)).join(' ')
 const el=(n,a,t)=>{const e=document.createElementNS(ns,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;gr.append(e);return e}
 const lit=p=>{const a=p?.split(',')||[];for(const e of gr.querySelectorAll('path:not(.gap):not(.hatch):not(.onward):not(.endcap)')){const q=e.dataset.p;const same=!!p&&q.split(',').at(-1)===a.at(-1);e.classList.toggle('on',!!p&&(same||p.startsWith(q+',')));e.classList.toggle('dim',!!p&&!(same||p.startsWith(q+',')||q.startsWith(p+',')))}}
 const century=p=>p.y?Math.max(0,Math.min(4,Math.floor(p.y/100)-15)):null
 // Each branch gets room by how many known ancestors it leads to, so deep lines stay readable.
 const room=(n,g,trail)=>{if(g>=rings)return 1;const u=parents(n).slice(0,2).filter(([a])=>!trail.includes(a));let s=0;for(const [a] of u)s+=room(a,g+1,[...trail,a]);return Math.max(1,s+(u.length===1?g<6?.6:.3:0))}
 function draw(){gr.replaceChildren();gr.insertAdjacentHTML('beforeend','<defs><pattern id="fanhatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.2" height="7" style="fill:var(--fanmix)" opacity=".6"/></pattern></defs>');anyWeak=false;capped=0;stops=[0,0];blocks=[];tall=1;box4=[0,0,0,0];const memo=new Map,share=(n,g,t)=>{const k=n+'|'+g;if(!memo.has(k))memo.set(k,room(n,g,t));return Math.pow(memo.get(k),.72)}
  const seg=(n,g,a0,a1,rt,path,trail,fam,weak)=>{tall=Math.max(tall,g);if(i!==VIEW.root||g+g0<3)fam=P[n].l;for(const a of [a0,(a0+a1)/2,a1]){const r=out(g),x=r*Math.cos(a),y=r*Math.sin(a);box4=[Math.min(box4[0],x),Math.min(box4[1],y),Math.max(box4[2],x),Math.max(box4[3],y)]}const p=P[n],r0=g?out(g-1):0,r1=out(g),big=a1-a0>Math.PI?1:0
   const e=g?el('path',{d:`M${pt(r0,a0)}A${r0} ${r0} 0 ${big} 1 ${pt(r0,a1)}L${pt(r1,a1)}A${r1} ${r1} 0 ${big} 0 ${pt(r1,a0)}Z`,tabindex:g<5?0:-1,'aria-label':p.n}):el('path',{d:`M${R0} 0A${R0} ${R0} 0 1 1 ${-R0} 0A${R0} ${R0} 0 1 1 ${R0} 0Z`})
   const c=century(p);e.style.fill=!g?'var(--fjord)':mode==='family'?`color-mix(in oklab,var(--f${fam>=0?fam:4}),var(--fanmix) ${Math.min(40,g*4)}%)`:mode==='ends'?(lineEnd(p)?lineLead(p)?'var(--sun)':'var(--c4)':`color-mix(in oklab,var(--f${fam>=0?fam:4}) 45%,var(--fanmix))`):mode==='proof'?['var(--p0)','var(--p1)','var(--p2)','var(--p3)','var(--p2)'][p.b??2]:c==null?'var(--f4)':`var(--c${c})`;e.dataset.p=path;if(weak){anyWeak=true;e.classList.add('poss');el('path',{class:'hatch',d:e.getAttribute('d')})}
   e.addEventListener('mousemove',x=>{tip(x,h('b',p.n),h('span',[dates(p),p.h].filter(Boolean).join(', ')),h('span',[about(p),g?'generation '+(G0+g):''].filter(Boolean).join(', ')),g&&vtext(n,rt)?h('span',vtext(n,rt)):'',weak?h('span','Possible ancestor. This line is not proven yet.'):'',p.b>0?h('span','Weakest link: '+RATING[p.b]):'');lit(path)});e.addEventListener('mouseleave',()=>{tip();lit(sel)})
   const go=()=>{sel=path;lit(sel);drawer(box,n,[n!==i&&p.u.length?h('a.btn',{href:'#fan-'+n},'Start here'):null]).then(()=>requestAnimationFrame(fit))};e.addEventListener('click',go);e.addEventListener('keydown',k=>{if(k.key==='Enter')go()})
   const m=(a0+a1)/2,r=g?(r0+r1)/2:0,arc=g?(a1-a0)*r:R0*2;blocks.push({n,g,rt,m,x:r*Math.cos(m),y:r*Math.sin(m),r0:g?r0:0,r1:g?r1:R0*2,arc,w:p.n.split(' ').filter((x,j,a)=>j||a.length<2||!/\.$/.test(x))})
  if(g<rings){const u=parents(n).slice(0,2).filter(([a])=>!trail.includes(a)),w=u.map(([a])=>share(a,g+1,[...trail,a])),none=u.length===1?g<6?Math.max(.6,w[0]*.22):Math.max(.3,w[0]*.16):0,sum=w.reduce((a,b)=>a+b,0)+none;let at=a0;u.forEach(([a,r],j)=>{const to=at+(a1-a0)*w[j]/sum;seg(a,g+1,at,to,r,path+','+a,[...trail,a],fam,weak||r>1);at=to});if(none){const q0=out(g),q1=out(g+1);el('path',{class:'gap',d:`M${pt(q0,at)}A${q0} ${q0} 0 0 1 ${pt(q0,a1)}L${pt(q1,a1)}A${q1} ${q1} 0 0 0 ${pt(q1,at)}Z`})}}
  else if(parents(n).some(([a])=>!trail.includes(a))){capped++;const big=a1-a0>Math.PI?1:0;[[4,.62],[10,.34],[16,.14]].forEach(([d,o])=>{const q=out(g)+d;el('path',{class:'onward',d:`M${pt(q,a0)}A${q} ${q} 0 ${big} 1 ${pt(q,a1)}`,style:`stroke:${e.style.fill};opacity:${o}`})})}
   // The same two marks as the depth chart: a solid bar where the line stops, a fade where more is held than is drawn.
   if(g&&lineEnd(p)){const lead=!!lineLead(p),q=out(g)-2.6,pad=Math.min(.0035,(a1-a0)/5);stops[lead?1:0]++;el('path',{class:'endcap'+(lead?' lead':''),d:`M${pt(q,a0+pad)}A${q} ${q} 0 ${a1-a0>Math.PI?1:0} 1 ${pt(q,a1-pad)}`})}}
  half?seg(i,0,-Math.PI*1.04,Math.PI*.04,0,String(i),[i]):seg(i,0,-Math.PI/2,Math.PI*1.5,0,String(i),[i]);if(half)for(let g=1;g<=tall;g++){const r=(out(g-1)+out(g))/2,a=-Math.PI*1.04-15/r;el('text',{class:'ringno',x:(r*Math.cos(a)).toFixed(1),y:(r*Math.sin(a)).toFixed(1)},String(G0+g))}ringArc=[];for(const b of blocks)(ringArc[b.g]??=[]).push(b.arc);for(const a of ringArc)a?.sort((x,y)=>x-y);gr.append(fine);move();lit(sel);legend.replaceChildren(...(mode==='family'?VIEW.lines.map(l=>[LINE[l],`var(--f${l})`]):mode==='ends'?[['Line stops here','var(--c4)'],['Line stops here, but a possible parent is named','var(--sun)']]:mode==='proof'?[['Found in records all the way','var(--p0)'],['Probable','var(--p1)'],['Lead','var(--p2)'],['Conflict','var(--p3)']]:[...['1500s','1600s','1700s','1800s','1900s'].map((t,n)=>[t,`var(--c${n})`]),['Birth year unknown','var(--f4)']]).map(([n,c])=>h('span',h('i',{style:'background:'+c}),n)),vkey(),anyWeak?h('span',h('i.hk'),'Possible, not proven yet'):'',stops[0]?h('span',h('i.kbar'),'Line stops here'):'',stops[1]?h('span',h('i.kbar.lead'),'Line stops here, but a possible parent is named'):'',capped?h('span',h('i.kfade'),h('button.fmore',{type:'button',onclick:()=>{rings=ALL;const s=document.getElementById('rings');if(s)s.value=ALL;draw();fit()}},`More behind this: ${capped} ${capped===1?'line goes':'lines go'} further back. Show every generation`)):'',half?h('span.fend','The numbers down the left edge are generations.'):'',half&&tall>8?h('span.fend','Zoom in to see more names.'):'',rings<ALL&&tall<rings?h('span.fend',leads?`These lines stop at generation ${G0+tall}.`:`Known lines stop at generation ${G0+tall}. Turn on Possible ancestors to look further.`):'')}
 const legend=h('div.key.sw')
 const fit=()=>{const w=view.clientWidth,hh=view.clientHeight,R=out(tall)+10;if(half){const [a,b,c,d]=box4,B=Math.max(d,R0),top=legend.offsetHeight+30,k=Math.min(1.1,(w-40)/(c-a),(hh-top-18)/(B-b));return glide(view,cam,{k,x:w/2-(a+c)/2*k,y:top+(hh-top-18-(B-b)*k)/2-b*k},move,380)}const foot=innerWidth<=700?Math.max(110,legend.offsetHeight+78):110;glide(view,cam,{k:Math.min(w,hh-foot-16)/2/R,x:w/2,y:(hh-foot)/2},move,380)}
 const cm=camera(view,cam,move,{min:.12,max:16});view.append(svg,zoomer(cm,fit),legend);draw()
 const bar=h('div.float.bar1',h('h1',i===VIEW.root?'Ancestor fan':lineAt(i)<0?'Ancestors of '+P[i].n:LINE[lineAt(i)]+' family fan'),views('fan',i),linePick('fan',i),...folded(()=>(mode!=='family')+(leads?0:1),h('select',{id:'rings','aria-label':'Rings',onchange:e=>{rings=+e.target.value;draw();fit()}},[...upTo20(4),ALL].map(n=>h('option',{value:n,selected:n===rings},n===ALL?'Every generation':'Up to generation '+(G0+n)))),
  h('select',{id:'fanby','aria-label':'Color by',onchange:e=>{mode=e.target.value;draw()}},[['family','Color by family'],['proof','Color by proof'],['century','Color by century'],['ends','Show where lines end']].map(([v,t])=>h('option',{value:v},t))),toggle(draw)),i!==VIEW.root&&lineAt(i)<0&&h('a.btn',{href:'#fan'},'Back to '+firstName(VIEW.root)))
 box.addEventListener('shut',()=>{sel=null;lit();requestAnimationFrame(fit)})
 return {full:true,view:h('div.stage',bar,h('div.split',view,box)),ready:()=>{const w=view.clientWidth,hh=view.clientHeight;Object.assign(cam,{k:half?.2:.4,x:w/2,y:half?hh*.8:hh/2});fit()}}
}}

;
// walk.js
// Walk back in time: one ancestor fills the screen, and the father and mother are the next steps.
const FAMILY=(()=>{const c=['var(--f0)','var(--f1)','var(--f2)','var(--f3)','var(--f4)'];return p=>`--c:var(--l${p.l>=0&&p.l<4?p.l:4});--f:${c[p.l>=0&&p.l<4?p.l:4]}`})()
// The picture behind a person: a farm, home or place that is theirs, or else the one that stands for their family.
const backdrop=(p,M,L)=>{const own=M.filter(m=>m.ids.includes(p.i)&&/^(farm|place|home|church|town|fortress)$/.test(m.k||'')).sort((a,b)=>(b.top||0)-(a.top||0)||b.w/b.h-a.w/a.h)[0];if(own)return {n:own.n,t:own.t,own};const l=L[p.l>=0&&p.l<4?p.l:0];return {n:l.image,t:{viborg:'Viborg in Denmark, drawn in 1900',fjord:'The Nærøyfjord in Norway, 1890s',oulu:'Oulu in Finland, about 1900','p-leander-farm':'Leander Siironen’s farm near Menahga, 1899'}[l.image]}}
const shade=b=>h('figure.shade',{'aria-hidden':'true'},h('img',{src:'img/'+b.n+'.jpg',alt:''}))
// Four pictures, one for each family. Used at the top of Home and at the start of the walk.
const quilt=(L,to)=>h('div.quilt',L.map(l=>h('a',{href:to(l),style:`--f:var(--f${LINE.indexOf(l.name)})`},h('img',{src:'img/'+l.image+(phone()?'-s':'')+'.jpg',alt:''}),h('span',h('b',l.name),h('small',to===toWalk?P[l.root].n.replace(/ .* /,' '):'From '+l.from)))))
const toWalk=l=>'#walk-'+l.root,toLine=l=>'#line-'+l.slug
{let last=0,auto=null
// Possible parents (Lead, not checked yet) are steps too, and the card says so. Scott, 1 Jan 2027: a line must not look ended while the record holds more.
const settled=i=>P[i].u.filter(([a])=>P[a].m==null)
// The longest settled line behind a person, as a list of the steps.
const far=(()=>{const m=new Map;return i=>{if(m.has(i))return m.get(i);m.set(i,[]);let best=[];for(const [a] of settled(i)){const w=[a,...far(a)];if(w.length>best.length)best=w}m.set(i,best);return best}})()
const whose=p=>p.w==='f'?'Her':p.w==='m'?'His':'A',part=(p,q)=>{const w=q.w==='f'?'mother':q.w==='m'?'father':'parent';return w==='parent'&&whose(p)==='A'?'A parent':whose(p)+' '+w}
const gen=g=>g===1?'Parents':g===2?'Grandparents':g===3?'Great-grandparents':kin({g})+'s'
const halt=()=>{if(!auto)return;clearTimeout(auto.t);auto=null;document.querySelector('.walk')?.classList.remove('going');const b=document.querySelector('.walkall');if(b)b.textContent=b.dataset.t}
addEventListener('pointerdown',e=>{if(auto&&!e.target.closest('.walkall'))halt()})
routes.walk=async id=>{
 const [L,M]=await Promise.all([load('lines'),load('media')]),bar=h('div.bar1.walkbar',treeViews('walk',P[+id]?+id:VIEW.root))
 let i=+id;if(!id||!P[i])i=VIEW.one!=null?VIEW.root:0;if(i&&P[i].m!=null)i=P[i].m
 if(!i||P[i].x||i===364||P[i].g==null){halt();last=0;return {view:[bar,h('section.walkstart',h('div',h('h1','Walk back in time'),h('p','Start with a grandparent. Then choose a father or a mother, and go back one generation at a time.')),quilt(L.filter((l,n)=>VIEW.lines.includes(n)),toWalk))]}}
 const p=P[i],b=backdrop(p,M,L),d=await detail(i),up=settled(i).slice(0,2).sort((x,y)=>(P[x[0]].w==='f')-(P[y[0]].w==='f')),way=(cutWay(route(i))||route(i)||[i]).slice().reverse().filter(k=>k!==364),deep=far(i),dir=last&&P[last].g>p.g?'down':'up';last=i
 const first=p.n.split(' ')[0],line=(d.life||'').match(/^.{20,170}?[.](?=\s|$)/)?.[0]||(d.work&&d.work.length<90?d.work+(/[.]$/.test(d.work)?'':'.'):''),now=new Date().getFullYear()
 const go1=a=>{location.hash='walk-'+a},all=deep.length>2&&h('button.btn.glass.walkall',{type:'button','data-t':'All the way back',onclick:()=>{if(auto)return halt();auto={path:deep.slice()};next()}},auto?'Stop here':'All the way back')
 const next=()=>{if(!auto)return;const a=auto.path.shift();if(a==null)return halt();auto.t=setTimeout(()=>location.replace('#walk-'+a),calm.matches?1400:auto.on?1500:150);auto.on=1}
 const card=([a,g])=>{const q=P[a];return h('a.par',{href:'#walk-'+a,style:FAMILY(q)},face(q),h('span',h('small',(g>1?'Possibly '+part(p,q).toLowerCase()+', not proven yet':g?'Probably '+part(p,q).toLowerCase():part(p,q))),h('b',q.n),h('small',[dates(q),q.h].filter(Boolean).join(', '))))}
 const gone=up.length===1?(P[up[0][0]].w==='f'?'father':P[up[0][0]].w==='m'?'mother':'other parent'):''
 const strip=h('div.trail',{role:'list'},way.map(k=>h('a',{href:'#walk-'+k,role:'listitem','aria-label':P[k].n,title:P[k].n,'aria-current':k===i&&'step',style:color(P[k])},P[k].x&&!P[k].t?initials(P[k].n):P[k].p?h('img',{src:small(P[k]),alt:''}):initials(P[k].n))))
 return {leave:()=>{if(auto)clearTimeout(auto.t)},ready:()=>{const c=strip.lastElementChild;if(c)strip.scrollLeft=c.offsetLeft;if(auto)next()},view:[bar,h('section.walk.'+dir+(auto?'.going':''),{style:FAMILY(p)},shade(b),
  h('div.wman',h('p.wyear',h(p.y?'b':'b.noyear',p.y||'Year unknown'),h('span',[p.y&&'about '+(now-p.y)+' years ago','Scott’s '+kin(p).toLowerCase()].filter(Boolean).join(', '))),
   h('div.wwho',face(p,'.huge'),h('div',h('h1',p.n),h('p',[dates(p),p.h].filter(Boolean).join(', ')))),line&&h('p.wline',line),
   h('div.row',p.t?h('a.btn.glass',{href:'#story-'+i},'Life story'):h('a.btn.glass',{href:'#person-'+i},'Profile'),all)),
  h('div.wup',up.length?[h('h2','Go back to'),h('div.pars',up.map(card),gone&&h('span.par.not',whose(p)+' '+gone+' has not been found yet'))]:[h('h2','The records stop here'),h('p',`No one has found the parents of ${p.n} yet. This line goes back ${p.g} generations from Scott.`),h('div.row',h('a.btn.sun',{href:'#walk'},'Start again'),p.t&&h('a.btn.glass',{href:'#story-'+i},'Read the life story'))]),h('div.wtail',strip,b.own&&h('p.wpic',b.t)))]}
}}

;
// era.js
// A person’s years: the first lines of the profile, and what was happening in the world while they were alive.
const PLACE={D:'Denmark',N:'Norway',F:'Finland',U:'America'}
// How many years old the person was. The day of birth decides between two ages, so it stays “about”.
const ageAt=(sp,y,p)=>{const n=y-sp[0],who=p.n.split(' ')[0].replace(/,$/,'');return !sp[2]?'':n<=0?`${who} was born ${sp[2]>1?'that year':'about then'}.`:`${who} was about ${n===1?'a year old':n}.`}
// The first sentences of a long note. The rest is on the place’s own page, one tap away.
const lead=t=>{const s=t.match(/.+?(?<!\b(?:St|No|Mr|Dr))[.!?](?= [A-ZÆØÅÄÖ]|$)/g)||[t];let o=s[0];for(const x of s.slice(1)){if(o.length+x.length>190)break;o+=x}return o}
// World events in the countries where the person lived, best first, then spread over the life.
function around(sp,W,hard){
 const [lo,hi,kind,home,us]=sp,all=[...W.events.map(e=>({y:e.y,to:e.to,t:e.t,b:e.b,s:e.s,k:e.k,r:e.r,yields:e.yields})),...hard.map(x=>({y:x.a,to:x.b,t:x.t,b:x.w,s:['More on the hard years','#learn'],k:3,r:x.L.map(l=>'DNFF'[l]).join('')}))]
 const where=y=>us&&us>1&&y>=us?'U':us===1&&y>=1865?'':home,seen=new Set,fit=all.filter(e=>e.y>=lo&&e.y<=hi&&(e.r.includes('W')||where(e.y)&&e.r.includes(where(e.y)))&&!seen.has(e.y+e.t)&&seen.add(e.y+e.t)),pick=[]
 while(fit.length&&pick.length<7){fit.sort((a,b)=>val(b)-val(a));const e=fit.shift();if(!pick.some(x=>x.y===e.y))pick.push(e)}
 function val(e){return e.k*9+Math.min(18,...pick.map(x=>Math.abs(x.y-e.y)))}
 return pick.sort((a,b)=>a.y-b.y)
}
function era(p,d,W,hard){
 const sp=d.sp;if(!sp||sp[1]-sp[0]<2)return ''
 const own=[],[lo,hi,kind,home,us]=sp,first=p.n.split(' ')[0].replace(/,$/,''),wed=+((d.marriageRecord||'').match(/^\d{1,2} [A-Z][a-z]+ (\d{4})/)||[])[1],world=around(sp,W,hard)
 if(world.length<2)return ''
 if(kind)own.push({me:1,y:lo,t:`${first} is born`,b:kind>1?'':'The year is an estimate.',o:-1});if(wed>=lo&&wed<=hi)own.push({me:1,y:wed,t:`${first} marries`,b:ageAt(sp,wed,p)})
 if(us>lo&&us<=hi)own.push({me:1,y:us,t:`${first} comes to America`,b:ageAt(sp,us,p)});const end=yearOf(d.died)||yearOf(d.buried);if(end&&end===hi)own.push({me:1,y:hi,t:`${first} dies`,b:kind?`At about ${hi-lo}.`:'',o:1})
 for(const x of W.here||[])if(x.w.includes(p.i))own.push({me:1,near:x.j,y:x.y,yl:x.yl,t:x.t,b:x.b,at:x.n,o:0})
 const cards=[...world.filter(e=>!own.some(x=>x.near!=null&&x.t===e.yields)),...own].sort((a,b)=>a.y-b.y||(a.o||0)-(b.o||0)),kings=W.rulers[home],reign=kings?kings.list.filter(([a,b])=>a<=(us>1?Math.min(us,hi):us?Math.min(1865,hi):hi)&&b>lo).map(x=>x[2]):[]
 const row=h('div.eras',{tabindex:'0',role:'list','aria-label':'Years in order'},cards.map(e=>h('article.era'+(e.me?'.me':'')+(e.near!=null?'.near':''),{role:'listitem'},h('b.ey',e.y,e.to&&e.to!==e.y&&h('small','to '+e.to)),e.near!=null&&h('p.ew','At '+e.at),h('h3',e.t),e.b&&h('p',e.near!=null?lead(e.b):e.b),(!e.me||e.near!=null&&!e.yl)&&ageAt(sp,e.y,p)&&h('p.ea',ageAt(sp,e.y,p)),e.near!=null&&h('p.es',h('a',{href:'#atlas-'+e.near},'See the place on the map')),e.s&&h('p.es',e.s[1][0]==='#'?h('a',{href:e.s[1]},e.s[0]):h('a',{href:e.s[1],target:'_blank',rel:'noopener'},'Source: '+e.s[0])))))
 const move=n=>row.scrollBy({left:n*row.clientWidth*.8,behavior:calm.matches?'auto':'smooth'})
 return h('section.band.while',{style:FAMILY(p)},h('div.split2',h('h2',`While ${first} was alive`),h('div.row.steps',h('button.btn.glass',{type:'button','aria-label':'Earlier years',onclick:()=>move(-1)},'Earlier'),h('button.btn.sun',{type:'button','aria-label':'Later years',onclick:()=>move(1)},'Later'))),row,
  reign.length?h('p.reign',`On the throne of ${kings.what} in those years: `,reign.length>1?reign.slice(0,-1).join(', ')+' and '+reign.at(-1):reign[0],'. ',h('a',{href:kings.s[1],target:'_blank',rel:'noopener'},'Source')):'')
}

;
// lives.js
// Every dated ancestor as a bar from birth to death, so overlapping lives can be seen together. Where only later years are known, the
// bar is solid between the first and last year on record (lo, hi) and fades out 25 years either side. p.y is the first known year, not a birth.
routes.lives=async()=>{
 const st=routes.lives.st??={l:-1,year:1755,v:VIEW},ROW=23,box=h('aside.panel',{hidden:true}),cv=h('canvas.livecv',{'aria-label':'Chart of ancestors’ lifetimes'}),scroll=h('div.lives',cv),head=h('div.liveaxis'),count=h('div.float.alive');let bars=[],H=0,sel=null
 if(st.v!==VIEW){st.v=VIEW;st.l=-1}
 const Y0=1560,Y1=2030,L=14
 const layout=()=>{bars=[];let y=52;const pool=P.filter(p=>p.g!=null&&inV(p.i)&&aliveOf(p.i).lo&&p.i!==364&&!p.x)
  const span=p=>{const v=aliveOf(p.i),a=v.b||Math.max(Math.min(v.lo,Y0),v.lo-25),b=v.e||Math.min(2026,v.b?Math.max(v.hi,v.b+45):v.hi+25);return {p,a,b,lo:v.lo,hi:v.hi,open:!v.e,dim:!v.b}}
  for(let l=0;l<4;l++){if(st.l>=0?st.l!==l:!VIEW.lines.includes(l))continue;const a=pool.filter(p=>st.l===l?inL(p.i,l):p.l===l).map(span).sort((x,y)=>y.p.g-x.p.g||x.a-y.a),lanes=[];bars.push({title:LINE[l],l,y});y+=36
   a.sort((x,y)=>x.a-y.a);for(const b of a){let n=lanes.findIndex(e=>e+4<b.a);if(n<0){n=lanes.length;lanes.push(0)}lanes[n]=b.b;bars.push({...b,y:y+n*ROW,l})}y+=lanes.length*ROW+30}
  H=y}
 const X=v=>L+(v-Y0)/(Y1-Y0)*(scroll.clientWidth-L*2)
 const paint=()=>{const w=scroll.clientWidth,d=Math.min(devicePixelRatio||1,H>7000?1.5:2);if(!w)return;cv.style.height=H+'px';cv.width=w*d;cv.height=H*d;const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,H)
  const col=[0,1,2,3].map(n=>tone('--m'+n)),ink=tone('--mv'),dark=(ink.match(/\d+/g)||[0]).slice(0,3).reduce((m,n)=>m+ +n,0)>380,line=tone('--mline');c.fillStyle=line;for(let v=1600;v<=2000;v+=50)c.fillRect(X(v),0,1,H)
  c.textBaseline='middle';for(const b of bars){if(b.title){c.font='26px "Young Serif",Georgia,serif';c.fillStyle=col[b.l];c.fillText(b.title,L,b.y+12);continue}
   const x=X(b.a),r=Math.max(4,X(b.b)-x),on=b.a<=st.year&&b.b>=st.year;c.globalAlpha=sel===b.p.i?1:on?1:.34;if(b.open||b.dim){const g=c.createLinearGradient(x,0,x+r,0),none=col[b.l].replace('rgb(','rgba(').replace(')',',0)'),at=v=>Math.min(1,Math.max(0,(v-b.a)/(b.b-b.a||1)));g.addColorStop(0,b.dim?none:col[b.l]);if(b.dim)g.addColorStop(at(b.lo),col[b.l]);if(b.open){g.addColorStop(at(b.dim?b.hi:b.a),col[b.l]);g.addColorStop(1,none)}else g.addColorStop(1,col[b.l]);c.fillStyle=g}else c.fillStyle=col[b.l];const poss=b.p.b>1;if(poss)c.globalAlpha*=.42;c.beginPath();c.roundRect(x,b.y,r,ROW-4,4);c.fill();if(poss){c.globalAlpha=sel===b.p.i||on?1:.6;c.setLineDash([5,4]);c.strokeStyle=col[b.l];c.lineWidth=1.5;c.stroke();c.setLineDash([])}
   if(sel===b.p.i){c.strokeStyle=ink;c.lineWidth=2.5;c.stroke()}
   c.globalAlpha=on||sel===b.p.i?1:.75;c.save();c.beginPath();c.rect(x,b.y,r-3,ROW);c.clip();c.font='600 12.5px "Hanken Grotesk",sans-serif';c.fillStyle=on&&!poss&&!b.dim?'#fff':ink;if(b.dim&&on){c.lineJoin='round';c.lineWidth=3.5;c.strokeStyle=dark?'rgba(12,28,38,.8)':'rgba(255,255,255,.8)';c.strokeText(b.p.n,x+6,b.y+(ROW-4)/2+.5)}c.fillText(b.p.n,x+6,b.y+(ROW-4)/2+.5);c.restore();c.globalAlpha=1}
  c.fillStyle=ink;c.fillRect(X(st.year)-1,0,2,H)
  head.replaceChildren(...[1600,1650,1700,1750,1800,1850,1900,1950,2000].map(v=>h('span',{style:`left:${X(v)}px`},v)))
  const al=bars.filter(b=>b.p&&b.p.b<2&&b.lo<=st.year&&b.hi>=st.year).length;count.style.left=Math.max(110,Math.min(w-110,X(st.year)))+'px';count.replaceChildren(h('b',String(st.year)),h('span',al+(al===1?' ancestor alive':' ancestors alive')))}
 const at=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return [x,y,bars.find(b=>b.p&&y>=b.y&&y<b.y+ROW-3&&x>=X(b.a)&&x<=Math.max(X(b.b),X(b.a)+4))]};let q=0,hold=false
 const later=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;paint()})},setYear=x=>{const w=scroll.clientWidth;st.year=Math.max(Y0+10,Math.min(2026,Math.round(Y0+(x-L)/(w-L*2)*(Y1-Y0))));range.value=st.year;later()}
 cv.addEventListener('mousemove',e=>{const [x,,b]=at(e);cv.style.cursor=b?'pointer':'ew-resize';if(b)tip(e,h('b',b.p.n),h('span',[dates(b.p),b.p.h].filter(Boolean).join(', ')),h('span',about(b.p)),b.dim?h('span','Year of birth unknown'):'',b.open?h('span','Year of death unknown'):'',b.p.b>1?h('span','Possible ancestor, not proven yet'):'');else tip();if(hold)setYear(x)})
 cv.addEventListener('mouseleave',()=>{tip();hold=false});cv.addEventListener('mousedown',e=>{const [x,,b]=at(e);if(!b){hold=true;setYear(x)}});addEventListener('mouseup',()=>{hold=false})
 cv.addEventListener('click',e=>{const [x,,b]=at(e);if(b){sel=b.p.i;tip();drawer(box,sel,[h('a.btn',{href:'#tree-'+sel},'In the tree')])}else setYear(x)});box.addEventListener('shut',()=>{sel=null;later()})
 const range=h('input',{type:'range',id:'lyear',min:Y0+10,max:2026,value:st.year,'aria-label':'Year',oninput:e=>{st.year=+e.target.value;later()}})
 const ro=new ResizeObserver(later),mo=new MutationObserver(later)
 const bar=h('div.float.bar1',h('h1','Lifetimes'),treeViews('lives'),...folded(()=>st.l>=0?1:0,VIEW.lines.length>1&&h('select',{id:'lline','aria-label':'Family',onchange:e=>{st.l=+e.target.value;layout();later()}},lineOpts('All families').map(([l,n])=>h('option',{value:l,selected:st.l===l},n))),h('label.yearpick','Year',range)),h('p.soft.small','Drag the line to a year. A faded start or end means the year of birth or death is unknown. Pale bars with a dashed edge are possible ancestors, not proven yet.'+(()=>{const n=P.filter(p=>p.g!=null&&inV(p.i)&&!aliveOf(p.i).lo&&p.i!==364&&!p.x).length;return n?` ${n} ancestors have no known year, so they are not drawn.`:''})()))
 layout();return {full:true,view:h('div.stage',bar,h('div.split.liveswrap',h('div.livecol',head,count,scroll),box)),leave:()=>{ro.disconnect();mo.disconnect()},ready:()=>{ro.observe(scroll);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});later();document.fonts?.ready.then(later)}}
}

;
// atlas.js
// The map: shaded relief with every family place, the journeys, and a year slider.
const project=([a,b])=>[(180+b)/360,.5-Math.asinh(Math.tan(a*Math.PI/180))/(2*Math.PI)]
// Old border files are cut off at the edge of the map area; open skips those straight cuts.
const shapes=(list,open)=>{const path=new Path2D;for(const [,rings] of list)for(const r of rings){let last=null;for(let i=0;i<r.length;i+=2){const [x,y]=project([Math.max(-84,Math.min(84,r[i+1]/1000)),r[i]/1000]);last==null||Math.abs(x-last)>.5||open&&(r[i]===r[i-2]&&Math.abs(r[i+1]-r[i-1])>400||r[i+1]===r[i-1]&&Math.abs(r[i]-r[i-2])>400)?path.moveTo(x*4096,y*4096):path.lineTo(x*4096,y*4096);last=x}}return path}
const lines=a=>{const p=new Path2D;for(const l of a)for(let i=0;i<l.length;i+=2)i?p.lineTo(l[i]*4096,l[i+1]*4096):p.moveTo(l[i]*4096,l[i+1]*4096);return p}
// The outline of the land is a large file, and only the terrain picture needs it, before its own pictures arrive. It is fetched then.
let land,bord,geo;const outline=done=>{if(land)return true;load('coast').then(c=>{land??={base:shapes(c.base)};done?.()}).catch(()=>{});return false}
const LAYERS=['atlantic','nordic','midwest','dakota','denmark','sogn','finnskog','north','arctic','pudas','kokkola'],pictures={}
// Relief pictures load when the view first needs them; the finer ones get soft edges so they blend in.
function picture(n,done){const p=pictures[n]??={};if(p.im||p.wait)return p.im
 p.wait=true;const im=new Image;im.onload=()=>{if(n==='base'||n==='atlantic')p.im=im;else{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d'),e=Math.min(im.width,im.height)*.07;x.drawImage(im,0,0);x.globalCompositeOperation='destination-out';for(const [a,b,q,r,X,Y,W,H] of [[0,0,e,0,0,0,e,im.height],[im.width,0,im.width-e,0,im.width-e,0,e,im.height],[0,0,0,e,0,0,im.width,e],[0,im.height,0,im.height-e,0,im.height-e,im.width,e]]){const g=x.createLinearGradient(a,b,q,r);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(X,Y,W,H)}p.im=c}for(const f of p.f||[])f();p.f=null};im.onerror=()=>{p.wait=false};im.src='terrain/'+n+'.jpg'
 return null}
// Close-up tiles around the family places, 512 pixels each, kept 16 to a sheet. A tile's place in the list gives its sheet, column and row.
const tiles=new Map;let tick=0
function tile(k,done){let p=tiles.get(k);if(!p){tiles.set(k,p={});const im=new Image;im.onload=()=>{p.im=im;p.f?.()};im.onerror=()=>{p.bad=true};im.src='terrain/t/'+k+'.webp'}p.t=++tick;if(done)p.f=done;return p.im}
// The finest picture that holds a point of the map, as a zoom level of the elevation data.
const finest=(x,y)=>{let z=6;for(const f of [11,10,9,8])if(geo.T[f]?.has(Math.floor(x*2**f)+'_'+Math.floor(y*2**f))){z=f+1;break}for(const n of LAYERS){const L=geo.layers[n],b=L.b;if(L.z>z&&x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3])z=L.z}return z}
const want=(n,done)=>{const im=picture(n);if(!im&&done){const p=pictures[n];(p.f??=new Set).add(done)}return im}
const mapData=async()=>{const [pl,g]=await Promise.all([load('places'),load('map')]);geo??={...g,b:lines(g.borders),s:lines(g.states),T:Object.fromEntries(Object.entries(g.tiles||{}).map(([f,a])=>[f,new Map(a.flatMap((v,i)=>i%2?[]:[[v+'_'+a[i+1],i/2]]))]))};return pl}
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches}
// Live pictures from Esri's map service, streamed as the map moves. The website (its page says map=live) and the copy opened from a folder (open.html, which carries window.DATA) load them; the Claude page blocks outside pictures.
const LIVE=!!window.DATA||!!document.querySelector("meta[name=map][content=live]"),SERVICE={satellite:['World_Imagery',19,'Pictures: Esri, Vantor, Earthstar Geographics, and the GIS User Community'],streets:['World_Street_Map',19,'Map: Esri, TomTom, Garmin, FAO, NOAA, USGS, © OpenStreetMap contributors, and the GIS User Community']},live=new Map
let look='terrain';if(LIVE)try{look=localStorage.getItem('maplook')||'satellite'}catch{look='satellite'}if(!SERVICE[look])look='terrain'
function piece(z,x,y,ask){const key=look+z+'_'+x+'_'+y;let p=live.get(key);if(p?.bad&&!p.none&&performance.now()-p.at>15000){live.delete(key);p=null}
 if(!p&&ask){live.set(key,p={});const im=p.im=new Image;im.referrerPolicy='no-referrer';im.onload=()=>{p.ok=true;ask()};im.onerror=()=>{p.bad=true;p.at=performance.now();ask()};im.src=`https://server.arcgisonline.com/ArcGIS/rest/services/${SERVICE[look][0]}/MapServer/tile/${z}/${y}/${x}?blankTile=false`}
 if(p){p.t=++tick;// A picture that fails where the one above it loaded does not exist: the service has no closer view there.
  if(p.bad&&!p.none&&live.get(look+(z-1)+'_'+(x>>1)+'_'+(y>>1))?.ok&&navigator.onLine)p.none=true}return p}
// The closest level with pictures at a point of the map, as far as is known yet.
const closest=(x,y)=>{const top=SERVICE[look][1];for(let z=11;z<=top;z++){const p=live.get(look+z+'_'+Math.floor(x*2**z)+'_'+Math.floor(y*2**z));if(p?.none)return z-1}return top}
function stream(c,cam,w,hh,dpr,done){const top=SERVICE[look][1],z=Math.max(2,Math.min(top,Math.ceil(Math.log2(cam.k*dpr/256)-.4))),n=2**z,s=cam.k/n,x0=Math.max(0,Math.floor(-cam.x/s)),x1=Math.min(n-1,Math.floor((w-cam.x)/s)),y0=Math.max(0,Math.floor(-cam.y/s)),y1=Math.min(n-1,Math.floor((hh-cam.y)/s)),mx=(x0+x1)/2,my=(y0+y1)/2,all=[];let good=0,bad=0
 for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)all.push([x,y])
 all.sort((a,b)=>Math.hypot(a[0]-mx,a[1]-my)-Math.hypot(b[0]-mx,b[1]-my))
 c.fillStyle='#12394a';c.fillRect(0,0,w,hh);c.imageSmoothingQuality='high'
 for(const [x,y] of all){const X=Math.round((cam.x+x*s)*dpr)/dpr,Y=Math.round((cam.y+y*s)*dpr)/dpr,W=Math.round((cam.x+(x+1)*s)*dpr)/dpr-X,H=Math.round((cam.y+(y+1)*s)*dpr)/dpr-Y
  let p=piece(z,x,y,done),d=0;if(p.bad)bad++
  // Until a picture arrives, or where none exists, the nearest coarser one fills its place.
  while(!p?.ok&&++d<=8&&z-d>=2){p=live.get(look+(z-d)+'_'+(x>>d)+'_'+(y>>d));if(!p&&(d===1&&live.get(look+z+'_'+x+'_'+y)?.bad||d===3))p=piece(z-d,x>>d,y>>d,done)}
  if(!p?.ok)continue;good++;p.t=++tick;const q=256/2**d;c.drawImage(p.im,(x&2**d-1)*q,(y&2**d-1)*q,q,q,X,Y,W,H)}
 if(live.size>700)for(const [k] of [...live].sort((a,b)=>a[1].t-b[1].t).slice(0,live.size-500))live.delete(k)
 return good>0||bad<Math.min(4,all.length)}
const above=(pt,z=16)=>`https://www.google.com/maps/@?api=1&map_action=map&center=${pt[0].toFixed(5)}%2C${pt[1].toFixed(5)}&zoom=${z}&basemap=satellite`
// Colors for the Viking section of Learn: homeland, edge, debated, outside, not judged
const VC=['#1c4fa0','#d9730d','#7d4fb3','#6b7378','#b9bfba']
const LC=['#1f5fae','#b8352b','#0c7a6c','#a86c00','#4b5a60']
function base(c,cam,w,hh,dpr,done,era,plain,on){
 c.setTransform(dpr,0,0,dpr,0,0);const k=cam.k/4096,shot=on&&look!=='terrain'&&stream(c,cam,w,hh,dpr,done);if(!shot)relief(c,cam,w,hh,dpr,done,plain)
 c.setTransform(dpr*k,0,0,dpr*k,dpr*cam.x,dpr*cam.y);c.lineJoin='round'
 if(!shot||look==='satellite'){const a=shot?['#fff6d9b3','#fff6d96b']:['#6b5a4a99','#6b5a4a66'];c.strokeStyle=a[0];if(!era){c.lineWidth=1.3/k;c.stroke(geo.b)}c.lineWidth=.9/k;c.strokeStyle=a[1];if(cam.k>1300)c.stroke(geo.s)}
 if(era){if(shot){c.strokeStyle='#fffd';c.lineWidth=4/k;c.stroke(era)}c.strokeStyle='#7d1f3b';c.lineWidth=1.8/k;c.stroke(era)}
 c.setTransform(dpr,0,0,dpr,0,0);if(!shot&&isDark()){c.fillStyle='#0a1d2773';c.fillRect(0,0,w,hh)}return shot
}
function relief(c,cam,w,hh,dpr,done,plain){
 c.fillStyle='#2b566f';c.fillRect(0,0,w,hh);const k=cam.k/4096
 const box=b=>[b[0]*cam.k+cam.x,b[1]*cam.k+cam.y,(b[2]-b[0])*cam.k,(b[3]-b[1])*cam.k],A=box(geo.layers.atlantic.b),whole=A[0]<=0&&A[1]<=0&&A[0]+A[2]>=w&&A[1]+A[3]>=hh
 if(plain){c.fillStyle='#12394a';c.fillRect(0,0,w,hh)}else if((!whole||!want('base'))&&outline(done)){c.setTransform(dpr*k,0,0,dpr*k,dpr*cam.x,dpr*cam.y);c.fillStyle='#d9d8b4';c.fill(land.base);c.setTransform(dpr,0,0,dpr,0,0)}
 c.imageSmoothingQuality='high'
 const near=f=>{const S=geo.T[f],n=2**f,s=cam.k/n;if(!S||s*dpr<512*(f===8?.35:.55))return;const x1=Math.min(n-1,Math.floor((w-cam.x)/s)),y1=Math.min(n-1,Math.floor((hh-cam.y)/s))
  for(let x=Math.max(0,Math.floor(-cam.x/s));x<=x1;x++)for(let y=Math.max(0,Math.floor(-cam.y/s));y<=y1;y++){const i=S.get(x+'_'+y);if(i==null)continue;const im=tile(f+'/'+(i>>4),done);if(!im)continue
   // Edges are set on whole screen pixels, so no hairline shows between neighbours.
   const X=Math.round((cam.x+x*s)*dpr)/dpr,Y=Math.round((cam.y+y*s)*dpr)/dpr;c.drawImage(im,(i&3)*512,(i>>2&3)*512,512,512,X,Y,Math.round((cam.x+(x+1)*s)*dpr)/dpr-X,Math.round((cam.y+(y+1)*s)*dpr)/dpr-Y)}}
 for(const n of ['base','atlantic','nordic','midwest','dakota','denmark','north','arctic',8,'sogn','finnskog','pudas','kokkola',9,10,11]){if(n>0){near(n);continue}const L=geo.layers[n==='base'?'atlantic':n],q=box(L.b);if(q[0]>w||q[1]>hh||q[0]+q[2]<0||q[1]+q[3]<0)continue;const native=256*2**L.z;if(n!=='base'&&cam.k*dpr<native*(n==='atlantic'?.55:.27))continue
  if(LAYERS.some(m=>m!==n&&geo.layers[m].z>L.z&&n!=='base'&&pictures[m]?.im&&cam.k*dpr>=256*2**geo.layers[m].z*.27&&(g=>g[0]<=-g[2]*.07&&g[1]<=-g[3]*.07&&g[0]+g[2]*.93>=w&&g[1]+g[3]*.93>=hh)(box(geo.layers[m].b))))continue
  const im=want(n,done);if(!im)continue
  // Draw only the visible part; very large scales stay sharp and fast that way.
  const sx=Math.max(0,-q[0]/q[2]*im.width),sy=Math.max(0,-q[1]/q[3]*im.height),ex=Math.min(im.width,(w-q[0])/q[2]*im.width),ey=Math.min(im.height,(hh-q[1])/q[3]*im.height);if(ex-sx<.01||ey-sy<.01)continue
  c.drawImage(im,sx,sy,ex-sx,ey-sy,q[0]+sx/im.width*q[2],q[1]+sy/im.height*q[3],(ex-sx)/im.width*q[2],(ey-sy)/im.height*q[3])}
 if(tiles.size>26)for(const [k,p] of [...tiles].sort((a,b)=>a[1].t-b[1].t).slice(0,tiles.size-18))tiles.delete(k)
}
function words(c,cam,w,hh,used,shot,z=1){ // Country, sea and town names, in clear space only
 const put=(t,x,y,font,fill,halo,wide)=>{c.font=font;const m=c.measureText(t).width,q=[x-(wide?m/2:-7)-4,y-9*z,m+8,18*z];if(q[0]<4||q[0]+q[2]>w-4||q[1]<4||q[1]+18*z>hh-4||used.some(u=>q[0]<u[0]+u[2]&&q[0]+q[2]>u[0]&&q[1]<u[1]+u[3]&&q[1]+q[3]>u[1]))return false;used.push(q);c.lineJoin='round';c.lineWidth=3;c.strokeStyle=halo;c.textAlign=wide?'center':'left';if(halo)c.strokeText(t,wide?x:x+7,y);c.fillStyle=fill;c.fillText(t,wide?x:x+7,y);return true}
 const at=p=>[p[1]*cam.k+cam.x,p[2]*cam.k+cam.y],S='"Hanken Grotesk",sans-serif',dk=shot||isDark(),ink=dk?(shot?'#fff':'#eef3ee'):'#3a3a2c',halo=shot?'#0a1d27d9':dk?'#0a1d27aa':'#f3efd8cc'
 if(cam.k<40000&&z===1)for(const p of geo.seas){const [x,y]=at([p[0],p[1],p[2]]);put(p[0],x,y,`italic ${(cam.k<4000?14:16)*z}px "Young Serif",Georgia,serif`,'#d9ecf2','',true)}
 if(cam.k<34000)for(const p of geo.countries){if(p[3]&&cam.k<3200)continue;const [x,y]=at(p);put(p[0],x,y,`600 ${(p[3]?13:14)*z}px ${S}`,ink,halo,true)}
 let n=0;for(const p of geo.towns){if(p[3]>(cam.k<3600?-1:cam.k<9000?2:cam.k<20000?4:cam.k<42000?7:12)||n>(z===1?60:6))continue;const [x,y]=at(p);if(x<0||y<0||x>w||y>hh)continue;if(put(p[0],x,y,`500 ${12.5*z}px ${S}`,ink,halo)){n++;c.beginPath();c.arc(x,y,2.4,0,7);c.fillStyle=ink;c.fill()}}
}
function frame(cam,pts,w,hh,pad=60,most=2**20,pan=[0,0,0,0]){const a=pts.map(project),x=a.map(p=>p[0]),y=a.map(p=>p[1]),l=Math.min(...x),r=Math.max(...x),t=Math.min(...y),b=Math.max(...y),W=w-pan[1]-pan[3],H=hh-pan[0]-pan[2];cam.k=Math.min(most,(W-2*pad)/(r-l||1e-9),(H-2*pad)/(b-t||1e-9));cam.x=pan[3]+W/2-(l+r)/2*cam.k;cam.y=pan[0]+H/2-(t+b)/2*cam.k;return cam}
// Curved journey line, drawn up to a share t of its length.
function curve(cam,pts){const out=[];for(let n=1;n<pts.length;n++){const [a,b]=project(pts[n-1]),[x,y]=project(pts[n]),x1=a*cam.k+cam.x,y1=b*cam.k+cam.y,x2=x*cam.k+cam.x,y2=y*cam.k+cam.y,mx=(x1+x2)/2,my=(y1+y2)/2-Math.min(240,Math.hypot(x2-x1,y2-y1)*.24),N=Math.max(2,Math.min(60,Math.ceil(Math.hypot(x2-x1,y2-y1)/14)));for(let i=out.length?1:0;i<=N;i++){const t=i/N,u=1-t;out.push([u*u*x1+2*u*t*mx+t*t*x2,u*u*y1+2*u*t*my+t*t*y2])}}return out}
function trail(c,a,t,color,width){const n=Math.max(1,Math.floor((a.length-1)*t));c.lineCap='round';c.lineJoin='round';for(const [s,w] of [['#ffffffd9',width+2.6],[color,width]]){c.beginPath();for(let i=0;i<=n;i++)i?c.lineTo(...a[i]):c.moveTo(...a[i]);c.strokeStyle=s;c.lineWidth=w;c.stroke()}return a[n]}
const setup=cv=>{const w=cv.clientWidth,hh=cv.clientHeight,d=Math.min(phone()?3:2,devicePixelRatio||1);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(hh*d)){cv.width=Math.round(w*d);cv.height=Math.round(hh*d)}return [w,hh,d]}
// Keep the view on the relief picture where it is large enough to fill it.
function hold(cam,w,hh){const b=geo.layers.atlantic.b,f=(v,a,z,s)=>(z-a)*cam.k<s?v:Math.max(s-z*cam.k,Math.min(-a*cam.k,v));cam.x=f(cam.x,b[0],b[2],w);cam.y=f(cam.y,b[1],b[3],hh);return cam}
// Small map on a profile
async function mini(cv,ids,most=14000){const d=await mapData(),pts=ids.map(j=>d.places[j]).filter(Boolean);if(!pts.length)return
 const draw=()=>{if(!cv.isConnected||!cv.clientWidth)return;const [w,hh,dpr]=setup(cv),cam=frame({},pts.map(p=>p.pt),w,hh,54,most),c=(hold(cam,w,hh),cv).getContext('2d');base(c,cam,w,hh,dpr,draw);c.textBaseline='middle';const used=[];const dots=pts.map(p=>{const [x,y]=project(p.pt);return [x*cam.k+cam.x,y*cam.k+cam.y,p]});for(const [x,y] of dots)used.push([x-9,y-9,18,18])
  for(const [x,y] of dots){c.beginPath();c.arc(x,y,7,0,7);c.fillStyle='#c22f3d';c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke()}
  c.font='700 13px "Hanken Grotesk",sans-serif';for(const [x,y,p] of dots){const t=p.n.split(/[,·(]/)[0].trim(),m=c.measureText(t).width,left=x+m+20>w,q=[left?x-m-14:x+13,y-9,m,18];if(used.some(u=>q[0]<u[0]+u[2]&&q[0]+q[2]>u[0]&&q[1]<u[1]+u[3]&&q[1]+q[3]>u[1]))continue;used.push(q);c.textAlign='left';c.lineWidth=4;c.strokeStyle='#fffffff0';c.strokeText(t,q[0],y);c.fillStyle='#14262c';c.fillText(t,q[0],y)}
  words(c,cam,w,hh,used)};draw();new ResizeObserver(draw).observe(cv)}
// The map behind the title on the home page: every settled crossing, drawn once.
async function crossing(cv){const d=placesOf(await mapData()),t0=performance.now(),trips=d.trips.filter(t=>t.g!=='lead'&&anyV(t.ids)&&t.stops.length>1&&(p=>Math.min(...p)<-60&&Math.max(...p)>0)(t.stops.map(j=>d.places[j].pt[1])))
 let q=0;const draw=()=>{q=0;if(!cv.isConnected||!cv.clientWidth)return;const [w,hh,dpr]=setup(cv),cam={},wide=w>900;frame(cam,wide?[[44,-101],[70.3,33]]:[[42,-99],[70,32]],w,hh,wide?34:14);if(!wide)cam.y=-geo.layers.atlantic.b[1]*cam.k;else{const top=project([70.6,0])[1]*cam.k+cam.y;cam.y-=top-34}
  const c=cv.getContext('2d');base(c,cam,w,hh,dpr,ask,null,!wide);if(!wide){const e=geo.layers.atlantic.b[3]*cam.k+cam.y,g=c.createLinearGradient(0,e-60,0,e);g.addColorStop(0,'#12394a00');g.addColorStop(1,'#12394a');c.fillStyle=g;c.fillRect(0,e-60,w,62);c.fillStyle='#12394a';c.fillRect(0,e,w,hh)}const t=calm.matches?1:Math.min(1,(performance.now()-t0)/2600),ends=[];for(const x of trips){const a=curve(cam,x.stops.map(j=>d.places[j].pt));ends.push([trail(c,a,1-Math.pow(1-t,3),LC[x.l>=0&&x.l<4?x.l:4],2.6),x])}
  for(const p of d.places){if(p.g==='lead'||p.off)continue;const [x,y]=project(p.pt);c.beginPath();c.arc(x*cam.k+cam.x,y*cam.k+cam.y,3.2,0,7);c.fillStyle=LC[p.l[0]??4];c.fill();c.strokeStyle='#fff';c.lineWidth=1.2;c.stroke()}
  if(t<1)ask()};const ask=()=>{if(!q)q=requestAnimationFrame(draw)};draw();const ro=new ResizeObserver(ask);ro.observe(cv);return()=>ro.disconnect()}
// What a place was to the family. Letters come from the record (build.mjs): h homestead, f named farm, c church, s school, w work, x prison; P and H are the photo filters. y, k, e, m, l, n and v are marks from marks.mjs (p.m).
const KIND={h:['Homesteads','Homestead','Lived on this farm','M12 3L2.500 11h2.700v9.500h5.300v-6h3v6h5.300V11h2.700z'],f:['Named farms','Named farm','Tied to this farm','M12 2.500l6 3.200 3 5V21h-5.500v-7h-7v7H3V10.700l3-5zM10 7.500v3h4v-3z'],c:['Churches','Church','Baptized, married or buried here','M11 1.500h2v2.200h2.200v2H13v2l4.500 3.600V14l4 2.600V22h-7v-4.500a2.500 2.500 0 00-5 0V22h-7v-5.400l4-2.600v-2.700L11 7.700v-2H8.800v-2H11z'],s:['Schools','School','At the school here','M1.500 5.500C5 4.300 8.500 4.500 11 6.300v14C8.500 18.800 5 18.500 1.500 19.500zM22.500 5.500C19 4.300 15.500 4.500 13 6.300v14c2.500-1.500 6-1.800 9.500-.8z'],w:['Workplaces','Workplace','Worked here','M3 4h11.500c3 0 5 1.600 6.500 4.500l-4-1V11h-5v10.500H8V11H3z'],x:['Prisons','Prison','In prison here','M2.500 2.500h19v3.200h-19zM2.500 18.300h19v3.200h-19zM4 5.700h2.700v12.600H4zM10.650 5.700h2.700v12.600h-2.700zM17.300 5.700H20v12.600h-2.700z'],o:['','','Lived or was born here',''],p:['','','Belonged to this parish',''],y:['While the family lived here','While the family lived here','','M5 1.500h14v3h-1.300c0 3.200-1.600 5.500-4.200 7.500 2.600 2 4.200 4.300 4.200 7.500H19v3H5v-3h1.300c0-3.200 1.600-5.500 4.200-7.500-2.600-2-4.200-4.300-4.200-7.500H5z'],k:['What this place is known for','Known for','','M4 1.500h2.600v1.700c4.500-1.800 7.500 1.700 13.900-.3v10.600c-6.400 2-9.400-1.500-13.900.3v8.700H4z'],e:['What happened here','What happened here','','M14 1.500L4 13.500h6.500L8.500 22.500 20 10h-6.800z'],m:['War and service','War and service','','M12 1.500l9 3.200v6.800c0 5.500-3.700 9.300-9 11-5.300-1.700-9-5.500-9-11V4.700zM7 8.500v3.300l5 3.700 5-3.700V8.500l-5 3.700z'],l:['Where families meet','Where families meet','','M1.2000000000000002 12a6.8 6.8 0 1 0 13.6 0a6.8 6.8 0 1 0 -13.6 0zM3.8 12a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0zM9.2 12a6.8 6.8 0 1 0 13.6 0a6.8 6.8 0 1 0 -13.6 0zM11.8 12a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0z'],n:['Well-known names','Well-known name','','M12.00 1.20L14.88 8.64L22.84 9.08L16.66 14.11L18.70 21.82L12.00 17.50L5.30 21.82L7.34 14.11L1.16 9.08L9.12 8.64z'],v:['Still standing or gone','Still standing','','M12 1.500L1.500 7.500V10h21V7.500zM4 11.500h3.200v7H4zM10.400 11.500h3.200v7h-3.200zM16.800 11.500H20v7h-3.200zM1.500 20h21v2.700h-21z'],P:['Places with photos','Photo','','M8.500 4h7l1.700 2.500H21a1.500 1.500 0 011.500 1.500v11A1.500 1.500 0 0121 20.500H3A1.500 1.500 0 011.500 19V8A1.500 1.500 0 013 6.500h3.800zM12 9a4.300 4.300 0 100 8.600A4.300 4.300 0 0012 9z'],H:['Homestead photos','Homestead photo','','M8.500 4h7l1.700 2.500H21a1.500 1.500 0 011.500 1.500v11A1.500 1.500 0 0121 20.500H3A1.500 1.500 0 011.500 19V8A1.500 1.500 0 013 6.500h3.800zM12 9a4.300 4.300 0 100 8.600A4.300 4.300 0 0012 9z']}
const glyphs={},glyph=(c,k,x,y,s,fill)=>{const p=glyphs[k]??=new Path2D(KIND[k][3]);c.save();c.translate(x-s/2,y-s/2);c.scale(s/24,s/24);c.fillStyle=fill;c.fill(p,'evenodd');c.restore()}
const kicon=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',KIND[k][3]);p.setAttribute('fill-rule','evenodd');s.append(p);return s}
// A round sign in the family's color, the same one the map draws.
const MARK='ykemlnv',signOf=p=>KIND[p.k]?.[3]?p.k:[...'yenmlvk'].find(k=>p.m?.[k])||'',gone=p=>!!p.m?.v&&p.m.v.every(x=>x.up!==1)
const kpin=(p,c,k=signOf(p))=>h('span.kpin'+(k==='k'?'.out':'')+(p.poss?'.poss':''),{style:'--c:'+(c||LC[p.l[0]??4])},k?kicon(k):'')
// Short names for the filter buttons.
const SHORT={y:'They lived it',k:'Known for',e:'Family events',m:'War and service',l:'Families meet',n:'Known names',v:'Still standing',P:'All photos',H:'Homestead photos'}
const STANDS=['Gone','Still standing','Rebuilt since'],SIDE=['Howard Madsen','Lorraine Tarum','LeRoy Lake','June Hepola']
// What each filter shows, in one or two plain sentences.
const MNOTE={y:()=>'Battles, fires, floods and hungry years that came to a place while the family was there. Each one names the ancestors the records tie to the place, and how old they were.',k:()=>'What these places are known for from any other time. The family wasn’t part of it, as far as we know.',e:()=>'Drownings, landslides, fires, crimes and court cases, each where a record or a local history puts it.',m:()=>'Where soldiers in the family served. When that isn’t known, the mark is where they lived.',l:d=>`Places where two sides of the family lived near each other. LeRoy Lake and June Hepola were distant cousins many times over: by the links we trust so far, they shared ${d.shared.n} ancestors.`,n:()=>'Homes of the best-known names in the tree. Each one says how sure the link is.',v:()=>'Color means it still stands and you could go and see it. Gray means it is gone or was built new.'}
const kindWords=p=>[...(p.ks||'')].filter(k=>KIND[k][1]).map(k=>KIND[k][1])
// The saved map file keeps totals, family colors and wording from the day it was made. These are worked out again from the people
// when the map opens, so a changed rating or a new ancestor shows here at once.
const HOW=['Every link on the way is found in records.','At least one link on the way is only Probable.','At least one link on the way is only a Lead.','At least one link on the way is in Conflict.','At least one link on the way is not checked yet.']
const isPoss=(who,g)=>who.length?who.every(x=>x[3]):g==='lead'
function livePlaces(d){if(d.lv)return d.lv
 const own=i=>P[i].own||[P[i].g,P[i].b,P[i].l],sides=i=>{const s=[0,1,2,3].filter(l=>LS[l].has(i));return s.length?s:VIEWS.find(v=>v.root===i&&!v.all)?.lines||[]}
 // Someone whose home place is set to a dot belongs in that place's list, even if the place file does not name them yet.
 const homes=new Map;for(const p of P)if(p.j!=null&&!p.x&&!p.o&&p.m==null)(homes.get(p.j)||homes.set(p.j,[]).get(p.j)).push(p.i)
 const sure=x=>{const o=own(x.i);if(o[0]!=null)return {q:o[1],how:'Direct ancestor. '+HOW[o[1]]};const m=/^(.*?The line up to )(.+?): [^.]*(\..*)$/s.exec(x.how||''),k=m&&P.find(p=>own(p.i)[0]!=null&&(p.n===m[2]||p.n.startsWith(m[2]+' ')));return k?{how:m[1]+m[2]+': '+HOW[own(k.i)[1]].replace(/^./,c=>c.toLowerCase()).replace(/\.$/,'')+m[3]}:{}}
 const places=d.places.map(p=>{const have=new Set(p.who.map(x=>x[0])),who=[...p.who,...(homes.get(p.i)||[]).filter(i=>!have.has(i)).map(i=>[i,P[i].n,'The record gives this as the home place',0,'o'])],ids=[...new Set(who.map(x=>x[0]).filter(i=>i!=null))]
  const n=[0,0,0,0];for(const i of ids)for(const l of sides(i))n[l]++
  const l=[0,1,2,3].filter(l=>n[l]).sort((a,b)=>n[b]-n[a]),ys=ids.map(i=>P[i].y).filter(Boolean),m={...p.m}
  // Two families meet where the record ties an ancestor of each to the same place.
  const firm=new Set(who.filter(x=>x[0]!=null&&!x[3]).map(x=>x[0])),at=[0,1,2,3].filter(l=>[...firm].some(i=>LG[l].has(i)))
  if(!m.l?.some(x=>x.b||x.t)){delete m.l;if(at.length>1){const of=at.map(l=>[...firm].filter(i=>LG[l].has(i))),ok=of.map((a,k)=>a.filter(i=>LG[at[k]].get(i)[1]<2).length),both=[...firm].filter(i=>at.filter(l=>LG[l].has(i)).length>1);m.l=[{l:at,n:ok,pos:of.map((a,k)=>a.length-ok[k]),...(both.length&&{both})}]}}
  if(m.n)m.n=m.n.map(x=>({...x,...sure(x)}))
  return {...p,who,l:l.length?l:p.l,m,poss:isPoss(who,p.g),y0:p.y?.length?Math.min(...p.y):ys.length?Math.min(...ys):null,yl:p.y?.length?'':ys.length?'people':'none'}})
 const shared=[...LG[2]].filter(([i,x])=>x[1]<2&&LG[3].get(i)?.[1]<2).length
 return d.lv={...d,places,shared:{n:shared}}}
// Places known only from a lead show from the start, like possible ancestors everywhere else (1 Jan 2027). The box hides them.
{const st={kind:'',slider:false,line:-1,year:2026,leads:true,trips:!phone(),era:false,tab:'journeys'}
window.mapOnly=k=>{st.kind=k;st.tab='places'}
routes.trip=id=>routes.atlas(null,+id)
// One person's dated places, played in order like a journey.
routes.life=async id=>{const d=P[+id]&&!P[+id].x?await detail(+id):{};return d.stops?routes.atlas(null,null,d):routes.person(id)}
routes.atlas=async(id,tripId,one)=>{
 if(st.v!==VIEW){st.v=VIEW;st.line=-1;st.kind=''}
 const [d0,media1]=await Promise.all([mapData(),load('media')]),d=placesOf(d0),cv=h('canvas',{id:'map','aria-label':'Map of family places'}),view=h('div.canvas',cv),dock=h('div.float.dock'),cam={x:0,y:0,k:900},small=phone(),z=small?1.28:1,home=small?'Northern Europe':'Everywhere'
 let sel=id!=null&&d.places[+id]?+id:null,life=one&&{i:-1,t:P[one.i].n,d:dates(P[one.i]),y:one.stops[0][0],l:P[one.i].l,ids:[one.i],stops:one.stops.map(s=>s[1]).filter((j,n,a)=>j!==a[n-1])},trip=life||(tripId!=null?d.trips[tripId]:null),hits=[],queued=false,play=0,trek=0,grow=1,q='',hot=null
 // On a phone the panel is a sheet along the bottom: a strip, half the map, or nearly all of it. Pull or tap its handle.
 const sizes=()=>[0,Math.round(view.clientHeight*.5),view.clientHeight-20];let high=0
 const sheet=n=>{const was=sizes()[Math.min(high,1)],now=sizes()[Math.min(n,1)];high=n;if(small){view.style.setProperty('--dh',sizes()[n]+'px');if(now!==was&&view.isConnected)glide(view,cam,{...cam,y:cam.y-(now-was)/2},draw,220)}view.dataset.sheet=n;grip.setAttribute('aria-label',n?'Make the panel smaller':'Open the panel');grip.setAttribute('aria-expanded',n>0)}
 const grip=h('button.float.grip',{type:'button',onclick:()=>{if(!pulled)sheet(high?0:1)}}),open=h('button.btn.float.openbtn',{type:'button',onclick:()=>sheet(1)},'Places and journeys');let pulled=false
 grip.addEventListener('pointerdown',e=>{pulled=false;const y0=e.clientY,h0=dock.offsetHeight;grip.setPointerCapture(e.pointerId);view.classList.add('pull')
  grip.onpointermove=m=>{if(Math.abs(m.clientY-y0)>6)pulled=true;if(pulled)view.style.setProperty('--dh',Math.max(0,Math.min(sizes()[2],h0+y0-m.clientY))+'px')}
  grip.onpointerup=grip.onpointercancel=()=>{grip.onpointermove=grip.onpointerup=grip.onpointercancel=null;view.classList.remove('pull');if(pulled){const now=dock.offsetHeight;sheet(sizes().map((v,i)=>[Math.abs(v-now),i]).sort((a,b)=>a[0]-b[0])[0][1])}}})
 const eras=[1500,1600,1700,1800,1815,1880,1900,1920,1938,1945,1960,1994]
 const PH=new Map;for(const m of media1)for(const j of m.j||[]){const o=PH.get(j)||{a:[]};o.a.push(m);if(m.hs)o.hs=1;PH.set(j,o)}for(const o of PH.values())o.a.sort((a,b)=>a.o-b.o)
 const isKind=(p,k)=>k==='P'?PH.has(p.i):k==='H'?!!PH.get(p.i)?.hs:MARK.includes(k)?!!p.m?.[k]:!!p.ks?.includes(k)
 // One test for every filter, so the map, the list, the counts and the year chart always agree. skip leaves one filter out.
 const pass=(p,skip)=>!p.off&&(skip==='kind'||!st.kind||isKind(p,st.kind))&&(skip==='leads'||st.leads||!p.poss)&&(skip==='line'||st.line<0||p.l.includes(st.line))&&(skip==='year'||st.year>=2026||p.y0!=null&&p.y0<=st.year)
 const count=k=>d.places.filter(p=>pass(p,'kind')&&isKind(p,k)).length,all=d.places.filter(p=>!p.off)
 const shown=()=>d.places.filter(p=>{if(p.i===sel||trip?.stops.includes(p.i))return true;return !trip&&pass(p)})
 const fits=t=>anyV(t.ids)&&(st.line<0||t.l===st.line||t.ids.some(i=>inL(i,st.line)))&&(st.leads||t.g!=='lead')
 const ready=()=>d.trips.filter(t=>fits(t)&&(st.year>=2026||t.y&&t.y<=st.year)&&t.stops.length>1),trips=()=>trip?[trip]:sel==null&&st.trips&&!st.kind?ready():[]
 const keys=p=>p.l.length?p.l:[4]
 const short=n=>n.split(/[,·(]/)[0].trim()
 const paint=()=>{queued=false;if(!view.clientWidth)return;const [w,hh,dpr]=setup(cv),c=cv.getContext('2d'),eraY=eras.filter(y=>y<=st.year).at(-1)||1500,era=st.era&&bord?.[eraY];eraTag.hidden=!era;if(era)eraTag.textContent=`Borders of ${eraY}`+(st.year>=2026?'. Move the year slider to go back.':'');const shot=base(c,cam,w,hh,dpr,draw,era,false,true);if(maker)maker.hidden=!shot,noNet.hidden=shot||look==='terrain'
  let tipAt=null;for(const t of trips())if(t!==hot)tipAt=trail(c,curve(cam,t.stops.map(j=>d.places[j].pt)),trip?grow:1,LC[t.l>=0&&t.l<4?t.l:4],(trip?4:2.2)*z);if(hot)trail(c,curve(cam,hot.stops.map(j=>d.places[j].pt)),1,LC[hot.l>=0&&hot.l<4?hot.l:4],5.5)
  const bins=[];for(const p of shown().sort((a,b)=>(b.i===sel)-(a.i===sel)||b.who.length-a.who.length)){const [a,b]=project(p.pt),x=a*cam.k+cam.x,y=b*cam.k+cam.y;if(x<-20||x>w+20||y<-20||y>hh+20)continue;const g=trip?null:bins.find(q=>Math.hypot(q.x-x,q.y-y)<(p.i===sel||q.a[0].i===sel?16*z:small?56:cam.k<4000?34:26));g?g.a.push(p):bins.push({x,y,a:[p]})}
  hits=bins;c.textBaseline='middle';const used=bins.map(b=>[b.x-15*z,b.y-15*z,30*z,30*z]);const dk=dock.getBoundingClientRect(),vr=view.getBoundingClientRect();if(!small)used.push([dk.left-vr.left,dk.top-vr.top,dk.width,dk.height])
  for(const b of bins){const n=b.a.length,on=b.a.some(p=>p.i===sel),count=[0,0,0,0,0];for(const p of b.a)for(const l of keys(p))count[l]++;const sign=n>1?'':st.kind&&!'PH'.includes(st.kind)&&isKind(b.a[0],st.kind)?st.kind:signOf(b.a[0]),dull=st.kind==='v'&&b.a.every(gone),r=z*(n>1?14+Math.min(12,Math.log2(n)*2.4):on?14:Math.max(sign?10.5:0,6.5+Math.min(5,Math.log2(1+b.a[0].who.length)*1.3)));b.r=r
   c.save();c.shadowColor='#0007';c.shadowBlur=7;c.shadowOffsetY=2;c.beginPath();c.arc(b.x,b.y,r+2.5,0,7);c.fillStyle='#fff';c.fill();c.restore()
   // The ring shows which families share this spot.
   let a0=-Math.PI/2;const sum=count.reduce((a,b)=>a+b);count.forEach((v,l)=>{if(!v)return;const a1=a0+v/sum*Math.PI*2;c.beginPath();c.moveTo(b.x,b.y);c.arc(b.x,b.y,r,a0,a1);c.fillStyle=dull?'#7d8488':LC[l];c.fill();a0=a1})
   if(n>1){c.beginPath();c.arc(b.x,b.y,r-4.5*z,0,7);c.fillStyle='#fff';c.fill();c.font=`700 ${13*z}px "Hanken Grotesk",sans-serif`;c.fillStyle='#14262c';c.textAlign='center';c.fillText(n,b.x,b.y+1)}
   // What a place is known for from another time is an outlined pin. A possible place, where nobody is firmly tied to it, has a broken ring. Everything else is solid.
   const maybe=b.a.every(p=>p.poss),out=sign==='k'||maybe&&n===1;if(maybe){if(n===1){c.beginPath();c.arc(b.x,b.y,r-3*z,0,7);c.fillStyle='#fff';c.fill()}c.save();c.lineCap='butt';c.beginPath();c.arc(b.x,b.y,r-(n>1?2.2:1.4)*z,0,7);c.setLineDash([3*z,3*z]);c.lineWidth=(n>1?5:3.4)*z;c.strokeStyle='#fff';c.stroke();c.restore()}else if(out){c.beginPath();c.arc(b.x,b.y,r-3*z,0,7);c.fillStyle='#fff';c.fill()}
   if(sign)glyph(c,sign,b.x,b.y,r*(out?1.05:1.25),out?LC[keys(b.a[0])[0]]:'#fff')
   // A camera marks places with photos; a gold one marks a photo of the family's own farm or home.
   const ph=b.a.some(p=>PH.get(p.i)?.hs)?2:n===1&&PH.has(b.a[0].i)?1:0;if(ph){const x=b.x+r*.8,y=b.y-r*.8,q=(ph>1?8.5:7.5)*(small?1.15:1);c.beginPath();c.arc(x,y,q,0,7);c.fillStyle=ph>1?'#ffd34e':'#fff';c.fill();c.lineWidth=1.5;c.strokeStyle='#14262c';c.stroke();glyph(c,'P',x,y,q*1.25,'#14262c')}
   if(on){c.beginPath();c.arc(b.x,b.y,r+6,0,7);c.strokeStyle='#ffd34e';c.lineWidth=4;c.stroke()}}
  farOff(w,hh);c.font=`700 ${14*z}px "Hanken Grotesk",sans-serif`;for(const b of bins){const n=b.a.length,on=b.a.some(p=>p.i===sel);if(!on&&!trip&&(cam.k<4200||small&&(n>1||cam.k<9000)))continue;const s=b.a.find(p=>p.i===sel)||b.a[0],t=short(s.n)+(n>1&&!on?` and ${n-1} more`:''),m=c.measureText(t).width,q=[b.x+b.r+7,b.y-10*z,m,20*z];if(q[0]+m>w-6)q[0]=b.x-b.r-7-m;if(!on&&used.some(u=>q[0]<u[0]+u[2]&&q[0]+q[2]>u[0]&&q[1]<u[1]+u[3]&&q[1]+q[3]>u[1]))continue;used.push(q);c.textAlign='left';c.lineJoin='round';c.lineWidth=4.5;c.strokeStyle='#fffffff2';c.strokeText(t,q[0],b.y);c.fillStyle='#14262c';c.fillText(t,q[0],b.y)}
  if(trip&&grow<1&&tipAt){c.beginPath();c.arc(...tipAt,8,0,7);c.fillStyle='#ffd34e';c.fill();c.strokeStyle='#14262c';c.lineWidth=2.5;c.stroke()}
  if((!shot||look==='satellite')&&(!small||cam.k<60000))words(c,cam,w,hh,used,shot,z)}
 const draw=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}}
 const limit=h('div.float.limit',{hidden:true,role:'status'});let limT=0;view.addEventListener('limit',()=>{limit.textContent=look==='terrain'?'This is as close as the terrain picture goes here. '+(LIVE?'Satellite goes closer.':'The family places zoom in closer.'):'This is as close as the pictures go here.';limit.hidden=false;clearTimeout(limT);limT=setTimeout(()=>limit.hidden=true,3200)})
 const cm=camera(view,cam,draw,{min:420,max:(cx,cy)=>{const x=(cx-cam.x)/cam.k,y=(cy-cam.y)/cam.k;return look==='terrain'?256*2**finest(x,y)*1.6:256*2**closest(x,y)*1.5/Math.min(2,devicePixelRatio||1)}}),pad=()=>small?[60,36,(high?sizes()[1]:92)+(st.slider?84:0),30]:[70,20,96,dock.offsetWidth+20],fly=(pts,most=2**17,p=50)=>glide(view,cam,hold(frame({},pts,view.clientWidth,view.clientHeight,p,most,pad()),view.clientWidth,view.clientHeight),draw,700)
 // The zoom buttons aim at the chosen place, or at the middle of the part of the map that shows.
 const near1=f=>{const w=view.clientWidth,hh=view.clientHeight,p=sel!=null&&project(d.places[sel].pt),x=p&&p[0]*cam.k+cam.x,y=p&&p[1]*cam.k+cam.y;p&&x>0&&x<w&&y>0&&y<hh?cm.zoom(f,x,y):cm.zoom(f,small?w/2:(dock.offsetWidth+16+w)/2,small?(hh-sizes()[Math.min(high,1)])/2:hh/2)}
 const back=(t,u)=>h('a.back',{href:u||'#atlas'},'‹ '+t),group=a=>{const m=new Map;for(const [i,n,t,f,k1] of a){const k=i??n,o=m.get(k);if(!o)m.set(k,[i,n,t,k1||'',!!f]);else{o[3]+=k1||'';o[4]&&=!!f;if(t&&!o[2].includes(t)&&o[2].length<240)o[2]+='; '+t}}return [...m.values()]}
 const ABOUT={'As written':'In the records','Modern name':'Name today',Municipality:'Today in',Years:'Years',Precision:'How exact is the dot','Farm register':'Farm number','Modern visitor address':'Address today'}
 // The people of a place, sorted by what it was to them. A chosen filter comes first.
 const peopleAt=(p,who)=>{const by=new Map,order=[...(KIND[st.kind]?.[2]?st.kind:'')+'xhswcofp',''];for(const x of group(who)){const k=order.find(k=>k===''||x[3]?.includes(k));(by.get(k)||by.set(k,[]).get(k)).push(x)}
  const maybe=f=>f?h('em.pos','Possible'):'',row=([i,n,t,,f])=>i==null?h('div.pl',h('span',h('b',n,maybe(f)),h('small',t))):h('a.pl',{href:'#person-'+i},face(P[i]),h('span',h('b',P[i].n,maybe(f)),h('small',t)))
  return [...new Set(order)].filter(k=>by.has(k)).map(k=>{const a=by.get(k).sort((x,y)=>(y[0]!=null&&P[y[0]].g!=null)-(x[0]!=null&&P[x[0]].g!=null)),n=a.length>9?7:a.length,box=h('div.who2',h('h3',k&&KIND[k][3]?kicon(k):'',k?KIND[k][2]:by.size>1?'Also here':a.length>1?'People here':'Person here',h('small',a.length>1?a.length:'')),plist(a.slice(0,n).map(row)));if(n<a.length)box.append(h('button.btn',{type:'button',onclick:e=>{e.currentTarget.remove();box.querySelector('ul').append(...a.slice(n).map(x=>h('li',row(x))))}},`Show all ${a.length}`));return box})}
 // The marks of a place: history the family lived through, what happened to them, soldiers, shared places, well-known names, and what still stands. What the place is known for from other times has its own box. The chosen filter comes first.
 const srcOf=x=>x.src?h('p.small.msrc',x.src.slice(0,2).map((s,n)=>[n?h('br'):'',ext(s[0],s[1])])):'',whoOf=x=>x.who?h('p.mwho',x.who.map(i=>h('a',{href:'#person-'+i},P[i].n,P[i].b>1?h('small',' '+RATING[P[i].b].toLowerCase()):''))):'',story=(tag,x)=>h('div.mk',tag&&h('small.mtag',tag),x.t&&h('b',x.t),h('p',x.b),whoOf(x),srcOf(x))
 const MSECT={y:a=>a.map(x=>h('div.mk',h('small.mtag',x.yl||x.y),h('b',x.t),h('p',x.b),h('p.wasin',x.at.length>1?'Family here then, and their age:':'From the family here then:'),h('ul.ages',x.at.map(([i,n])=>h('li',h('a',{href:'#person-'+i},P[i].n),n?h('small',n<0?'a baby':`about ${n}`):''))),srcOf(x))),
  k:a=>a.map(x=>story(x.yl||x.y,x)),e:a=>a.map(x=>story(x.s+', '+x.y,x)),
  m:a=>a.map(x=>x.who?.length===1&&!x.t&&!x.src?h('div.mk',h('small.mtag',[x.at?'Served here':'In service',x.y].filter(Boolean).join(', ')),plink(x.who[0]),h('p',x.b,P[x.who[0]].b>1?' '+HOW[P[x.who[0]].b]:'')):story(x.y,x)),
  l:a=>a.map(x=>x.b?story('',x):h('div.mk',h('p',x.l.map((n,i)=>(i?i===x.l.length-1?' and ':', ':'')+SIDE[n]+'’s').join('')+(x.l.length>2?' families were all in this place.':' families were both in this place.')),h('ul.sides',x.l.map((n,i)=>h('li',{style:'--c:'+LC[n]},x.n[i]?[h('b',x.n[i]),' '+(x.n[i]===1?'ancestor':'ancestors')+' of '+SIDE[n],x.pos[i]?`, and ${x.pos[i]} possible`:'']:[h('b',x.pos[i]),' possible '+(x.pos[i]===1?'ancestor':'ancestors')+' of '+SIDE[n]]))),x.both?h('p',h('b',x.both.length),x.both.length===1?' of them belongs to more than one family:':' of them belong to more than one family:'):'',x.both?h('p.mwho',x.both.slice(0,6).map(i=>h('a',{href:'#person-'+i},P[i].n)),x.both.length>6?h('span',`and ${x.both.length-6} more`):''):'')),
  n:a=>a.map(x=>h('div.mk',h('small.mtag',x.t),plink(x.i),x.b?h('p',x.b):'',h('p.sure',{'data-q':x.q},x.how),srcOf(x))),
  v:a=>a.map(x=>h('div.mk',h('small.mtag.stand',{'data-up':x.up},STANDS[x.up]),h('b',x.t),h('p',x.b),srcOf(x)))}
 const marksOf=p=>{const m=p.m||{},o=[...new Set([MARK.includes(st.kind)?st.kind:'',...MARK])].filter(k=>k&&m[k]);return o.map(k=>h('section.marks'+(k==='y'?'.lived':k==='k'?'.known':''),{'data-k':k,style:k==='y'?'--c:'+LC[p.l[0]??4]:null},h('h3',kicon(k),k==='v'?(m.v.every(x=>x.up===1)?'Still standing today':'What stands here today'):KIND[k][0]),MSECT[k](m[k])))}
 const markLine=(p,k)=>{const a=p.m[k];return k==='y'||k==='k'?a.map(x=>`${x.yl||x.y}: ${x.t}`).slice(0,2).join('. '):k==='e'?a.map(x=>`${x.y}: ${x.t}`).slice(0,2).join('. '):k==='m'?(a.length>1?`${a.length} records. `:'')+(a[0].t||P[a[0].who[0]].n):k==='l'?a[0].t||a[0].l.map(n=>SIDE[n].split(' ').pop()).join(' and '):k==='n'?a.map(x=>P[x.i].n).slice(0,3).join(', ')+(a.length>3?` and ${a.length-3} more`:''):a.map(x=>x.t+'. '+STANDS[x.up]).join('. ')}
 const showPlace=p=>{const near=d.trips.filter(t=>anyV(t.ids)&&t.stops.includes(p.i)),who=p.who.filter(x=>st.leads||!x[3]),shots=PH.get(p.i)?.a||[],lost=p.who.length-who.length,hint=who.length?'':!VIEW.all&&livePlaces(d0).places[p.i].who.length?h('div.nobody',h('p',`Nobody ${VIEW.one!=null?'on the '+VIEW.s+' line':'on '+VIEW.s+'’s side'} is tied to this place. ${(n=>n===1?'One person from the rest of the tree is':n.toLocaleString()+' people from the rest of the tree are')(new Set(livePlaces(d0).places[p.i].who.map(x=>x[0]??x[1])).size)}.`),h('button.btn',{type:'button',onclick:()=>pickView('scott')},'Show everyone')):lost?h('div.nobody',h('p',`${lost===1?'One person is':'More people are'} tied to this place, but only as a possibility, and possible places are switched off.`),h('button.btn',{type:'button',onclick:()=>{st.leads=true;const b=$('#mapleads');if(b)b.checked=true;showPlace(p);all1()}},'Show them')):h('p.nobody','This place came up in the research, but the record does not tie a person to it yet.')
  dock.replaceChildren(back('All places and journeys'),h('div',h('h2',p.n),h('p.soft',(p.about.find(a=>a[0]==='Region')||[])[1]||''),p.poss&&h('p.soft.small','Possible place. Nobody is firmly tied to it yet.'),p.ks&&h('div.kinds',[...p.ks].filter(k=>KIND[k][1]).map(k=>h('span',{style:'--c:'+LC[p.l[0]??4]},kicon(k),KIND[k][1])))),
   shots.length?h('div.pics.just.here',shots.map(m=>h('button',{type:'button',style:m.w?`--r:${Math.max(.6,m.w/m.h).toFixed(3)}`:null,onclick:()=>photo(m,shots)},h('img',{src:m.w>m.h&&m===shots[0]?'img/'+m.n+'.jpg':thumb(m),alt:m.t,loading:'lazy'}),h('span',h('i.ptag'+(m.hs?'.hs':''),m.hs?'The family’s farm or home':'The area'),m.t,m.lim&&h('small.soft',m.lim))))):'',
   LIVE?h('div.row',h('button.btn',{type:'button',id:'above',onclick:()=>{choose('satellite');fly([p.pt],2**24)}},'See it from above')):h('p',ext('See it from above in Google Maps',above(p.pt))),
   h('ul.facts',p.about.filter(a=>a[0]!=='Region'&&a[1]!==p.n&&a[1]!==short(p.n)).map(a=>h('li',h('span',ABOUT[a[0]]||a[0]),h('b',a[1])))),
   ...marksOf(p),
   ...peopleAt(p,who),hint,nearBox(p,who),
   near.length?h('div',h('h3','Journeys through here'),plist(near.map(tripRow))):'',
   p.notes.length?h('details',h('summary','Research notes'),h('div.note.small',p.notes.map(n=>h('p',n)))):'',
   h('p',ext('Open in OpenStreetMap',`https://www.openstreetmap.org/?mlat=${p.pt[0]}&mlon=${p.pt[1]}#map=13/${p.pt[0]}/${p.pt[1]}`)));dock.scrollTop=0}
 const tripRow=t=>h('a.pl.tr',{href:'#trip-'+t.i,style:`--c:${LC[t.l>=0&&t.l<4?t.l:4]}`,onmouseenter:()=>{if(!trip&&sel==null){hot=t;draw()}},onmouseleave:()=>{if(hot){hot=null;draw()}}},h('i.line'),h('span',h('b',t.t),h('small',t.d+(t.g==='lead'?', a lead':''))))
 const run=()=>{cancelAnimationFrame(trek);if(calm.matches){grow=1;return draw()}const t0=performance.now()+650,ms=1500+trip.stops.length*350,f=()=>{grow=Math.max(0.001,Math.min(1,(performance.now()-t0)/ms));draw();if(grow<1)trek=requestAnimationFrame(f)};f()}
 const showLife=()=>{const p=P[one.i];dock.replaceChildren(back('Profile of '+p.n,'#person-'+one.i),h('div',h('h2',p.n),h('p.soft',[dates(p),about(p)].filter(Boolean).join(', '))),h('div.row',h('button.btn.solid',{type:'button',onclick:run},'Play this life')),h('div',{style:color(p)},one.stops.map(([y,j,t])=>h('a.step1',{href:'#atlas-'+j},h('b',y),h('span',h('strong',short(d.places[j].n)),h('small',t))))),h('p.soft.small','Lines join the places in date order. They aren’t a known route.'));dock.scrollTop=0}
 const showTrip=()=>{const all=d.trips.filter(fits).filter(t=>t.stops.length>1).sort((a,b)=>a.y-b.y),n=all.indexOf(trip);dock.replaceChildren(back('All places and journeys'),h('div',h('h2',trip.t),h('p.soft',trip.d)),h('p',trip.s),h('div.row',h('button.btn.solid',{type:'button',onclick:run},'Play the journey'),n>0&&h('a.btn',{href:'#trip-'+all[n-1].i,'aria-label':'Earlier journey'},'‹'),n>=0&&n<all.length-1&&h('a.btn',{href:'#trip-'+all[n+1].i,'aria-label':'Later journey'},'›')),
   h('div',h('h3','Stops'),h('ol.way',{style:`--c:${LC[trip.l>=0&&trip.l<4?trip.l:4]}`},trip.stops.map(j=>h('li',h('a',{href:'#atlas-'+j},d.places[j].n))))),trip.ids.length?h('div',h('h3','Travelers'),plist(trip.ids.map(i=>plink(i)))):'');dock.scrollTop=0}
 const heads=p=>new Set(p.who.filter(x=>st.leads||!x[3]).map(x=>x[0]??x[1])).size,crowd=n=>n+(n===1?' person':' people')
 const rough=p=>/^Only the parish/.test((p.about.find(a=>a[0]==='Precision')||[])[1]||'')?'only the parish is known':''
 const placeRow=(p,hit)=>{const ph=PH.get(p.i),mk=MARK.includes(st.kind)&&p.m?.[st.kind]?st.kind:'';return h('a.pl',{href:'#atlas-'+p.i},mk?kpin(p,mk==='v'&&gone(p)?'#7d8488':'',mk):kpin(p),h('span',h('b',short(p.n),p.poss?h('em.pos','Possible'):''),hit?.length?h('small.hit',hit.slice(0,2).join(', ')+(hit.length>2?` and ${hit.length-2} more`:'')):'',h('small',mk?markLine(p,mk):[kindWords(p).slice(0,2).join(' and ').replace(/ and (.)/,(m,a)=>' and '+a.toLowerCase()),(p.about.find(a=>a[0]==='Region')||[])[1],heads(p)&&crowd(heads(p)),rough(p)].filter(Boolean).join(', '))),ph&&h('img.fpic'+(ph.hs?'.hs':''),{src:thumb(ph.a[0]),alt:ph.hs?'Photo of the homestead':'Photo of the area',loading:'lazy'}))}
 // Every filter in use is named above the list, with the number of places it leaves, and each can be taken off there.
 const inUse=()=>[st.kind&&[KIND[st.kind][0],()=>{st.kind='';fit()}],st.line>=0&&[LINE[st.line]+' only',()=>{st.line=-1;const b=$('#mapline');if(b)b.value=-1}],!st.leads&&['Possible places hidden',()=>{st.leads=true;const b=$('#mapleads');if(b)b.checked=true}],st.year<2026&&['By '+st.year,()=>{stop();setYear(2026)}]].filter(Boolean)
 const tells=()=>{const u=inUse(),n=shown().length,no=st.year<2026?d.places.filter(p=>pass(p,'year')&&p.y0==null).length:0;return h('div.inuse',h('p',st.tab==='places'?[h('b',n.toLocaleString()),n===all.length?' places':` of ${all.length} places`]:(k=>[h('b',k),` ${k===1?'journey':'journeys'}`])(ready().length),no?`. ${no} more ${no===1?'has':'have'} no year on record, so the slider can’t place ${no===1?'it':'them'}`:'','.'),u.length?h('div',u.map(([t,f])=>h('button.chip',{type:'button','aria-label':'Remove filter: '+t,onclick:()=>{f();all1()}},t,h('span.x1',{'aria-hidden':'true'},'×')))):'')}
 // The list follows every control on the map.
 const all1=()=>{tell();bars();draw();bar.querySelector('.fold')?.dispatchEvent(new Event('change'));if(sel==null&&!trip)dock.fill?.()}
 const key=()=>h('details.mkey',{ontoggle:e=>{st.key=e.currentTarget.open},open:!!st.key},h('summary',h('span','What the marks mean'),h('span.sw',{'aria-hidden':'true'},VIEW.lines.map(l=>h('i',{style:'--c:'+LC[l]})))),h('ul',
  ...VIEW.lines.map(l=>h('li',h('span.kpin',{style:'--c:'+LC[l]}),SIDE[l]+'’s family')),VIEW.lines.length>1&&h('li',h('span.kring',{style:`background:conic-gradient(${VIEW.lines.map((l,k,a)=>`${LC[l]} ${k/a.length*360}deg ${(k+1)/a.length*360}deg`).join(',')})`},h('i','12')),'Places close together. The number is how many places, not people, and the ring shows whose. Press it to zoom in.'),
  h('li',h('span.kpin.poss',{style:'--c:'+LC[VIEW.lines[0]]}),'A possible place. Nobody is firmly tied to it yet.'),h('li',h('span.kpin.out',{style:'--c:'+LC[VIEW.lines[0]]},kicon('k')),'Known for something from another time. The family was not part of it.'),
  h('li',h('span.kcam.gold',kicon('P')),'A photo of the family’s own farm or home'),h('li',h('span.kcam',kicon('P')),'A photo of the area'),h('li',h('span.kpin',{style:'--c:#4b5a60'},kicon('h')),'A sign inside a dot says what the place was: a homestead, church, school and so on. The buttons above name each sign.'),
  h('li',h('span.kline',{style:'--c:'+LC[VIEW.lines[0]]}),'A journey. The line joins the stops. It is not a known route.'),h('li.soft','A dot is often the middle of a village or parish, not one house. Each place says how exact it is.')))
 // How many ancestors of the chosen tree have a place on this map at all.
 const cover=()=>{const on=new Set(livePlaces(d0).places.flatMap(p=>p.who.map(x=>x[0]))),A=[...VIEW.A].filter(i=>i!==364),n=A.filter(i=>on.has(i)).length;return h('p.soft.small.cover',`${n.toLocaleString()} of ${A.length.toLocaleString()} ancestors${VIEW.all?'':' in this tree'} are on the map. `,n<A.length?h('a',{href:'#where-off'},`See the ${(A.length-n).toLocaleString()} who are not`):'')}
 const listing=()=>{const body=h('div.dlist'),top=h('div'),fill=()=>{const n=norm(q.trim()),names=p=>n?[...new Set(p.who.filter(x=>(st.leads||!x[3])&&norm(x[1]||P[x[0]]?.n).includes(n)).map(x=>x[0]!=null?P[x[0]].n:x[1]))]:[],hit=p=>!n||norm(p.n+' '+p.about.map(a=>a[1]).join(' ')).includes(n)||names(p).length>0;top.replaceChildren(tells())
   if(st.tab==='journeys'){const L=ready().filter(t=>!n||norm(t.t+' '+t.d+' '+t.ids.map(i=>P[i].n).join(' ')+' '+t.stops.map(j=>d.places[j].n).join(' ')).includes(n)).sort((a,b)=>a.y-b.y);return body.replaceChildren(!st.trips||st.kind?h('div.mnote',h('p',st.kind?'The lines are off the map while only one kind of place shows.':'The lines are switched off on the map.'),h('button.btn',{type:'button',onclick:()=>{st.trips=true;const b=$('#trips');if(b)b.checked=true;if(st.kind)st.kind='';if(small)sheet(0);listing();all1();fit()}},'Show the lines')):'',L.length?plist(L.map(tripRow)):h('p.mnote',n?`No journey matches “${q.trim()}”.`:'No journeys fit these choices.'))}
   const L=shown().filter(hit),more=n?all.filter(p=>!pass(p)&&p.i!==sel&&hit(p)).length:0
   body.replaceChildren(MNOTE[st.kind]&&!n?h('p.mnote',MNOTE[st.kind](d)):'',more?h('div.mnote',h('p',`${more} more ${more===1?'place matches but is':'places match but are'} hidden by the filters above.`),h('button.btn',{type:'button',onclick:()=>{for(const [,f] of inUse())f();all1()}},'Show '+(more===1?'it':'them'))):'',
    !L.length&&!more?h('p.mnote',n?`Nothing on the map matches “${q.trim()}”. The search at the top of the page covers everyone, on the map or not.`:'No place fits all of these choices.'):'',
    plist(L.sort((a,b)=>'yk'.includes(st.kind||'-')&&a.m?.[st.kind]&&b.m?.[st.kind]?(a.m[st.kind][0].y??9999)-(b.m[st.kind][0].y??9999):b.who.length-a.who.length).map(p=>placeRow(p,names(p)))),n?'':cover())}
  const tab=(k,t)=>h('button',{type:'button','aria-pressed':String(st.tab===k),onclick:()=>{st.tab=k;listing();if(small&&!high)sheet(1)}},t)
  dock.replaceChildren(h('div.seg.fullw',tab('journeys','Journeys'),tab('places','Places')),small?'':filters(),key(),h('input.box',{type:'search',id:'mapq',value:q,placeholder:st.tab==='journeys'?'Find a journey':'Find a place or a person','aria-label':'Find on the map',onfocus:()=>{if(small&&high<2)sheet(2)},oninput:e=>{q=e.target.value;fill()}}),top,body,mapLinks(''),LIVE?'':h('p.soft.small','For satellite pictures inside the map, open “Open Madsen Tree and Atlas.html” in the _Ancestry folder on your computer. Claude pages can’t load outside pictures.'),h('p.credit','Relief: Mapzen terrain tiles, from SRTM, GMTED2010, ETOPO1, Kartverket and others. Lakes, borders and towns: Natural Earth.'));dock.fill=fill;fill()}
 cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,b=hits.map(q=>[Math.hypot(q.x-x,q.y-y)-q.r,q]).sort((a,b)=>a[0]-b[0])[0];if(!b||b[0]>(small?16:8))return
  if(b[1].a.length===1)location.hash='atlas-'+b[1].a[0].i
  else{// Zoom in when that pulls the places apart. When it can't, list them.
   const pts=b[1].a.map(p=>p.pt),u=pts.map(project),[mx,my]=u[0],most=look==='terrain'?256*2**finest(mx,my)*1.6:2**22,to=frame({},pts,view.clientWidth,view.clientHeight,70,most,pad()).k,wide=Math.max(...u.map(q=>Math.hypot(q[0]-mx,q[1]-my)))*to
   if(wide>(small?60:30)&&to>cam.k*1.02)fly(pts,most,70);else{const one=wide<2;dock.replaceChildren(back('All places and journeys'),h('div',h('h2',b[1].a.length+' places here'),h('p.soft',one?'They share one dot, because these places have not been located more closely than this.':'They are too close together to show apart.')),plist(b[1].a.map(p=>placeRow(p))));dock.scrollTop=0;if(small)sheet(1)}}})
 cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect(),b=hits.find(q=>Math.hypot(q.x-e.clientX+r.left,q.y-e.clientY+r.top)<q.r+4);cv.style.cursor=b?'pointer':'';if(b)tip(e,h('b',b.a.length>1?b.a.length+' places':b.a[0].n+(b.a[0].poss?' (possible)':'')),...(b.a.length>1?[h('span',b.a.slice(0,5).map(p=>short(p.n)).join(', ')+(b.a.length>5?` and ${b.a.length-5} more`:''))]:[h('span',[...kindWords(b.a[0]),heads(b.a[0])?crowd(heads(b.a[0])):'nobody tied to it yet',rough(b.a[0])].filter(Boolean).join(', ')+(PH.get(b.a[0].i)?.hs?'. Photo of the homestead':PH.has(b.a[0].i)?'. Photo':''))]));else tip()});cv.addEventListener('mouseleave',()=>tip())
 const regions={'Everywhere':[[43,-100],[70.4,32]],'Northern Europe':[[54.6,4],[70.4,31]],'Minnesota and Dakota':[[43.6,-99],[47.6,-93.5]],'Denmark':[[55.4,8],[57.7,11.4]],'Sogn and Bergen':[[60.2,5],[61.5,8]],'Finnskogen':[[59.9,11.4],[60.7,13]],'Northern Finland':[[63.2,23],[66.3,30]],'Arctic coast':[[69.2,28],[70.6,33]]}
 const fit=()=>{sel==null&&!trip&&(st.kind||!VIEW.all)&&shown().length?fly((a=>{const e=a.filter(p=>p[1]>-30);return (small||st.kind==='n'||!st.kind)&&e.length>a.length*.6?e:a})(shown().map(p=>p.pt)),2**15,small?34:50):sel==null&&!trip?fly(regions[home],2**20,small?0:16):trip?fly(trip.stops.map(j=>d.places[j].pt),2**16,60):fly([d.places[sel].pt],look==='terrain'?2**15:2**22)}
 // The slider sits on a small chart: in each ten years, the number of places with someone from the family alive then.
 const hist=h('canvas.hist',{title:'Each bar is ten years: how many of these places belonged to someone alive then',role:'img','aria-label':'How many places belonged to someone alive in each ten years since 1500'}),range=h('input',{type:'range',id:'yr',min:1500,max:2026,value:st.year,'aria-label':'Show places up to this year',oninput:e=>{stop();setYear(+e.target.value)}}),out=h('output',{for:'yr'})
 const setYear=y=>{st.year=y;range.value=y;out.textContent=y>=2026?'All years':'By '+y;all1()}
 const bars=()=>{if(!hist.clientWidth)return;const [w,hh,dpr]=setup(hist),c=hist.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,hh);const n=new Array(53).fill(0);for(const p of d.places){if(!pass(p,'year'))continue;const at=new Set,add=(y,e)=>{for(let k=Math.max(0,Math.floor((y-1500)/10));k<=Math.min(52,Math.floor((e-1500)/10));k++)at.add(k)};let any=0;for(const x of p.who){const o=x[0]!=null&&(st.leads||!x[3])&&P[x[0]];if(o&&o.y){any=1;add(o.y,o.e||o.y)}}if(!any&&p.y0)add(p.y0,p.y0);for(const k of at)n[k]++}const m=Math.max(...n,1),col=getComputedStyle(hist).color;n.forEach((v,i)=>{c.globalAlpha=1500+i*10<=st.year?.9:.25;c.fillStyle=col;const b=v/m*(hh-2);c.fillRect(8+i/53*(w-16)+1,hh-b,(w-16)/53-2,b)})}
 const stop=()=>{clearInterval(play);play=0;pb.textContent='Play'},pb=h('button.btn.solid',{type:'button',onclick:()=>{if(play)return stop();if(trip||sel!=null){routes.atlas.play=true;location.hash='atlas';return}pb.textContent='Stop';let y=st.year>=2026?1500:st.year;play=setInterval(()=>{y=Math.min(2026,y+2);setYear(y);if(y>=2026)stop()},60)}},'Play')
 const check=(id,k,t,f)=>h('label.chip',h('input',{type:'checkbox',id,checked:st[k],onchange:async e=>{st[k]=e.target.checked;await f?.();all1()}}),t)
 // Show only one kind of place, or only places with photos.
 const sets=new Set,pill=h('button.btn.float.fpill',{type:'button',onclick:()=>only('')}),tell=()=>{for(const b of sets)for(const x of b.querySelectorAll('button')){const n=count(x.dataset.k);x.setAttribute('aria-pressed',String(x.dataset.k===st.kind));x.querySelector('small').textContent=n;x.disabled=!n&&x.dataset.k!==st.kind}pill.hidden=!st.kind||sel!=null||!!trip;if(st.kind)pill.replaceChildren(kicon(st.kind),(small&&SHORT[st.kind]||KIND[st.kind][0])+' ',h('b',count(st.kind)),h('span.x1',{'aria-hidden':'true'},'×'));pill.setAttribute('aria-label',`Showing only ${KIND[st.kind||'h'][0].toLowerCase()}. Show everything again`)}
 const only=k=>{st.kind=st.kind===k?'':k;tell();if(sel!=null||trip){location.hash='atlas';return}if(st.kind)st.tab='places';if(small)bar.querySelector('.fold.open')?.previousElementSibling.click();listing();fit();draw()}
 const filters=()=>{sets.clear();const b=h('div.kfs',{role:'group','aria-label':'Show only'},[['What it was','hfcswx'],['What happened','ykemln'],['See it today','vPH']].map(([t,ks])=>h('div',h('h3.kft',t),h('div.kfilter',[...ks].map(k=>[k,all.some(p=>isKind(p,k))&&count(k)]).filter(x=>x[1]!==false).map(([k,n])=>h('button',{type:'button','data-k':k,disabled:!n&&st.kind!==k,'aria-pressed':String(st.kind===k),class:k==='H'?'gold':'',onclick:()=>only(k)},kicon(k),h('span',SHORT[k]||KIND[k][0]),h('small',n)))))));sets.add(b);return b}
 const region=()=>h('select',{id:'region','aria-label':'Go to a region',onchange:e=>{const n=e.target.value;e.target.value='';if(n)fly(regions[n],2**20,small?0:n==='Everywhere'?16:30)}},h('option',{value:'',selected:true},'Go to a region'),Object.keys(regions).filter((n,k)=>k<2||VIEW.all||(([a,b])=>d.places.some(p=>!p.off&&p.pt[0]>a[0]&&p.pt[0]<b[0]&&p.pt[1]>a[1]&&p.pt[1]<b[1]))(regions[n])).map(n=>h('option',{value:n},n==='Everywhere'?'Europe and America':n)))
 const bar=h('div.float.bar1.mapbar',h('h1','Map'),!small&&region(),...folded(()=>(st.line>=0)+!st.leads+st.era+!!st.kind+(st.year<2026),'Options',small&&filters(),small&&region(),
  VIEW.lines.length>1&&h('select',{id:'mapline','aria-label':'Family',onchange:e=>{st.line=+e.target.value;all1()}},lineOpts('All families').map(([i,n])=>h('option',{value:i,selected:st.line===i},n))),
  check('trips','trips','Journeys'),check('mapleads','leads','Possible places'),small&&check('slider','slider','Year slider',()=>{view.classList.toggle('slid',st.slider);if(!st.slider){stop();if(st.year<2026)setYear(2026)}else requestAnimationFrame(bars)}),check('era','era','Old borders',async()=>{if(st.era&&!bord){const b=await load('borders');bord=Object.fromEntries(Object.entries(b).map(([k,x])=>[k,shapes(x,true)]))}if(small&&st.era&&!st.slider){st.slider=true;const b=$('#slider');if(b)b.checked=true;view.classList.add('slid');requestAnimationFrame(bars)}})))
 // Satellite, streets or our own terrain. The choice is remembered on this computer.
 const choose=k=>{look=k;try{localStorage.setItem('maplook',k)}catch{}for(const b of looks.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.k===k));credit();if(k==='terrain'){const x=(view.clientWidth/2-cam.x)/cam.k,y=(view.clientHeight/2-cam.y)/cam.k,m=256*2**finest(x,y)*1.6;if(cam.k>m)cm.zoom(m/cam.k,view.clientWidth/2,view.clientHeight/2)}draw()}
 const looks=h('div.float.seg.looks',{role:'group','aria-label':'Map picture'},LIVE?[['satellite','Satellite'],['streets','Streets'],['terrain','Terrain']].map(([k,t])=>h('button',{type:'button','data-k':k,'aria-pressed':String(look===k),onclick:()=>choose(k)},t)):h('a',{href:'#',target:'_blank',rel:'noopener noreferrer',id:'sat',onpointerdown:e=>aim(e.currentTarget),onfocus:e=>aim(e.currentTarget),title:'Opens this part of the map in Google Maps'},'Satellite in Google Maps'))
 if(small){const f=bar.querySelector('.fold');f.prepend(looks);f.append(h('button.btn.solid',{type:'button',onclick:()=>{f.previousElementSibling.click();fly(regions.Everywhere,2**20,0)}},'Show Europe and America'))}
 // Places that lie on a part of the world the map is not showing get a button, so an empty edge never looks like the whole family.
 const WORLD=[['America',p=>p.pt[1]<-30],['Asia',p=>p.pt[1]>60],['Europe',p=>p.pt[1]>=-30&&p.pt[1]<=60]],eraTag=h('span.etag',{hidden:true}),away=h('div.away'),pills=h('div.float.pills',pill,away,eraTag);let was=''
 function farOff(w,hh){const out=[];if(sel==null&&!trip&&cam.k<9000){const L=shown(),x0=small?0:dock.offsetWidth;for(const [t,f] of WORLD){const a=L.filter(f);if(a.length&&!a.some(p=>{const [u,v]=project(p.pt),x=u*cam.k+cam.x,y=v*cam.k+cam.y;return x>x0&&x<w&&y>0&&y<hh}))out.push([t,a])}}
  const k=out.map(([t,a])=>t+a.length).join();if(k===was)return;was=k;away.replaceChildren(...out.map(([t,a])=>h('button.btn',{type:'button',onclick:()=>fly(a.map(p=>p.pt),2**14,small?40:60)},`${a.length} more in ${t}`)))}
 const aim=a=>{const x=(view.clientWidth/2-cam.x)/cam.k,y=(view.clientHeight/2-cam.y)/cam.k,p=sel!=null?d.places[sel].pt:[Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI,x*360-180];a.href=above(p,sel!=null?16:Math.max(3,Math.min(18,Math.round(Math.log2(cam.k/256)))))}
 const maker=LIVE&&h('div.float.maker',{hidden:true}),noNet=h('div.float.limit.nonet',{hidden:true,role:'status'},'The live pictures need an internet connection. This is the terrain map.'),credit=()=>{if(maker&&SERVICE[look])maker.textContent=SERVICE[look][2]};credit()
 const ro=new ResizeObserver(()=>{if(small&&!view.classList.contains('pull'))view.style.setProperty('--dh',sizes()[high]+'px');bars();draw()}),mo=new MutationObserver(draw),mq=matchMedia('(prefers-color-scheme:dark)')
 aim(looks.querySelector('a')||{});view.append(dock,grip,open,limit,pills,small?'':looks,...(maker?[maker,noNet]:[]),h('div.float.years',pb,h('div.slide',hist,range),out),zoomer({zoom:near1},fit))
 tell();sheet(sel!=null||trip?1:0);if(life)showLife();else if(trip)showTrip();else if(sel!=null)showPlace(d.places[sel]);else listing()
 return {full:true,view:h('div.stage',bar,h('div.split',view)),leave:()=>{clearInterval(play);cancelAnimationFrame(trek);ro.disconnect();mo.disconnect();mq.removeEventListener('change',draw);routes.atlas.cam={...cam};if(sel==null&&!trip)routes.atlas.wide={cam:{...cam},v:VIEW,k:st.kind,w:view.clientWidth}},
  ready:()=>{view.classList.toggle('slid',st.slider);if(small)view.style.setProperty('--dh',sizes()[high]+'px');ro.observe(view);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});mq.addEventListener('change',draw);const old=routes.atlas.cam;if(old)Object.assign(cam,old);else hold(frame(cam,regions[home],view.clientWidth,view.clientHeight,small?0:16,2**20,pad()),view.clientWidth,view.clientHeight);setYear(st.year)
   if(trip){grow=.001;fit();run()}else if(sel!=null)fit();else if((W=>W&&W.v===VIEW&&W.k===st.kind&&W.w===view.clientWidth)(routes.atlas.wide))glide(view,cam,{...routes.atlas.wide.cam},draw,500);else if(st.kind||old||!VIEW.all)fit();if(routes.atlas.play){routes.atlas.play=false;pb.click()}document.fonts?.ready.then(draw)}}
}}

;
// depth.js
// How far back each line goes, and where it ends.
{const GOAL_G=GOAL,ns='http://www.w3.org/2000/svg'
const settled=p=>p.u.filter(([,g])=>g<2),leadsOf=p=>p.u.filter(([,g])=>g===2||g===3||g===4)
// A line ends at a settled ancestor with no settled parent. Living people are never line ends.
window.lineEnd=p=>p.g>0&&p.b<2&&!settled(p).length
window.lineLead=p=>leadsOf(p).length>0
// Every ancestor of one person, each placed once, on the shortest way down to them.
function lineage(root,unsettled){const at=new Map([[root,{i:root,d:0,kids:[],r:0,ok:true}]]);let q=[at.get(root)]
 const put=(n,list)=>{for(const [a,g] of list)if(!at.has(a)){const c={i:a,d:n.d+1,kids:[],r:g,ok:n.ok&&g<2,from:n};at.set(a,c);n.kids.push(c);q.push(c)}}
 for(const n of q)put(n,settled(P[n.i]))
 // Unsettled parents come second, so they never take a place that a settled line reaches.
 if(unsettled){q=[...at.values()];for(const n of q)put(n,n.ok?leadsOf(P[n.i]):[...settled(P[n.i]),...leadsOf(P[n.i])])}
 return at}
// Draws every line to its full depth, so an ancestor reached twice is drawn twice. Only a per-path cycle guard stops a walk.
// The first copy on a settled line is drawn in full colour (on a lead only when no settled line reaches the person).
// Every other copy is marked dup and keeps the first copy in n.main.
function lineageFull(root,unsettled){const path=new Set
 const walk=(i,d,r,ok,from)=>{if(path.has(i))return null
  const n={i,d,kids:[],r,ok,from};path.add(i)
  const add=list=>{for(const [a,g] of list){const c=walk(a,d+1,g,ok&&g<2,n);if(c)n.kids.push(c)}}
  add(settled(P[i]));if(unsettled)add(leadsOf(P[i]))
  path.delete(i);return n}
 const top=walk(root,0,0,true),all=[],main=new Map,list=n=>{all.push(n);n.kids.forEach(list)};list(top)
 for(const ok of [true,false])for(const n of all)if(n.ok===ok&&!main.has(n.i)&&!(n.from&&n.from.dup))main.set(n.i,n);else if(n.ok===ok)n.dup=true
 for(const n of all)if(n.dup){n.main=main.get(n.i);if(!n.main){n.dup=false;main.set(n.i,n)}else(n.main.also??=[]).push(n)}
 top.all=all;return top}
const pathOf=n=>{const a=[];for(let k=n;k;k=k.from)a.unshift(k);return a}
// Names the line a copy hangs on: the great-grandparent, or the person below whom the two copies part if that is further back.
function lineOf(n,m){const a=pathOf(n),b=pathOf(m);let k=0;while(a[k]&&b[k]&&a[k].i===b[k].i)k++
 const at=a[Math.min(a.length-1,Math.max(k,st.root===VIEW.root?Math.max(1,3-(P[st.root].g||0)):k))];return at}
// For each generation: places in the tree, places filled by a settled link, places set aside as unknown, and the years.
function generations(top,deepest){const rows=[...Array(deepest+1).keys()].map(d=>({d,all:2**d,found:0,aside:0,ys:[],gaps:[]}))
 for(const n of top.all)if(n.ok&&n.d<=deepest){const r=rows[n.d],p=P[n.i];r.found++;if(p.x)r.live=1;if(p.y&&/^(c\. |b\. |b\. c\. )?\d{4}/.test(p.d||''))r.ys.push(p.y)
  const miss=2-settled(p).length;if(miss>0&&n.d<deepest){const ok=unknownOk(n.i);rows[n.d+1].gaps.push([n.i,miss,ok]);if(ok)for(let d=n.d+1,w=miss;d<=deepest;d++,w*=2)rows[d].aside+=w}}
 for(const r of rows){r.ys.sort((a,b)=>a-b);r.left=r.all-r.found-r.aside;r.state=r.found===r.all?'full':r.left<=0?'aside':''}
 return rows}
// The share of the tree (both parents counted evenly at every step) with a settled ancestor on record by year v.
const reaches=(n,v)=>P[n.i].y&&P[n.i].y<=v?1:n.kids.filter(k=>k.ok).reduce((s,k)=>s+reaches(k,v)/2,0)
const span=(r,short)=>{const a=r.ys[0],b=r.ys.at(-1);return a==null?'':a===b?String(a):short&&String(a).slice(0,2)===String(b).slice(0,2)?a+'–'+String(b).slice(2):a+'–'+b}
// to and from limit the chart to a run of generations (0 means no limit). g is the generation open in the status table.
const st={by:'gen',root:364,l:-1,k:'end',s:'deep',n:40,to:0,from:0,w:'open',wn:10};window.depthSt=st
routes.depth=async id=>{
 // GOAL_Y is about when generation 23 lived, at the pace of this tree (learn.mjs).
 // What lies beyond a line end is read from the links themselves, so a possible parent is never missed.
 const {pace}=await load('learn'),GOAL_Y=Math.round(pace.at23/10)*10,next=new Map;for(const i of VIEW.A){const o=P[i].u.filter(u=>u[1]>1).map(([p,g])=>({c:i,p,g}));if(o.length)next.set(i,o)}
 if(st.v!==VIEW){st.v=VIEW;st.l=-1}
 st.root=id&&P[+id]&&(P[+id].g!=null||+id===364)?+id:VIEW.root;const over=VIEW.A.has(st.root)?VIEW.root:st.root
 const whole=[...lineage(over).values()].filter(n=>n.d),ends=whole.map(n=>P[n.i]).filter(lineEnd),one=whole.map(n=>P[n.i]).filter(p=>p.g>1&&settled(p).length===1),deep=Math.max(...whole.map(n=>P[n.i].g??n.d)),reach=(P[over].g||0)+Math.max(...lineageFull(over,true).all.map(n=>n.d)),old=whole.map(n=>P[n.i]).filter(p=>p.y).sort((a,b)=>a.y-b.y)[0]
 const chart=h('div.icicle'),crumb=h('div.row'),list=h('div'),table=h('div'),branch=lineage(st.root),inBranch=p=>branch.has(p.i)
 const base0=P[st.root].g||0,deepAll=base0+Math.max(...lineageFull(st.root,true).all.map(n=>n.d)),num=v=>v.toLocaleString('en-US')
 // The limits that hold for this chart. A choice that does not fit this tree is kept for the next one, and counts as no limit here.
 const lim=()=>{const to=st.to>base0&&st.to<deepAll?st.to:0,from=st.from>base0+1&&st.from<=(to||deepAll)?st.from:0;return {to,from}}
 // Status by generation. Places are counted line by line, as the chart draws them. Gaps and their reasons come from standing().
 const S=await standing(),J=await load('journal'),notes=new Map;for(const e of J)for(const x of String(e.k||'').split('-'))if(x!==''){const a=notes.get(+x);a?a.push(e):notes.set(+x,[e])}
 const gapMap=new Map(S.gaps.map(x=>[x.i,x])),inS=i=>VIEW.A.has(i)&&P[i].b<2&&(VIEW.one!=null||i!==VIEW.root),alive=p=>!!p.x||p.d==='living'||(p.y>new Date().getFullYear()-110&&!p.e)
 // An ancestor outside the chosen tree is not in standing(), so the same rule is applied here.
 const gapOf=i=>{if(inS(i))return gapMap.get(i)||null;const p=P[i],ok=settled(p),poss=leadsOf(p);return p.x||ok.length>1?null:{i,g:p.g,half:ok.length===1,poss,have:ok[0]?.[0],why:poss.length?'poss':unknownOk(i)||p.nk?'ok':'none'}}
 function status(){const top=lineageFull(st.root,true),own=st.root===VIEW.root&&VIEW.one!=null,R=[]
  for(const n of top.all){if(!n.d&&!own)continue;const r=R[n.d]??={d:n.d,g:n.d+base0,all:2**n.d,ok:[],un:[],aside:0,near:0};(n.ok?r.ok:r.un).push(n)}
  for(const r of R)if(r){r.who=new Map;for(const n of r.ok)if(!r.who.has(n.i))r.who.set(n.i,n);r.maybe=new Map;for(const n of r.un)if(!r.who.has(n.i)&&!r.maybe.has(n.i))r.maybe.set(n.i,n)
   const ids=[...r.who.keys()];r.gaps=ids.map(gapOf).filter(Boolean);r.stop=r.gaps.filter(x=>!x.half);r.half=r.gaps.filter(x=>x.half);r.both=ids.filter(i=>!gapOf(i))
   // Places set aside: everything behind a parent who is accepted as unknown. Places missing right behind this generation go to the next row.
   for(const n of r.ok){const x=gapOf(n.i);if(x&&x.why==='ok')for(let d=r.d+1,w=x.half?1:2;d<R.length;d++,w*=2)R[d].aside+=w}
   if(R[r.d+1])for(const n of [...r.ok,...r.un])R[r.d+1].near+=Math.max(0,2-n.kids.length)}
  for(const r of R)if(r){r.found=r.ok.length;r.poss=r.un.length;r.empty=Math.max(0,r.all-r.found-r.poss);r.aside=Math.min(r.aside,r.empty);r.left=r.empty-r.aside;r.near=Math.min(r.near,r.empty);r.ys=[...r.who.keys()].map(i=>P[i]).filter(p=>p.y&&!alive(p)).map(p=>p.y).sort((a,b)=>a-b)}
  return R.filter(Boolean)}
 const RV=status();if(!RV.some(r=>r.g===st.g)&&st.g!==0)st.g=(RV.find(r=>r.left>0||r.gaps.some(x=>x.why!=='ok'))||{}).g??0
 function draw(){
  const W=Math.max(chart.clientWidth,320),phone=W<620,L=phone?34:58,G=phone?74:150,H=phone?460:570,T=phone?26:28,X=W-G,uniq=lineage(st.root,true),root=lineageFull(st.root,true),base=base0,all=root.all,yr=st.by==='year',{to,from}=lim(),lo=from||base,FH=phone?12:14,B=to?FH+8:8
  if(!yr&&(to||from)&&lo>base&&lo===(to||deepAll))return seats(lo,root,W,phone)
  // Only the chosen run of generations is drawn. A line cut off by the limit keeps its place, and is marked with a fade.
  const pen=document.createElement('canvas').getContext('2d');pen.font=`600 13px ${getComputedStyle(chart).fontFamily}`;const wide=t=>pen.measureText(t).width*1.03
  const gen=n=>n.d+base,kids=n=>to&&gen(n)>=to?[]:n.kids,shown=all.filter(n=>gen(n)>=lo&&(!to||gen(n)<=to)),tops=from?all.filter(n=>gen(n)===from):[root]
  if(yr&&!shown.some(n=>P[n.i].y)){chart.replaceChildren(h('p.lede','Nobody in these generations has a known year. Choose By generation to see them.'));return note({to,from})}
  const last=yr?0:to||Math.max(GOAL_G,...all.map(gen)),rowH=yr?0:(H-T-B)/(last-lo+1)
  // Width follows the number of line ends behind each person; unsettled branches get less.
  const size=n=>n.w??=kids(n).length?Math.max(n.ok?1:.45,kids(n).reduce((s,k)=>s+size(k),0)):n.ok?1:.45
  const y0=yr?Math.max(...shown.map(n=>P[n.i].y||0))+4:0;let yEnd=GOAL_Y-12
  // With a last generation chosen, the years run only as far as the people shown, so the blocks use the whole height.
  if(yr&&to){let low=y0;const est=(n,ty)=>{const y=Math.min(P[n.i].y||ty-30,ty);if(y<low)low=y;for(const k of kids(n))est(k,y)};for(const n of tops)est(n,y0);yEnd=low-12}
  const years=y0-yEnd,py=v=>T+(yr?(y0-v)/years:(v-lo)/(last-lo+1))*(H-T-B)
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('width',W);svg.setAttribute('height',H+4);svg.setAttribute('role','img');svg.setAttribute('aria-label',(to||from?`Chart of generations ${lo} to ${to||deepAll}.`:`Chart of ${uniq.size-1} ancestors.`)+' Each column runs back to where that line ends. The table below has the same information.')
  const put=(t,a,s)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);if(s!=null)e.textContent=s;svg.append(e);return e}
  {const d=put('defs',{});for(const k of [0,1,2,3,4,'u']){const g=document.createElementNS(ns,'linearGradient');g.setAttribute('id','dg-f'+k);g.setAttribute('x2',0);g.setAttribute('y2',1);for(const [o,a] of [[0,.9],[.45,.42],[1,0]]){const s=document.createElementNS(ns,'stop');s.setAttribute('offset',o);s.style.stopColor=k==='u'?'var(--lead)':`var(--f${k})`;s.style.stopOpacity=a;g.append(s)}d.append(g)}}
  const step=years>520?100:50,marks=yr?[...Array(16).keys()].map(k=>2000-k*step).filter(v=>v<y0&&v>yEnd+(to?8:37)):[...Array(last-lo+1).keys()].map(n=>n+lo).filter(g=>g&&(rowH>=17||g%2===0||g===lo)&&(to||g!==GOAL_G))
  for(const v of marks){const y=yr?py(v):(py(v)+py(v+1))/2,pick=!yr&&RV.some(r=>r.g===v);put('text',{x:L-9,y:y+5,class:'ax'+(pick?' dg-ax':'')+(pick&&st.g===v?' on':''),'data-ax':v},v);if(yr)put('path',{d:`M${L} ${y}H${X}`,class:'gl'})}
  // A generation number on the left opens that generation in the status table.
  if(!yr)for(const r of RV)if(r.g>=lo&&r.g<=last){const e=put('rect',{x:0,y:py(r.g).toFixed(1),width:L-3,height:rowH.toFixed(1),class:'dg-axhit','data-g':r.g});e.append(Object.assign(document.createElementNS(ns,'title'),{textContent:'Generation '+r.g+': list the people'}))}
  // The right-hand column: how much of each generation is filled in and the years it covers, or how many lines reach each year.
  function gutter(){const put2=(y,t,c)=>put('text',{x:X+10,y,class:c},t)
   if(yr){put2(15,phone?'Lines':'Lines that reach it','gh');for(const v of marks){const c=reaches(root,v);put2(py(v)+5,c<=0?'0%':c<.01?'<1%':c>=.9995?'100%':Math.min(99,Math.round(c*100))+'%','gy')}return}
   const R=generations(root,Math.max(...all.filter(n=>n.ok).map(n=>n.d)));put2(15,phone?'Born':'Found','gh');if(!phone)put('text',{x:X+70,y:15,class:'gh'},'Born')
   for(const r of R){if(!r.d||r.d+base<lo||r.d+base>last)continue;const y=(py(r.d+base)+py(r.d+base+1))/2+5,pc=r.found/r.all*100
    if(!phone)put2(y,r.state==='full'?'All '+r.all:r.all<=64?r.found+' of '+r.all:pc<1?'<1%':Math.floor(pc)+'%','gy'+(r.state?' ok':''))
    if(r.ys.length)put('text',{x:phone?X+8:X+70,y,class:'gy'+(r.state?' ok':'')},span(r,1))}
   let k=0;while(R[k+1]&&R[k+1].state)k++
   if(k&&base+k>=lo&&base+k<last){const y=py(base+k+1);put('path',{d:`M${L} ${y}H${W}`,class:'done'})}}
  const lay=(n,x,w,top)=>{const p=P[n.i];n.top=top;n.x=x;n.w0=w
   if(yr){const y=p.y?py(p.y):null;n.guess=y==null;n.bot=Math.max(top+5,y??top+(H-T-B)*30/years)}else n.bot=py(gen(n)+1)
   let at=x;const K=kids(n),sum=K.reduce((s,k)=>s+size(k),0);for(const k of K){const kw=w*size(k)/Math.max(sum,size(n));lay(k,at,kw,n.bot);at+=kw}}
  // From a later generation on, every ancestor of that generation starts a column of their own.
  {const sum=tops.reduce((s,n)=>s+size(n),0);let at=L;for(const n of tops){const w=(X-L)*size(n)/sum;lay(n,at,w,yr?py(y0):py(lo));at+=w}}
  gutter()
  let faded=0;for(const n of shown){const p=P[n.i],gap=n.w0>5?1:n.w0>2.4?.5:0,hh=n.bot-n.top-(n.bot-n.top>8?1:0),fam=st.root===VIEW.root&&n.d+base<2?4:p.l>=0&&p.l<4?p.l:4,end=n.ok&&lineEnd(p)
   const e=put('rect',{x:n.x.toFixed(2),y:n.top.toFixed(2),width:Math.max(.6,n.w0-gap).toFixed(2),height:Math.max(1,hh).toFixed(2),class:[n.ok?'':'un',!n.ok&&n.w0<4?'thin':'',n.dup?'dup':''].filter(Boolean).join(' '),'data-p':n.i});e._ln=n;e.style.setProperty('--c',!n.d&&st.root===VIEW.root?'var(--fjord)':`var(--f${fam})`);if(n.ok)e.style.fillOpacity=n.d%2?1:.84
   // A dashed outline turns to a squiggle on a sliver, so a narrow lead is one dashed stroke.
   if(!n.ok&&n.w0<4){const x=(n.x+n.w0/2).toFixed(2);put('path',{d:`M${x} ${n.top.toFixed(2)}V${(n.bot-1).toFixed(2)}`,class:'thinl'+(n.dup?' dup':''),'stroke-width':Math.max(1,Math.min(2.5,n.w0-.4)).toFixed(2)})}
   if(end)put('rect',{x:n.x.toFixed(2),y:(n.bot-4).toFixed(2),width:Math.max(.6,n.w0-gap).toFixed(2),height:4,class:'cap'+(lineLead(p)?' go':'')+(n.dup?' dup':'')})
   // The last row shown: a block with more behind it fades out below, in its own colour. Only a line that truly stops keeps the solid bar.
   if(to&&gen(n)===to&&n.kids.length){faded++;put('rect',{x:n.x.toFixed(2),y:(n.top+Math.max(1,hh)).toFixed(2),width:Math.max(.6,n.w0-gap).toFixed(2),height:FH,class:'dg-fade'+(n.dup?' dup':'')}).style.fill=`url(#dg-f${!n.ok||end?'u':fam})`}
   if(hh>15&&n.ok){const w=p.n.split(' ').filter((x,k)=>k||!/\.$/.test(x)),fit=c=>p.n.length<=c?p.n:w[0].length<=c?w[0]:'',t=n.w0>42?fit(Math.floor((n.w0-8)/7)):'',cx=n.x+(n.w0-gap)/2,d=dates(p)
    if(t){const y=n.top+Math.min(hh/2,22)+5;put('text',{x:cx,y,class:'nm'+(n.dup?' dup':'')},t);if(hh>=46&&d&&d.length*6.4+8<n.w0)put('text',{x:cx,y:y+17,class:'nm dg-sub'+(n.dup?' dup':'')},d)}
    // A tall, narrow block has room for the name written downwards.
    else if(n.w0>=15&&hh>=40){const room=hh-12,cut=()=>{let k=w[0].length;while(--k>2&&wide(w[0].slice(0,k)+'…')>room);return k>2?w[0].slice(0,k)+'…':''},v=wide(p.n)<=room?p.n:wide(w[0])<=room?w[0]:cut();if(v)put('text',{transform:`translate(${(cx-4.5).toFixed(1)} ${(n.top+7).toFixed(1)}) rotate(90)`,class:'nm dg-down'+(n.dup?' dup':'')},v)}}}
  const gy=yr?py(GOAL_Y):(py(GOAL_G)+py(GOAL_G+1))/2;if(!to&&(yr||GOAL_G>=lo)){put('path',{d:`M${L} ${gy}H${W}`,class:'goal'});put('text',{x:L-9,y:gy+5,class:'ax on'},yr?GOAL_Y:GOAL_G);const s=yr?`Goal: generation ${GOAL}, about ${GOAL_Y}`:'Goal: generation '+GOAL;put('rect',{x:L+8,y:gy-13,width:s.length*7.7+16,height:26,rx:13,class:'gb'});put('text',{x:L+16+s.length*7.7/2,y:gy+5,class:'gt'},s)}
  const hit=e=>e.target._ln,mid=n=>[n.x+Math.max(.6,n.w0)/2,(n.top+n.bot)/2],ties=document.createElementNS(ns,'g');ties.setAttribute('class','ties');svg.append(ties);let on=null,touch=false
  const el=(t,a)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);ties.append(e)}
  // Joins every place the same person is drawn, so the other line can be seen as well as read.
  const join=n=>{if(on===n)return;on=n;ties.replaceChildren();if(!n)return;const same=[n.main||n,...((n.main||n).also||[])];if(same.length<2)return
   const [x,y]=mid(n);for(const o of same.filter(o=>o!==n).slice(0,12)){const [a,b]=mid(o),up=Math.max(T+6,Math.min(y,b)-Math.min(90,18+Math.abs(a-x)/5));el('path',{d:`M${x} ${y}C${x} ${up} ${a} ${up} ${a} ${b}`});el('circle',{cx:a,cy:b,r:5})}el('circle',{cx:x,cy:y,r:5,class:'me'})}
  const nm=i=>P[i].n,fam=n=>P[n.i].l>=0&&P[n.i].l<4?' ('+LINE[P[n.i].l]+' family)':''
  const line=(n,o)=>{const q=lineOf(o,n);return nm(q.i)+'’s line'+fam(q)+(o.from&&q.i!==o.i&&q.i!==o.from.i?', as the parent of '+nm(o.from.i):'')}
  const more=n=>{const p=P[n.i]
   if(n.dup){const m=n.main;let t=n;while(t.from&&t.from.dup)t=t.from;const k=(m.also||[]).length-1
    return [h('span.tt','Connected to '+line(n,m)+'.'),h('span','Here on '+line(m,n)+'.'),t!==n?h('span','The two lines meet at '+nm(t.i)+'.'):'',h('span',(k>0?`Drawn ${k+2} times in all. `:'')+'Counted once.')]}
   const also=n.also?h('span.tt',`Also on ${n.also.length===1?line(n,n.also[0]):n.also.length+' other lines'}.`):''
   return [!n.ok?h('span','Not certain: '+RATING[n.r<2?3:n.r]+(n.r<2?' or Lead lower on this line':'')+'. This lead reaches generation '+leadReach(n)+'.'):unknownOk(n.i)?h('span','Where this person came from is accepted as unknown for now.'):lineEnd(p)?h('span','This line stops here.'+(lineLead(p)?' A possible parent is named, not proven yet.':'')):'',also,to&&gen(n)===to&&n.kids.length?h('span.tt','More is held behind this block. Raise the generations to see it.'):'']}
  const show=(e,n)=>{const p=P[n.i],v=n.i===364||!n.from?'':vtext(n.i,n.r);join(n);tip(e,h('b',p.n),h('span',[dates(p)||(p.x&&n.i!==VIEW.root?'Living':n.i===364?'':'Dates unknown'),p.h].filter(Boolean).join(', ')),h('span',n.d+base?'Generation '+(n.d+base):''),v?h('span.tv',v):'',...more(n),touch?h('span.tt','Tap again to open.'):'')}
  const off=()=>{tip();join(null)}
  svg.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'})
  svg.addEventListener('mousemove',e=>{if(touch)return;const n=hit(e);n?show(e,n):off()})
  svg.addEventListener('mouseleave',()=>{if(!touch)off()})
  // On a phone the first tap explains a block and the second opens it.
  svg.addEventListener('click',e=>{const g=e.target.getAttribute?.('data-g');if(g)return choose(+g,true);{const bx=svg.getBoundingClientRect(),gf=lo+Math.floor((e.clientY-bx.top-T)/rowH);if(!yr&&e.clientX-bx.left>X&&gf>=lo&&gf<=last&&RV.some(r=>r.g===gf))return focus(gf)}const n=hit(e);if(!n)return off();if(touch&&on!==n)return show(e,n);off();location.hash=n.i===st.root||!n.kids.length?'#person-'+n.i:'#depth-'+n.i})
  if(!yr)put('rect',{x:X,y:T,width:G,height:H-T-B,class:'wb-hit'}).append(Object.assign(document.createElementNS(ns,'title'),{textContent:'Show this generation on its own'}));chart.replaceChildren(svg);note({to,from,faded,cut:from?new Set(all.filter(n=>n.ok&&gen(n)<from&&lineEnd(P[n.i])).map(n=>n.i)).size:0})}
 const seg=h('div.seg',{role:'group','aria-label':'Measure'},[['gen','By generation'],['year','By year']].map(([k,t])=>h('button',{type:'button','aria-pressed':String(st.by===k),onclick:e=>{st.by=k;for(const b of seg.children)b.setAttribute('aria-pressed',b===e.currentTarget);draw()}},t)))
 const fbar=h('div.wb-fbar');const cap=h('p.soft.small',{style:'max-width:100ch'});const note=({to,from,faded,cut,seat}={})=>{focusBar();if(seat!=null){cap.textContent=seat;return}cap.textContent=(st.by==='year'?'Each block runs down to that person’s first known year. Where no year is known, the block allows 30 years. The figures on the right show how many of the lines reach each year.':'Each row is one generation. Wider blocks have more lines behind them. The figures on the right show how much of each generation is filled in, and when those people were born. The thin line across the whole chart marks the last generation with no place left to find. Choose a generation number on the left to list the people in it.')
  +(to&&from?from===to?` Only generation ${to} is shown.`:` Only generations ${from} to ${to} are shown.`:to?` Only the generations up to ${to} are shown.`:from?` Only generation ${from} and the ones behind it are shown.`:'')
  +(faded?` ${num(faded)} ${faded===1?'block fades':'blocks fade'} out at the bottom. The record holds more behind ${faded===1?'it':'them'}, so raise the generations to see it.`:to&&faded===0?' No line in the last row goes further back.':'')
  +(cut?` ${num(cut)} ${cut===1?'line stops':'lines stop'} before generation ${from}, so ${cut===1?'it is':'they are'} not in this picture.`:'')}
 // The two generation choices. Each list offers only what fits the other, so the run can never be empty.
 const gsel=(id,label,k)=>h('select',{id,'aria-label':label,onchange:e=>{st[k]=+e.target.value;opts();draw()}}),sFrom=gsel('dg-from','First generation shown','from'),sTo=gsel('dg-to','Last generation shown','to')
 const opts=()=>{const {to,from}=lim(),o=(v,t,on)=>h('option',{value:v,selected:on},t),run=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(x,k)=>k+a)
  sTo.replaceChildren(...run(Math.max(base0+1,from),deepAll-1).map(g=>o(g,'Up to generation '+g,g===to)),o(0,'Every generation',!to));sTo.value=to
  sFrom.replaceChildren(o(0,'From the start',!from),...run(base0+2,to||deepAll).map(g=>o(g,'From generation '+g,g===from)));sFrom.value=from
  sTo.hidden=deepAll-base0<3;sFrom.hidden=deepAll-base0<4};opts()
 const leadReach=n=>{let m=n.d;const walk=k=>{for(const c of k.kids){if(c.d>m)m=c.d;walk(c)}};walk(n);return m+(P[st.root].g||0)};
 const far=(root)=>{const a=[...lineage(root).values()].filter(n=>n.i!==root).map(n=>({p:P[n.i],g:n.d+(P[root].g||0)})),e=a.filter(x=>x.p.y).sort((x,y)=>x.p.y-y.p.y)[0];return {n:a.length,g:Math.max(P[root].g,...a.map(x=>x.g)),e,ends:a.filter(x=>lineEnd(x.p)).length+(lineEnd(P[root])?1:0)}}
 const KIN=['','Parents','Grandparents','Great-grandparents'],kinOf=g=>KIN[g]||(g-2)+(['th','st','nd','rd'][(g-2)%10>3||(g-2)%100>10&&(g-2)%100<14?0:(g-2)%10])+' great-grandparents'
 const parentsOf=r=>{const who=i=>h('a',{href:'#person-'+i},P[i].n);return r.gaps.flatMap(([i,m],n)=>[n?', ':'',m===2?'both parents of ':'one parent of ',who(i)])}
 // How complete the tree is, generation by generation: one sentence, then a table.
 function complete(){const top=lineageFull(st.root),base=P[st.root].g||0,R=generations(top,Math.max(...top.all.map(n=>n.d))).slice(1);if(!R.length)return ''
  let k=0;while(R[k]&&R[k].state==='full')k++
  const done=R[k-1],nx=R[k],gen=r=>'Generation '+(r.d+base),yrs=r=>r.ys.length?` (born ${span(r).replace('–',' to ')})`:''
  const say=[done?h('b',`Complete through generation ${done.d+base}${yrs(done)}.`):'',done&&nx?' ':'',nx?nx.state==='aside'?[`${gen(nx)}${yrs(nx)} has ${nx.found} of ${nx.all}, and the rest is accepted as unknown for now: `,...parentsOf(nx),'.']:`${gen(nx)}${yrs(nx)} has ${nx.found} of ${nx.all}.`:'',R[k+1]&&nx.state==='aside'?` ${gen(R[k+1])}${yrs(R[k+1])} has ${R[k+1].found} of ${R[k+1].all}.`:'']
  return h('div.gdone',h('p.lede',say.flat()))}
 function branches(){const R=whole.map(n=>P[n.i]).filter(p=>p.g===3).sort((a,b)=>a.l-b.l||a.n.localeCompare(b.n));table.replaceChildren(h('table.tbl.stack',h('thead',h('tr',['Great-grandparent','Family','Ancestors found','Deepest generation','Oldest first known year','Lines that stop'].map(t=>h('th',t)))),h('tbody',R.map(p=>{const f=far(p.i);return h('tr',h('td',h('a',{href:'#depth-'+p.i},p.n)),h('td',h('span.dot',{style:color(p)}),LINE[p.l]),h('td',String(f.n),h('span.ph',' ancestors found')),h('td',h('b',String(f.g)),h('span.ph',' generations deep')),h('td',f.e?[String(f.e.p.y),' ',h('a.soft.small',{href:'#person-'+f.e.p.i},f.e.p.n)]:'Unknown'),h('td',String(f.ends),h('span.ph',' lines that stop')))}))))}
 function rows(){
  const pool=(st.k==='one'?one:st.k==='lead'?ends.filter(lineLead):ends).filter(p=>inL(p.i,st.l)&&(st.root===VIEW.root||inBranch(p)))
  const cmp={deep:(a,b)=>b.g-a.g||(a.y||9999)-(b.y||9999),near:(a,b)=>a.g-b.g||(b.y||0)-(a.y||0),old:(a,b)=>(a.y||9999)-(b.y||9999),late:(a,b)=>(b.y||0)-(a.y||0)}[st.s];pool.sort(cmp)
  const plan=p=>{const o=next.get(p.i);if(st.k!=='one'&&o)return [h('span.small',`${o.length>1?'Leads':'Lead'}: `),o.map((x,n)=>[n?', ':'',h('a',{href:'#person-'+x.p},P[x.p].n)])];if(st.k==='one')return ['Known: ',settled(p).map(([a])=>h('a',{href:'#person-'+a},P[a].n)),o&&[', lead for the other: ',h('a',{href:'#person-'+o[0].p},P[o[0].p].n)]];return h('span.soft','No parent named in the record yet')}
  list.replaceChildren(h('p.soft',{role:'status',style:'margin:14px 0'},pool.length+(st.k==='one'?' people with one parent still missing':pool.length===1?' line end':' line ends')+(st.root===VIEW.root?'':' behind '+P[st.root].n)),pool.length?h('table.tbl.stack',h('thead',h('tr',['Ancestor','Generation','First known year','Place',st.k==='one'?'Parents':'What lies beyond'].map(t=>h('th',t)))),h('tbody',pool.slice(0,st.n).map(p=>h('tr',h('td',plink(p.i)),h('td',h('span.ph','Generation '),String(p.g)),h('td',h('span.ph','First known year '),p.y?String(p.y):'unknown'),h('td',p.h||''),h('td',plan(p)))))):h('p.lede','None here.'),pool.length>st.n?h('p',{style:'margin-top:20px'},h('button.btn',{type:'button',onclick:()=>{st.n+=80;rows()}},'Show more')):'')}
 const sel=(id,k,label,o)=>h('select',{id,'aria-label':label,onchange:e=>{st[k]=isNaN(+e.target.value)?e.target.value:+e.target.value;st.n=40;rows()}},o.map(([v,t])=>h('option',{value:v,selected:st[k]===v},t)))
 // One row for each generation, and under the chosen row the people of that generation, grouped by what is still missing.
 const kind=a=>P[a].w==='m'?'father':P[a].w==='f'?'mother':'parent',who=i=>h('a',{href:'#person-'+i},P[i].n),yrs=r=>r.ys.length?r.ys[0]===r.ys.at(-1)?String(r.ys[0]):r.ys[0]+' to '+r.ys.at(-1):''
 const gapSay=x=>{const n=firstName(x.i),p=P[x.i],miss=x.half?({f:'father',m:'mother'})[P[x.have].w]||'other parent':'parents',why=Object.values(p.nk||{})[0]
  if(x.why==='poss'){const a=x.poss.map(u=>u[0]),one=a.length===1,k=kind(a[0])
   return [one?`A possible ${k} of ${n} is named: `:`Possible ${x.half?miss+'s':'parents'} of ${n} are named: `,a.flatMap((i,j)=>[j?' and ':'',who(i)]),'. Not proven yet.',one&&!x.half&&k!=='parent'?` The ${k==='father'?'mother':'father'} is not named yet.`:'']}
  if(x.why==='ok')return `The ${miss} of ${n} ${x.half?'is':'are'} accepted as unknown for now.`+(why?' '+why+(/[.!?]$/.test(why)?'':'.'):'')
  return `The ${miss} of ${n} ${x.half?'is':'are'} not named yet.`}
 const maybeSay=n=>n.r>1?[`Possible ${kind(n.i)} of `,who(n.from.i),'. Not proven yet.']:[`Named as the ${kind(n.i)} of `,who(n.from.i),', who is a possible ancestor, not proven yet.']
 const byLine=(a,b)=>P[a].l-P[b].l||P[a].n.localeCompare(P[b].n),ORDER={poss:0,new:1,none:1,ok:2},byWhy=(a,b)=>ORDER[a.why]-ORDER[b.why]||byLine(a.i,b.i)
 const some=(items,n=8)=>{const box=plist(items.slice(0,n));return [box,items.length>n?h('p',{style:'margin:10px 0 4px'},h('button.btn',{type:'button',onclick:e=>{box.append(...items.slice(n).map(x=>h('li',x)));e.currentTarget.parentNode.remove()}},`Show all ${num(items.length)}`)):'']}
 const group=(title,items,open,lead)=>items.length?h('details.dg-grp',{open},h('summary',title,h('span.dg-n',num(items.length))),lead?h('p.soft.small',lead):'',some(items)):''
 const tell=(i,say)=>[plink(i),h('p.small.dg-say',say)],count=(a,k)=>a.filter(x=>k.includes(x.why)).length
 const reasons=a=>[[count(a,['poss']),'with a possible parent named'],[count(a,['none','new']),'with no parent named'],[count(a,['ok']),'accepted as unknown']].filter(x=>x[0]).map(x=>num(x[0])+' '+x[1]).join(', ')
 const panel=r=>{const prev=RV.find(x=>x.g===r.g-1),next=RV.find(x=>x.g===r.g+1),are=v=>v===1?'is':'are',cut=r.g>base0&&r.g<deepAll
  return h('div.dg-panel',h('h3',`Generation ${r.g}`+(kinOf(r.g)?', the '+kinOf(r.g).toLowerCase():'')),
   h('p',`This generation has ${num(r.all)} ${r.all===1?'place':'places'}. `,r.found===r.all?(r.all===1?'It is filled by an ancestor':'All are filled by ancestors')+' found in records or probable':`${num(r.found)} ${are(r.found)} filled by ancestors found in records or probable`,r.who.size<r.found?` (${num(r.who.size)} people, because some are on more than one line)`:'','.',r.poss?` ${num(r.poss)} more ${r.poss===1?'holds':'hold'} a possible ancestor, not proven yet.`:'',r.empty?` ${num(r.empty)} ${r.empty===1?'has':'have'} nobody named`+(r.aside?r.left?`, and ${num(r.aside)} of those ${are(r.aside)} accepted as unknown for now`:', accepted as unknown for now':'')+'.':'',
    r.empty&&prev&&r.near?r.near===r.empty?(r.empty===1?' It is':' Each is')+` a missing parent of someone in generation ${prev.g}.`:` Of those ${num(r.empty)}, ${num(r.near)} ${are(r.near)} a missing parent of someone in generation ${prev.g}. The rest lie behind lines that stop earlier.`:''),
   h('div.row.dg-acts',h('button.btn',{type:'button',onclick:()=>{focus(r.g,1);crumb.scrollIntoView({block:'start',behavior:'smooth'})}},'Show only generation '+r.g+' on the chart'),prev&&h('button.btn',{type:'button',onclick:()=>choose(prev.g,true)},'Generation '+prev.g),next&&h('button.btn',{type:'button',onclick:()=>choose(next.g,true)},'Generation '+next.g),cut&&h('button.btn',{type:'button',onclick:()=>{st.to=r.g;if(st.from>r.g)st.from=0;opts();draw();crumb.scrollIntoView({block:'start',behavior:'smooth'})}},'Show the chart up to generation '+r.g)),
   group('The line stops here',r.stop.slice().sort(byWhy).map(work),true,reasons(r.stop)+'.'),
   group('One parent is missing',r.half.slice().sort(byWhy).map(work),true,reasons(r.half).replace(/parent named/g,'one named')+'.'),
   group('Possible only, not proven yet',[...r.maybe.values()].sort((a,b)=>byLine(a.i,b.i)).map(n=>[plink(n.i,'',n.r>1?n.r:null),h('p.small.dg-say',maybeSay(n))]),true,['Each of these waits for proof. The next step for every one is on the page ',h('a',{href:'#progress'},'Links to settle'),'.']),
   group('Found, with both parents known',r.both.slice().sort(byLine).map(i=>plink(i)),false),
   '')}
 const sbody=h('tbody'),cells=r=>{const on=st.g===r.g,pc=v=>(v/r.all*100),bar=h('span.dg-bar',{'aria-hidden':'true'},[['f',r.found],['p',r.poss],['a',r.aside]].map(([c,v])=>v?h('i.'+c,{style:`width:${Math.max(1.5,pc(v)).toFixed(2)}%`}):''))
  return h('tr'+(on?'.dg-on':'')+(!r.left?'.dg-full':''),{'data-g':r.g},
   h('td',h('button.dg-g',{type:'button','aria-expanded':String(on),'aria-label':`Generation ${r.g}${kinOf(r.g)?', '+kinOf(r.g):''}. ${on?'Hide':'List'} the people`,onclick:()=>choose(on?0:r.g)},h('b',String(r.g)),h('span',kinOf(r.g)||'The start of this line'))),
   h('td.dg-w',num(r.all)),
   h('td',bar,r.found===r.all?'All '+num(r.all):num(r.found),h('span.ph',r.found===r.all?(r.all===1?' place found':' places found'):` of ${num(r.all)} places found`),r.who.size<r.found?h('small',`${num(r.who.size)} people`):''),
   h('td'+(r.poss?'':'.dg-z'),r.poss?[num(r.poss),h('span.ph',' possible, not proven yet')]:h('span.soft','None')),
   h('td'+(r.empty?'':'.dg-z'),r.empty?[num(r.empty),h('span.ph',' with nobody named'),r.aside?h('small',r.left?`${num(r.aside)} accepted as unknown`:'Accepted as unknown for now'):'']:h('span.soft','None')),
   h('td'+(r.gaps.length?'':'.dg-z'),r.stop.length?[num(r.stop.length),h('span.ph',r.stop.length===1?' line stops here':' lines stop here'),h('small',reasons(r.stop))]:r.half.length?'':h('span.soft','None'),r.half.length?h(r.stop.length?'small':'span',`${num(r.half.length)} ${r.stop.length?'more ':''}${r.half.length===1?'has':'have'} one parent missing`):''),
   h('td'+(r.ys.length?'':'.dg-z'),r.ys.length?[h('span.ph','First known years: '),yrs(r)]:h('span.soft','Not known')))}
 const paint=()=>sbody.replaceChildren(...RV.flatMap(r=>[cells(r),st.g===r.g?h('tr.dg-open',h('td',{colspan:7},panel(r))):null]).filter(Boolean))
 // Opens one generation in the table, and marks its number on the chart.
 function choose(g,go){st.g=g;paint();for(const e of chart.querySelectorAll('.dg-ax'))e.classList.toggle('on',+e.getAttribute('data-ax')===g);if(go&&g)sbody.querySelector('.dg-on')?.scrollIntoView({block:'start',behavior:'smooth'})}

 // ---- The research workbench. One list of everything still open, what has been tried on each, and what changed lately.
 const day=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})
 const tried=i=>(notes.get(i)||[]).filter(e=>!(typeof DNANOTE!=='undefined'&&DNANOTE.test(e.n||'')))
 const triedSay=i=>{const a=tried(i),last=a.map(e=>e.d).filter(Boolean).sort().at(-1);return a.length?`${num(a.length)} research ${a.length===1?'note names':'notes name'} ${firstName(i)}${last?', the latest on '+day(last):''}.`:`No research note names ${firstName(i)} yet.`}
 const stateOf=x=>x.why==='poss'?x.poss.some(u=>u[1]===3)?'conflict':'poss':x.why==='ok'?'ok':tried(x.i).length?'none':'new'
 // Opened on request: the checklist for this person, parents already ruled out, the open question, and the notes themselves.
 const more=i=>{const box=h('div.wb-box',h('p.soft.small','One moment.'));return h('details.wb-more',{ontoggle:async e=>{if(!e.currentTarget.open||box.dataset.done)return;box.dataset.done=1
   const [d,card]=await Promise.all([detail(i),window.researchCard?researchCard(i,{journal:1}).catch(()=>null):null]),a=tried(i).slice().sort((x,y)=>(y.d||'').localeCompare(x.d||'')||y.s-x.s),first=firstName(i),ul=h('ul.jr',a.slice(0,3).map(entry))
   box.replaceChildren(card||'',
    (d.no||[]).length?h('div.wb-part',h('h4','Already ruled out as a parent'),d.no.filter(c=>P[c.p]).map(c=>h('p',h('a',{href:'#person-'+c.p},P[c.p].n),'. ',c.t))):'',
    (d.ask||[]).filter(q=>P[q.p]).length?h('div.wb-part',h('h4','The open question'),d.ask.filter(q=>P[q.p]).map(q=>h('p',h('b','Is ',h('a',{href:'#person-'+q.p},P[q.p].n),' the parent? '),q.why?step(q.why):'',q.next?[h('span.soft',' Next step: '),step(q.next)]:''))):'',
    h('div.wb-part',h('h4',a.length?`Research notes that name ${first}, newest first`:'Research notes'),a.length?[ul,a.length>3?h('p',h('button.btn',{type:'button',onclick:e=>{ul.append(...a.slice(3).map(entry));e.currentTarget.parentNode.remove()}},`Show all ${num(a.length)} notes`)):'']:h('p.soft',`No research note names ${first} yet. That does not prove nobody has looked, only that nothing was written down here.`)))}},h('summary','What is known and what has been tried'),box)}
 const work=x=>[plink(x.i),h('p.small.dg-say',gapSay(x),' ',triedSay(x.i)),more(x.i)]
 const STATES=[['open','Everything open'],['conflict','Records disagree'],['poss','Possible parent named'],['new','No research note yet'],['none','Notes on file, no parent yet'],['ok','Accepted as unknown']],RANK={conflict:0,poss:0,new:1,none:2,ok:3}
 const items=(()=>{const seen=new Map;for(const r of RV)for(const x of r.gaps)if(!seen.has(x.i))seen.set(x.i,{...x,g:r.g,k:stateOf(x)});return [...seen.values()].sort((a,b)=>a.g-b.g||RANK[a.k]-RANK[b.k]||byLine(a.i,b.i))})()
 const wl=h('div.wb-list'),wchips=h('div.chips.wb-chips')
 function worklist(){const {to,from}=lim(),lo=from||base0,hi=to||deepAll,inRun=items.filter(x=>x.g>=lo&&x.g<=hi),count=k=>inRun.filter(x=>k==='open'?x.k!=='ok':x.k===k).length
  if(!count(st.w))st.w='open'
  const pool=inRun.filter(x=>st.w==='open'?x.k!=='ok':x.k===st.w),byGen=new Map;for(const x of pool.slice(0,st.wn))byGen.has(x.g)?byGen.get(x.g).push(x):byGen.set(x.g,[x])
  wchips.replaceChildren(...STATES.filter(([k])=>k==='open'||count(k)).map(([k,t])=>h('button.chip',{type:'button','aria-pressed':String(st.w===k),onclick:()=>{st.w=k;st.wn=10;worklist()}},t,h('small',num(count(k))))))
  wl.replaceChildren(h('p.soft',{role:'status',style:'margin:14px 0 4px'},pool.length?`${num(pool.length)} ${pool.length===1?'person':'people'}`+(to||from?lo===hi?` in generation ${lo}`:` in generations ${lo} to ${hi}`:'')+(st.root===VIEW.root?'':' behind '+P[st.root].n)+'.':'Nobody here.',to||from?[' ',h('button.fmore',{type:'button',onclick:()=>focus(0)},'List every generation')]:''),
   ...[...byGen].map(([g,a])=>h('div.wb-gen',h('h3',h('button.fmore',{type:'button',onclick:()=>choose(g,true)},'Generation '+g),kinOf(g)?h('span.soft',', '+kinOf(g).toLowerCase()):''),plist(a.map(work)))),
   pool.length>st.wn?h('p',{style:'margin-top:18px'},h('button.btn',{type:'button',onclick:()=>{st.wn+=20;worklist()}},`Show 20 more of ${num(pool.length-st.wn)}`)):'')}
 // One generation on its own: every place in it, in tree order, with the places nobody fills drawn as blanks.
 function seats(g,top,W,phone){const slots=[]
  for(const n of top.all)if(n.d+base0===g-1){for(const k of n.kids)slots.push({n:k});const miss=Math.max(0,2-n.kids.length),one=miss===1&&n.kids[0]
   for(let k=0;k<miss;k++)slots.push({of:n,aside:unknownOk(n.i)||!!P[n.i].nk,role:one?({m:'Mother',f:'Father'})[P[one.i].w]||'Other parent':'Parent'})}
  const all=2**(g-base0),far=all-slots.length,per0=Math.max(1,Math.floor(W/(phone?21:19))),rowsN=Math.ceil(slots.length/per0),per=Math.ceil(slots.length/rowsN),tall=W/per<96,hh=tall?Math.round(Math.max(phone?136:128,Math.min(300,(phone?460:560)/rowsN))):64
  const cell=s=>{if(s.of){const c=P[s.of.i];return h('a.wb-seat.blank'+(s.aside?'.aside':''),{href:'#person-'+c.i,title:`${s.role} of ${c.n}: ${s.aside?'accepted as unknown for now':'not named yet'}. ${triedSay(c.i)}`},h('span',`${c.n}, ${s.role.toLowerCase()} not named`))}
   const k=s.n,p=P[k.i],fam=p.l>=0&&p.l<4?p.l:4,end=k.ok&&lineEnd(p),lead=end&&lineLead(p),d=dates(p)
   return h('a.wb-seat'+(k.ok?'':'.un')+(k.dup?'.dup':'')+(end?lead?'.end.go':'.end':k.kids.length?'.on':''),{href:'#person-'+p.i,style:`--c:var(--f${fam})`,title:`${p.n}${d?', '+d:''}. ${!k.ok?'Possible, not proven yet.':end?lead?'The line stops here, but a possible parent is named.':'The line stops here.':k.kids.length?'More is held behind this person.':''}${k.dup?' Also on another line, counted once.':''}`},h('span',p.n))}
  chart.replaceChildren(h('div.wb-seats'+(tall?'.tall':''),{style:`grid-template-columns:repeat(${per},minmax(0,1fr));--hh:${hh}px`,role:'group','aria-label':`The ${num(slots.length)} places of generation ${g} that are filled or have a child in generation ${g-1}`},slots.map(cell)),
   h('p.small.wb-seatkey',h('span',h('i.blank'),'Nobody named yet'),slots.some(s=>s.aside)?h('span',h('i.blank.aside'),'Accepted as unknown for now'):''))
  const blank=slots.filter(s=>s.of&&!s.aside).length
  note({seat:`Every place in generation ${g}, in the order of the tree, with the father’s side first. ${num(slots.length-slots.filter(s=>s.of).length)} hold a person and ${num(blank)} ${blank===1?'is a blank':'are blanks'} with nobody named yet.${slots.some(s=>s.aside)?` ${num(slots.filter(s=>s.aside).length)} more ${slots.filter(s=>s.aside).length===1?'is':'are'} accepted as unknown for now.`:''} A blank is named for the child whose parent is missing.`+(far>0?` ${num(far)} more ${far===1?'place lies':'places lie'} behind lines that stop before generation ${g-1}, so ${far===1?'it is':'they are'} not drawn.`:'')+' Choose a person or a blank to open the page. The list under the chart shows the same generation.'})}

 // One generation on its own, or back to the whole chart. The list below follows the chart.
 const firstGap=(RV.find(r=>r.g>base0&&(r.left>0||r.gaps.some(x=>x.why!=='ok')))||{}).g||0
 function focus(g,keep){const {to,from}=lim(),same=g&&!keep&&(from||base0)===g&&(to||deepAll)===g;if(!g||same){st.to=st.from=0}else{st.to=g<deepAll?g:0;st.from=g>base0+1?g:0}
  opts();draw();st.wn=10;worklist();if(g&&!same&&RV.some(r=>r.g===g))choose(g)}
 function focusBar(){const {to,from}=lim(),lo=from||base0,hi=to||deepAll,one=(to||from)&&lo===hi,gapsOn=firstGap&&!to&&from===firstGap&&firstGap>base0+1
  const r=one&&RV.find(x=>x.g===hi),prev=r&&RV.find(x=>x.g===r.g-1),next=r&&RV.find(x=>x.g===r.g+1)
  fbar.replaceChildren(...[firstGap>base0+1?h('button.chip',{type:'button','aria-pressed':String(!!gapsOn),onclick:()=>{if(gapsOn)st.from=0;else{st.from=firstGap;st.to=0}opts();draw();st.wn=10;worklist()}},'Only generations with gaps'):'',
   r?[h('span.wb-now',h('b','Generation '+r.g+' on its own. '),r.found===r.all?`All ${num(r.all)} places are filled.`:`${num(r.found)} of ${num(r.all)} places are filled.`,r.gaps.length?` ${num(r.gaps.length)} ${r.gaps.length===1?'person needs':'people need'} a parent.`:''),prev&&h('button.btn',{type:'button',onclick:()=>focus(prev.g,1)},'Generation '+prev.g),next&&h('button.btn',{type:'button',onclick:()=>focus(next.g,1)},'Generation '+next.g)]:'',
   to||from?h('button.btn',{type:'button',onclick:()=>focus(0)},'Whole chart'):st.by==='gen'?h('span.soft.small','Choose a row in the column on the right to see that generation on its own.'):''].flat().filter(Boolean))}
 // What changed lately, read from the website's own history of the tree (trail.py).
 const TD=(typeof TRAILD==='undefined'?[]:TRAILD).filter(x=>x.add.length||x.ok.length||x.shut.length||x.rated.length),chg=h('div')
 function changes(){if(!TD.length)return '';st.since=TD.some(x=>x.d===st.since)?st.since:TD.at(-1).d
  const scope=lineage(st.root,true),before=d=>{const k=TRAIL.findIndex(r=>r[0]===d);return k>0?TRAIL[k-1][0]:null}
  const paint2=()=>{const D=TD.filter(x=>x.d>=st.since),uni=k=>[...new Set(D.flatMap(x=>x[k]))].filter(i=>scope.has(i)&&P[i]&&!P[i].x&&P[i].m==null)
   const add=uni('add'),ok=uni('ok').filter(i=>P[i].b<2),shut=uni('shut').filter(i=>settled(P[i]).length),rated=D.flatMap(x=>x.rated).filter(([c,p])=>scope.has(c)&&P[p]&&P[c].u.some(u=>u[0]===p)).map(([c,p,was])=>[c,p,was,P[c].u.find(u=>u[0]===p)[1]]).filter(([,,was,now],k,a)=>was!==now&&a.findIndex(y=>y[0]===a[k][0]&&y[1]===a[k][1])===k)
   const byG=new Map;for(const i of add){const g=P[i].g??(scope.get(i).d+base0);byG.has(g)?byG.get(g).push(i):byG.set(g,[i])}
   const gens=[...byG].sort((a,b)=>a[0]-b[0]),tile=(n,t)=>h('div',h('b',num(n)),h('span',t)),grp=(title,n,body)=>n?h('details.dg-grp',h('summary',title,h('span.dg-n',num(n))),body):''
   chg.replaceChildren(h('div.wb-tiles',tile(add.length,add.length===1?'person added to the tree':'people added to the tree'),tile(shut.length,shut.length===1?'line that stopped now goes further':'lines that stopped now go further'),tile(ok.length,ok.length===1?'possible ancestor now proven':'possible ancestors now proven'),tile(rated.length,rated.length===1?'link with a new rating':'links with a new rating')),
    add.length||shut.length||ok.length||rated.length?'':h('p.soft','Nothing changed'+(st.root===VIEW.root?'':' behind '+P[st.root].n)+' in that time.'),
    grp('Added, by generation',add.length,gens.map(([g,a])=>h('div.wb-gen',h('h3',h('button.fmore',{type:'button',onclick:()=>choose(g,true)},'Generation '+g),h('span.soft',`, ${num(a.length)} added`)),plist(a.sort(byLine).map(i=>plink(i,'',P[i].b>1?P[i].b:null)))))),
    grp('Lines that stopped and now go further',shut.length,plist(shut.sort(byLine).map(i=>[plink(i),h('p.small.dg-say','Now has ',settled(P[i]).flatMap(([a],k)=>[k?' and ':'',who(a)]),' as '+(settled(P[i]).length>1?'parents':'a parent')+'.')]))),
    grp('Possible ancestors now proven',ok.length,plist(ok.sort(byLine).map(i=>plink(i)))),
    grp('Links with a new rating',rated.length,h('ul.jr',rated.map(([c,p,was,now])=>h('li',who(p),' as a parent of ',who(c),': ',RATING[was],' before, ',h('b',RATING[now]),' now.')))))}
  paint2()
  return h('section.band',{id:'wb-changes'},h('h2','What changed'),h('p.soft',{style:'margin:8px 0 14px;max-width:74ch'},`Read from this website’s own history of the tree, which starts on ${day(TRAIL[0][0])} and was last read on ${day(TRAIL.at(-1)[0])}. Only changes that still stand are counted`,st.root===VIEW.root?'.':`, and only behind ${P[st.root].n}.`),
   h('div.row',h('select',{id:'wb-since','aria-label':'Changes since',onchange:e=>{st.since=e.target.value;paint2()}},TD.slice().reverse().map(x=>h('option',{value:x.d,selected:x.d===st.since},before(x.d)?'Since '+day(before(x.d)):'On '+day(x.d))))),chg)}
 worklist()
 paint()
 const R=P[st.root],here=far(st.root),swatch=(c,t)=>h('span',h('i.'+c),t),ro=new ResizeObserver(()=>draw());st.n=40
 crumb.append(seg,sFrom,sTo,...(st.root===VIEW.root?[]:[h('a.btn',{href:'#depth'},'All lines'),...(cutWay(route(st.root))||[]).slice(1,-1).reverse().map(i=>h('a.who1',{href:'#depth-'+i,style:color(P[i])},P[i].n)),h('a.btn',{href:'#person-'+st.root},'Profile')]))
 if(st.root===VIEW.root)branches()
 return {leave:()=>ro.disconnect(),ready:()=>{draw();ro.observe(chart)},view:[h('section.band',h('div.split2',h('h1',st.root===VIEW.root?`The deepest ${VIEW.one!=null?VIEW.s+' ':''}line${VIEW.all||VIEW.one!=null?'':' on '+VIEW.s+'’s side'} goes back ${deep} generations`:`How far back ${R.n}’s line goes`)),
   h('p.lede',st.root===VIEW.root?`The goal is generation ${GOAL}, for every line. At the pace of this tree, generation ${GOAL} was born around ${GOAL_Y}. The oldest ancestor with a known year is ${old.n}, ${dates(old)}. Generations are counted from Scott’s parents, so add one if Scott is counted as the first. ${ends.length} lines stop where no parent is known yet, and ${ends.filter(lineLead).length} of those have a possible parent named, not proven yet. The possible lines reach generation ${reach}.`:here.n?`${here.n} ancestors found. The deepest is generation ${here.g}${here.e?`, and the oldest first known year is ${here.e.p.y}`:''}. ${here.ends} ${here.ends===1?'line stops':'lines stop'} here.`:'No ancestors found yet.'),
   h('div',{style:'margin:24px 0 12px'},crumb),fbar,chart,h('div.row.small.ikey',swatch('cap','Line stops here'),swatch('cap.go','Line stops here, but a possible parent is named'),swatch('dg-fd','More behind this. Raise the generations.'),swatch('un','Lead or conflict, not certain'),swatch('dup','Also appears on another line, counted once'),h('span',h('i.kdone'),'Every place above this line is filled'),h('span.soft','Choose a block to see only that branch.'),vkey()),cap,complete()),
  h('section.band',{id:'wb-work'},h('h2','Where to look next'),h('p.soft',{style:'margin:8px 0 16px;max-width:74ch'},'Everyone listed is a proven ancestor with a parent still to find. The nearest generation comes first. Within a generation, people with a possible parent already named come first, then people no research note names yet. Open a row to see what is known and what has been tried, so nothing is searched twice.'),wchips,wl,h('p.small.soft',{style:'margin-top:20px'},'The same people another way: ',h('a',{href:'#stops'},'grouped by parish and period'),', because one church book can answer for many of them, or ',h('a',{href:'#review'},'ancestor by ancestor'),', with the dates, sources and places each one still lacks.')),
  h('section.band.wash',{id:'dg-status'},h('h2','Status by generation'),h('p.soft',{style:'margin-top:8px;max-width:74ch'},`Each generation back has twice as many places as the one before. A place counts as found only when every link down to ${firstName(st.root)} is rated Found in records or Probable. An ancestor who is on two lines fills two places, and is listed in each generation where they stand.`,st.root===VIEW.root?' To review the line of one ancestor, choose a block on the chart.':` Only the line of ${R.n} is counted here.`,' Choose a generation to list its people.'),
   h('div.dg-scroll',h('table.tbl.stack.dg-tbl',h('thead',h('tr',['Generation','Places','Found','Possible only','Nobody named','Lines that stop here','First known years'].map(t=>h('th',t)))),sbody)),
   h('p.soft.small.dg-key',h('span',h('i.f'),'Found in records or probable'),h('span',h('i.p'),'Possible, not proven yet'),h('span',h('i.a'),'Accepted as unknown for now'))),
  changes(),
  st.root===VIEW.root?h('section.band.wash',h('h2',`The ${({2:'two',4:'four',8:'eight'})[2**(3-(P[VIEW.root].g||0))]} great-grandparent branches`),h('p.soft',{style:'margin:8px 0 14px;max-width:70ch'},'Some branches share ancestors because cousins married, so the counts overlap.'),table):'']}
}}

;
// family.js
// Family life: nine questions answered from the record each time the page is opened. Scott, 1 Jan 2027: "the bar and goal should be
// 'what am i learning'... trends, analytics, info about my bloodline". Rules kept here: only ancestors whose links are found in records
// or probable, only exact dates (day, month and year) that the page does not call doubtful, and every figure counted from the data files.
const FAMQ=[['parents','Loss of a parent','Counts the ancestors who lost a mother or a father before they were 16.'],
 ['grands','Living grandparents','Counts how many grandparents were still alive when an ancestor turned ten.'],
 ['namesake','Reused names','Finds ancestors who were given the name of a child the family had lost.'],
 ['baptism','Baptisms','Counts the days between birth and baptism, century by century.'],
 ['wedmonth','Wedding months','Counts the weddings in the marriage records, month by month.'],
 ['older','Husband and wife ages','Compares the birth dates of husbands and wives.'],
 ['together','Couples who died close together','Compares the death dates of husbands and wives.']]
const FAMQ2=[['soldiers','Soldiers','Lists the ancestors whose line of work names an army, a navy or a regiment.'],
 ['women','Women’s work','Reads what the records say about the women’s work, and how seldom they say it.']]
{const MO='JanFebMarAprMayJunJulAugSepOctNovDec',DOUBT=/\bor \d|disputed|probabl|candidate|under review|\?|uncertain|possibl|perhaps|either/i
 const day=(y,m,d)=>{const t=Date.UTC(y,m-1,d),x=new Date(t);return x.getUTCMonth()===m-1&&y>1000?{t,y,m,d}:null}
 // "18 Sep 1798, Pudasjärvi" and "1775-06-09 · …" are exact. "about 1732", "Buried 3 May 1714" and a date the page doubts are not.
 const exact=s=>{s=String(s||'').trim();let m=/^(\d{1,2})(?:st|nd|rd|th)? ([A-Z][a-z]{2})[a-z]*\.? (\d{4})\b/.exec(s);if(m){const k=MO.indexOf(m[2]);return k<0||k%3?null:day(+m[3],k/3+1,+m[1])}m=/^(\d{4})-(\d\d)-(\d\d)\b/.exec(s);return m?day(+m[1],+m[2],+m[3]):null}
 const sure=s=>s&&!DOUBT.test(s)?exact(s):null,gap=(a,b)=>Math.round((b.t-a.t)/864e5),yrs=(a,b)=>(b.t-a.t)/864e5/365.2425,mid=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2:0}
 const MN=['January','February','March','April','May','June','July','August','September','October','November','December'],said=d=>`${d.d} ${MN[d.m-1]} ${d.y}`
 const memo=new Map
 window.famFacts=()=>{if(memo.has(VIEW))return memo.get(VIEW);const p=count();memo.set(VIEW,p);p.catch(()=>memo.delete(VIEW));return p}
 async function count(){
  const files=await Promise.all(Array.from({length:Math.floor((P.length-1)/200)+1},(_,k)=>load('d'+k).catch(()=>[]))),D=new Map;for(const f of files)for(const x of f)D.set(x.i,x)
  const R=await load('records').catch(()=>[]),root=VIEW.root,acc=new Set([root]);for(const i of acc)for(const [a,g] of P[i].u)if(g<2&&P[a]&&P[a].m==null)acc.add(a)
  if(VIEW.one==null)acc.delete(root);const A=[...acc].filter(i=>!P[i].x&&i!==364),par=i=>P[i].u.filter(u=>u[1]<2&&P[u[0]]?.m==null).map(u=>u[0])
  const B=i=>sure(D.get(i)?.born),X=i=>sure(D.get(i)?.died),F={n:A.length}
  // 1. A parent lost before 16: the child's birth and both parents' deaths are exact.
  {const rows=[];for(const i of A){const b=B(i),ps=par(i);if(!b||ps.length!==2)continue;const x=ps.map(X);if(!x[0]||!x[1])continue;const at=ps.map((p,k)=>[p,yrs(b,x[k])]).filter(v=>v[1]<16);rows.push({i,at})}
   const lost=rows.filter(r=>r.at.length),sex=w=>lost.filter(r=>r.at.some(v=>P[v[0]].w===w)).length;F.parents={n:rows.length,lost,both:lost.filter(r=>r.at.length===2).length,mother:sex('f'),father:sex('m')}}
  // 2. Grandparents alive at ten: all four death dates are exact.
  {const rows=[];for(const i of A){const b=B(i),ps=par(i);if(!b||ps.length!==2)continue;const gp=ps.flatMap(par);if(gp.length!==4)continue;const x=gp.map(X);if(x.some(v=>!v))continue;const ten=day(b.y+10,b.m,b.m===2&&b.d===29?28:b.d);rows.push({i,ten:x.filter(v=>v.t>ten.t).length,born:x.filter(v=>v.t>b.t).length})}
   F.grands={n:rows.length,rows}}
  // 3. Named for a dead brother or sister: same two parents, same first name, and the older child died before this one was born.
  {const first=i=>fold(norm(firstName(i))),rows=[];for(const i of A){const p=P[i],ps=par(i).sort((a,b)=>a-b);if(ps.length!==2||!p.y||DOUBT.test(D.get(i)?.born||''))continue
    const sibs=[...new Set(ps.flatMap(a=>down[a].map(k=>k[0])))].filter(s=>{const q=P[s];if(s===i||q.m!=null||!q.y||!q.e||q.y>=p.y||q.e>p.y)return false;const u=q.u.filter(u=>u[1]<2||u[1]===4).map(u=>u[0]).sort((a,b)=>a-b);return u.length===2&&u[0]===ps[0]&&u[1]===ps[1]&&first(s)===first(i)})
    if(sibs.length)rows.push({i,sibs:sibs.sort((a,b)=>P[a].y-P[b].y)})}
   F.namesake={rows:rows.sort((a,b)=>P[b.i].y-P[a.i].y)}}
  // Couples: the father and mother of an ancestor.
  const seen=new Set,couples=[];for(const i of [...A,...(acc.has(root)||VIEW.one!=null?[]:[root])]){const ps=par(i);if(ps.length!==2)continue;const m=ps.find(q=>P[q].w==='m'),f=ps.find(q=>P[q].w==='f');if(m==null||f==null||seen.has(m+'-'+f)||P[m].x||P[f].x)continue;seen.add(m+'-'+f);couples.push([m,f])}
  // 4. Died close together.  5. Who was older.
  {const rows=couples.map(([m,f])=>({m,f,a:X(m),b:X(f)})).filter(r=>r.a&&r.b).map(r=>({...r,days:Math.abs(gap(r.a,r.b)),told:/epitaph|reported/i.test((D.get(r.m)?.died||'')+(D.get(r.f)?.died||''))}))
   F.together={n:rows.length,close:rows.filter(r=>r.days<=21).sort((a,b)=>a.days-b.days),wife:rows.filter(r=>r.b.t>r.a.t).length,husband:rows.filter(r=>r.a.t>r.b.t).length,alone:mid(rows.map(r=>r.days/365.2425)),month:rows.filter(r=>r.a.d===r.b.d&&r.days>27&&r.days<32).length}
   const ages=couples.map(([m,f])=>({m,f,a:B(m),b:B(f)})).filter(r=>r.a&&r.b).map(r=>({...r,by:yrs(r.a,r.b)})).sort((a,b)=>a.by-b.by)
   F.older={n:ages.length,rows:ages,wife:ages.filter(r=>r.by<0).length,mid:mid(ages.map(r=>r.by))}}
  // 9. Days from birth to baptism.
  {const rows=[];for(const i of A){const b=B(i),d=D.get(i);if(!b)continue;let t=sure(d.baptized);if(!t){const m=/baptized (\d{1,2} [A-Z][a-z]+)( \d{4})?/.exec(d.born||'');if(m){t=exact(m[1]+(m[2]||' '+b.y));if(t&&!m[2]&&t.t<b.t)t=exact(m[1]+' '+(b.y+1))}}if(t&&t.t>=b.t&&gap(b,t)<400)rows.push({i,days:gap(b,t),y:b.y})}
   F.baptism={n:rows.length,rows:rows.sort((a,b)=>a.days-b.days)}}
  // 10. Weddings by month, from the marriage records that name an ancestor and give the full date.
  {const by=new Map,FULL=/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{4})/g,put=(d,bet)=>{if(!d)return;const k=d.y+'-'+d.m+'-'+d.d;by.set(k,{d,bet:by.has(k)?by.get(k).bet&&bet:bet})}
   for(const r of R){if(r.k!=='Marriage'||!(r.ids||[]).some(i=>acc.has(i)))continue;const m=[...String(r.t).matchAll(FULL)].pop();if(m)put(day(+m[3],MO.indexOf(m[2].slice(0,3))/3+1,+m[1]),/betroth|banns|engage/i.test(r.t))}
   for(const i of A){const s=D.get(i)?.marriageRecord;if(!s||DOUBT.test(s))continue;const m=/married (\d{1,2} [A-Z][a-z]+ \d{4})/.exec(s);put(m?exact(m[1]):exact(s),!m&&/^Betroth/i.test(s))}
   const all=[...by.values()],wed=all.filter(x=>!x.bet);F.wedmonth={n:wed.length,bet:all.length-wed.length,months:MN.map((t,k)=>[t,wed.filter(x=>x.d.m===k+1).length])}}
  // 7. Soldiers, from the line of work on the page.
  {const WAR=/\b(soldier|dragoon|navy|army|lieutenant|captain|major|colonel|commandant|regiment|sergeant|corporal|musketeer)\b/i;F.soldiers={rows:A.filter(i=>{const w=D.get(i)?.work||'';return WAR.test(w)&&!/servant to/i.test(w)}).map(i=>({i,w:D.get(i).work})).sort((a,b)=>(P[a.i].y||0)-(P[b.i].y||0))}}
  // 8. What the records say about the women's work.
  {const KIND=[['Midwife',/midwife/i],['Weaver',/weaver/i],['Teacher, shop and factory work',/teacher|cashier|factory/i],['Widow or tenant at the head of a farm',/head of|tenant farmer|farm widow|widow and head/i],['In service',/\bmaid\b|servant|in service|housekeeper/i],['Farm wife',/farm wife|farmer.s wife|farm mistress|wife of/i]]
   const sex=w=>A.filter(i=>P[i].w===w),has=a=>a.filter(i=>D.get(i)?.work),fem=sex('f'),men=sex('m'),groups=KIND.map(([t])=>({t,ids:[]}));let other=0
   for(const i of has(fem)){const w=D.get(i).work,k=KIND.findIndex(x=>x[1].test(w));k<0?other++:groups[k].ids.push({i,w})}
   F.women={fem:fem.length,men:men.length,menWork:has(men).length,named:groups.reduce((n,g)=>n+g.ids.length,0),other,groups}}
  // For the pages in health.js, which count from the same files.
  F.x={D,R,A,acc,par,B,X,couples,H:await load('health').catch(()=>({causes:[]})),places:(await load('places').catch(()=>({places:[]}))).places||[]}
  return F}
 const age=(v,w)=>{const a=v[1],who=P[v[0]].w==='f'?'mother':'father',her=w==='f'?'her':w==='m'?'his':'their';if(a<0)return `${her} ${who} died before the birth`;const wk=Math.round(a*52.18),mo=Math.round(a*12);return `lost ${her} ${who} at ${a<.16?(wk<2?'one week':wk+' weeks'):a<1?mo+' months':Math.floor(a)}`}
 const NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten'],cap=s=>s[0].toUpperCase()+s.slice(1),more=(items,n=8)=>{const box=plist(items.slice(0,n));return [box,items.length>n&&h('p',{style:'margin-top:14px'},h('button.btn',{type:'button',onclick:e=>{box.append(...items.slice(n).map(x=>h('li',x)));e.currentTarget.parentNode.remove()}},`Show all ${items.length}`))]}
 const big=(n,t,p)=>h('div',h('b.big',String(n)),h('h3',t),h('p',p)),limits=(...p)=>h('div.why',h('h3','How this was counted'),p.filter(Boolean).map(t=>h('p',t))),pair=r=>[h('a',{href:'#person-'+r.m},P[r.m].n),' and ',h('a',{href:'#person-'+r.f},P[r.f].n)]
 const few=n=>h('p.soft',{style:'margin-top:18px'},n?`Only ${n} in this family have dates good enough to count. Choose Everyone at the top for the full picture.`:'No one in this family has dates good enough to count yet. Choose Everyone at the top.')
 const DRAW={
  parents:({parents:f},T)=>({head:f.lost.length?`${f.lost.length} of ${f.n} lost a parent before they were 16`:'Too few exact dates to say',lede:`For ${f.n} ancestors the record has the exact day of birth and the exact day both parents died. ${cap(NUMW[f.both]||String(f.both))} of them lost both parents as children.`,
   body:f.n<8?few(f.n):[h('div.facts3',big(f.mother,'lost their mother','Often in or soon after childbirth. The father usually married again within a year or two, because a farm could not run without a wife.'),big(f.father,'lost their father','The widow often married again too, and the children grew up with a stepfather on the same farm.'),big(f.n-f.lost.length,'had both parents at 16',`That is ${T.pc(f.n-f.lost.length,f.n)} of the ${f.n}.`)),
    h('h3',{style:'margin-top:34px'},'Who they were, closest to you first'),more(f.lost.sort((a,b)=>(P[a.i].g??99)-(P[b.i].g??99)||(P[b.i].y||0)-(P[a.i].y||0)).map(r=>plink(r.i,r.at.map(v=>age(v,P[r.i].w)).join(' and ').replace(/ and lost (her|his|their) /,' and $1 ')))),
    limits('Only ancestors with an exact date for all three events are counted, so most of them lived after 1700. The very early losses are the hardest to find in the books, so the true share is likely higher.','These are the children who lived to have children of their own. Nothing here counts their brothers and sisters.')]}),
  grands:({grands:f},T)=>{const at=k=>f.rows.filter(r=>r.ten===k).length,some=f.n-at(0),four=f.rows.filter(r=>r.ten===4);return {head:f.n?`${some} of ${f.n} had a grandparent alive when they turned ten`:'Too few exact dates to say',lede:`For ${f.n} ancestors the record has the exact day of birth and the exact day all four grandparents died.`,
   body:f.n<8?few(f.n):[h('div.duo2',{style:'margin-top:22px'},h('div',h('h3','Grandparents alive at age ten'),T.rowsOf([0,1,2,3,4].map(k=>[k===0?'None':cap(NUMW[k]),at(k)])),T.nums(['Grandparents alive','At birth','At age ten'],[0,1,2,3,4].map(k=>[k,f.rows.filter(r=>r.born===k).length,at(k)]))),
     h('div',h('h3',four.length?`All four at ten: ${four.length}`:'Nobody had all four at ten'),four.length?plist(four.map(r=>plink(r.i))):'',h('p',{style:'margin-top:14px'},`At birth, ${f.rows.filter(r=>r.born===4).length} of the ${f.n} still had all four, and ${f.rows.filter(r=>r.born>=2).length} had at least two.`))),
    limits('Alive does not mean nearby. A grandparent could live on the same farm or three parishes away, and the record rarely says which.',`${f.n} is a small group. It takes seven exact dates for one ancestor to be counted.`)]}},
  namesake:({namesake:f})=>{const n=f.rows.length,fam=LINE.map((t,l)=>[t,f.rows.filter(r=>P[r.i].l===l).length]).filter(x=>x[1]);return {head:n?`${n} ancestor${n>1?'s':''} carried the name of a brother or sister who had died`:'None found so far',lede:'When a child died, the next baby of the same sex was often given the same name. The name belonged to the grandparent it honoured, and the family gave it again.',
   body:[n?plist(f.rows.map(r=>{const s=r.sibs,sis=P[s[0]].w==='f'?'sister':P[s[0]].w==='m'?'brother':'brother or sister',last=s[s.length-1];return [plink(r.i,s.length>1?`the ${['','second','third','fourth'][s.length]||'next'} ${firstName(r.i)} in the family`:`named after a ${sis} who died in ${P[last].e}`),h('p.small.soft.under',s.length>1?'The earlier children: ':'The earlier child: ',s.map((x,k)=>[k?', ':'',h('a',{href:'#person-'+x},P[x].n),' (',dates(P[x]),')']))]})):few(0),
    limits('Counted only where both children have the same two parents, the same first name, and the older one died before the younger was born.',n?`So far: ${fam.map(x=>x[0]+' '+x[1]).join(', ')}. They turn up where the brothers and sisters of an ancestor have been read closely, so more are likely as that work goes on.`:'They turn up where the brothers and sisters of an ancestor have been read closely.')]}},
  baptism:({baptism:f},T)=>{const per=T.PER.map(([t,a,b])=>[t,f.rows.filter(r=>r.y>=a&&r.y<b).map(r=>r.days)]).filter(x=>x[1].length>2),m=Math.round(mid(f.rows.map(r=>r.days))),same=f.rows.filter(r=>!r.days),last=f.rows[f.rows.length-1],wk=f.rows.filter(r=>r.days<=8).length
   return {head:f.n?`Half were baptized within ${m} day${m===1?'':'s'} of birth`:'Too few exact dates to say',lede:`${f.n} ancestors have an exact date for both the birth and the baptism. ${wk} of them were baptized within eight days.`,
   body:f.n<8?few(f.n):[h('div.duo2',{style:'margin-top:22px'},h('div',h('h3','Middle wait in days, by year of birth'),T.rowsOf(per.map(([t,a])=>[t,Math.round(mid(a))]),null,1),T.nums(['Born','Ancestors','Middle wait in days','Longest'],per.map(([t,a])=>[t,a.length,Math.round(mid(a)),Math.max(...a)]))),
     h('div',h('h3','The shortest and the longest'),h('p',same.length?`${cap(NUMW[same.length]||String(same.length))} ${same.length===1?'was':'were'} baptized on the day of birth: `:'',same.map((r,k)=>[k?', ':'',h('a',{href:'#person-'+r.i},P[r.i].n)]),same.length?'. ':'',last&&last.days>30?[h('a',{href:'#person-'+last.i},P[last.i].n),` waited ${last.days} days.`]:''))),
    h('div.why',h('h3','Why so fast'),h('p','Church law in Sweden and Finland from 1686, and in Denmark and Norway from the 1680s, told parents to bring a child to baptism within about eight days. A weak baby was baptized at home the same day, by the midwife or a neighbor, and the pastor confirmed it later.'),h('p','The rule was relaxed in the 1800s, and families began to wait for good weather, for godparents, or for the mother to be well enough to come.')),
    limits('The days run from the date of birth to the date of baptism, where the page gives both in full.')]}},
  wedmonth:({wedmonth:f},T)=>{const c=k=>f.months[k][1],cold=[9,10,11,0,1,2].reduce((n,k)=>n+c(k),0),warm=c(6)+c(7)+c(8),top=[...f.months].sort((a,b)=>b[1]-a[1])[0];return {head:f.n>9?`${cold} of ${f.n} weddings fell between October and March`:'Too few dated weddings to say',lede:`The marriage records that name an ancestor hold ${f.n} weddings with the full date. ${top[0]} has the most, with ${top[1]}. July, August and September together have ${warm}.`,
   body:f.n<10?few(f.n):[h('div',{style:'max-width:760px'},T.cols(f.months,{unit:'weddings'}),T.nums(['Month','Weddings'],f.months)),
    h('div.why',h('h3','Why'),h('p','Late autumn and winter were the slack season on a farm. The harvest was in, the autumn slaughter had filled the larder, and farmhands changed places in the autumn, which was also when a young couple could take over a holding. A wedding in July, August or September cost workdays at hay and harvest.')),
    limits(`Counted from the marriage records that name an ancestor and give the day, month and year. Each wedding is counted once.${f.bet?` ${cap(NUMW[f.bet]||String(f.bet))} more ${f.bet===1?'record is a betrothal':'records are betrothals'}, which came weeks before the wedding, and ${f.bet===1?'is':'are'} left out.`:''}`)]}},
  older:({older:f},T)=>{const g=Math.abs(f.mid),say=g<.75?'less than a year':g<1.25?'about a year':g<1.75?'about a year and a half':g<2.25?'about two years':g<2.75?'about two and a half years':`about ${NUMW[Math.round(g)]||Math.round(g)} years`,w=f.rows[0],m=f.rows[f.rows.length-1],bins=[['Wife older by 5 years or more',r=>r.by<=-5],['Wife older by less than 5',r=>r.by>-5&&r.by<0],['Husband older by less than 5',r=>r.by>=0&&r.by<5],['Husband older by 5 to 9',r=>r.by>=5&&r.by<10],['Husband older by 10 or more',r=>r.by>=10]].map(([t,fn])=>[t,f.rows.filter(fn).length])
   return {head:f.n>7?`The ${f.mid<0?'wife':'husband'} was usually older, by ${say}`:'Too few exact dates to say',lede:`${f.n} couples have an exact birth date for both. In ${f.wife} of them the wife was the older one.`,
   body:f.n<8?few(f.n):[h('div.duo2',{style:'margin-top:22px'},h('div',T.rowsOf(bins,null,1),T.nums(['Gap','Couples'],bins)),
     h('div',h('h3','The widest gaps'),h('p',pair(w),`: she was ${Math.floor(-w.by)} years older.`),h('p',{style:'margin-top:10px'},pair(m),`: he was ${Math.floor(m.by)} years older.`),h('p.soft',{style:'margin-top:14px'},'A wide gap usually means a second marriage. A widow with a farm often married a younger man, and a widower a younger woman.'))),
    limits('A couple here is the father and mother of an ancestor. Both birth dates have to be exact, so this leans toward couples born after 1700.')]}},
  together:({together:f},T)=>{const k=f.close.length,span=d=>d?d===1?'one day apart':d+' days apart':'on the same day';return {head:f.n>7?`${cap(NUMW[k]||String(k))} couple${k===1?'':'s'} died within three weeks of each other`:'Too few exact dates to say',lede:`${f.n} couples have an exact death date for both. In most of them, one lived on for years: the middle wait was ${Math.round(f.alone)} years.`,
   body:f.n<8?few(f.n):[k?[h('h3',{style:'margin-top:26px'},'Gone within three weeks'),h('ul.brief',{style:'margin-top:10px'},f.close.map(r=>h('li',pair(r),r.days?`, ${span(r.days)} in ${(d=>MN[d.m-1]+' '+d.y)(r.a.t<r.b.t?r.a:r.b)}.`:`, on the same day, ${said(r.a)}.`,r.told?' The date comes from a later account, not a burial book.':''))),h('p.soft',{style:'margin-top:12px;max-width:72ch'},'Two deaths in one house within days usually meant a fever that went through the farm. The burial books seldom name it.')]:'',
    h('div.facts3',big(f.wife,'wives outlived their husbands',`${T.pc(f.wife,f.n)} of the ${f.n} couples.`),big(f.husband,'husbands outlived their wives',`${T.pc(f.husband,f.n)} of the ${f.n}.`),big(Math.round(f.alone),'years, the middle wait','Half of the widows and widowers lived longer than this after the death, and half less. Many married again.')),
    limits('A couple here is the father and mother of an ancestor, whether or not either had another marriage. Both death dates have to be exact.',f.month&&`${cap(NUMW[f.month]||String(f.month))} couple${f.month>1?'s have':' has'} dates exactly one month apart. That can be a copying slip, so ${f.month>1?'they are':'it is'} not listed until the burial book is checked.`)]}},
  soldiers:({soldiers:f})=>{const n=f.rows.length,a=f.rows[0],z=f.rows[n-1];return {head:n?`At least ${n} ancestor${n>1?'s':''} served as soldiers`:'None named so far',lede:n>1?`The earliest on record is ${P[a.i].n} (${dates(P[a.i])}) and the latest is ${P[z.i].n} (${dates(P[z.i])}).`:n?'One page in this family names military service.':'No page in this family names an army, a navy or a regiment as a line of work.',
   body:[n?more(f.rows.map(r=>[plink(r.i,'',P[r.i].b||undefined),h('p.small.under',r.w)]),12):'',
    h('div.why',h('h3','Why so many were soldiers for a time'),h('p','In Sweden and Finland a group of farms kept one soldier between them and gave him a small house and plot to live on. He drilled a few weeks a year and farmed the rest. In Denmark the estates chose young men from their tenant farms for the militia, and in Norway the farms did the same by district.')),
    limits('Counted from the line of work written on each ancestor’s page. Men who are only matched to a name in a muster roll are not counted yet, so the true number is higher.','Where the line from you to the soldier is not fully proven, he is marked Probable here.')]}},
  women:({women:f},T)=>({head:`The records name the work of ${f.named} of ${f.fem} women`,lede:`For the men it is ${f.menWork} of ${f.men}. Pastors and census takers wrote down the husband’s work and listed the wife under him, so most of what the women did was never recorded.`,
   body:[f.groups.filter(g=>g.ids.length).map(g=>[h('h3',{style:'margin-top:28px'},`${g.t} (${g.ids.length})`),more(g.ids.sort((a,b)=>(P[b.i].y||0)-(P[a.i].y||0)).map(r=>plink(r.i,r.w.length>90?r.w.slice(0,r.w.lastIndexOf(' ',86))+'…':r.w)),6)]),
    h('div.why',h('h3','What “farm wife” covered'),h('p','Milking and the dairy, brewing, baking, spinning and weaving, the kitchen garden, the hens, the care of the sick and the children, and field work at hay and harvest. When the husband died the widow ran the farm, often for years, and the tax rolls then list her by name.')),
    limits('A woman is counted where the line of work on her page names what she did.'+(f.other?` ${cap(NUMW[f.other]||String(f.other))} more ${f.other===1?'page gives':'pages give'} only where she lived.`:''))]})}
 // One section per question. The answer is counted when the question is opened, because it needs every person's page.
 window.famKit={DRAW,big,limits,more,few,cap,NUMW,yrs,mid,gap,exact,sure,said,DOUBT}
 window.familySects=(sect,at,T)=>[...FAMQ,...FAMQ2,...(typeof FAMQ3==='undefined'?[]:FAMQ3)].map(([id,q,tease])=>{const box=h('div',at===id&&h('p.soft',{style:'margin-top:18px'},'Counting from the record…')),lede=h('p.lede',tease),s=sect(id,q,lede,box)
  if(at===id)famFacts().then(F=>{const r=DRAW[id](F,T),t=s.querySelector('.lfind')||s.querySelector('h2');if(t&&r.head!==q){t.textContent=r.head;t.hidden=false}lede.textContent=r.lede;box.replaceChildren(...[r.body].flat(9).filter(x=>x!=null&&x!==''&&x!==false).map(x=>typeof x==='string'?document.createTextNode(x):x))}).catch(()=>box.replaceChildren(h('p.soft','The record could not be loaded. Check the connection and open the page again.')))
  return s})
}

;
// health.js
// More family facts, from the "what are we missing" list of 1 Jan 2027. Scott: "what am i learning", and on grim or uncertain material,
// "it's information that i/we wouldnt have otherwise, so dont leave it out!" Each page is counted from the data files when it is opened.
// Old words keep the clerk's wording with a plain meaning beside it. No page here says what anything means for a living person's health.
const FAMQ3=[['causes','Causes of death','Shows each cause of death in the clerk’s own word, with what it most likely meant.'],
 ['smallpox','Smallpox','Finds the first vaccinations the pastors wrote down, and the smallpox deaths before them.'],
 ['old80','Lived past 80','Pairs up the long lives, using only exact birth and death dates.'],
 ['surnames','Last names','Follows each family name back from father to father and shows where it changed.'],
 ['mix','Countries we come from','Counts where the last ancestors before America were born.'],
 ['cows','Cow names','Lists the cows that clerks wrote down by name when a farm was counted up after a death.'],
 ['paths','Families in the same records','Finds old records that name ancestors from two of our families together.']]
{const {DRAW,big,limits,more,few,cap,NUMW,yrs,mid,gap,DOUBT}=window.famKit,lineRoot=l=>VIEWS.find(v=>v.one===l)?.root
 const link=i=>h('a',{href:'#person-'+i},P[i].n),num=n=>NUMW[n]||String(n),under=(...k)=>h('span.under',...k),h3=(t,id)=>h('h3',{id,style:'margin-top:34px'},t)
 const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1],links=ids=>ids.flatMap((i,k)=>[k?(k===ids.length-1?' and ':', '):'',link(i)])
 // What each group of causes meant. Checked against the Swedish Finn Historical Society's medical dictionary and Hans Högman's list of old Swedish disease names.
 const NAME={'Consumption (TB)':'Consumption, now called tuberculosis','Pain in the side':'Stabbing pain in the side','Chest and breathing':'Chest illness and short breath','Unspecified illness':'An illness with no name given'}
 const SHORT={'Consumption (TB)':'Consumption','Pain in the side':'Pain in the side','Chest and breathing':'Chest and breathing','Unspecified illness':'Illness not named'}
 const WHY={'Old age':'The pastor wrote ålderdom or alderdom, “old age”, and looked no further. It was the usual entry for anyone past about 70, whatever the last illness was.',
  'Fever':'Several words are gathered here. Flussfeber was a fever with a cold, a cough or aching joints. Rötfeber, “putrid fever”, was used for several severe fevers that spread from person to person. Hetsig feber was a sudden high fever, and nervfeber most often meant typhoid. The words describe how the illness looked, so one disease could be given different names.',
  'Stroke':'Slag, “a blow”: a sudden collapse, from bleeding or a clot in the brain.',
  'Consumption (TB)':'Lungsot in Swedish, tæring or svindsot in Danish, all meaning a wasting away. It nearly always meant tuberculosis, a slow infection of the lungs that passed between people who shared a house.',
  'Pain in the side':'Styng, or håll och styng: a sharp pain in the chest with fever. Today it would most likely be called pneumonia or pleurisy, an inflamed lining of the lungs.',
  'Chest and breathing':'Chest sickness, a cough or shortness of breath. Some of these were probably tuberculosis or pneumonia, but the word does not say.',
  'Dropsy':'Vattusot, “water sickness”: swelling from fluid in the body. It is a sign of another illness and not a disease of its own.',
  'Dysentery':'Rödsot, “red sickness”: severe, bloody diarrhea from an infection. It spread through bad water and in hungry years.',
  'Colic':'Severe pain in the belly. The word names the pain and not its cause.',
  'Cancer':'Kräfta. A pastor could only name a growth or sore that he or the family could see, so most cancers went unnamed.',
  'Plague':'The plague that crossed northern Europe in waves until the early 1700s.',
  'Childbirth':'Death in childbirth or in the days after it. Pastors seldom wrote it as a cause, so the true number is higher.',
  'Smallpox':'Børnekopper or koppor. Smallpox killed mostly small children until vaccination spread after 1800.',
  'Unspecified illness':'The record says only that the person was ill.'}
 DRAW.causes=(F,T)=>{const {D,acc,B,X,couples,H}=F.x,rows=[]
  for(const c of H.causes||[]){const i=c[0],p=P[i];if(!p||p.m!=null||p.x||i===364)continue;const anc=acc.has(i);if(!anc&&!inV(i))continue
   const b=B(i),x=X(i),life=lifeOf(p);rows.push({i,y:c[1],g:c[2],soft:!c[3]||!!D.get(i)?.cause?.t,anc,age:b&&x?Math.floor(yrs(b,x)):life?life.e-life.b:null,about:!(b&&x),c:D.get(i)?.cause||{}})}
  const mine=rows.filter(r=>r.anc),wide=rows.filter(r=>!r.anc),head='Causes of death'
  if(!rows.length)return {head,lede:'No cause of death has been read for this family yet.',body:[]}
  const by=new Map;for(const r of mine)(by.get(r.g)||by.set(r.g,[]).get(r.g)).push(r);const groups=[...by].sort((a,b)=>b[1].length-a[1].length)
  const midAge=a=>{const v=a.filter(r=>r.age!=null).map(r=>r.age);return v.length>=3?[Math.round(mid(v)),v.length]:null}
  const item=(r,grp)=>{const w=r.c.w&&!/ditto/i.test(r.c.w)?r.c.w:'',e=r.c.e||'',bits=[];if(w)bits.push('The record says ',h('q',w),'. ')
   if(e&&e.toLowerCase()!==r.g.toLowerCase())bits.push(/[.!?]$/.test(e)?e+' ':e+'. ');if(r.soft&&!/uncertain|probabl|possibl/i.test(e))bits.push('The reading is not certain.')
   return [plink(r.i,[r.age!=null?(r.about?'aged about ':'aged ')+r.age:'',grp?(NAME[r.g]||r.g).toLowerCase():''].filter(Boolean).join(', ')),bits.length?under(bits):'']}
  // Husband and wife with the same cause, within a year of each other.
  const same=[];for(const [m,f] of couples){const a=mine.find(r=>r.i===m),b=mine.find(r=>r.i===f),xa=X(m),xb=X(f);if(a&&b&&a.g===b.g&&xa&&xb){const d=Math.abs(gap(xa,xb));if(d<=366)same.push({m,f,g:a.g,d,ya:Math.min(xa.y,xb.y),yb:Math.max(xa.y,xb.y)})}}
  const lines=VIEW.lines.map(l=>[LINE[l],mine.filter(r=>P[r.i].l===l).length]),top=groups[0]
  const read=h('div.why',{style:'margin-top:0'},h('h3','How to read this'),h('p','These are the words of pastors and clerks, not a doctor’s findings. A pastor wrote what the family told him or what he could see.'),
   VIEW.lines.length>1&&mine.length>9&&h('p',`By family: ${lines.map(([t,n])=>t+' '+n).join(', ')}. Finnish pastors wrote a cause beside nearly every burial. Danish and Norwegian pastors seldom did, so those families are thin here.`),
   h('p','Every ancestor lived long enough to have a child, so the illnesses that took children are missing from the list of ancestors. They show among the brothers and sisters further down.'),
   h('p','Nothing here says what a relative today should expect. The old words are too loose for that.'))
  return {head,lede:mine.length?`The record gives a cause of death for ${mine.length===1?'one ancestor':num(mine.length)+' ancestors'}.${top[1].length>2?` ${NAME[top[0]]||top[0]} is the most common, written for ${top[1].length}.`:''} Each cause is shown in the clerk’s own word, with what it most likely meant.`:`No ancestor in this family has a cause of death on record yet. ${cap(num(wide.length))} of their relatives ${wide.length===1?'does':'do'}.`,
   body:[mine.length>0&&h('div.duo2',{style:'margin-top:22px'},h('div',T.rowsOf(groups.map(([g,a],k)=>[SHORT[g]||g,a.length,()=>document.getElementById('cz'+k)?.scrollIntoView({block:'start'})]),null,1),h('p.soft.small',{style:'margin-top:10px'},'Choose a cause to jump to the people.')),read),
    groups.map(([g,a],k)=>{const m=midAge(a),tw=same.filter(s=>s.g===g);return [h3(`${NAME[g]||g} (${a.length})`,'cz'+k),WHY[g]&&h('p',{style:'max-width:76ch'},WHY[g]),
     m&&h('p.soft',{style:'max-width:76ch'},`Half of them were ${m[0]} or older when they died`,m[1]<a.length?` (${m[1]} of the ${a.length} have an age).`:'.'),
     tw.map(s=>h('p',{style:'max-width:76ch'},link(s.m),' and ',link(s.f),`, husband and wife, died ${s.d<14?s.d+' days':Math.round(s.d/7)+' weeks'} apart ${s.ya===s.yb?'in '+s.ya:'between '+s.ya+' and '+s.yb}.`)),
     more(a.sort((x,y)=>x.y-y.y).map(r=>item(r)),5)]}),
    wide.length>0&&[h3(`Brothers, sisters and other relatives (${wide.length})`),h('p',{style:'max-width:76ch'},'These people are not ancestors, so they include the children and young adults that the list above cannot.'),more(wide.sort((x,y)=>x.y-y.y).map(r=>item(r,1)),6)],
    mine.length>9&&T.nums(['Cause',...T.PER.map(p=>p[0]),'All','Middle age'],groups.map(([g,a])=>[NAME[g]||g,...T.PER.map(([t,lo,hi])=>a.filter(r=>r.y>=lo&&r.y<hi).length||'–'),a.length,midAge(a)?.[0]??'–'])),
    limits('A cause is counted where a burial entry, an obituary or a published family study gives one. The age uses exact birth and death dates where the record has both, and years alone otherwise (marked “about”).','Few books gave a cause before 1750, so the early years are thin.')]}}
 // Smallpox and the first vaccinations. The 1810 decree: Danish National Archives, "Vaccines and health data".
 DRAW.smallpox=(F)=>{const {D,H,B}=F.x,vac=[],head='Smallpox'
  for(const [i,d] of D){const p=P[i];if(!p||p.x||p.m!=null||!inV(i))continue;const t=[d.note,d.life,d.in,JSON.stringify(d.src||'')].join(' ');if(!/vaccinat/i.test(t))continue
   const m=/(\d{4}) vaccination|vaccinations? (\d{4})|vaccination date, (?:\d{1,2} \w+ )?(\d{4})/.exec(t),y=m?+(m[1]||m[2]||m[3]):null,by=B(i)?.y||p.y;vac.push({i,y,age:y&&by?y-by:null})}
  vac.sort((a,b)=>(a.y||9999)-(b.y||9999));const dead=(H.causes||[]).filter(c=>c[2]==='Smallpox'&&P[c[0]]&&inV(c[0])).sort((a,b)=>a[1]-b[1]),first=vac.find(v=>v.y)
  return {head,lede:first?`The earliest vaccination in the record is ${P[first.i].n}’s, in ${first.y}${first.age!=null?`, at age ${first.age-1} or ${first.age}`:''}.`:dead.length?'No vaccination has been read for this family yet, but the record holds a smallpox death.':'No vaccination or smallpox death has been read for this family yet.',
   body:[h('div.why',h('p','Smallpox killed and scarred children in every parish. Vaccination changed that within one lifetime. From 1810 a royal decree in Denmark and Norway required a vaccination certificate before a child could start school, be confirmed or marry, so pastors began to write the vaccination date into their books. ',ext('Source: Danish National Archives','https://en.rigsarkivet.dk/?p=43909'))),
    vac.length>0&&[h3(`Vaccinated, by the pastor’s book (${vac.length})`),plist(vac.map(v=>plink(v.i,v.y?`vaccinated in ${v.y}${v.age!=null?`, aged ${v.age-1} or ${v.age}`:''}`:'a vaccination is mentioned')))],
    dead.length>0&&[h3(`Died of smallpox (${dead.length})`),plist(dead.map(c=>{const w=D.get(c[0])?.cause?.w;return [plink(c[0],'died '+c[1]),w?under('The record says ',h('q',w),'.'):'']}))],
    limits('A vaccination is listed where a person’s page mentions one, and a death where the burial entry names smallpox.','Most church books from 1810 on hold these dates, so more can be added as pages are read.')]}}
 // Long lives, parent and child.
 DRAW.old80=(F)=>{const {acc,par,B,X}=F.x,head='Lived past 80',ageOf=i=>{const b=B(i),x=X(i);return b&&x&&!P[i].x?yrs(b,x):null},aged=[...acc].filter(i=>i!==364).map(i=>[i,ageOf(i)]).filter(v=>v[1]!=null),age=new Map(aged),pairs=[]
  if(aged.length<8)return {head,lede:'Too few lives in this family have exact dates.',body:few(aged.length)}
  for(const [i,a] of aged)if(a>=80)for(const q of par(i)){const b=age.get(q);if(b>=80)pairs.push({p:q,c:i,pa:b,ca:a})}
  pairs.sort((a,b)=>(P[b.c].y||0)-(P[a.c].y||0));const kid=i=>P[i].w==='f'?'daughter':P[i].w==='m'?'son':'child',her=i=>P[i].w==='f'?'her':'his',fl=Math.floor
  const chains=pairs.flatMap(a=>pairs.filter(b=>b.p===a.c).map(b=>[a.p,a.c,b.c])),n80=aged.filter(v=>v[1]>=80).length,n90=aged.filter(v=>v[1]>=90).length,old=[...aged].sort((a,b)=>b[1]-a[1]).slice(0,6)
  return {head,lede:pairs.length?`${pairs.length===1?'Once':pairs.length===2?'Twice':cap(num(pairs.length))+' times'}, a parent and a child both lived past 80. Only lives with an exact birth date and an exact death date are counted.`:'No parent and child with exact dates both passed 80 in this family.',
   body:[h('div.facts3',big(n80,'reached 80',`Out of the ${aged.length} ancestors whose birth and death dates are both exact.`),big(n90,'reached 90',n90?`The oldest is ${P[old[0][0]].n}, who lived to ${fl(old[0][1])}.`:'None did.'),big(pairs.length,pairs.length===1?'parent and child':'parents and children','Both past 80, with exact dates for both.')),
    chains.length>0&&[h3('Three generations in a row'),chains.map(([a,b,c])=>h('p',{style:'max-width:76ch'},link(a),` lived to ${fl(age.get(a))}, ${her(a)} ${kid(b)} `,link(b),` to ${fl(age.get(b))}, and ${her(b)} ${kid(c)} `,link(c),` to ${fl(age.get(c))}.`))],
    pairs.length>0&&[h3('Every pair'),h('ul.brief',pairs.map(r=>h('li',link(r.p),` lived to ${fl(r.pa)}, and ${her(r.p)} ${kid(r.c)} `,link(r.c),` to ${fl(r.ca)}.`)))],
    h3('The longest lives'),plist(old.map(([i,a])=>plink(i,'lived to '+fl(a)))),
    limits('Only lives with an exact birth date and an exact death date are counted, so most early ancestors are left out.','This does not show that long life is passed from parent to child. Good dates are most common in the last 150 years, when more people everywhere reached 80, so the recent generations make most of the pairs.')]}}
 // Where the last names came from. The sentences were checked against the pages of the people they name; the list under each is read from the tree.
 const NAMES=[['Madsen means “son of Mads”. In Denmark a child took the father’s first name as a last name, so the name changed with every generation. Christen Madsen’s son was Christopher Christensen, and his son was Mads Christoffersen.','Christopher Madsen was a son of that Mads. He left Denmark in 1881, and in America the name stopped changing. Tyrhove and Steensgaard in the list are place names, added to tell one Christen or Mads from another.'],
  ['Tarum is a farm in Aurland, Norway, written Tærum in the old books. Norwegians also changed last names with every generation, and added the farm they lived on as an address.','Sjur Monssen was born at Tærum in 1818. His son left Bergen at 19 as Sjur Sjursen Næsbø Tærum, and in South Dakota he became Severt Tarum. The farm name had turned into the family name.'],
  ['Lake is a translation. Olof Lake was born Olof Henriksson at the farm Petäjäjärvi in Pudasjärvi, Finland. Järvi is the Finnish word for lake, and in Minnesota he took the name Lake.','In northern Finland a family was called by the farm it lived on, so the name changed when a man moved. The list shows Kelahaara, then Törrö, then Petäjäjärvi, all on one father-to-father line.'],
  ['Hepola is a farm name too. Jaakko Hepola was born with the name Mertala or Mertahaara and took the name Hepola later. His son August carried it to Minnesota.','Father to father, this is one line under three names: Moilanen, then Mertahaara, then Hepola.']]
 DRAW.surnames=()=>{const head='Last names',fams=VIEW.lines.map(l=>{const r=lineRoot(l);if(r==null)return null;const chain=[{i:r,g:0}];let i=r,stop=null
   for(;;){const f=P[i].u.filter(u=>P[u[0]]?.w==='m'&&P[u[0]].m==null).sort((a,b)=>a[1]-b[1])[0];if(!f)break;if(f[1]>=2){stop=f[0];break}chain.push({i:f[0],g:f[1]});i=f[0]}
   return {l,chain,stop,last:i}}).filter(Boolean)
  return {head,lede:fams.length>1?`${fams.length===2?'Neither of the two names':'None of the '+num(fams.length)+' names'} is older than the move to America. Each was fixed by the man who crossed, or by his children.`:`The name ${LINE[fams[0].l]} was fixed by the man who crossed to America, or by his children.`,
   body:[fams.map(f=>[h3(LINE[f.l]),(NAMES[f.l]||[]).map(t=>h('p',{style:'max-width:76ch'},t)),h('p.soft',{style:'margin-top:10px'},`Father to father, ${num(f.chain.length)} generations:`),
     more(f.chain.map((c,k)=>plink(c.i,k?`${c.g?'probably ':''}${firstName(f.chain[k-1].i)}’s father`:'')),5),
     h('p.soft',{style:'max-width:76ch;margin-top:10px'},f.stop!=null?['A possible father is named for ',link(f.last),': ',link(f.stop),'. It is not proven yet.']:['No father is named yet for ',link(f.last),'.'])]),
    h('div.why',h('h3','Why the names kept changing'),h('p','A last name made from the father’s first name is called a patronymic. A son of Jens was Jensen, and a daughter was Jensdatter. Farm names worked like an address and changed when the family moved. Fixed family names came late: America asked for one, and the home countries made them law between the 1820s and the 1920s.')),
    limits('The lists follow the father of each man as the tree has him, found in records or probable. A link that is only a lead is named but not followed.')]}}
 // The mix on paper: each parent counts for half, back to the first person on each line who was born outside America.
 DRAW.mix=(F)=>{const {D,places}=F.x,head='Countries we come from',PLm=new Map(places.map(p=>[p.i,p])),US=/\b(SD|MN|IA|WI|MI|ND|NY|IL|South Dakota|Minnesota|Iowa|Wisconsin|Michigan|Illinois|USA|United States|Dakota Territory|America)\b/,LANDS=['Denmark','Norway','Finland','Sweden','Germany'],ADJ={Denmark:'Danish',Norway:'Norwegian',Finland:'Finnish',Sweden:'Swedish',Germany:'German'}
  const where=i=>{const d=D.get(i)||{},s=(d.born||'')+' '+(d.baptized||'');if(US.test(s))return 'US';const c=LANDS.find(c=>s.includes(c));if(c)return c;const ab=PLm.get(P[i].j)?.about||[],reg=String((ab.find(a=>a[0]==='Region')||ab.find(a=>a[0]==='Country')||[])[1]||'');return /United States|USA/.test(reg)||US.test(reg)?'US':LANDS.find(c=>reg.includes(c))||null}
  const share=new Map,last=[],unk=[],add=(c,w)=>share.set(c,(share.get(c)||0)+w)
  const go=(i,w,n)=>{const c=where(i),p=P[i];if(c&&c!=='US'){add(c,w);last.push({i,w,c});return}const ps=p.u.filter(u=>u[1]<2&&P[u[0]]&&P[u[0]].m==null).map(u=>u[0])
   if(n>8||!c&&(!ps.length||p.y&&p.y<1840)){add('?',w);unk.push({i,w});return}if(ps.length<2){add('?',w*(2-ps.length)/2);unk.push({i,w:w*(2-ps.length)/2,parent:1})}for(const a of ps.slice(0,2))go(a,w/2,n+1)}
  go(VIEW.root,1,0);const pct=v=>+(v*100).toFixed(1),rows=[...share].sort((a,b)=>(a[0]==='?')-(b[0]==='?')||b[1]-a[1]),frac=w=>'1/'+Math.round(1/w),who=VIEW.root===364?'Scott':firstName(VIEW.root)
  if(!last.length)return {head,lede:'The birthplaces in this family are not good enough to count yet.',body:[]}
  return {head,lede:`On paper, ${who}’s ancestry is ${and(rows.map(([c,v])=>c==='?'?pct(v)+'% not known':pct(v)+'% from '+c))}. This counts where the last ancestors before America were born.`,
   body:[h('div',{style:'margin-top:22px;max-width:640px'},T_rows(rows.map(([c,v])=>[c==='?'?'Not known':c,pct(v)]))),h('p.soft.small','In percent of the tree.'),
    rows.filter(r=>r[0]!=='?').map(([c,v])=>[h3(`Born in ${c} (${pct(v)}%)`),more(last.filter(x=>x.c===c).sort((a,b)=>b.w-a.w||(P[a.i].y||0)-(P[b.i].y||0)).map(x=>{const d=D.get(x.i)||{},ps=P[x.i].u.filter(u=>u[1]<2&&P[u[0]]).map(u=>where(u[0])).filter(q=>q&&q!=='US'&&q!==c),els=[...new Set(ps)]
      return [plink(x.i,frac(x.w)+' of the tree'),under(d.born?(/^\d/.test(d.born)?'Born ':'Born ')+d.born.replace(/\s*\((?:baptized|bapt)[^)]*\)/,'').replace(/ · /g,', ').replace(/^By /,'by ')+'. ':'',els.length?`${P[x.i].w==='f'?'Her':'His'} parents were born in ${and(els)}.`:'')]}),8)]),
    unk.length>0&&[h3(`Not known (${pct(share.get('?'))}%)`),h('ul.brief',unk.map(u=>h('li',u.parent?['One parent of ',link(u.i),' is not named.']:['Where ',h('a',{href:'#person-'+u.i},P[u.i].n.replace(/^Ungk\. /,'')),' was born is not on record.'],` That is ${frac(u.w)} of the tree.`)))],
    limits('Each parent counts for half, each grandparent for a quarter, and so on. A line is followed back to the first person who was born outside America, and that person’s birthplace is counted.','This is where people were born, not DNA, and borders hide things.'+(VIEW.lines.includes(1)?' Some families on the Norwegian side were Forest Finns, who had come from Finland generations earlier.':''))]}}
 // Cows named in the Norwegian estate lists. The sentences are copied from the pages, so new ones appear as the record grows.
 const COWS=[['Stjerne','Star'],['Dagros','Day Rose'],['Gullroos','Gold Rose'],['Guldros','Gold Rose'],['Gulros','Gold Rose'],['Lilleros','Little Rose'],['Rødros','Red Rose'],['Sølv-møe','Silver Maid'],['Sommargaas','Summer Goose']]
 DRAW.cows=(F)=>{const {D}=F.x,head='Cow names',seen=new Map
  for(const [i,d] of D){if(!P[i]||!inV(i)||!d.note)continue;for(const m of d.note.matchAll(/\b[Nn]amed (?:animals:|black cow\b|cows?[:,])|\bcows Trine\b/g)){if(/No $/.test(d.note.slice(Math.max(0,m.index-3),m.index)))continue
    const rest=d.note.slice(m.index),end=rest.search(/\.(?=\s+[A-Z“0-9]|\s*\n|\s*$)/),sent=(end<0?rest.split('\n')[0]:rest.slice(0,end+1)).trim(),para=d.note.slice(d.note.lastIndexOf('\n',m.index)+1,m.index).replace(/^(?:Added|Updated) \d{1,2} \w+ \d{4}:/,''),y=+([...para.matchAll(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (1[5-8]\d\d)\b/g)].pop()||[...para.matchAll(/\b(1[5-8]\d\d)\b/g)].pop()||[])[1]||null
    const e=seen.get(sent)||seen.set(sent,{sent,ids:[],y}).get(sent);if(!e.ids.includes(i))e.ids.push(i)}}
  const est=[...seen.values()].sort((a,b)=>(a.y||9999)-(b.y||9999)),all=est.map(e=>e.sent).join(' '),ys=est.map(e=>e.y).filter(Boolean),known=COWS.filter(c=>all.includes(c[0]))
  if(!est.length)return {head,lede:'No estate list read for this family names its cows.',body:[h('p.soft',{style:'margin-top:18px'},'The named cows found so far are on Norwegian farms. Choose Everyone or Tarum at the top.')]}
  return {head,lede:`${cap(num(est.length))} estate ${est.length===1?'list names':'lists name'} the family’s cows${ys.length>1?`, from ${Math.min(...ys)} to ${Math.max(...ys)}`:''}.`,
   body:[h('div.why',h('p','When a farmer or his wife died, the court listed everything on the farm so that it could be shared among the heirs. The clerk counted the cows one by one, and on these farms he wrote down what each was called.'),
     known.length>0&&h('p',`Some of the names in English: ${and([...new Set(known.map(c=>c[1]))].map(m=>{const a=known.filter(c=>c[1]===m).map(c=>c[0]);return and(a)+(a.length>1?' are ':' is ')+m}))}. Ros, “rose”, was a favorite ending for a cow’s name.`,/\bEva\b/.test(all)?' One cow is simply Eva.':'')),
    h('ul.plist',{style:'margin-top:22px'},est.map(e=>h('li',plink(e.ids[0],[e.y?`an estate list of ${e.y}, from this page`:'an estate list, from this page',e.ids.length>1?'and the page of '+and(e.ids.slice(1).map(i=>P[i].n)):''].filter(Boolean).join(', ')),under(rich(cap(e.sent)))))),
    limits('An estate is listed where a page in the record says which cows were named. The words are copied from that page.','Rd, Mk and Sk stand for rigsdaler, mark and skilling. One rigsdaler was 6 marks or 96 skilling, and an ort was a part of a rigsdaler. The dollar figures are the record’s own rough estimates.')]}}
 // Two families in one record before they married.
 DRAW.paths=(F)=>{const {R}=F.x,head='Families in the same records',Ls=VIEW.lines.filter(l=>lineRoot(l)!=null)
  if(Ls.length<2)return {head,lede:'This compares two families, so it needs more than one.',body:[h('p.soft',{style:'margin-top:18px'},'Choose Everyone or a parent at the top.')]}
  const up=r=>{const s=new Set([r]);for(const i of s)for(const [a,g] of P[i].u)if(g<2&&P[a]&&P[a].m==null)s.add(a);return s},S=new Map(Ls.map(l=>[l,up(lineRoot(l))])),hits=[],shared=[]
  for(let a=0;a<Ls.length;a++)for(let b=a+1;b<Ls.length;b++){const A_=S.get(Ls[a]),B_=S.get(Ls[b]),both=[...A_].filter(i=>B_.has(i)).length;if(both)shared.push([Ls[a],Ls[b],both])
   for(const r of R){const ids=r.ids||[],oa=ids.filter(i=>A_.has(i)&&!B_.has(i)),ob=ids.filter(i=>B_.has(i)&&!A_.has(i));if(oa.length&&ob.length)hits.push({r,a:Ls[a],b:Ls[b],oa,ob,sib:oa.some(x=>ob.some(y=>P[x].u.some(u=>u[1]<2&&P[y].u.some(v=>v[1]<2&&v[0]===u[0]))))})}}
  hits.sort((x,y)=>(x.r.y||0)-(y.r.y||0));const met=hits.filter(x=>!x.sib),sibs=hits.filter(x=>x.sib),fam=[...new Set(hits.flatMap(x=>[x.a,x.b]))].map(l=>LINE[l]),n=shared.reduce((t,x)=>t+x[2],0)
  const list=a=>h('ul.plist',{style:'margin-top:14px'},a.map(x=>h('li',h('a',{href:`#record-${x.r.i}-${x.oa[0]}`},h('b',x.r.t)),under(x.r.x?x.r.x+' ':'',h('br'),`${LINE[x.a]}: `,links(x.oa),`. ${LINE[x.b]}: `,links(x.ob),'.'))))
  return {head,lede:met.length?`Yes. ${cap(num(met.length))} old ${met.length===1?'record names':'records name'} ancestors from the ${and(fam)} families side by side${met[0].r.y?', in '+and([...new Set(met.map(x=>x.r.y))].map(String)):''}${n?`, and further back the two families share ${n} ancestors`:''}.`:n?`Yes. The ${and(shared.flatMap(x=>[LINE[x[0]],LINE[x[1]]]).filter((t,k,a)=>a.indexOf(t)===k))} families share ${n} ancestors, so further back they are one family.`:'No record read so far names ancestors from two of our families together.',
   body:[shared.map(([a,b,k])=>h('p',{style:'max-width:76ch;margin-top:18px'},`The ${LINE[a]} and ${LINE[b]} families share ${k} ancestors. Both families lived in the same parishes of northern Finland, and their forebears married each other long before ${firstName(lineRoot(a))} and ${firstName(lineRoot(b))} did. `,h('a',{href:'#learn-kin'},'See where the lines meet'),'.')),
    met.length>0&&[h3('Side by side in one record'),h('p',{style:'max-width:76ch'},'These people were not close relatives of each other. They stand in the same record because they served, paid tax or lived in the same place.'),list(met)],
    sibs.length>0&&[h3('Brothers and sisters who became two families'),h('p',{style:'max-width:76ch'},'In these records a brother and a sister, or two brothers, are listed in one household. One became an ancestor of the first family and the other of the second.'),list(sibs)],
    limits('A record counts when it names one person who is an ancestor of only the first family and another who is an ancestor of only the second.','A name on a roll or a tax list is matched to an ancestor by the farm, the year and the people listed with it. Where that match is only probable, the person’s page says so.')]}}
 // The bars used on the mix page, without the button behaviour.
 function T_rows(rows){const top=Math.max(1,...rows.map(r=>r[1]));return h('div.hbars',rows.map(r=>h('div.hb',h('span.t',r[0]),h('span.track',h('i',{style:`width:${r[1]/top*100}%`})),h('b',r[1]+'%'))))}
}

;
// learn.js
// Learn: what the record shows when it is counted.
{const MN=['January','February','March','April','May','June','July','August','September','October','November','December'],pc=(a,b)=>b?Math.round(a/b*100)+'%':'0%',st={l:-1}
const who=(ids,n=12)=>plist(ids.slice(0,n).map(i=>plink(i,kin(P[i]))))
// A table of the same numbers, for anyone who would rather read than look.
const nums=(head,rows)=>h('details.nums',h('summary','Show the numbers'),h('div',h('table.tbl',h('thead',h('tr',head.map(t=>h('th',t)))),h('tbody',rows.map(r=>h('tr',r.map(c=>h('td',String(c)))))))))
// Upright bars, one hue. rows: [label, value, note]
const cols=(rows,{short=3,mark=[],unit='',ticks=null}={})=>{const top=Math.max(1,...rows.map(r=>r[1])),first=rows.findIndex(r=>r[1]===top);return h('div.cols'+(ticks?'.thin':''),{role:'img','aria-label':rows.map(r=>r[0]+' '+(r[1]??'not read')).join(', ')},rows.map((r,k)=>{const e=h('div',{class:r[1]==null?'gap':''},h('span.v'),h('span.barbox',(mark.includes(k)||k===first)&&h('b.bv',{style:`bottom:${r[1]/top*100}%`},String(r[1])),h('i',{style:`height:${Math.max(r[1]?2:0,r[1]/top*100)}%`})),h('span.t',ticks&&!ticks.includes(r[0])?'':String(r[0]).slice(0,short)));e.addEventListener('mousemove',x=>tip(x,h('b',String(r[0])),h('span',r[1]==null?'Pages not read yet':r[1]+' '+unit),r[2]&&h('span',r[2])));e.addEventListener('mouseleave',()=>tip());return e}))}
// Lying bars with the name on the left. rows: [label, value, onclick, extra]
const rowsOf=(rows,on,wide)=>{const top=Math.max(1,...rows.map(r=>r[1]));return h('div.hbars'+(wide?'.wide':''),rows.map(r=>h(r[2]?'button':'div',{type:r[2]&&'button',class:'hb'+(on&&on===r[0]?' on':''),onclick:r[2]},h('span.t',r[0]),h('span.track',h('i',{style:`width:${r[1]/top*100}%`})),h('b',String(r[1])))))}
// Ancestors on more than one line. Scott, 1 Jan 2027: "reword it to be less abbrasive and useful". The page explains the counts;
// places and people are counted from the links now.
const kinSect=(L0,sect)=>{const L={kin:L0.kin.filter(k=>VIEW.A.has(k[0])&&VIEW.A.has(k[1]))},root=VIEW.root,place=[],who=[],seen=new Map;const walk=(i,g,trail)=>{if(g){place[g]=(place[g]||0)+1;(who[g]??=new Set).add(i);seen.set(i,(seen.get(i)||0)+1)}for(const [a] of P[i].u)if(!trail.includes(a))walk(a,g+1,[...trail,a])};walk(root,0,[root])
 const places=place.reduce((x,y)=>x+(y||0),0),people=seen.size,multi=[...seen.values()].filter(n=>n>1).length,num=x=>x.toLocaleString('en-US'),g0=P[root].g||0,first=who.findIndex((s,g)=>s&&s.size<place[g]),far=L.kin.filter(k=>Math.min(k[3],k[4])>2).length
 const rows=who.map((s,g)=>s&&s.size<place[g]?[g+g0,place[g],s.size]:null).filter(Boolean)
 return sect('kin',`${num(multi)} ancestors sit on more than one line`,h('p.lede',`Every generation back doubles the number of places in a family tree. These families lived for centuries in small parishes, where the same few families married each other again and again. So some ancestors fill more than one place. This happens in every family tree from a small community.`),
  h('div.why',h('h3','What it means for the counts'),h('p',`The tree has ${num(places)} places filled so far, and ${num(people)} separate people fill them. ${num(multi)} of those people are reached by more than one line, so they are drawn more than once on the Fan and the Family tree, where the repeats are faded. Every count of ancestors on this website counts each person once.`),first>0?h('p',`The first repeat is in generation ${first+g0}. An ancestor on two lines can fall in two different generations, and the table below counts each place where it falls.`):''),
  rows.length?h('table.tbl.stack',{style:'margin-top:18px;max-width:620px'},h('thead',h('tr',['Generation','Places filled','Separate people','Repeats'].map(t=>h('th',t)))),h('tbody',rows.map(r=>h('tr',h('td',h('span.ph','Generation '),h('b',String(r[0]))),h('td',num(r[1]),h('span.ph',' places filled')),h('td',num(r[2]),h('span.ph',' separate people')),h('td',String(r[1]-r[2]),h('span.ph',' repeats')))))):'',
  L.kin.length?[h('h3',{style:'margin-top:34px'},'Where the lines meet'),h('p.soft',{style:'margin-top:6px;max-width:70ch'},`${L.kin.length} couples in the tree each had an ancestor in common, so both of their families lead back to the same person. ${far} of the ${L.kin.length} were second cousins or more distant, and many would not have known it.`),
   h('table.tbl.stack',{style:'margin-top:14px'},h('thead',h('tr',['Shared ancestor','The couple whose families both go back there','How the couple were related'].map(t=>h('th',t)))),h('tbody',L.kin.map(k=>h('tr',h('td',h('a',{href:'#person-'+k[2]},P[k[2]].n)),h('td',h('a',{href:'#person-'+k[0]},P[k[0]].n),' and ',h('a',{href:'#person-'+k[1]},P[k[1]].n)),h('td',cousin(k[3],k[4])))))),
   h('p.soft.small',{style:'margin-top:12px'},'The relationships are read from the links in the tree, so each is only as sure as those links.')]:'')}
const cousin=(a,b)=>{const lo=Math.min(a,b),up=Math.abs(a-b),base=lo===1?'Brother and sister':lo===2?'First cousins':lo===3?'Second cousins':lo===4?'Third cousins':(lo-1)+'th cousins';return lo===1&&up?'Uncle or aunt and '+(up>1?'grand':'')+'niece or nephew':base+(up?[' once',' twice',' three times'][up-1]+' removed':'')}
// Causes of death as the records give them, by period, and every pair of twins.
const PER=[['Before 1750',0,1750],['1750 to 1799',1750,1800],['1800 to 1849',1800,1850],['1850 to 1899',1850,1900],['1900 on',1900,9999]]
const vikingSect=(V,PL)=>{const box=h('div');let on=0
 const say=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0]
 const draw=()=>{const g=V.groups[on];box.replaceChildren(h('div.duo2',h('div',rowsOf(V.groups.map((g,n)=>[g.t,g.n,()=>{on=n;draw()}]),g.t,1)),h('div.namebox',{style:'--c:'+VC[on]},h('h3',g.t),h('p',g.b),h('p',`${g.n} ancestors: ${say(g.lands.map(([l,n])=>`${n} in ${l}`))}.`),h('ul.brief',g.places.slice(0,6).map(([j,n])=>h('li',h('a',{href:'#atlas-'+j},PL[j].n),', '+n))),h('details',h('summary',`Sources (${g.src.length})`),h('ul.srcs',g.src.map(s=>h('li',ext(s[0],s[1]))))))))}
 draw();const i=V.groups[0]
 return h('section.band.lsec',{id:'learn-viking'},h('h2','Vikings'),h('p.lede',`About ${Math.round(i.n/V.n*10)} in 10 ancestors lived in Viking country. Of the ${V.n} ancestors with a home on the map, ${i.n} lived in the Norse homeland and ${V.groups[1].n} at its edge. Most of the rest lived in northern Finland, which was not Norse.`),h('div',{style:'margin-top:20px'},box),h('p.soft.small',{style:'margin-top:16px;max-width:80ch'},`This compares places, not people. The Viking Age ran from about 800 to 1050, and the earliest exact birth year in the lines found in records all the way is ${V.first}, so no line reaches back to it. The grouping is our reading of the sources, not a published map.`))}
// Why and when each family came to America. The families lead, one side at a time; the background sits behind one button.
const AMGRADE={'A source says so':'g0','Strong clue':'g1','The usual reason only':'g2'}
const amCard=window.amCard=f=>h('article.am',{style:`--c:var(--l${LINE.indexOf(f.side)})`},h('p.amg.'+AMGRADE[f.grade],f.grade),h('h3',f.name),h('p.amway',f.from,h('span',' to '),f.to),h('dl',[['When',f.when],['Why they left',f.why],['Not known',f.lim]].filter(x=>x[1]).map(([k,v])=>h('div',{class:k==='Not known'?'nk':''},h('dt',k),h('dd',v)))),h('p.cw',f.ids.map(i=>h('a.who1',{href:'#person-'+i,style:color(P[i])},P[i].n.split(/ · |, /)[0]))),h('details',h('summary',`Why they went there, and the sources (${f.src.length})`),h('p',f.where),h('ul.srcs',f.src.map(s=>h('li',ext(s[0],s[1]))))))
const americaSect=A=>{const box=h('div.amlist'),card=amCard;let on=VIEW.one??(phone()?0:-1)
 const draw=()=>box.replaceChildren(...A.families.filter(f=>on<0||f.side===LINE[on]).map(card));draw()
 return h('section.band.lsec',{id:'learn-america'},h('h2','Coming to America'),h('p.lede',A.lede),h('div.chips',{role:'group','aria-label':'Family',style:'margin:18px 0 4px'},[[-1,'All families'],...LINE.map((n,i)=>[i,n,`var(--l${i})`])].map(([v,t,c])=>h('button.chip',{type:'button','aria-pressed':String(on===v),onclick:e=>{on=v;for(const b of e.currentTarget.parentNode.children)b.setAttribute('aria-pressed',b===e.currentTarget);draw()}},c&&h('i.dot',{style:'--c:'+c}),t))),box,
  h('details.ambg',h('summary',`What pushed and pulled them: ${A.background.length} short pieces of background`),h('div',A.background.map(b=>h('article',h('h3',b.h),h('p',b.b),h('p.small.links',b.src.map(s=>h('span',ext('Source: '+s[0],s[1]))))))))) }
// Finnish kin names: the bars choose a name; the box beside them gives the oldest page that uses it and who carries it.
const KINHOW={r:'named on a page of the time',l:'by the father’s line',a:'from later accounts only'}
const kinPart=K=>{const box=h('div');let on=0,all=0;const n=K.reduce((t,g)=>t+g.ids.length,0),cnt=c=>K.reduce((t,g)=>t+g.ids.filter(x=>x[1]===c).length,0)
 const draw=()=>{const g=K[on],list=all?K:K.slice(0,14);box.replaceChildren(h('div.duo2',h('div',rowsOf(list.map((x,i)=>[x.n,x.ids.length,()=>{on=i;draw()}]),g.n,1),!all&&K.length>14&&h('p',{style:'margin-top:12px'},h('button.btn',{type:'button',onclick:()=>{all=1;draw()}},`Show all ${K.length} names`))),
  h('div.namebox',{style:'--c:var(--l3)'},h('h3',g.n),g.e?h('p',g.e.y?`The oldest page we hold with the name is from ${g.e.y}: `:'The oldest page we hold with the name: ',h('span',{lang:'sv'},`“${g.e.w}”`),'. ',g.e.u&&ext(g.e.pg||'The page',g.e.u)):h('p.soft','No page of the time has been quoted for this name yet.'),g.by&&h('p.soft','This name was passed down like the others, but it may have begun as a nickname or a farm name.'),plist(g.ids.map(([i,c])=>plink(i,KINHOW[c]))))))}
 draw();return [h('h3',{style:'margin-top:34px;font:400 26px/1.15 var(--disp)'},'Finnish kin names'),h('p',{style:'max-width:75ch;margin-top:8px'},`In eastern and northern Finland a family name came down from the father, long before most of Europe had fixed surnames. ${n} of your ancestors carry one of ${K.length} such names. For ${cnt('r')} of them a page of their own time uses the name. ${cnt('l')} get it from their father’s line, and ${cnt('a')} have it only from later accounts. This was a name, not a clan with a chief. Farm names such as Hepola or Kolppanen are left out, and so are the Danish and Norwegian lines, where people were named for their father or their farm.`),h('div',{style:'margin-top:18px'},box),
  h('div.why',h('h3','Two things the names show'),h('p','Hepola is a farm name. Followed father to father, August Hepola’s line is a Moilanen line, and so is his wife Hattie’s. One link on each line is Probable.'),h('p','The Kinnunens who came to Minnesota were Piirainens by the father’s line. The names Rönkkö, Pirttikoski and Kinnunen came from the farms the family lived on.'))]}
// Viking Age finds on the family's own farms and villages. The people in the graves are not shown to be family, and each card says so.
const findsSect=(F,M,PL)=>{const KIND={farm:'Found on the farm',village:'Found in the village',beside:'Found beside the farm'},card=x=>{const m=x.m!=null&&M.find(m=>m.i===x.m);return h('article.vfind',m&&h('button',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,[])},h('img',{src:thumb(m),alt:m.t,loading:'lazy'})),h('p.ck',KIND[x.kind]+', '+(/^Viking/.test(x.when)?x.when:x.when[0].toLowerCase()+x.when.slice(1))),h('h3',x.t),h('p',x.b),x.lim&&h('p.small.soft',x.lim),h('p.small.links',h('a',{href:'#atlas-'+x.j},'See '+PL[x.j].n.split(/[,·(]/)[0].trim()+' on the map'),h('span',ext('Source: '+x.src[0],x.src[1]))))}
 return h('section.band.wash.lsec',{id:'learn-finds'},h('h2','Finds on the farms'),h('p.lede',`Viking Age graves have been found on ${NUM[F.finds.filter(x=>x.kind==='farm').length].toLowerCase()} farms where your ancestors later lived, and Viking villages under ${NUM[F.finds.filter(x=>x.kind==='village').length].toLowerCase()} of their Danish villages. Nobody knows if the people in the graves were family. The family is on record at these places many hundreds of years later.`),h('div.vfinds',F.finds.map(card)),
  h('div.why',h('h3','Older than the Vikings'),h('ul.brief',F.older.map(t=>h('li',t))),h('p.soft.small',F.checked)))}
const causeSect=H=>{const C=H.causes.filter(c=>c[4]),by=new Map;for(const c of C)(by.get(c[2])||by.set(c[2],[]).get(c[2])).push(c);const rows=[...by].sort((a,b)=>b[1].length-a[1].length),box=h('div'),per=PER.map(([t,a,b])=>C.filter(c=>c[1]>=a&&c[1]<b)),old=by.get('Old age')?.length||0,soft=C.filter(c=>!c[3]).length;let on=null
 const draw=()=>box.replaceChildren(h('div.duo2',h('div',rowsOf(rows.map(([k,a])=>[k,a.length,()=>{on=on===k?null:k;draw()}]),on,1)),on?h('div.namebox',{style:'--c:var(--btn)'},h('h3',on),plist(by.get(on).sort((a,b)=>a[1]-b[1]).map(c=>plink(c[0],c[3]?'':'tentative')))):h('p.soft','Choose a cause to see who it was and when.')));draw()
 return h('section.band.lsec',{id:'learn-causes'},h('h2','What they died of'),h('p.lede',`The record gives a cause of death for ${C.length} ancestors. Old age is the most common, written for ${old}.`),h('div',{style:'margin-top:20px'},box),h('h3',{style:'margin-top:28px'},'By period'),h('div.scroll',h('table.tbl',h('thead',h('tr',h('th','Cause'),PER.map(p=>h('th',p[0])),h('th','All'))),h('tbody',rows.map(([k,a])=>h('tr',h('td',k),per.map(q=>h('td',String(q.filter(c=>c[2]===k).length||'–'))),h('td',h('b',String(a.length))))),h('tr',h('td',h('b','All causes')),per.map(q=>h('td',h('b',String(q.length)))),h('td',h('b',String(C.length))))))),
  h('p.soft.small',{style:'margin-top:12px;max-width:80ch'},`These are the words of priests and clerks in plain English, not modern diagnoses. “Consumption” usually meant tuberculosis, and “pain in the side” was often a chest illness. ${soft} are marked tentative on the profile, because the word is hard to read or the match is not certain. Few registers gave a cause before 1750, so the early columns are thin.`))}
// Twins: what kind each pair was, which family it belongs to, and what the pairs have in common. Everything is counted from the
// list in the data, so a new pair changes the page by itself. Two of one sex are never called identical: no old record can tell.
const SEX2={444:'f'} // LeRoy's obituary calls her his twin sister; her row has no sex yet.
const sexOf=i=>P[i].w||SEX2[i]||(/(datter|dotter|dtr)\b/.test(P[i].n)?'f':/(sen|son|ssøn)\b/.test(P[i].n)?'m':'')
const PAIRS={bg:['Boy and girl','Fraternal twins (dizygotic)'],bb:['Two boys','Fraternal or identical, not known'],gg:['Two girls','Fraternal or identical, not known'],q:['Sex not known','Fraternal or identical, not known']}
const pairOf=t=>{const s=t.ids.map(sexOf);return s.includes('')?'q':s[0]!==s[1]?'bg':s[0]==='m'?'bb':'gg'}
const upOf=i=>{const m=new Map([[i,0]]);for(const [c,n] of m)for(const [a,g] of P[c].u)if(g<2&&!m.has(a))m.set(a,n+1);m.delete(i);return m}
const lineOf0=t=>{const a=[0,1,2,3].filter(l=>[t.q,t.m,...t.ids].some(i=>i!=null&&LG[l].get(i)?.[1]<2));return a.length?a:[P[t.ids[0]].own[2]].filter(l=>l>=0&&l<4)}
const twinSect=(H,L)=>{const T=H.twins.filter(t=>VIEW.all||lineOf0(t).some(l=>VIEW.lines.includes(l))),N=T.length,st={k:'all',l:-1},per=i=>h('a',{href:'#person-'+i},P[i].n),folk=t=>[t.q,t.m].filter(x=>x!=null),first=t=>t.ids.map(i=>/^Stillborn/.test(P[i].n)?'a stillborn twin':firstName(i)).join(' and '),year=t=>+(String(t.d).match(/\d{4}/)||[0])[0],num=n=>['none','one','two','three','four','five','six','seven','eight','nine','ten'][n]??String(n),Cap=s=>s[0].toUpperCase()+s.slice(1)
 const lineOf=lineOf0
 const X=T.map(t=>({t,k:pairOf(t),L:lineOf(t)})),cnt=k=>X.filter(x=>x.k===k).length,src=(a,b)=>ext(a,b),HOEK=()=>src('a 2008 review of twin research','https://research.vu.nl/ws/files/2364472/Hoekstra%20Human%20Reproduction%2014(1)%202008%20u.pdf')
 const out=[],add=(t,tag,...b)=>out.push(h('article',h('h3',t),h('p',...b),h('p.small.soft',tag)))
 // One mother with more than one pair.
 const byM=new Map;for(const x of X)if(x.t.m!=null)byM.set(x.t.m,[...(byM.get(x.t.m)||[]),x]);for(const [m,a] of byM)if(a.length>1)add(`${Cap(num(a.length))} sets of twins for one mother`,`${a.length} pairs. This is in the church book.`,per(m),' had ',a.map((x,n)=>[n?' and then ':'',`${first(x.t)} in ${year(x.t)}`]),a.every(x=>x.k==='bg')?'. Each pair was a boy and a girl, so both pairs were fraternal. Fraternal twins come from two eggs, and some women release two more often than others.':'.')
 // How old the mothers were, beside all the mothers in the tree.
 const ages=X.map(x=>{const m=x.t.m!=null&&/^(?:c\. |b\. |bapt?\. )?(\d{4})\s*–/.exec(P[x.t.m].d||'');return m?year(x.t)-m[1]:0}).filter(a=>a>14&&a<52).sort((a,b)=>a-b),late=ages.filter(a=>a>=35).length,hist=L.parent.hist,all=hist.reduce((s,r)=>s+r[1],0),old=hist.filter(r=>r[0]>=35).reduce((s,r)=>s+r[1],0)
 if(ages.length>=8&&late/ages.length>old/all*1.2)add('The mothers were older than usual',`${ages.length} pairs where the mother’s age is known, some of them only roughly. This fits what doctors know.`,`${Cap(num(late))} of ${ages.length} mothers were 35 or older when the twins came. Among all the mothers in the tree it is ${Math.round(old/all*10)} in 10. The chance of fraternal twins rises about four times between the ages of 15 and 35, according to `,HOEK(),'.')
 // Boys and girls.
 const bg=cnt('bg');if(N>=12&&bg/N>.45)add('More than half were a boy and a girl',`${bg} of ${N} pairs. Too few to rule out chance.`,`In Finland in the 1700s about 4 pairs of twins in 10 were a boy and a girl. Here it is ${bg} of ${N}. If that is more than luck, it means most of these twins were fraternal, and few or none were identical.`)
 // Twins among the forebears of a twin.
 const twinIds=new Set(T.flatMap(t=>t.ids)),deep=T.flatMap(t=>t.ids).map(i=>{const u=upOf(i);return {i,u,a:[...u.keys()].filter(a=>twinIds.has(a))}}).sort((a,b)=>b.a.length-a.a.length)[0]
 if(deep?.a.length>2){const ma=P[deep.i].u.map(x=>x[0]).find(a=>sexOf(a)==='f'),mu=ma!=null&&upOf(ma),via=mu?deep.a.filter(a=>mu.has(a)).length:0,near=Math.min(...deep.a.map(a=>deep.u.get(a)));add(`${firstName(deep.i)} was a twin with ${num(deep.a.length)} twin ancestors`,`${deep.a.length+1} pairs. Interesting, but too far back to show a cause.`,per(deep.i),' comes down from ',deep.a.sort((a,b)=>P[a].y-P[b].y).map((a,n,z)=>[n?n===z.length-1?' and ':', ':'',per(a),` (${P[a].y})`]),`. Having fraternal twins can run in families and shows in the mother. ${via?`${Cap(num(via))} of the ${num(deep.a.length)} are on his mother’s side, but`:'But'} the nearest lived ${num(near)} generations before him.`)}
 // A twin grandmother or grandfather of one of the parents.
 const gm=X.flatMap(x=>folk(x.t).flatMap(p=>[...upOf(p)].filter(([a,n])=>n<=2&&twinIds.has(a)).map(([a])=>({x,p,a}))));if(gm.length>1){const dad=gm.every(z=>z.p===z.x.t.q);add(`${Cap(num(gm.length))} pairs had a twin close behind them`,`${gm.length} pairs. Most likely a coincidence.`,gm.map((z,n)=>[n?'. ':'',`${first(z.x.t)} (${year(z.x.t)}) were great-grandchildren of `,per(z.a),`, a twin born in ${P[z.a].y}`]),dad?'. Both times she was on the father’s side. Whether twins come depends on the mother, so a twin in the father’s family is not thought to matter for his own children.':'.')}
 // The Pelttari households at Jonku: Matts #308 and Erkki #616, the son of his brother.
 const jo=X.filter(x=>x.t.q===308||x.t.q===616);if(jo.length===2)add('Two sets on one farm, eight years apart','2 pairs. The mothers are not known to be related.','At Jonku in Pudasjärvi, ',per(308),' had twins in 1704 and his nephew ',per(616),' had twins in 1712.')
 const lost=T.filter(t=>t.ids.some(i=>P[i].e&&P[i].e===P[i].y||/infancy|stillborn/i.test((P[i].d||'')+P[i].n)));if(lost.length>1)add(`In ${num(lost.length)} pairs, one twin died at birth or as a baby`,`${lost.length} of ${N} pairs. The true number is probably higher.`,lost.map((t,n)=>[n?n===lost.length-1?' and ':', ':'',`${first(t)} (${year(t)})`]),'. For many of the other twins no death has been found yet.')
 const by=[0,1,2,3].map(l=>[l,X.filter(x=>x.L.includes(l)).length,VIEWS.find(v=>v.one===l).n]);if(VIEW.all){const r=by.map(x=>x[1]/x[2]*100);add('No family has far more twins than the others',`${N} pairs. Too few to compare the families closely.`,by.map(([l,n],k)=>[k?k===3?' and ':', ':'',`${LINE[l]} ${n}`]),`. The bigger numbers go with the lines where more ancestors are known. It comes to between ${Math.min(...r).toFixed(1)} and ${Math.max(...r).toFixed(1)} pairs for every 100 ancestors.`,X.some(x=>x.L.length>1)?' A pair that belongs to two families is counted in both.':'')}
 const maybe=[[[1633],()=>['A second pair for ',per(1633),', the mother of the 1808 girls, in December 1811. Two readings of the household book give the children different names.']],[[199,2702],()=>[per(199),' and his sister ',per(2702),', born about 1737. Their ages match, but the baptisms have not been read.']]].filter(([ids])=>anyV(ids)&&ids.every(i=>P[i])&&!(ids.length>1?T.some(t=>ids.every(i=>t.ids.includes(i))):(byM.get(ids[0])||[]).length>1))
 const list=h('ul.twins'),say=h('p.soft.small',{role:'status',style:'margin-top:14px'}),bar=h('div')
 const sx=i=>({f:' (girl)',m:' (boy)'})[sexOf(i)]||''
 const draw=()=>{const F=X.filter(x=>(st.k==='all'||x.k===st.k)&&(st.l<0||x.L.includes(st.l)));say.textContent=F.length===N?'Oldest first.':`${F.length} of ${N} pairs, oldest first.`
  const chip=(key,v,t,n,c)=>h('button.chip',{type:'button','aria-pressed':String(st[key]===v),onclick:()=>{st[key]=v;draw()}},c&&h('i.dot',{style:'--c:'+c}),t,n!=null&&h('small',String(n)))
  bar.replaceChildren(h('div.chips',{role:'group','aria-label':'Kind of twins'},chip('k','all','All',N),['bg','bb','gg','q'].filter(cnt).map(k=>chip('k',k,PAIRS[k][0],cnt(k)))),VIEW.lines.length>1?h('div.chips',{role:'group','aria-label':'Family',style:'margin-top:8px'},chip('l',-1,'All families'),VIEW.lines.map(l=>chip('l',l,LINE[l],by[l][1],`var(--l${l})`))):'')
  list.replaceChildren(...F.map(({t,k,L})=>h('li',h('b',t.d),h('div',h('p',t.ids.map((i,n)=>[n?' and ':'',per(i),h('span.soft',sx(i))])),h('p.tkind',h('b',PAIRS[k][0]),h('span',PAIRS[k][1]),L.map(l=>h('span',h('i.dot',{style:`--c:var(--l${l})`}),LINE[l]+' line'))),h('p.soft.small',[t.p,folk(t).length?'children of '+folk(t).map(i=>P[i].n).join(' and '):'',t.b==='read'?'read on the page':'from a published study, page not read'].filter(Boolean).join('; ')+'.'),t.n&&h('p.small',t.n),t.u&&h('p.small',ext(t.b==='read'?'The record':'The study',t.u))))))}
 draw()
 return h('section.band.wash.lsec',{id:'learn-twins'},h('h2',`${N} ${N===1?'pair':'pairs'} of twins`),h('p.lede',[bg&&`${bg} ${bg===1?'was':'were'} a boy and a girl`,cnt('bb')&&`${cnt('bb')} two boys`,cnt('gg')&&`${cnt('gg')} two girls`].filter(Boolean).join(', ')+'. New pairs are added as pages are read.'),
  h('div.tkinds',h('div',h('h3','A boy and a girl'),h('p','These are fraternal twins. The medical word is dizygotic, which means two eggs. They are no more alike than any brother and sister.')),h('div',h('h3','Two boys or two girls'),h('p','These can be fraternal, or identical from a single egg (monozygotic). The old records never say which, and only a DNA test could tell. So no pair here is called identical.'))),
  bar,say,list,
  out.length?h('div.tpat',h('h2','What the pairs have in common'),h('p.lede',`${N} ${N===1?'pair is':'pairs is'} a small number, so each finding says how many pairs are behind it.`),h('div',out),N>=12&&h('p.small.soft',{style:'margin-top:18px;max-width:75ch'},'The share of boy and girl pairs is worked out from about 16 twin births in every 1,000 in Finland in 1754 to 1773 (',src('Nordic twin rates','https://cambridge.org/core/services/aop-cambridge-core/content/view/CB26E839483004D971EB760736996D7A/S0001566000001562a.pdf/secular-changes-of-twinning-rates-in-nordic-populations.pdf'),') and about 4 identical pairs in every 1,000 everywhere (',HOEK(),').')):'',
  maybe.length?h('div.tpat',h('h3','Possible twins, not counted yet'),h('ul.brief',maybe.map(([,f])=>h('li',f())))):'')}
// Forest Finn clans. The list is written by hand in assets/clans.json, with how each name is known.
const clanSect=(C,M)=>{const all=C.clans.reduce((n,c)=>n+c.ids.length,0)
 return h('section.band.lsec',{id:'learn-clans'},h('h2','Clans'),h('p.lede',`${NUM[C.clans.length][0].toUpperCase()+NUM[C.clans.length].slice(1)} Forest Finn clan names are given to ${all} of your direct ancestors, all around Vinger and Grue in eastern Norway. One name was written down in their own time. The others come from histories written later.`),
  h('div.clans',C.clans.map(c=>h('article',{class:c.rec?'proven':''},h('h3',c.n),h('p.ck',c.rec?'In a church book of 1695':'From later histories'),h('p',c.b),h('p.small.soft',c.lim),h('p.cw',c.ids.map(i=>h('a.who1',{href:'#person-'+i,style:color(P[i])},P[i].n.split(/ · |, /)[0]))),h('p.small.links',c.src.map(s=>h('span',ext('Source: '+s[0],s[1]))))))),
  h('div.why',h('h3','What a clan was'),h('p','A clan here was a family group with a shared surname, not a clan with a chief or a tartan. The name came down from the father and carried rights to land, hunting and forest clearings. A woman kept her own clan name after she married. A child born outside marriage often took the mother’s.')),
  h('h3',{style:'margin-top:28px'},'Who the Forest Finns were'),h('p',{style:'max-width:75ch;margin-top:8px'},'They were farmers from Savo and nearby parts of eastern Finland. They cut down forest, burned it and sowed rye in the ash. War, failed crops and hunger pushed people out around 1600, and the Swedish duke Karl offered land and six years without tax. Most families settled in Sweden first and crossed into Norway in the 1600s. The Norwegian count of 1686 lists 1,225 people.'),h('p',{style:'max-width:75ch;margin-top:12px'},'They lived in smoke cabins with no chimney and had a sauna nearby. Their old Finnish was still spoken in places until the middle of the 1900s. They have been one of Norway’s five national minorities since 1998, and in 2024 parliament apologized for the policy that pushed them to give up their language.'),
  C.kin?.length?kinPart(C.kin):'',
  h('div.clanpics',C.pics.map(n=>M.find(m=>m.i===n)).filter(Boolean).map(m=>h('figure.spic',h('button',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,[])},h('img',{src:thumb(m),alt:m.t,loading:'lazy',width:m.w,height:m.h})),h('figcaption',label(m),m.lim&&h('small.soft',' '+m.lim))))),
  h('p.small.links',{style:'margin-top:16px'},C.src.map(s=>h('span',ext('Source: '+s[0],s[1])))))}
// Who was locked up. The list is written by hand in assets/jail.json; book.mjs checks it against the tree.
const NUM=['No','One','Two','Three','Four','Five','Six','Seven']
const jailSect=J=>{const n=J.held.length,A=1836,B=1852,x=y=>(y-A)/(B-A)*100
 const stays=a=>h('div.stays',{role:'img','aria-label':'Time in prison: '+a.map(s=>Math.floor(s[0])+', '+s[2]).join('; ')},h('div.track',a.map(s=>h('i',{style:`left:${x(s[0])}%;width:${s[1]/(B-A)*100}%`}))),h('div.sy',[1840,1845,1850].map(y=>h('span',{style:`left:${x(y)}%`},String(y)))),h('ul',a.map(s=>h('li',h('b',String(Math.floor(s[0]))),' '+s[2]))))
 return h('section.band.lsec',{id:'learn-jail'},h('h2',`${NUM[n]||n} of your ancestors ${n===1?'was':'were'} in prison`),h('p.lede','One for his part in a killing, one for begging. This counts direct ancestors in the records read so far.'),h('div.jail',J.held.map(j=>h('article',h('h3',h('a',{href:'#person-'+j.i},P[j.i].n)),h('p.soft',j.when+', ',h('a',{href:'#atlas-'+j.place},j.where)),j.stays&&stays(j.stays),h('p',j.b),h('p.soft.small',j.limit),h('p.small',j.src.map((s,k)=>[k?', ':'',ext(s[0],s[1])]))))),J.fined.map(f=>h('p',{style:'margin-top:20px;max-width:75ch'},h('b','Fined, but not locked up. '),h('a',{href:'#person-'+f.i},P[f.i].n),' '+f.b)),h('p.row',{style:'margin-top:16px'},h('a.btn',{href:'#atlas',onclick:()=>mapOnly('x')},'See the prisons on the map')))}
const bookSect=B=>h('section.band.wash.lsec',{id:'learn-book'},h('h2','The family record book'),h('p.lede','The youngest, the oldest and the longest among your direct ancestors. A new find can break any of these.'),h('div.bks',[['wed','Weddings'],['child','Children'],['life','A long life']].map(([k,t])=>h('div',h('h3',t),B.filter(r=>r.k===k).map(r=>h('div.bk',h('b',r.v),h('div',h('span.what',r.t),h('span',r.ids.map((i,n)=>[n?' and ':'',h('a',{href:'#person-'+i},P[i].n)])),h('span.soft.small',r.w))))))))
// What the common endings of farm and family names usually meant. The examples are places and names in this tree.
const ENDS=[['-rud','a clearing in the forest','Norway','Masterud, Kolbjørnsrud and Skullerud'],['-rup, -trup, -drup','a new farm or hamlet split off from an older village, mostly in the Viking Age','Denmark','Kjelstrup, Hunstrup and Skinnerup'],['-heim, -um','a home or a settlement','Norway, Denmark','Fretheim, Stadheim and Hørdum'],['-lev','something left or handed down, probably inherited land','Denmark','Hillerslev and Gullev'],['-sted','the place where someone settled','Denmark','Hørsted, Snedsted and Skovsted'],['-bø','a farm','Norway','Nesbø'],['-vik','a bay or an inlet','Norway','Utvik and Innvik'],['-järvi','a lake','Finland','Pudasjärvi, Petäjäjärvi and Sotkajärvi'],['-joki','a river','Finland','Kalajoki and Pyhäjoki'],['-niemi','a point of land in the water','Finland','Peltoniemi and Säräisniemi'],['-koski','rapids in a river','Finland','Hepokoski and Raudaskoski'],['-kangas','a dry, sandy pine heath','Finland','Hangaskangas'],['-la, -lä','the place of someone, so often a farm named after a person','Finland','Hepola, Närvilä and Mertala'],['-nen','first “little”, later just the ending of a family name','Finland','Kinnunen, Heikkinen and Moilanen'],['-sen, -son, -sson, -poika','son of','All four countries','Jens Iversen, son of Iver'],['-datter, -dotter, -tytär','daughter of','All four countries','Giertrud Iversdatter, daughter of Iver']]
const cap=s=>s[0].toUpperCase()+s.slice(1)
const wordSect=()=>{const O=oldWords(),K=keptWords(),list=h('dl.words',{'data-raw':''}),hit=h('p.soft.small',{role:'status'}),draw=q=>{const t=q.trim().toLowerCase(),m=w=>!t||[w.e,w.m,...w.f].some(s=>s.toLowerCase().includes(t)),a=O.filter(m),b=K.filter(m);list.replaceChildren(...a.map(w=>h('div',h('dt',cap(w.e),' ',h('i',w.f.slice(0,3).join(', '))),h('dd',w.m+(w.l?` ${cap(w.l)}.`:'')))),...b.map(w=>h('div',h('dt',cap(w.e)),h('dd',w.m))));hit.textContent=t?(a.length+b.length)+' found':''};draw('')
 return h('section.band.wash.lsec',{id:'learn-oldwords'},h('h2','Old words'),h('p.lede','The pages say it in English. Where a word has a dotted line under it, tap it to see what the record really says and what it meant.'),h('p',{style:'margin-top:18px'},h('input.wordq',{type:'search',placeholder:'Find a word','aria-label':'Find a word',oninput:e=>draw(e.target.value)})),hit,list,
  h('h3',{style:'margin-top:34px'},'What the end of a name says'),h('p',{style:'max-width:75ch'},'Most family names in this tree were places first. The end of the name often tells what was there.'),h('table.tbl.stack',{'data-raw':'',style:'margin-top:14px'},h('thead',h('tr',['Ending','Usually means','Where','In your tree'].map(t=>h('th',t)))),h('tbody',ENDS.map(e=>h('tr',h('td',h('b',e[0])),h('td',e[1]),h('td',e[2]),h('td',e[3]))))),h('p.soft.small',{style:'margin-top:12px'},'Sources: ',ext('Copenhagen University, Danish place names','https://names.ku.dk/'),', ',ext('Store norske leksikon, farm names','https://snl.no/g%C3%A5rdsnavn'),' and ',ext('Wikipedia, Finnish names','https://en.wikipedia.org/wiki/Finnish_name'),'. A single name can have another origin.'))}
// Looks, things made, what was said, groups and homesteads, a card to a line of the records (data: clans.said, from assets/described.json).
// A card says when the person is wider family and when a row is only background.
const saidCard=rs=>{const r=rs[0];return h('article.scard',h('a.swho',{href:'#person-'+r.i},P[r.i].n),h('p.small.soft',[dates(P[r.i]),r.d?'':'wider family, not a direct ancestor'].filter(Boolean).join(', ')),rs.map(r=>[h('p',r.g&&h('b',r.g+'. '),r.t),h('p.small.soft',r.bg&&!r.lim?'Background: no record names a member. ':'',r.lim&&r.lim+' ',r.u?ext('Source: '+r.s,r.u):r.s?'Source: '+r.s+'.':r.how==='Later account'?'From a later account.':'From the family record.')]))}
const saidSect=(id,q,lede,rows)=>{const by=new Map();for(const r of [...rows].sort((a,b)=>(b.d||0)-(a.d||0)||(P[a.i].g??99)-(P[b.i].g??99)||(a.y||0)-(b.y||0))){if(!by.has(r.i))by.set(r.i,[]);by.get(r.i).push(r)}
 return h('section.band.lsec',{id:'learn-'+id},h('h2',q),h('p.lede',lede),h('div.sgrid',[...by.values()].map(saidCard)))}
const saidSects=S=>{const of=(...k)=>S.filter(r=>k.includes(r.k)),looks=of('Looks'),made=of('Made'),told=of('Character','Honour'),grp=of('Group'),land=of('Land'),sure=land.filter(r=>!/^Probably/.test(r.t)).length
 return [saidSect('looks','Looks',`${new Set(looks.map(r=>r.i)).size} people are described, most of them on draft cards from the two world wars. A registrar judged height and build by eye, so these are impressions and not measurements. Older ones come from a prison register, a burial entry and household lists.`,looks),
  saidSect('made','Things they made',`Woodwork for a church, a hand mill, cloth, houses and books. ${made.length} people have something they made, built or ran written down.`,made),
  saidSect('said','Character','Very little was written, so each line is given whole. Only what a record, a newspaper or a person of their own time said or reported is kept here.',told),
  saidSect('groups','Memberships','Regiments, the burghers of a town, churches, boards and societies. A person counts as a member only where a record names them, and the rest is marked as background.',grp),
  saidSect('land','Homesteads',`${NUM[land.length]||land.length} homestead patents are found so far. ${NUM[sure]||sure} name the ancestor plainly and ${(NUM[land.length-sure]||String(land.length-sure)).toLowerCase()} are probably theirs. A homestead was public land, most often 160 acres, that became the settler’s own after years of living on it and farming it.`,land)]}
const LQ=[['Life',[['names','Names'],['work','Work'],FAMQ2[1].slice(0,2),FAMQ2[0].slice(0,2),['lives','Life spans'],FAMQ3[2].slice(0,2),['gens','Length of a generation'],['twins','Twins'],['kin','Repeated ancestors'],['book','Oldest, youngest and biggest families']]],
 ['Family life',FAMQ.map(q=>q.slice(0,2))],
 ['People',[['looks','Looks'],['made','Things they made'],['said','Character'],['groups','Memberships']]],
 ['Hard times',[['seasons','Births and deaths by month'],['hard','Famine and war'],FAMQ3[0].slice(0,2),FAMQ3[1].slice(0,2),['jail','Prison']]],
 ['Places and land',[FAMQ3[3].slice(0,2),FAMQ3[4].slice(0,2),['where','Home places'],FAMQ3[6].slice(0,2),FAMQ3[5].slice(0,2),['america','Coming to America'],['land','Homesteads'],['viking','Vikings'],['finds','Finds on the farms'],['clans','Clans'],['oldwords','Old words']]]]
routes.learn=async at=>{
 if(at==='names'){location.replace('#names');return routes.names()}
 if(st.v!==VIEW){st.v=VIEW;st.l=VIEW.one??-1}
 const FA=(await load('facts')).filter(f=>!f.who?.length||anyV(f.who)),fst={k:''},fbox=h('div.facts.deck'),fbar=h('div'),fchips=h('div.chips',{style:'margin-top:16px'}),facts=()=>{fbar.replaceChildren(deck(FA.filter(x=>!fst.k||x.k===fst.k),fbox));fchips.replaceChildren(...[['','All '+FA.length],['fun','Fun'],['sad','Sad'],['tie','Ties it together']].map(([k,t])=>h('button.chip',{type:'button','aria-pressed':String(fst.k===k),onclick:()=>{fst.k=k;facts()}},t)))};facts()
 const HE=await load('health'),PL=await load('places'),L=await load('learn'),seas=h('div'),sect=(id,t,...k)=>h('section.band.lsec',{id:'learn-'+id},h('h2',t),...k)
 function seasons(){const f=a=>a.filter(x=>st.l<0||x[0]===st.l),by=a=>MN.map((m,k)=>[m,a.filter(x=>x[1]===k+1).length]),D=by(f(L.died)),B=by(f(L.born)),dn=f(L.died).length,bn=f(L.born).length,sum=(a,ks)=>ks.reduce((s,k)=>s+a[k][1],0),hi=[...B].sort((a,b)=>b[1]-a[1]).slice(0,3).sort((a,b)=>MN.indexOf(a[0])-MN.indexOf(b[0])).map(x=>x[0])
  const spring=sum(D,[2,3,4]),late=sum(D,[6,7,8]),cold=sum(B,[11,0,1,2])
  seas.replaceChildren(h('div.duo2',h('div',h('h3',`Deaths by month, ${dn} ancestors`),cols(D,{unit:'deaths',mark:[D.reduce((m,r,k)=>r[1]<D[m][1]?k:m,0)]}),h('p',dn>40?`March, April and May took ${spring} of the ${dn}, or ${pc(spring,dn)}. July, August and September took ${late}, or ${pc(late,dn)}. An even spread would put ${pc(1,4)} in any three months.`:'Too few exact dates in this family to read a pattern.'),nums(['Month','Deaths'],D)),
   h('div',h('h3',`Births by month, ${bn} ancestors`),cols(B,{unit:'births'}),h('p',bn>40?`${pc(cold,bn)} were born from December through March, against the ${pc(1,3)} an even spread would give. The fullest months are ${hi[0]}, ${hi[1]} and ${hi[2]}.`:'Too few exact birth dates in this family to read a pattern.'),nums(['Month','Births'],B))))}
 seasons()
 const ages=L.ages,era=(a,b)=>ages.filter(x=>x[2]>=a&&x[2]<b).map(x=>x[3]),mid=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?Math.round(s[Math.floor(s.length/2)]):0},bins=[15,25,35,45,55,65,75,85,95].map(b=>[b+' to '+(b+9),ages.filter(x=>x[3]>=b&&x[3]<b+10).length])
 const fAge=mid(ages.filter(x=>x[1]==='f').map(x=>x[3])),mAge=mid(ages.filter(x=>x[1]==='m').map(x=>x[3])),g=L.gens,pace=L.pace
 // Median birth year of each generation, with the line carried on to the goal.
 const paceChart=()=>{const W=760,H=330,l=52,t=14,b=34,x=v=>l+(v-2)/(26-2)*(W-l-12),y=v=>t+(1960-v)/(1960-1260)*(H-t-b),fit=q=>pace.at23-(q-GOAL)*pace.years,e=document.createElement('template')
  e.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Median birth year of each generation. The table below has the numbers."><g class="grid">${[1900,1800,1700,1600,1500,1400,1300].map(v=>`<path d="M${l} ${y(v)}H${W-12}"/><text x="${l-8}" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')}${[2,6,10,14,18,22,26].map(q=>`<text x="${x(q)}" y="${H-10}" text-anchor="middle">${q}</text>`).join('')}</g><path class="fit" d="M${x(3)} ${y(fit(3))}L${x(25.5)} ${y(fit(25.5))}"/><path class="goalx" d="M${x(GOAL)} ${t}V${H-b}"/>${g.map(r=>`<path class="rng" d="M${x(r[0])} ${y(r[4])}V${y(r[3])}"/><circle cx="${x(r[0])}" cy="${y(r[2])}" r="${r[1]>7?5.5:3.5}" class="${r[1]>7?'':'thin'}"/>`).join('')}<text x="${x(GOAL)-8}" y="${t+14}" text-anchor="end" class="lab">Goal: generation ${GOAL}</text></svg>`;return h('div.pace',e.content.firstChild)}
 const hard=L.hard.map(c=>{const top=Math.max(c.n,c.exp,1),big=c.n>=c.exp*1.6&&c.n-c.exp>=4;return h('article.hard',h('div',h('h3',c.t),h('p.yrs',c.a+' to '+c.b+(c.L.length===4?'':c.L[0]===2?', the Finnish families':c.L.length===1?', the Norwegian families':', the Danish and Norwegian families')),h('p',c.w)),h('div',h('div.pair',h('span','Died in these years'),h('i.a',{style:`width:${c.n/top*100}%`}),h('b',String(c.n))),h('div.pair',h('span','A usual stretch this long'),h('i.b',{style:`width:${c.exp/top*100}%`}),h('b',String(c.exp))),h('p.small.soft',big?'The tree shows it clearly.':c.n>c.exp?'More than usual, but too few to be sure.':'No rise shows in the tree.'),c.n?h('details',h('summary',`Who died then (${c.n})`),h('div',who(c.ids,40))):''))})
 const born0=L.born.length,died0=L.died.length,gp=L.grand,pa=L.patro,bu=L.burial,ba=L.baptism,work=L.work,chk=L.check
 const view=[
  h('section.band.wash.lsec',{id:'learn-facts'},h('h2','Short facts'),h('p.lede','Fun, sad and odd things that tie your people to their places. Each one names its source. More are added as the research goes on.'),fchips,fbar,fbox),
  sect('seasons','Spring was the dangerous season',h('p.lede',`Of ${died0} ancestors with an exact death date, far more died in late winter and spring than at harvest time.`),h('div.chips',{role:'group','aria-label':'Family',style:'margin:18px 0 6px'},[[-1,'All families'],...LINE.map((n,i)=>[i,n,`var(--l${i})`])].map(([v,t,c])=>h('button.chip',{type:'button','aria-pressed':String(st.l===v),onclick:e=>{st.l=v;for(const b of e.currentTarget.parentNode.children)b.setAttribute('aria-pressed',b===e.currentTarget);seasons()}},c&&h('i.dot',{style:'--c:'+c}),t))),seas,
   h('div.why',h('h3','Why'),h('p','By March the food put up in autumn was running low, people had spent months indoors together, and fevers moved from farm to farm. Late summer brought fresh food and open air. A spring peak in deaths is the usual pattern in northern farming country before modern medicine.'),h('p','Winter births point back to conceptions in spring and early summer, after the lean months and before the heaviest harvest work.'),
    h('p',`Burial followed death by a middle value of ${bu.med} days (${bu.n} ancestors with both dates). In the Finnish families it was ${bu.fin} days, in the Danish and Norwegian families ${bu.other}. From December to March it was ${bu.cold} days, from June to September ${bu.warm}. Northern Finnish parishes were very large, and the dead often waited for a trip to the church.`),
    h('p',`Baptism came fast. For the ${ba.n} ancestors with both dates, the middle gap was ${ba.med} days, and ${ba.week} were baptized within eight days. Church law in Sweden and Finland from 1686, and in Denmark and Norway from the 1680s, told parents to bring a child to baptism within about eight days.`))),
  h('section.band.wash.lsec',{id:'learn-names'},h('h2',namesLead())),
  sect('lives','Those who lived to have children often lived long',h('p.lede',`${ages.length} ancestors have an exact year of birth and of death. The women’s middle age at death is ${fAge}, the men’s ${mAge}.`),h('div.duo2',{style:'margin-top:20px'},h('div',h('h3','Age at death'),cols(bins,{short:2,unit:'ancestors'}),nums(['Age','Ancestors'],bins),h('p',`Born before 1700, the middle age at death is ${mid(era(0,1700))}. Born in the 1700s it is ${mid(era(1700,1800))}, and in the 1800s ${mid(era(1800,1900))}.`),h('p.soft','Read this with care. Every ancestor lived long enough to have a child, so the many children who died young are not here. In these centuries roughly one child in three or four did not reach adulthood.')),h('div',h('h3','The longest lives'),plist(L.oldest.map(([i,a])=>plink(i,a+' years')))))),
  h('section.band.wash.lsec',{id:'learn-gens'},h('h2',`A generation is about ${Math.round(pace.years)} years`),h('p.lede',`Mothers were ${L.parent.f} and fathers ${L.parent.m} at the birth of the child in this tree, at the middle (${L.parent.nf} mothers and ${L.parent.nm} fathers with both years known).`),h('div.duo2',{style:'margin-top:20px'},h('div',h('h3','Mother’s age'),cols(L.parent.hist.slice(0,8).map(r=>[r[0]+' to '+(r[0]+4),r[1]]),{short:2,unit:'mothers'})),h('div',h('h3','Father’s age'),cols(L.parent.hist.map(r=>[r[0]+' to '+(r[0]+4),r[2]]),{short:2,unit:'fathers'}))),nums(['Age','Mothers','Fathers'],L.parent.hist.map(r=>[r[0]+' to '+(r[0]+4),r[1],r[2]])),
   h('div.why',h('h3','Generation 23'),h('p',`The goal for every line is generation ${GOAL}, counting Scott’s parents as generation 1. The dots show the middle birth year of each generation, and the line carries the tree’s own pace onward. Generation ${GOAL} falls near ${Math.round(pace.at23/10)*10}.`),paceChart(),h('p.soft.small','Dots are the middle birth year, bars the earliest and latest. Small dots rest on fewer than eight people. The dotted line marks the goal.'),nums(['Generation','Ancestors found','With a birth year','Middle birth year','Earliest','Latest'],g.map(r=>[r[0],r[5],r[1],Math.round(r[2]),r[3],r[4]])),
    h('p','Church books are the reason most lines stop where they do. Denmark ordered parish registers in 1645 and 1646. Sweden’s Church Law of 1686 did the same for Finland, and most Norwegian books begin between the 1680s and the 1730s. Before the books, a line can only be followed through tax rolls, court records, land deeds and probates, which name farm holders and seldom their wives or children.'),h('p',h('a.btn',{href:'#depth'},'See where each line stops')))),
  sect('hard','The hard years show in the tree',h('p.lede','Each row compares the deaths in a known bad stretch with the deaths in the fifteen years on either side.'),h('div.hards',hard),h('p.soft.small',{style:'margin-top:14px;max-width:75ch'},'Before 1700 few deaths in the tree have an exact year, so the famine of the 1690s is thinly recorded here even though it was the worst of all.'),
   h('div.bury',h('h3',`Burials year by year in ${L.bury.place}`),h('p','This was the home parish of many of the Finnish families. The bars count everyone who was buried there, not only relatives. The famine of 1697 stands far above the rest. In 1710 the pastor wrote of hunger, and in 1717 burials rose again.'),
    cols(L.bury.rows.map(([y,n])=>[y,n,L.bury.approx.includes(y)?'About, not exact':'']),{short:4,unit:'burials',ticks:[1692,1697,1703,1710,1717,1724],mark:L.bury.rows.flatMap(([y],k)=>y===1710||y===1717?[k]:[])}),
    h('p.small.soft','Gray means the pages for those years have not been read. ',L.bury.src.map(s=>h('span',ext('Source: '+s[0],s[1]),' '))),nums(['Year','Burials'],L.bury.rows.map(([y,n])=>[y,n==null?'Not read':L.bury.approx.includes(y)?'About '+n:n])),
    L.bury.other.map(([p,rows,src])=>h('div.bury2',h('h3',`The same in ${p}, Norway`),h('p','After the hard winter of 1740, burials in 1741 and 1742 were twice what they were in 1744. In late 1741 most of the dead were children.'),cols(rows,{short:4,unit:'burials',mark:rows.map((_,k)=>k)}),h('p.small.soft',ext('Source: '+src[0],src[1])))))),
  twinSect(HE,L),
 h('section.band.wash.lsec',{id:'learn-work'},h('h2','Nearly everyone farmed'),h('p.lede',`${work.n} ancestors have their work written down.`),h('div.duo2',{style:'margin-top:20px'},h('div',rowsOf(work.rows.map(r=>[r[0],r[1]]),null,1),nums(['Work','Ancestors'],work.rows.map(r=>[r[0],r[1]]))),h('div.why',{style:'margin-top:0'},h('h3','What the work words mean'),h('p','Cottager, lay judge, lodger, sheriff: the pages use the English word, and a tap on it shows the word in the record.'),h('p',h('a.btn',{href:'#learn-oldwords'},'See all the old words'))))),
  jailSect(L.jail),bookSect(L.book),
  kinSect(L,sect),...familySects(sect,at,{cols,rowsOf,nums,pc,PER}),
  h('section.band.wash.lsec',{id:'learn-where'},h('h2',`${L.homeCount} home places, and a few that hold many`),h('p.lede','Farms and villages where the most ancestors were born or lived.'),h('div',{style:'margin-top:18px;max-width:720px'},rowsOf(L.homes.map(r=>[r[0],r[1],r[2]!=null?()=>{location.hash='atlas-'+r[2]}:null]),null,1)),h('p.row',{style:'margin-top:16px'},h('a.btn.solid',{href:'#tour'},'Tour these places'),h('a.btn',{href:'#atlas'},'Open the map'))),
  americaSect((await load('clans')).america),vikingSect(L.viking,PL.places),findsSect((await load('clans')).finds,await load('media'),PL.places),clanSect(await load('clans'),await load('media')),...saidSects((await load('clans')).said),
wordSect(),
  sect('checks','Dates to check',h('p.lede',L.check.length?'These dates fit together badly. Each is a question for the research, and nothing here changes a rating.':'No date questions are open.'),L.check.length?h('ul.brief',{style:'margin-top:14px'},L.check.map(c=>h('li',c.t,' ',h('a',{href:'#person-'+c.c},'Open')))):'',h('p.soft.small',{style:'margin-top:16px;max-width:75ch'},'The check looks for a mother under 17 or over 47, a father under 18 or over 62, a child born after a parent died, and a life over 100 years. Rough dates get more room.'))]
 // One question to a page. With no question chosen, the page is the list of questions, each with its answer in a line.
 const by=Object.fromEntries(view.filter(s=>s.id).map(s=>[s.id.slice(6),s])),asks=LQ.flatMap(g=>g[1]),ask=Object.fromEntries(asks),said=k=>{const s=by[k],t=s?.querySelector('h2')?.textContent||'';if(t!==ask[k]&&!/^(causes|book|finds|oldwords|america)$/.test(k))return t;let l='';for(const x of (s?.querySelector('.lede')?.textContent||'').match(/[^.!?]+[.!?]+(?=\s|$)/g)||[]){l+=x;if(l.length>44)break}l=l.trim();return (l.length>150?l.slice(0,l.lastIndexOf(' ',140))+'…':l)||t},qcard=([k,q])=>h('a.qcard',{href:k==='names'?'#names':'#learn-'+k},h('b',q),h('span',said(k)))
 if(by[at]){const s=by[at],k=asks.findIndex(x=>x[0]===at),next=[1,2,3].map(d=>asks[(Math.max(k,-1)+d)%asks.length]);s.classList.remove('wash');const t2=s.querySelector('h2');const name=ask[at]||(at==='facts'?'Short facts':t2?.textContent);if(t2){const say=t2.textContent,f=h('h2.lfind',{hidden:say===name},[...t2.childNodes]);t2.replaceWith(h('h1',name),f)}
  return {view:[h('nav.lback',{'aria-label':'Back'},h('a',{href:'#learn'},'All family facts')),s,h('section.band.wash.lnext',h('h2','More family facts'),h('div.qgrid',next.map(qcard)))]}}
 return {view:[h('section.band.lhead',h('h1','Family facts'),h('p.lede','Counted from the ancestors in the tree. Choose a topic.',VIEW.all?'':' These counts cover all four families.'),h('a.qcard.qlead',{href:'#learn-facts'},h('b','Short facts'),h('span',`${FA.length} fun, sad and odd facts about your people and their places, a card at a time.`))),
  ...LQ.map(([t,qs],k)=>h('section.band.qsec'+(k%2?'':'.wash'),h('h2',t),h('div.qgrid',qs.map(qcard))))]}
}}

;
// names.js
// The names in the family: how often each was used, the English version, what it means and who carried it. Counted from the tree when opened.
// Scott, 1 Jan 2027: "i'd like to see the popular names again and what the english version is".
// Each row: [key in the older list, sex, English version ('' = no everyday English form), every spelling in the tree, meaning (only where the older list has none)].
{const NM=`Johan|m|John|Johan Hans Jens Juho John Johannes Jon Jöns Hannu
Matts|m|Matthew|Matts Matti Mats Mads Mathis Matias Mathias Mattis
Anders|m|Andrew|Anders Antti
Olof|m|Olaf|Ole Olof Olli Olavi
Henrik|m|Henry|Henrik Heikki Henric Heinrich Hindrich
Jakob|m|Jacob or James|Jacob Jaakko Jakob Jaakob Jep
Per|m|Peter|Pehr Peder Pekka Per Pietari Petrus Peter
Lars|m|Lawrence|Lars Lauri Laurits Lasse Laurs
Erik|m|Eric|Erik Erkki Erich
Mikko|m|Michael|Michel Mikko Mikkel Mickel
Nils|m|Nicholas|Niels Nils Niilo Claus Klaus
Thomas|m|Thomas|Thomas Tuomas
Christen|m|Christian|Christen Kristen Christian Christer
Paul|m|Paul|Påhl Paavo Poul Povel Paul Påfvel
Simon|m|Simon|Simo Simon
Staffan|m|Stephen|Staffan Tapani Stephan
Knud|m|Canute|Knut Knud
Søren|m||Søren
Iver|m|Ivor|Iver Ivar
Sjur|m|Sigurd|Sjur Severt Siur
Esko|m||Eskil Eskel Esko
Jørgen|m|George|Jørgen Yrjö Jöran
Arne|m||Arne
Klemet|m|Clement|Klemet Clemens Clement Clemet
Mons|m|Magnus|Mons Mogens
Ludvig|m|Louis|Ludvig
Gunder|m||Gunder
Daniel|m|Daniel|Daniel|From the Hebrew, “God is my judge”.
Mårten|m|Martin|Mårten Martti|From the Latin Martinus, after Mars, the Roman god of war. Martti is the Finnish form.
Bertil|m|Bartholomew|Bertil Berthel Perttu|From the Aramaic for “son of Talmai”. Perttu is the Finnish short form, and Swedish-speaking clerks often wrote it Bertil.
Joseph|m|Joseph|Joseph Jooseppi Josef|From the Hebrew, “he will add”.
Zachris|m|Zachary|Zachris|From the Hebrew, “God has remembered”.
Philip|m|Philip|Philip|From the Greek, “lover of horses”.
Isak|m|Isaac|Isak|From the Hebrew, “he laughs”.
Håkan|m||Håkan|From the Old Norse Hákon, “high son”. It was the name of several Norwegian kings.
Christopher|m|Christopher|Christopher|From the Greek, “bearer of Christ”. Saint Christopher was the patron of travelers.
Grels|m|Gregory|Grels Gregers Grell|From the Greek, “watchful”. Grels is the form used in Finland, Gregers the Danish and Norwegian one.
Svend|m||Svend Svein|From the Old Norse sveinn, “boy” or “young man”.
Carl|m|Charles|Carl Charles Kalle|From an old Germanic word for a free man. Kalle is the everyday Finnish form.
Alf|m||Alf|Old Norse for “elf”. It is not the English Alf, which is short for Alfred.
Gabriel|m|Gabriel|Gabriel|From the Hebrew, “God is my strength”.
Rasmus|m|Erasmus|Rasmus|From the Greek, “beloved”. Saint Erasmus was a patron of sailors.
Endre|m||Endre|A Norwegian name from the Old Norse Eindriði. It is not a form of Andrew.
Syver|m||Syver|A Norwegian form of Sivert or Sigvard, from the Old Norse for “victory”.
Abraham|m|Abraham|Abraham Abram Aapo|The father of many nations in the Bible. Aapo is the Finnish form.
Amund|m||Amund|Old Norse. The last part means “protector”.
Bo|m||Bo|Old Norse, “one who has a household”.
Ellend|m||Ellend|From the Old Norse Erlendr, “stranger” or “foreigner”.
Gustaf|m|Gustave|Gustaf Kustaa|A Swedish royal name. Kustaa is the Finnish form.
Ingebrigt|m||Ingebrigt|Old Norse: the god Ing, and “bright”.
Rognald|m|Ronald|Rognald Ragvald|From the Old Norse Rögnvaldr, “ruler with counsel”. Ronald came into English through Scotland from the same name.
Salomon|m|Solomon|Salomon|From the Hebrew word for peace.
Villum|m|William|Villum|Old German: “will” and “helmet”.
Marcus|m|Mark|Marcus|A Roman name, probably from Mars, the god of war.
Samuel|m|Samuel|Samuel|Hebrew, perhaps “name of God”.
Jesper|m|Jasper|Jesper Caspar|The name tradition gives to one of the three wise men.
Torsten|m|Thurston|Torsten Tosten|Old Norse: “Thor’s stone”.
Terkild|m||Terkild Terchild Kield|Old Norse: Thor, and “kettle” or “helmet”. Kield comes from the second half.
Elling|m||Elling|A Norwegian name, from Erling, “descendant of a chieftain”.
Jonas|m|Jonah|Jonas Joonas|From the Hebrew for “dove”.
Elias|m|Elijah|Elias|From the Hebrew, “my God is Yahweh”.
Bengt|m|Benedict|Bengt|From the Latin, “blessed”.
Esaias|m|Isaiah|Esaias|From the Hebrew, “God is salvation”.
Luukas|m|Luke|Luukas|Greek, “man from Lucania”.
Frederik|m|Frederick|Frederik|Old German: “peaceful ruler”.
Diderich|m|Derek|Diderich|From the same old German name as Theodoric, “ruler of the people”.
Giert|m|Gerard|Giert|Old German: “strong with the spear”.
Augustinus|m|Augustine|Augustinus|From the Latin for “venerable”.
Anna|f|Ann|Anna Anne Ane Annie
Karin|f|Catherine|Carin Karen Kaisa Kari Karin Catharina Kaarina Caisa Cajsa Kaarin
Margareta|f|Margaret|Margeta Margareta Margetha Marthe Marte Margrethe Mette Marketta Margareeta Margaretha Margrete Marit Greta Margaret
Brita|f|Bridget|Brita Brithe Berte Priita Berthe Birgitte Britha Briita Birthe Priitta Britta Birgitta
Elisabet|f|Elizabeth|Lisa Liisa Elsa Elisabeth Else Lisbet Lisabet Elisabet Lisbeth
Helena|f|Helen|Elin Helena Eli Helene Ellen Lena Elina Elle Elline Ellj
Maria|f|Mary|Maria Marie Maija
Maren|f|Marina|Maren Marine
Valborg|f|Walburga|Walborg Valpuri Vappu
Kirsten|f|Christine|Kirsten Kirstin Kirsti Christine Christina Kierstin Kristina Kristiina Kristine Kerstin Kiersten Christin
Ingeborg|f||Ingeborg Ingebor
Gertrud|f|Gertrude|Giertrud Gjertrud Gertrud Kerttu
Synnøve|f||Synneve Synneva Synnøve
Dorthe|f|Dorothy|Dorthe Dorte Dorothea
Sidsel|f|Cecilia|Cecilia Sidsel Zidsel Sisselle
Sigrid|f||Sigrid Siri Sigri
Sofia|f|Sophia|Sofia Sophia Sophie
Ragnhild|f||Ragnild Ragnhild Ragnilde
Bodil|f||Bodil
Susanna|f|Susan|Susanna
Gunhild|f||Gunhild
Malin|f|Magdalene|Malin Magdaleena Magdalena|After Mary Magdalene, “of Magdala”, a town on the Sea of Galilee.
Beata|f||Beata|Latin for “blessed”.
Helga|f||Helga Olga|From the Old Norse for “holy”. Olga is the Russian form of the same name.
Agneta|f|Agnes|Agneta|From the Greek for “pure”.
Martha|f|Martha|Martha Marta|Aramaic for “lady”. In the Bible she is the sister of Lazarus.
Johanne|f|Joan or Jane|Johanne Johanna|The woman’s form of John, “God is gracious”.
Barbro|f|Barbara|Barbro Barbara Barbra|From the Greek for “foreign”. Saint Barbara was called on against lightning.
Lukris|f|Lucretia|Lukris Lucretia Lucrisia|A Roman family name.
Inger|f||Inger|A short form of old names that begin with the god Ing.
Juliana|f|Juliana|Juliana Juliaana|From the Roman family name Julius.
Hedvig|f|Hedwig|Hedvig Hedwig|Old German: both halves mean “battle”.
Guri|f||Guri Gøri Giøri Guro|A Norwegian name. The first part is “god”.
Eeva|f|Eve|Eeva|From the Hebrew for “life”.
Lucia|f|Lucy|Lucia|From the Latin for “light”.
Sara|f|Sarah|Sara|Hebrew for “princess”.`.split('\n').map(r=>{const [k,s,en,sp,why]=r.split('|');return {k,s,en,sp:sp.split(' '),why}})
const ONE=new Map(NM.flatMap(n=>n.sp.map(w=>[n.s+w,n])))
// Last names made from a father's first name, with the English twin.
const SON=[['Jens','John','Johnson'],['Hans','John','Johnson'],['Mads','Matt','Mattson or Matthewson'],['Anders','Andrew','Anderson'],['Peder','Peter','Peterson'],['Niels','Nicholas','Nelson or Nicholson'],['Lars','Lawrence','Larson or Lawson'],['Christen','Christian','Christianson'],['Ole|Ols|Ol(?=s)','Olaf','Olson','Ole'],['Mikkel','Michael','Michaelson'],['Poul','Paul','Paulson']]
const used=p=>{const w=p.n.replace(/,.*/,'').split(/\s+/).filter(x=>!/^(Hr\.?|Lensmann|Ungk\.?)$/.test(x));return /[’']s (widow|wife)\b/i.test(p.n)||!w[0]?'':w[0].replace(/[’']s$|[.,]$/g,'')}
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'0%',say=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0]||'',st={c:'',q:'',on:null,all:{}}
// Everyone on the chosen tree who is an ancestor found in records or probable, sorted into names.
// The country each ancestor was born in, or lived in where no birthplace is written. Read from the same places as Who lived where.
let LANDOF=null
const lands=async()=>{if(LANDOF)return LANDOF;const M=await window.__where(),o=new Map;for(const i of VIEWS[0].A){const r=M.R.get(i),s=r&&[r.born,r.home,r.died].find(x=>x&&!x.lost&&x.c);if(s)o.set(i,LANDS.find(l=>l[0]===s.c)?.[1]||s.c)}return LANDOF=o}
function countNames(land){const by=new Map,rest=new Map,all={f:0,m:0};let n=0;for(const i of VIEW.A){const p=P[i];if(!counted(i)||p.b>1||land&&LANDOF?.get(i)!==land)continue;const w=used(p);if(!w)continue;n++;all[p.w]++;const g=ONE.get(p.w+w);if(!g){rest.set(w,(rest.get(w)||0)+1);continue}const o=by.get(g)||by.set(g,{g,ids:[],sp:new Map}).get(g);o.ids.push(i);o.sp.set(w,(o.sp.get(w)||0)+1)}
 const rows=[...by.values()].map(o=>({...o,n:o.ids.length,sp:[...o.sp].sort((a,b)=>b[1]-a[1])})).sort((a,b)=>b.n-a.n);return {n,all,rows,rest:[...rest].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))}}
const english=g=>g.en?[h('b',g.en),' in English']:'No everyday English form'
window.namesLead=c=>{const C=countNames(c),t=s=>C.rows.find(r=>r.g.s===s);const F=t('f'),M=t('m');if(!F||!M||F.n<3||M.n<3)return '';const MS=M.sp.map(x=>x[0]).filter(x=>x!==M.g.en).slice(0,3);return `The most common name for a woman was ${F.sp[0][0]}${F.g.en&&F.g.en!==F.sp[0][0]?`, ${F.g.en} in English`:''}. For a man it was ${MS.length?say(MS):M.g.en}${!MS.length||!M.g.en?'':MS.length>1?`, all forms of ${M.g.en}`:`, a form of ${M.g.en}`}.`}
routes.names=async()=>{
 const L=await load('learn'),body=h('div'),pick=h('div.chips.nmland',{role:'group','aria-label':'Country'})
 const count=c=>[...VIEW.A].filter(i=>counted(i)&&P[i].b<2&&LANDOF.get(i)===c).length
 const go=c=>{st.c=c;st.on=null;st.all={};chips();body.replaceChildren(...page(L).flat(9).filter(x=>x instanceof Node))}
 const chips=()=>{const have=LANDOF&&[...new Set(LANDOF.values())].map(c=>[c,count(c)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);pick.replaceChildren(...[['','All countries'],...(have||LANDS.map(l=>[l[1]]))].map(([c,n])=>h('button.chip',{type:'button','aria-pressed':String(st.c===c),onclick:async()=>{await lands();go(c)}},c?n!=null?`${c} ${typeof n==='number'?n.toLocaleString('en-US'):''}`:c:'All countries')))}
 if(st.c)await lands();if(st.c&&!count(st.c))st.c='';go(st.c)
 return {view:[h('section.band.nmtop',h('h1','Names'),pick),body],ready:()=>{lands().then(chips).catch(()=>{})}}}
// Everything under the country buttons, for the country that is chosen.
function page(L){
 const C=countNames(st.c),WHY=new Map(L.names.map(x=>[x.s+x.k,x.why])),gp=L.grand,pa=L.patro,cols=h('div.duo2.nmcols'),top=Math.max(1,...C.rows.map(r=>r.n))
 const box=r=>h('div.namebox',{style:'--c:var(--btn)'},h('p',english(r.g),'. ',r.g.why||WHY.get(r.g.s+r.g.k)||''),h('p.small','Written ',say(r.sp.map(([w,n])=>`${w} (${n})`)),'.'),VIEW.lines.length>1&&h('p.small',VIEW.lines.map(l=>{const n=r.ids.filter(i=>P[i].l===l).length;return n?h('span.nmline',h('span.dot',{style:`--c:var(--l${l})`}),LINE[l]+' '+n):''})),
  (()=>{const ids=[...r.ids].sort((a,b)=>(P[a].g??99)-(P[b].g??99)),ul=h('div'),show=n=>ul.replaceChildren(plist(ids.slice(0,n).map(i=>plink(i,kin(P[i])))),ids.length>n?h('button.btn',{type:'button',style:'margin-top:12px',onclick:()=>show(ids.length)},`Show all ${ids.length}`):'');show(6);return ul})())
 const row=r=>{const key=r.g.s+r.g.k,on=st.on===key;return h('li',{class:on?'on':''},h('button.nmrow',{type:'button','aria-expanded':String(on),onclick:()=>{st.on=on?null:key;draw();cols.querySelector(`[data-k="${CSS.escape(key)}"]`)?.focus()},'data-k':key},h('span.nmw',r.sp.slice(0,3).map(x=>x[0]).join(', ')),h('span.nme',{class:r.g.en?'':'none'},r.g.en||'No English form'),h('span.nmb',h('i',{style:`width:${r.n/top*100}%`})),h('b.nmn',String(r.n))),on&&box(r))}
 const draw=()=>{const q=norm(st.q.trim()),hit=r=>!q||[r.g.en,...r.g.sp].some(w=>norm(w).split(' ').some(x=>x.startsWith(q))),side=(s,t)=>{const a=C.rows.filter(r=>r.g.s===s&&hit(r)),n=q||st.all[s]?a.length:15;return h('section',h('h2',t),a.length?h('ol.nmlist',a.slice(0,n).map(row)):h('p.soft','No match here.'),a.length>n?h('button.btn',{type:'button',onclick:()=>{st.all[s]=1;draw()}},`Show all ${a.length} names`):'')};cols.replaceChildren(side('f','Women'),side('m','Men'))}
 draw()
 const ERA=[['Before 1700',0,1700],['1700 to 1799',1700,1800],['1800 and later',1800,9999]],era=ERA.map(([t,a,b])=>{const f=s=>C.rows.filter(r=>r.g.s===s).map(r=>[r,r.ids.filter(i=>{const y=bdOf(P[i]).b;return y&&y>=a&&y<b}).length]).filter(x=>x[1]).sort((x,y)=>y[1]-x[1]).slice(0,3);return [t,f('f'),f('m')]}),cell=a=>a.map(([r,n],k)=>[k?', ':'',`${r.sp[0][0]} `,h('span.soft',`(${r.g.en&&r.g.en!==r.sp[0][0]?r.g.en+', ':''}${n})`)])
 const folk=[...VIEW.A].filter(i=>counted(i)&&P[i].b<2&&(!st.c||LANDOF.get(i)===st.c)),sons=SON.map(([a,en,twin,show])=>{const re=new RegExp(`(^|\\s)(${a})(s?en|s?datter|s?dotter|s?son)(?![\\p{L}])`,'u');const f=show||a;return [f.replace(/[se]$/,'')+'sen',`son of ${f} (${en})`,twin,folk.filter(i=>re.test(P[i].n.split(/\s+/).slice(1).join(' '))).length]}).filter(x=>x[3]).sort((a,b)=>b[3]-a[3])
 const lone=C.rest.sort((a,b)=>a[0].localeCompare(b[0])).map(([w,n])=>n>1?`${w} (${n})`:w),five=s=>{const a=C.rows.filter(r=>r.g.s===s);return pct(a.slice(0,5).reduce((x,r)=>x+r.n,0),C.all[s])}
 return [h('section.band.nmrest',namesLead(st.c)&&h('p.lede',namesLead(st.c)),h('p.soft',{style:'max-width:72ch;margin-top:8px'},`${C.n.toLocaleString('en-US')} ancestors${st.c?(st.c==='America'?' born in America':' from '+st.c):''} are counted${VIEW.all?'':', on '+(VIEW.one!=null?`the ${VIEW.s} line`:`${VIEW.s}’s side`)}. Different spellings of one name are counted together, because the same person was often written one way in church and another at home. Five names cover ${five('f')} of the women and ${five('m')} of the men.`),
   h('label.nmfind',h('span','Find a name, old or English'),h('input.box',{type:'search',value:st.q,placeholder:'Catherine, Jens, Matti',autocomplete:'off',oninput:e=>{st.q=e.target.value;draw()}})),h('p.soft.small',{style:'margin-top:10px'},'Choose a name to see what it means and who carried it.'),cols),
  h('section.band.wash',h('h2','By century'),h('table.tbl.stack',{style:'margin-top:14px;max-width:960px'},h('thead',h('tr',['Born','Women','Men'].map(t=>h('th',t)))),h('tbody',era.map(([t,f,m])=>h('tr',h('td',h('b',t)),h('td',h('span.ph','Women: '),cell(f)),h('td',h('span.ph','Men: '),cell(m)))))),h('p.soft.small',{style:'margin-top:10px'},'Only ancestors with a year of birth are counted here.'),
   h('div.facts3',h('div',h('b.big',pct(gp.hit,gp.n)),h('h3','carry a grandparent’s name'),h('p',`Of ${gp.n} ancestors${VIEW.all?'':' in all four families'} whose grandparents were known when this was counted. The oldest son was usually named for his father’s father and the oldest daughter for her father’s mother.`)),h('div',h('b.big',pct(pa.hit,pa.n)),h('h3','have a second name made from the father’s first name'),h('p','Jens’s son was Jensen and his daughter Jensdatter. In Swedish records the endings are -sson and -dotter, in Finnish -poika and -tytär. The name changed every generation.')),L.swap.every(inV)&&h('div',h('b.big',String(L.swap.length)),h('h3','generations trading two names'),h('p',L.swap.map((i,k)=>[k?', son of ':'',h('a',{href:'#person-'+i},P[i].n)]),'. Naming a son for his grandfather makes two names pass back and forth like this.')))),
  sons.length>1&&h('section.band',h('h2','Last names'),h('p.lede','A Danish or Norwegian name ending in -sen meant “son of”. Madsen is the son of Mads, or Matt, so the closest English name is Mattson.'),h('table.tbl.stack',{style:'margin-top:14px;max-width:820px'},h('thead',h('tr',['Name','Means','Closest English name','Ancestors'].map(t=>h('th',t)))),h('tbody',sons.map(([a,m,b,n])=>h('tr',h('td',h('b',a)),h('td',m),h('td',b),h('td',h('span.ph','Ancestors: '),String(n)))))),h('p.soft.small',{style:'margin-top:10px;max-width:72ch'},'The count includes daughters, such as Jensdatter, and the Swedish spellings, such as Andersson.'),h('div.why',h('h3','The other last names'),h('p','Words such as Fretheim, Kollaja or Petäjäjärvi are farm names. In Norway and in Finnish Ostrobothnia a family was called by the farm it lived on, and took a new name when it moved. That is why one man can appear under two or three names.'))),
  lone.length>0&&h('section.band.wash',h('h2','Rarer names'),h('p.soft',{style:'margin-top:8px;max-width:72ch'},'Used once or twice, and not matched to a name above.'),h('p',{style:'max-width:80ch;margin-top:10px'},lone.join(', ')+'.'))]}
}

;
// tour.js
// Tour: the places where most ancestors lived. Text and sources come from assets/tour.json; the family's numbers are worked out by tour.mjs.
const merc=(lon,lat)=>[(lon+180)/360,.5-Math.asinh(Math.tan(lat*Math.PI/180))/2/Math.PI]
// A small still map: one terrain picture cropped to the stop's box, with a dot for each home place sized by how many ancestors lived there.
function stopMap(s,layers){
 const cv=h('canvas',{role:'img','aria-label':`Map of ${s.name}: ${s.pins.map(p=>p.n+', '+p.c).join('; ')}`}),L=layers[s.layer],[x0,y1]=merc(s.box[0],s.box[1]),[x1,y0]=merc(s.box[2],s.box[3]),ratio=(y1-y0)/(x1-x0),im=new Image
 const draw=()=>{const w=cv.clientWidth;if(!w||!im.complete||!im.naturalWidth)return;const d=Math.min(2,devicePixelRatio||1),hh=Math.round(w*ratio);cv.style.height=hh+'px';cv.width=Math.round(w*d);cv.height=Math.round(hh*d)
  const c=cv.getContext('2d'),X=v=>(v-x0)/(x1-x0)*w,Y=v=>(v-y0)/(y1-y0)*hh,sx=(x0-L.b[0])/(L.b[2]-L.b[0])*im.naturalWidth,sy=(y0-L.b[1])/(L.b[3]-L.b[1])*im.naturalHeight,sw=(x1-x0)/(L.b[2]-L.b[0])*im.naturalWidth,sh=(y1-y0)/(L.b[3]-L.b[1])*im.naturalHeight
  c.setTransform(d,0,0,d,0,0);c.imageSmoothingQuality='high';c.drawImage(im,sx,sy,sw,sh,0,0,w,hh)
  const top=Math.max(...s.pins.map(p=>p.c)),TC=['#1f5fae','#b8352b','#0c7a6c','#a86c00','#4b5a60'],placed=[]
  for(const p of s.pins){const [mx,my]=merc(p.pt[1],p.pt[0]);p.at=[X(mx),Y(my),s.am?8:7+Math.sqrt(p.c/top)*13]}
  for(const p of [...s.pins].reverse()){const [x,y,r]=p.at,l=s.am?s.lines.indexOf(Math.max(...s.lines)):p.l.indexOf(Math.max(...p.l))
   c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=TC[l];c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke()
   if(r>=12){c.fillStyle='#fff';c.font='600 13px Outfit,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(p.c,x,y+.5)}}
  c.textBaseline='middle';c.font='600 14px Outfit,system-ui,sans-serif';c.lineJoin='round'
  const hit=(b,me)=>b[0]<4||b[0]+b[2]>w-4||b[1]<2||b[1]+b[3]>hh-2||placed.some(q=>b[0]<q[0]+q[2]+4&&b[0]+b[2]+4>q[0]&&b[1]<q[1]+q[3]+1&&b[1]+b[3]+1>q[1])||s.pins.some(q=>q!==me&&q.at[0]+q.at[2]>b[0]&&q.at[0]-q.at[2]<b[0]+b[2]&&q.at[1]+q.at[2]>b[1]&&q.at[1]-q.at[2]<b[1]+b[3])
  for(const p of s.pins){const [x,y,r]=p.at,t=p.n+(r>=12||s.am?'':' '+p.c),tw=c.measureText(t).width
   const tries=[[x+r+6,y,'left'],[x-r-6,y,'right'],[x,y-r-12,'center'],[x,y+r+12,'center']],ok=tries.find(([lx,ly,al])=>!hit([al==='left'?lx:al==='right'?lx-tw:lx-tw/2,ly-9,tw,18],p))
   if(!ok)continue;const [lx,ly,al]=ok;placed.push([al==='left'?lx:al==='right'?lx-tw:lx-tw/2,ly-9,tw,18])
   c.textAlign=al;c.lineWidth=4;c.strokeStyle='rgba(255,255,255,.92)';c.strokeText(t,lx,ly);c.fillStyle='#14262c';c.fillText(t,lx,ly)}}
 im.onload=draw;im.src='terrain/'+s.layer+'.jpg';const ro=new ResizeObserver(draw);ro.observe(cv)
 cv.addEventListener('mousemove',e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,p=s.pins.find(p=>p.at&&Math.hypot(p.at[0]-x,p.at[1]-y)<=p.at[2]+3);cv.style.cursor=p?'pointer':'';p?tip(e,h('b',p.n),h('span',p.c+(p.c===1?' ancestor':' ancestors')+' had a home here')):tip()})
 cv.addEventListener('mouseleave',()=>tip());cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,p=s.pins.find(p=>p.at&&Math.hypot(p.at[0]-x,p.at[1]-y)<=p.at[2]+3);if(p)location.hash='#atlas-'+p.i})
 return [cv,()=>ro.disconnect()]
}
routes.tour=async id=>{
 const [T,geo,M]=await Promise.all([load('tour'),load('map'),load('media')]),off=[],fam=s=>s.lines.map((n,l)=>n&&`${n} ${LINE[l]}`).filter(Boolean).join(', ')
 const cite=(refs,k)=>refs.map(i=>h('sup',h('a',{href:'#tour-'+k+'-s'+(i+1),onclick:e=>{e.preventDefault();$('#src-'+k+'-'+(i+1))?.scrollIntoView({block:'center'});$('#src-'+k+'-'+(i+1))?.classList.add('lit')},'aria-label':'Source '+(i+1)},String(i+1))))
 const para=(k)=>([t,refs])=>h('p',t,refs.length?[' ',cite(refs,k)]:'')
 const sources=(k,list,read)=>h('details.srcs',h('summary',`Sources (${list.length})`),h('ol',list.map((x,i)=>h('li',{id:'src-'+k+'-'+(i+1)},x.t,' ',h('a',{href:x.u,target:'_blank',rel:'noopener'},'Open')))),h('p.soft.small',`Each was read on ${read||T.read}. A sentence with no number comes from your own record, or says that nothing was found.`))
 const who=ids=>h('div.towho',ids.map(i=>h('a',{href:'#person-'+i},face(P[i]),h('span',h('b',P[i].n),h('small',dates(P[i]))))))
 const pic=p=>h('figure.tphoto',h('img',{src:'img/tour/'+p.f,alt:p.t,loading:'lazy',width:p.w,height:p.h}),h('figcaption',p.t,' ',h('span.soft','Photo: '+p.a+(p.y?', '+p.y:'')+'. '),p.lu?h('a',{href:p.lu,target:'_blank',rel:'noopener'},p.l):h('span.soft',p.l),h('span.soft',', from '),h('a',{href:p.u,target:'_blank',rel:'noopener'},p.from||'Wikimedia Commons'),'.'))
 const own=n=>{const m=M.find(m=>m.n===n);return m&&h('figure.tphoto',h('button.plainb',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,[])},h('img',{src:'img/'+m.n+'.jpg',alt:m.t,loading:'lazy',width:m.w,height:m.h})),h('figcaption',m.t,m.lim&&h('span.soft',' '+m.lim),m.by&&h('span.soft',' '+m.by)))}
 const stop=(s,k)=>{const [cv,stopIt]=stopMap(s,geo.layers);off.push(stopIt)
  return h('section.band.tstop'+(k%2?'.wash':''),{id:'tour-'+s.id},h('div.thead',h('p.tnum',`Stop ${k+1} of ${T.stops.length}, ${s.country}`),h('h2',s.name),h('p.tsub',s.sub+'. '+s.where+'.'),h('p.lede',s.lede),narrow.matches&&(s.ph?pic(s.ph[0]):s.mp&&own(s.mp[0]))),
   h('div.tgrid',h('aside',h('figure.tmap',cv,h('figcaption',(s.am?'Each dot is a place in the family’s record.':'Each dot is a home place, sized by the number of ancestors.')+' Choose a dot to open it on the map. Terrain: Mapzen elevation data; water: Natural Earth.')),
     h('div.tstats',h('div',h('b',String(s.n)),h('span',s.am?'ancestors lived here or passed through':'ancestors had a home here')),!s.am&&s.y&&h('div',h('b',s.y[0]+' to '+s.y[1]),h('span','first to last, by their dates')),!s.am&&s.g&&h('div',h('b',s.g[0]+' to '+s.g[1]),h('span','generations above you')),s.life&&h('div',h('b',s.life[0]+' years'),h('span',`middle age at death, ${s.life[1]} with both years`))),
     h('p.soft.small',fam(s)+(s.rec?`. ${s.rec} quoted records name them.`:'.')),
     s.am?[h('h3','The family here'),who(s.fam)]:[h('h3','Earliest'),who(s.first),h('h3','Last to live here'),who(s.last)],
     h('p',{style:'margin-top:16px'},h('a.btn',{href:'#atlas-'+s.pins[0].i},'Open '+s.pins[0].n+' on the map'))),
    h('div.ttext',!narrow.matches&&(s.ph?pic(s.ph[0]):s.mp&&own(s.mp[0])),s.sections.map((x,n)=>h('div.tsec'+(s.am&&!n?'.pictureit':''),h('h3',x.h),x.p.map(para(s.id)))),s.ph?.length>1&&h('div.tpics',s.ph.slice(1).map(pic)),sources(s.id,s.sources,s.read),T.stops[k+1]&&h('p',{style:'margin-top:22px'},h('a.btn.solid',{href:'#tour-'+T.stops[k+1].id},'Next stop: '+T.stops[k+1].name)))))}
 const S=T.school
 const old=T.stops.filter(s=>!s.am),am=T.stops.filter(s=>s.am),chips=(a,label)=>h('nav.chips.tgroup',{'aria-label':label},h('b',label),a.map(s=>h('a.chip',{href:'#tour-'+s.id},s.name,h('small',String(s.n)))))
 return {view:[h('section.band.lhead',h('h1','Places they lived'),h('p.lede',`A tour in two parts. First the ${['no','one','two','three','four','five','six','seven','eight'][old.length]} places that held the most of your ancestors: ${T.held} of your ${T.all.toLocaleString()} ancestors had a home in one of them. Then the ${['no','one','two','three','four','five','six','seven','eight'][am.length]} American communities the family went to. Each stop has the history, the work, the church and school and the place today, with the source for every fact.`),
   chips(old,'Where they came from'),chips(am,'Where they went in America'),h('nav.chips',{style:'margin-top:14px'},h('a.chip',{href:'#tour-school'},'How they learned to read'))),
  ...T.stops.map((s,k)=>tuck(stop(s,k),'Visit '+s.name,e=>e.classList.contains('thead'))),
  tuck(h('section.band.tstop',{id:'tour-school'},h('div.thead',h('h2',S.h),h('p.lede',S.lede)),h('div.tgrid.one',h('div.ttext',S.p.map(para('school')),h('p.fam',S.family),sources('school',S.sources)))),'Read this part',e=>e.classList.contains('thead')),
  h('section.band.wash',h('h2','Limits'),h('p.lede',(T.photos?'The photographs are free to use, and each is credited beneath it. They are much newer than the lives told here. ':'No photographs yet. ')+'Several villages have almost nothing written about them that I could read, and each stop says so. Counts of people in the 1600s to 1800s were not found for any of these parishes.'))],
  ready:()=>{const t=id&&$('#tour-'+id);if(t){t.untuck?.();t.scrollIntoView()}},leave:()=>off.forEach(f=>f())}
}

;
// archive.js
// Records in their own words, and the timeline.
const recs=()=>load('records')
const isPage=m=>!m.k&&!/^(oulu|viborg|bergen|fjord|olaf|stone|farm)|Tarum-(studio|outdoors|portrait|Annie-portrait|Severt-life|Annie-life)|Leander-Farm|Munthe|Daae/i.test(m.n)&&/baptism|birth|census|marriage|death|register|church|page|entry|roll|matrikel|household|notice|burial/i.test(m.t+' '+(m.c||''))
const recPeople=r=>r.ids.slice(0,4).map(i=>h('a.who1',{href:'#person-'+i,style:color(P[i])},P[i].n))
const plain=s=>s.replace(/^“([^“”]*)”\.?$/,'$1')
// One record as a card: the clerk's words first, then the translation.
const recCard=(r,back)=>h('article.rec',{style:`--c:var(--l${r.l>=0&&r.l<4?r.l:4})`},h('a.open',{href:'#record-'+r.i+(back?'-'+back:'')},h('span.meta',h('b',r.yt||'Undated'),r.k),h('span.orig',{lang:r.a==='Norway'?'no':r.a==='Denmark'?'da':r.a==='Finland'?'sv':'en'},plain(r.o).length>210?plain(r.o).slice(0,plain(r.o).lastIndexOf(' ',205))+'…':plain(r.o)),r.x&&h('span.tr1',r.x.length>200?r.x.slice(0,r.x.lastIndexOf(' ',195))+'…':r.x),r.sc&&h('span.strip',h('img',{src:'img/'+r.sc.n+'-s.jpg',alt:'',loading:'lazy'}))),h('div.foot',recPeople(r)))
window.recCard=recCard
{const st={q:'',l:-1,k:'',a:'',n:36}
const pick=R=>{const w=norm(st.q).split(/\s+/).filter(Boolean);return R.filter(r=>{if(!anyV(r.ids)||st.l>=0&&r.l!==st.l&&!r.ids.some(i=>inL(i,st.l))||st.k&&r.k!==st.k||st.a&&r.a!==st.a)return false;r.key??=norm([r.t,r.o,r.x,r.yt,...r.ids.map(i=>P[i].n)].join(' '));return w.every(x=>r.key.includes(x))}).sort((a,b)=>(a.y||9999)-(b.y||9999)||a.i-b.i)}
window.findRecords=(R,q,n)=>{const o={...st};Object.assign(st,{q,l:-1,k:'',a:''});const a=pick(R).slice(0,n);Object.assign(st,o);return a}
routes.records=async()=>{
 if(st.v!==VIEW){st.v=VIEW;st.l=-1}
 const [R0,M0]=await Promise.all([recs(),load('media')]),R=R0.filter(r=>anyV(r.ids)),M=M0.filter(m=>anyV(m.ids)),count=h('p.soft',{role:'status'}),list=h('div'),scans=M.filter(isPage),pages=h('section.sec',h('h2','Pictures of the original pages'),h('p.soft',{style:'margin:6px 0 16px'},'Select one to enlarge it.'),pics(scans)),kinds=[...new Set(R.map(r=>r.k))].sort((a,b)=>R.filter(r=>r.k===b).length-R.filter(r=>r.k===a).length)
 const chips=(k,a)=>h('div.chips',a.map(([v,t,c])=>h('button.chip',{type:'button','aria-pressed':String(st[k]===v),onclick:e=>{st[k]=v;st.n=36;for(const b of e.currentTarget.parentNode.children)b.setAttribute('aria-pressed',b===e.currentTarget);draw()}},c&&h('i.dot',{style:'--c:'+c}),t)))
 const draw=()=>{const a=pick(R);pages.hidden=!!(st.l>=0||st.q||st.k||st.a);count.textContent=a.length+(a.length===1?' record':' records')+(a.length?', oldest first':'');list.replaceChildren(a.length?h('div.recs',a.slice(0,st.n).map(r=>recCard(r))):h('p.lede','No record matches. Try fewer filters or another spelling.'),a.length>st.n?h('p',{style:'margin-top:26px'},h('button.btn',{type:'button',onclick:()=>{st.n+=60;draw()}},'Show more')):'')}
 draw();return {view:h('section.band.browse',h('aside',h('h1','Records'),h('p.soft',`What the clerks wrote. ${R.length} entries behind the tree, ${R.filter(r=>r.x).length} of them put into English and ${R.filter(r=>!r.x).length} written in English to begin with.`),h('input.box',{type:'search',id:'rq',value:st.q,placeholder:'Name, farm, parish or year','aria-label':'Filter records',oninput:e=>{st.q=e.target.value;st.n=36;draw()}}),h('p',{style:'margin-top:14px'},h('button.btn',{type:'button',onclick:()=>{if(pages.hidden)location.hash='album';else pages.scrollIntoView({behavior:calm.matches?'auto':'smooth'})}},`${scans.length} pictures of original pages`)),...folded(()=>(st.l>=0)+!!st.k+!!st.a,VIEW.lines.length>1&&h('h3','Family'),chips('l',lineOpts('All')),h('h3','Kind of record'),chips('k',[['','All'],...kinds.map(k=>[k,k])]),h('h3','Country'),chips('a',[['','All'],...[...new Set(R.map(r=>r.a))].map(k=>[k,k])]))),h('div',count,list,pages))}
}
// One record, large. Arrow keys and buttons move through the current list.
routes.record=async id=>{
 const R=await recs(),[n,who]=String(id).split('-').map(Number),r=R[n];if(!r)return routes.records()
 let a=who>=0&&P[who]?R.filter(x=>x.ids.includes(who)).sort((x,y)=>(x.y||9999)-(y.y||9999)):pick(R);if(!a.includes(r))a=R;const at=a.indexOf(r),to=k=>a[k]&&'#record-'+a[k].i+(who>=0?'-'+who:'')
 const long=plain(r.o).length,nav=e=>{if(/INPUT|SELECT/.test(document.activeElement.tagName))return;const u=e.key==='ArrowLeft'?to(at-1):e.key==='ArrowRight'?to(at+1):0;if(u)location.hash=u};addEventListener('keydown',nav)
 return {leave:()=>removeEventListener('keydown',nav),view:h('section.reader',{style:`--c:var(--l${r.l>=0&&r.l<4?r.l:4})`},
  h('div.sheet',h('div.rnav',h('a.btn.glass',{href:who>=0?'#person-'+who:'#records'},who>=0?'Back to '+P[who].n:'All records'),h('span',`${at+1} of ${a.length}`),h('a.btn.glass',{href:to(at-1),'aria-label':'Earlier record',hidden:!at},'‹'),h('a.btn.glass',{href:to(at+1),'aria-label':'Later record',hidden:at>a.length-2},'›')),
   r.sc&&h('button.scan',{type:'button','aria-label':'Enlarge the original page',onclick:()=>photo({n:r.sc.n,t:r.t,c:r.sc.c,src:r.u,ids:r.ids},[])},h('img',{src:'img/'+r.sc.n+'.jpg',alt:'The original page: '+r.t}),h('span','Enlarge the page')),
   h('figure',h('blockquote',{lang:r.a==='Norway'?'no':r.a==='Denmark'?'da':r.a==='Finland'?'sv':'en',class:long>320?'long':long>150?'mid':null},plain(r.o)),h('figcaption',r.t))),
  h('div.about',h('h1',r.k+(r.yt?', '+r.yt:'')),r.x?h('div',h('h3','In English'),h('p.tx',r.x),r.xa&&h('p.soft.small','Put into English on 26 Dec 2026 from the words quoted here. The page itself was not read again.')):'',r.m.length?h('div',h('h3','What it shows'),r.m.map(m=>h('p',m))):'',r.lim?h('div',h('h3','What it leaves open'),h('p',r.lim)):'',r.dif?h('div',h('h3','Where it differs'),h('p',r.dif)):'',
   h('div',h('h3','People'),plist(r.ids.map(i=>plink(i,kin(P[i]))))),h('div.row',h('a.btn.solid',{href:r.u,target:'_blank',rel:'noopener'},r.s?'Open the original page':'Open the source')),h('p.soft.small',(r.s?'Read from a picture of the original page':'Quoted from a published copy or index')+`, ${r.a}. Old handwriting can be misread, so check the page itself before relying on one word.`)))}
}}
{const st={l:-1,k:-1}
const KINDS=['Stories','Journeys','Pictures of records']
routes.timeline=async()=>{
 if(st.v!==VIEW){st.v=VIEW;st.l=-1}
 const [T0,M,pl]=await Promise.all([load('times'),load('media'),load('places')]),T=T0.filter(t=>anyV(t.ids)),list=h('div.tl'),rail=h('nav.rail',{'aria-label':'Jump to a century'})
 const sel=(k,label,a)=>h('div.chips',{role:'group','aria-label':label},a.map(([v,t,c])=>h('button.chip',{type:'button','aria-pressed':String(st[k]===v),onclick:e=>{st[k]=v;for(const b of e.currentTarget.parentNode.children)b.setAttribute('aria-pressed',b===e.currentTarget);draw()}},c&&h('i.dot',{style:'--c:'+c}),t)))
 const more=h('div.row.tlnext')
 const draw=()=>{let a=T.filter(t=>(st.l<0||t.l===st.l||t.ids.some(i=>inL(i,st.l)))&&(st.k<0||t.k===st.k));const cents=new Map,per=y=>Math.floor(y/50)*50
  // A phone shows fifty years at a time. The buttons on top and the one at the end change the years.
  let left=0;const all=[...new Set(a.map(t=>per(t.y)))].sort((x,y)=>x-y);if(narrow.matches&&all.length){if(!all.includes(st.c))st.c=all.includes(1850)?1850:all[0];a=a.filter(t=>per(t.y)===st.c);if(st.at!==st.c){st.at=st.c;st.n=12}left=a.length-st.n;a=a.slice(0,st.n)}
  let last=null
  list.replaceChildren(...a.map(t=>{const m=t.pic!=null?M.find(m=>m.i===t.pic):null,c=Math.floor(t.y/50)*50,first=!cents.has(c),face1=!m&&t.ids.map(i=>P[i]).find(p=>p.p),yr=last===t.y?'':String(t.y);last=t.y;const li=h('article.ti',{style:`--c:var(--l${t.l>=0&&t.l<4?t.l:4})`,'data-k':t.k},h('div.yr',yr),
    h('div',h('h2',t.trip!=null?h('a',{href:'#trip-'+t.trip},t.t):t.t),t.d&&t.d!==String(t.y)&&h('p.soft.small',t.d),t.b&&h('p',rich(t.b)),h('div.foot',t.ids.slice(0,5).map(i=>h('span',h('a.who1',{href:'#person-'+i,style:color(P[i])},P[i].n),(P[i].g==null||P[i].b>0)&&h('span.soft.small',P[i].g==null?' (wider family)':P[i].b===1?' (Probable line)':P[i].b===2?' (Lead only, may not be an ancestor)':P[i].b===3?' (records conflict on this line)':' (line not checked yet)'))),t.j!=null&&h('a.who1.at',{href:'#atlas-'+t.j},pl.places[t.j].n.split(/[,·(]/)[0].trim()),(t.u||[]).slice(0,1).map(u=>h('span.small',ext('Source',u[1]))))),
    m?h('button.pic',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,a.filter(x=>x.pic!=null).map(x=>M.find(y=>y.i===x.pic)))},h('img',{src:thumb(m),alt:m.t,loading:'lazy'})):t.trip!=null?h('a.pic.route',{href:'#trip-'+t.trip,'aria-label':'See the journey on the map'},sketch(pl.trips[t.trip].stops.map(j=>pl.places[j].pt))):face1?h('a.pic',{href:'#person-'+face1.i},h('img',{src:small(face1),alt:face1.n,loading:'lazy'})):null);if(first)cents.set(c,li);return li}))
  if(narrow.matches){const go=c=>{st.c=c;draw();scrollTo(0,0)},n=all[all.indexOf(st.c)+1];rail.replaceChildren(...all.map(c=>h('button.chip',{type:'button','aria-pressed':String(c===st.c),onclick:()=>go(c)},c)));more.replaceChildren(left>0?h('button.btn',{type:'button',onclick:()=>{const y=scrollY;st.n+=20;draw();scrollTo(0,y)}},`${left} more from these years`):'',n?h('button.btn.solid',{type:'button',onclick:()=>go(n)},`Next: ${n} to ${n+49}`):'');requestAnimationFrame(()=>{const b=rail.querySelector('[aria-pressed=true]');if(b)rail.scrollLeft=b.offsetLeft-rail.offsetLeft-120});return}
  rail.replaceChildren(...[...cents].map(([c,e])=>h('button',{type:'button',onclick:()=>scrollTo({top:e.getBoundingClientRect().top+scrollY-140,behavior:calm.matches?'auto':'smooth'})},c)))}
 draw();return {view:h('section.band',h('div.tlhead',h('h1','Timeline'),h('p.lede','Moments the records preserve, from the courts and churches of the 1500s to the farms of Minnesota and South Dakota.'),h('div.row',{style:'margin-top:18px;gap:10px 26px'},...folded(()=>(st.l>=0)+(st.k>=0),VIEW.lines.length>1&&sel('l','Family',lineOpts('All')),sel('k','Kind',[[-1,'Everything'],...KINDS.map((n,i)=>[i,n])])))),h('div.tlwrap',rail,list),more)}
}
// A tiny drawing of a journey: its stops joined in order.
function sketch(pts){const a=pts.map(project),x=a.map(p=>p[0]),y=a.map(p=>p[1]),l=Math.min(...x),t=Math.min(...y),s=Math.max(Math.max(...x)-l,(Math.max(...y)-t)*1.6,1e-6),W=150,q=a.map(p=>[25+(p[0]-l)/s*W+(W-(Math.max(...x)-l)/s*W)/2,28+(p[1]-t)/s*W+(94-(Math.max(...y)-t)/s*W)/2]),e=document.createElement('template')
 let d=`M${q[0].map(v=>v.toFixed(1))}`;for(let n=1;n<q.length;n++){const [a,b]=[q[n-1],q[n]],k=Math.hypot(b[0]-a[0],b[1]-a[1])*.22;d+=`Q${((a[0]+b[0])/2).toFixed(1)} ${((a[1]+b[1])/2-k).toFixed(1)} ${b.map(v=>v.toFixed(1))}`}
 e.innerHTML=`<svg viewBox="0 0 200 150" aria-hidden="true"><path d="${d}"/>${q.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6"/>`).join('')}</svg>`;return e.content.firstChild}
}

;
// story.js
// A longer note about a person or a family (panels in writing.json), with a small family sketch and a picture where it has them.
const sketch=k=>{const ns='http://www.w3.org/2000/svg',W1=118,W2=128,H1=62,H2=104,g=W2-W1,el=(n,a,...c)=>{const e=document.createElementNS(ns,n);for(const [q,v] of Object.entries(a))e.setAttribute(q,v);e.append(...c.filter(x=>x!=null));return e},mid=n=>[k.n[n][2]*W2+W1/2,k.n[n][3]*H2+H1/2]
 const wrap=(t,z=18)=>t.split(' ').reduce((a,w)=>(a.at(-1)+' '+w).length<z?[...a.slice(0,-1),(a.at(-1)+' '+w).trim()]:[...a,w],[''])
 const paths=k.l.map(([a,b,c])=>{const [x,y]=mid(a),[u,v]=mid(b);if(c==null&&x===u)return `M${x} ${y}V${v}`;const m=mid(c);return `M${x} ${y}H${u}M${m[0]} ${y}V${m[1]}`})
 const top=Math.max(...k.n.map(n=>n[2]))*W2+W1,deep=Math.max(...k.n.map(n=>n[3]))*H2+H1
 return el('svg',{viewBox:`-2 -2 ${top+4} ${deep+4}`,class:'sketch',role:'img','aria-label':k.n.map(n=>n[0]+(n[1]?', '+n[1].toLowerCase():'')).join('. ')},el('path',{d:paths.join(''),class:'tie'}),...k.n.map(([t,s,x,y,i])=>{const a=wrap(t),b=s?wrap(s,20):[],all=[...a.map(z=>[z,'']),...b.map(z=>[z,'sub'])],box=el('g',{transform:`translate(${x*W2} ${y*H2})`,class:i!=null&&P[i].g!=null?'us':'them'},el('rect',{width:W1,height:H1,rx:9}),...all.map(([z,c],n)=>el('text',{x:W1/2,y:H1/2+(n-(all.length-1)/2)*13.5+4,class:c},z)));return i!=null?el('a',{href:'#person-'+i},box):box}))}
// A name that changed over a life: one line for each dated record, with the new part of the name marked.
const names=x=>{const re=x.mk?new RegExp('('+x.mk+')','i'):/$^/;return h('ol.names',x.q.map(([d,n,w,s])=>h('li',{class:re.test(n)?'on':''},h('span.when',d),h('b',n.split(re).map(t=>re.test(t)?h('mark',t):t)),h('span',w&&w+'. ',ext(/media\.digitalarkivet|arkivalieronline|dagdig|sa\.dk/.test(s[1])?'See the record':'See the source',s[1])))))}
const panel=(x,M)=>{const m=x.m!=null&&M.find(m=>m.i===x.m);return [h('h2',x.t),h('div.panb',h('div',x.p.map(t=>h('p',rich(t))),x.q&&names(x),(x.z||[]).map(t=>h('p',rich(t))),x.lim&&h('p.small.soft',x.lim),h('p.small.links',x.s.map(s=>h('span',ext('Source: '+s[0],s[1]))))),(x.k||m)&&h('div',x.k&&sketch(x.k),m&&h('figure.spic',h('button',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,[])},h('img',{src:'img/'+m.n+'.jpg',alt:m.t,loading:'lazy',width:m.w,height:m.h})),h('figcaption',label(m),m.lim&&h('small.soft',' '+m.lim)))))]}
// What a person did, in chapters (d.show): the words on one side, the first picture large, the others in a row under it at one height.
const showcase=(x,M)=>{const all=x.ch.flatMap(c=>c.m||[]).map(i=>M.find(m=>m.i===i)),fig=(m,big)=>h('figure',{style:`--r:${(m.w/m.h).toFixed(3)}`},h('button',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,all)},h('img',{src:big?'img/'+m.n+'.jpg':thumb(m),alt:m.t,loading:'lazy',width:m.w,height:m.h})),h('figcaption',m.t,m.lim&&h('span.soft',' '+m.lim)))
 return h('div.works',x.ch.map(c=>{const a=(c.m||[]).map(i=>M.find(m=>m.i===i));return h('section.workrow'+(a.length?'':'.plain'),h('header',h('p.when',c.y),h('h2',c.t)),a.length?h('div.workpics',fig(a[0],1),a.length>1&&h('div.workmore',a.slice(1).map(m=>fig(m)))):'',h('div.worktext',c.p.map(t=>h('p',rich(t))),h('p.small.links',c.s.length>1?'Sources: ':'Source: ',c.s.map((s,n)=>[n?', ':'',ext(s[0],s[1])]))))}))}
// Life stories: one ancestor's life in order, with a counter for the year and age and a map that follows along.
{const st={l:-1}
const EV=['','Parents','Grandparents'],genName=g=>EV[g]||kin({g})+'s'
const short=n=>n.split(/[,·(]/)[0].trim(),place1=n=>/hospital|home|cemetery/i.test(short(n))&&n.split(/[,·]/)[1]?n.split(/[,·]/)[1].trim():short(n)
const span1=x=>[x.b,x.e].filter(Boolean).join(' to ')
const route1=x=>x.bp&&x.ep&&place1(x.bp)!==place1(x.ep)?place1(x.bp)+' to '+place1(x.ep):x.bp?place1(x.bp):x.ep?place1(x.ep):''
const card=(x,big)=>{const p=P[x.i];return h('a.lcard'+(big?'.big':''),{href:'#story-'+x.i,style:color(p)},face(p),h('span',h('b',p.n),h('small',[span1(x),route1(x)].filter(Boolean).join(', '))))}
window.storyCard=card
// A row of large cards to swipe through: a picture where the person has one, and a wide open year where not.
window.meetRow=(T,M,L,day,n=2)=>{const seenPic=new Set,own=x=>{const p=P[x.i],b=backdrop(p,M,L);return p.p?{n:p.p,face:1}:b.own&&!seenPic.has(b.n)?(seenPic.add(b.n),b):null}
 const by=[0,1,2,3].map(l=>{const a=T.filter(x=>P[x.i].l===l),s=[];for(let k=0;s.length<n&&k<a.length;k++){const x=a[(day*3+k*11)%a.length];if(!s.includes(x))s.push(x)}return s}),list=[];for(let k=0;k<n;k++)for(const s of by)if(s[k])list.push(s[k])
 const star=T.filter(x=>P[x.i].p);if(star.length&&!list.includes(star[day%star.length]))list.unshift(star[day%star.length])
 return h('div.meets',list.map(x=>{const p=P[x.i],b=own(x);return h('a.mcard'+(b?b.face?'.face':'':'.plain'),{href:'#story-'+x.i,style:FAMILY(p)},b?h('img',{src:phone()?thumb(M.find(m=>m.n===b.n)||{n:b.n,one:1}):'img/'+b.n+'.jpg',alt:'',loading:'lazy'}):h('span.myear',{'aria-hidden':'true'},x.b),h('span.mtext',h('b',p.n),h('small',span1(x)),h('span',[route1(x),x.w&&x.w.length<60&&x.w,x.q>69&&`Lived ${x.q} years`].filter(Boolean).slice(0,2).join('. ')+'.')))}))}
routes.told=async()=>{
 const [T,M,L]=await Promise.all([load('told'),load('media'),load('lines')]),day=Math.floor(Date.now()/864e5),box=h('div');let max=24;const draw=()=>{const a=T.filter(x=>st.l<0||P[x.i].l===st.l).sort((x,y)=>P[x.i].g-P[y.i].g),by=new Map;for(const x of a.slice(0,max)){const g=P[x.i].g;by.has(g)?by.get(g).push(x):by.set(g,[x])}box.replaceChildren(...[...by].sort((p,q)=>p[0]-q[0]).map(([g,b])=>h('section.sec',h('h2',genName(g)),h('div.lgrid',b.map(x=>card(x))))),a.length>max?h('p',{style:'margin-top:24px'},h('button.btn',{type:'button',onclick:()=>{max+=60;draw()}},`Show more (${a.length-max})`)):'')}
 draw()
 return {view:h('section.band',h('h1','Life stories'),h('p.lede',`${T.length} ancestors left enough in the records to tell their life from start to finish.`),meetRow(T,M,L,day+3),
  h('div.row',{style:'margin:20px 0 4px'},h('div.chips',[[-1,'All'],...LINE.map((n,i)=>[i,n,`var(--l${i})`])].map(([v,t,c])=>h('button.chip',{type:'button','aria-pressed':String(st.l===v),onclick:e=>{st.l=v;max=24;for(const b of e.currentTarget.parentNode.children)b.setAttribute('aria-pressed',b===e.currentTarget);draw()}},c&&h('i.dot',{style:'--c:'+c}),t))),h('button.btn',{type:'button',onclick:()=>{const a=T.filter(x=>st.l<0||P[x.i].l===st.l);location.hash='story-'+a[Math.floor(Math.random()*a.length)].i}},'Pick one for me')),box)}
}
routes.story=async id=>{
 const T=await load('told'),x=T.find(x=>x.i===+id);if(!x)return P[+id]?routes.person(id):routes.told()
 const p=P[x.i],[d,R,M,F,G,L]=await Promise.all([detail(x.i),load('records'),load('media'),load('facts'),mapData(),load('lines')]),bg=backdrop(p,M,L)
 const N=x.ch.length,js=[...new Set(x.ch.flatMap(c=>c.trip!=null?G.trips[c.trip].stops:c.j!=null?[c.j]:[]))],hasMap=js.length>0
 let at=-1;const yr=h('b'),age=h('span'),fill=h('i'),dots=x.ch.map((c,n)=>h('button',{type:'button',title:c.y+', '+c.t,'aria-label':'Go to '+c.y+', '+c.t,onclick:()=>jump(n)})),line=h('div.lline',fill,dots),meter=h('div.meter',{'aria-hidden':'true'},yr,age),rail=h('aside.srail',meter,line)
 const end=x.e||x.ch.at(-1).y,at1=x.ch.map(c=>Math.max(0,Math.min(1,(c.y-x.b)/Math.max(1,end-x.b)))),gap=Math.min(.063,1/Math.max(1,N-1))
 // Chapters close in time are moved apart just enough that each dot can be pressed.
 for(let n=1;n<N;n++)at1[n]=Math.max(at1[n],at1[n-1]+gap);if(at1[N-1]>1){at1[N-1]=1;for(let n=N-2;n>=0;n--)at1[n]=Math.min(at1[n],at1[n+1]-gap)}dots.forEach((b,n)=>b.style.setProperty('--at',at1[n]*100+'%'))
 const old=c=>c.k==='birth'?(/^Bapt/.test(c.t)?'Baptized':'Born'):c.a==null?'':c.a===0?'Under a year old':(c.q?'About ':'Age ')+c.a
 const quote=n=>{const r=R[n];return r&&h('a.rquote',{href:'#record-'+n+'-'+x.i},h('span',(t=>t[0].toUpperCase()+t.slice(1))(r.x||plain(r.o))),h('small',`${r.k}, ${r.yt||'undated'}. ${r.x?'In English. ':''}See the record`))}
 const pic=m=>m&&h('figure.spic',h('button',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,[])},h('img',{src:m.w>m.h?'img/'+m.n+'.jpg':thumb(m),alt:m.t,loading:'lazy',width:m.w,height:m.h})),h('figcaption',label(m),m.lim&&h('small.soft',' '+m.lim)))
 // A count drawn as small houses, one row to a place.
 const tally=t=>h('figure.tally',h('figcaption',t.t),h('dl',t.r.map(([n,c])=>h('div',h('dt',n),h('dd',h('span',{'aria-hidden':'true'},Array.from({length:c},()=>h('i'))),h('b',c))))),h('p.small.soft',t.n,' ',ext(t.u[0],t.u[1])))
 const chs=x.ch.map((c,n)=>h('section.chap',{'data-k':c.k},h('p.when',h('b',c.y),old(c)),h('h2',c.t),c.p.map(t=>h('p',rich(t))),c.n&&tally(c.n),(c.r||[]).map(quote),pic(c.m!=null&&M.find(m=>m.i===c.m&&!scan(m))),
  (c.s||c.trip!=null||c.l)&&h('p.small.links',(c.s||[]).filter(s=>s[1]).map(s=>h('span',ext('Source: '+s[0],s[1]))),c.trip!=null&&h('a',{href:'#trip-'+c.trip},'See the journey on the map'),c.l&&h('a',{href:c.l[0]},c.l[1]))))
 const cv=hasMap&&h('canvas.smap',{'aria-label':'Map of the places in this life'}),cam={x:0,y:0,k:900};let hot=[],q=0,ro
 const draw=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;if(!cv.isConnected||!cv.clientWidth)return;const [w,hh,dpr]=setup(cv),c=cv.getContext('2d');base(c,cam,w,hh,dpr,draw);c.textBaseline='middle';const used=[]
  const trip=at>=0&&x.ch[at].trip!=null?G.trips[x.ch[at].trip]:null;if(trip&&trip.stops.length>1)trail(c,curve(cam,trip.stops.map(j=>G.places[j].pt)),1,LC[p.l>=0&&p.l<4?p.l:4],4)
  const pts=js.map(j=>{const [a,b]=project(G.places[j].pt);return [a*cam.k+cam.x,b*cam.k+cam.y,j]}).sort((a,b)=>hot.includes(a[2])-hot.includes(b[2]));for(const [a,b] of pts)used.push([a-10,b-10,20,20])
  for(const [a,b,j] of pts){const on=hot.includes(j);c.beginPath();c.arc(a,b,on?10:6,0,7);c.fillStyle=on?'#ffd34e':LC[p.l>=0&&p.l<4?p.l:4];c.fill();c.lineWidth=on?3:2;c.strokeStyle=on?'#14262c':'#fff';c.stroke()}
  c.font='700 15px "Hanken Grotesk",sans-serif';for(const [a,b,j] of pts.reverse()){if(!hot.includes(j)&&!phone())continue;const t=short(G.places[j].n),m=c.measureText(t).width,z=a+m+24>w,u=[z?a-m-16:a+16,b-10,m,20];if(used.some(v=>u[0]<v[0]+v[2]&&u[0]+u[2]>v[0]&&u[1]<v[1]+v[3]&&u[1]+u[3]>v[1]))continue;used.push(u);c.textAlign='left';c.lineJoin='round';c.lineWidth=4.5;c.strokeStyle='#fffffff2';c.strokeText(t,u[0],b);c.fillStyle='#14262c';c.fillText(t,u[0],b)}
  words(c,cam,w,hh,used)})}
 const aim=(a,now)=>{const w=cv.clientWidth,hh=cv.clientHeight;if(!w)return;const to=hold(frame({},a.map(j=>G.places[j].pt),w,hh,phone()?44:70,a.length>1?16000:9000),w,hh);if(now||!cam.x&&!cam.y){Object.assign(cam,to);draw()}else glide(cv,cam,to,draw,900)}
 const show=n=>{if(n===at)return;const first=at<0;at=n;const c=x.ch[n];yr.textContent=c.y;age.textContent=old(c);fill.style.setProperty('--at',at1[n]*100+'%');dots.forEach((b,k)=>b.classList.toggle('on',k===n));chs.forEach((s,k)=>s.classList.toggle('on',k===n))
  if(!hasMap)return;const stops=c.trip!=null?G.trips[c.trip].stops:c.j!=null?[c.j]:null;if(stops&&!phone()){hot=stops;aim(stops,first)}else if(first){aim(js,true)}else draw()}
 const jump=n=>scrollTo({top:chs[n].getBoundingClientRect().top+scrollY-innerHeight*.3,behavior:calm.matches?'auto':'smooth'})
 const watch=()=>{const y=innerHeight*.42;let n=0;chs.forEach((s,k)=>{if(s.getBoundingClientRect().top<y)n=k});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=N-1;show(n);rail.classList.toggle('go',chs[0].getBoundingClientRect().top<innerHeight*.5)}
 // Read on along the line to Scott, or back to the parents.
 const has=new Set(T.map(t=>t.i)),way=(route(x.i)||[]).slice(1),next=way.find(i=>has.has(i)),older=p.u.filter(([a,g])=>g<2&&has.has(a)).map(([a])=>a),left=way.length-1
 const send=sendIt(()=>({title:p.n,hash:'story-'+x.i}),'btn.glass','Send this story')
 const read=speaker(x,p,chs)
 const srcs=[...new Map([...x.ch.flatMap(c=>c.s||[]),...(d.src||[])].filter(s=>/^https?:/.test(s[1]||'')).map(s=>[s[1],s])).values()]
 return {leave:()=>{read?.stop();removeEventListener('scroll',watch);ro?.disconnect()},ready:()=>{addEventListener('scroll',watch,{passive:true});if(hasMap){ro=new ResizeObserver(()=>{const c=x.ch[Math.max(0,at)];aim(phone()?js:hot.length?hot:js,true)});ro.observe(cv)}watch()},
 view:h('article.life1',{style:`--c:var(--l${p.l>=0&&p.l<4?p.l:4});--f:var(--f${p.l>=0&&p.l<4?p.l:4})`},
  h('header.shead',shade(bg),p.p?h('img',{src:'img/'+p.p+'.jpg',alt:'Portrait said to show '+p.n}):'',h('div',h('p.sub',h('a',{href:'#told'},'Life stories')),h('h1',p.n),h('p.big',[span1(x),route1(x),x.q!=null&&x.e?(x.q===1?'1 year':x.q+' years'):''].filter(Boolean).join('. ')+'.'),d.life?h('p',openingOf(d.life)[0]):x.w?h('p',x.w+(/[.]$/.test(x.w)?'':'.')):'',p.b>0&&!/not proven/.test(d.life||'')&&h('p.small','One link between here and Scott is still only probable.'),h('div.row',read?.button,h('a.btn.glass',{href:'#walk-'+x.i},'Walk back from here'),h('a.btn.glass',{href:'#person-'+x.i},'Full profile'),d.stops&&h('a.btn.glass.wide',{href:'#life-'+x.i},'Play on the map'),send),bg.own&&h('p.wpic',bg.t))),
  (d.pan||[]).filter(x=>x.at).map(x=>h('section.band.pan.wash',panel(x,M))),
  h('div.sbody',{class:hasMap?'sbody':'sbody nomap'},rail,h('div.chaps',chs),hasMap?h('div.smapbox',cv):''),
  (d.pan||[]).filter(x=>x.st&&!x.at).map(x=>h('section.band.pan',panel(x,M))),
  (x.f||[]).length?h('section.band.know',h('h2','Short facts'),h('div.facts.two',x.f.map(i=>F.find(f=>f.i===i)).filter(Boolean).map(factCard))):'',
  h('section.band.wash',h('div.readon',next!=null&&h('div',h('h2','Read on'),h('p.soft',left<1?'':`${left===1?'One generation':left+' generations'} from ${p.n.split(' ')[0]} to Scott. Next in the line:`),card(T.find(t=>t.i===next),1)),older.length?h('div',h('h2','Go back'),h('p.soft',older.length>1?'The parents have stories too.':'One parent has a story too.'),older.map(i=>card(T.find(t=>t.i===i),1))):''),
   h('details',{style:'margin-top:26px'},h('summary',`Sources (${srcs.length})`),h('div',h('ul.srcs',srcs.map(s=>h('li',ext(s[0]||s[1],s[1]))))))))}
}
// Read a story aloud with the device's own voice. The words stay on the device: only voices stored on it are used.
function speaker(x,p,chs){
 const S=window.speechSynthesis;if(!S||!window.SpeechSynthesisUtterance)return null
 const plainly=t=>t.replace(/\[\[\d+\|(.*?)\]\]|\{\{\d+\|(.*?)\}\}/g,(m,a,b)=>a||b).replace(/[“”]/g,''),bits=[]
 bits.push([-1,`${p.n}. ${x.b}${x.e?' to '+x.e:''}.`]);x.ch.forEach((c,n)=>{bits.push([n,`${c.y}. ${c.t}.`]);for(const t of c.p)for(const s of plainly(t).match(/[^.!?]+(?:[.!?]+|$)/g)||[])if(s.trim())bits.push([n,s.trim()])})
 let on=0,run=0;const button=h('button.btn.sun',{type:'button',onclick:()=>on?stop():start()},'Listen to this story')
 const stop=()=>{run++;on=0;S.cancel();button.textContent='Listen to this story';chs.forEach(c=>c.classList.remove('spoken'))}
 const start=()=>{on=1;const my=++run;S.cancel();button.textContent='Stop reading';let heard=0,k=0,was=-2
  const say=()=>{if(my!==run)return;if(k>=bits.length)return stop();const [n,t]=bits[k++],u=new SpeechSynthesisUtterance(t),v=S.getVoices().filter(v=>/^en/i.test(v.lang)&&v.localService);u.lang='en-US';const pick=v.find(v=>v.default)||v.find(v=>/en.US/i.test(v.lang))||v[0];if(pick)u.voice=pick;u.rate=.95
   u.onstart=()=>{heard=1;if(my===run&&n!==was){was=n;chs.forEach((c,j)=>c.classList.toggle('spoken',j===n));if(n>=0)scrollTo({top:chs[n].getBoundingClientRect().top+scrollY-innerHeight*.28,behavior:calm.matches?'auto':'smooth'})}};u.onend=say;u.onerror=()=>{if(my===run)stop()};S.speak(u)}
  say();setTimeout(()=>{if(my===run&&!heard){stop();button.textContent='This device has no voice for reading'}},4000)}
 return {button,stop}}
}

;
// age.js
// “At your age”: one light for every life with clear years, and what happened to people in the tree at the age you set.
const AGE={get:()=>{try{return +localStorage.getItem('age')||0}catch{return 0}},set:n=>{try{localStorage.setItem('age',n)}catch{}}},OLDEST=102
// A small fixed shuffle, so the same age shows the same people until the reader asks for others.
const shuffled=(a,seed)=>{let s=seed*7919+13;const r=()=>(s=(s*48271)%2147483647)/2147483647;return a.map(x=>[r(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])}
// One plain sentence for each thing that happened. [age, person, kind, year, other, words, about]
function actLine([age,i,k,y,o,w]){
 const p=P[i],q=o&&P[o],a=h('a',{href:'#person-'+i},p.n),b=q&&h('a',{href:'#person-'+o},q.n),his=p.w==='f'?'her':p.w==='m'?'his':'a',kid=q?.w==='f'?'daughter':q?.w==='m'?'son':'child',n=+w
 return k==='wed'?[a,' married',b?[' ',b]:'','.']:k==='child'?[a,` had a ${kid}, `,b,'.']:k==='sea'?[a,' crossed the ocean to America.']
  :k==='spouse'?[a,` lost ${his} ${q.w==='f'?'wife':q.w==='m'?'husband':'partner'}, `,b,'.']:k==='lost'?[a,` lost a ${kid}, `,b,`, who was ${n<1?'not yet a year old':n===1?'one year old':n+' years old'}.`]
  :k==='parent'?[a,` lost ${his} ${q.w==='f'?'mother':q.w==='m'?'father':'parent'}, `,b,'.']:k==='death'?[a,' died.',w?` The cause was given as ${w.replace(/^\p{Lu}(?=\p{Ll})/u,x=>x.toLowerCase())}.`:'']
  :k==='year'?[a,` lived through ${/^The /.test(w)?w.replace(/^The /,'the '):w==='Hunger and plague'?'years of hunger and plague':'years of '+w[0].toLowerCase()+w.slice(1).replace('norway','Norway')}.`]:[a,': ',h('a',{href:'#story-'+i},w),'.']}
// Up to seven, as different from each other as the record allows. Thin ages borrow from the year before and after.
function actsAt(A,n,round){
 let pool=A.acts.filter(a=>a[0]===n);if(pool.length<5)pool=pool.concat(A.acts.filter(a=>Math.abs(a[0]-n)===1))
 const left=shuffled(pool,n*31+round).sort((a,b)=>(b[2]==='sea')-(a[2]==='sea')),kinds={},people=new Set,fam={},out=[]
 while(left.length&&out.length<7){left.sort((a,b)=>cost(a)-cost(b));const a=left.shift();if(people.has(a[1])||a[4]&&people.has(a[4]))continue;people.add(a[1]);if(a[4])people.add(a[4]);kinds[a[2]]=(kinds[a[2]]||0)+1;fam[P[a[1]].l]=(fam[P[a[1]].l]||0)+1;out.push(a)}
 function cost(a){return (kinds[a[2]]||0)*3+(fam[P[a[1]].l]||0)-(a[2]==='sea'?4:0)-(a[2]==='told'?1:0)-(P[a[1]].p?1.5:0)+(a[2]==='death'?1:0)+(a[2]==='year'?.8:0)}
 return {rows:out.sort((a,b)=>a[3]-b[3]),more:pool.length>out.length+2}}
const actRow=(a,n)=>h('li',{style:color(P[a[1]])},h('b.ay',a[3]),h('p',actLine(a),h('small',(a[6]?'About ':'')+(a[0]===n&&!a[6]?`Aged ${a[0]}`:a[6]?a[0]+' years old':`Aged ${a[0]}`)+(P[a[1]].g>0?', Scott’s '+kin(P[a[1]]).toLowerCase():', wider family'))))
// The big number with its two buttons. set(n) is called on every change.
function ageDial(n,set){
 const num=h('output.agenum',{'aria-live':'polite'},String(n)),put=k=>{n=Math.max(0,Math.min(OLDEST,k));num.textContent=n;set(n)},step=d=>{let t,w=380;const run=()=>{put(n+d);t=setTimeout(run,w);w=Math.max(55,w*.8)},end=()=>clearTimeout(t);return {onpointerdown:e=>{if(e.button)return;e.currentTarget.setPointerCapture?.(e.pointerId);run()},onpointerup:end,onpointercancel:end,onlostpointercapture:end,onclick:e=>{if(!e.detail)put(n+d)},onkeydown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();put(n+d)}},oncontextmenu:e=>e.preventDefault()}}
 return {el:h('div.agedial',h('button',{type:'button','aria-label':'One year younger',...step(-1)},'−'),num,h('button',{type:'button','aria-label':'One year older',...step(1)},'+')),put:k=>{n=k;num.textContent=k}}}
routes.age=async raw=>{
 const A0=await load('ages'),A=VIEW.all?A0:{lights:A0.lights.filter(x=>inV(x[0])),acts:A0.acts.filter(x=>inV(x[1]))},N=A.lights.length,start=Math.min(OLDEST,/^\d+$/.test(raw||'')?+raw:AGE.get()||40);let n=start,round=0,pick=null,raf=0
 const cv=h('canvas.lights',{role:'img'}),say=h('p.agesay',{role:'status'}),who=h('p.agewho'),list=h('ol.acts'),head=h('h2'),more=h('button.btn',{type:'button',onclick:()=>{round++;rows()}},'Show others')
 // The longest life sits in the middle and the shortest at the rim, so the circle closes in as the age goes up.
 const spot=A.lights.map((x,k)=>{const r=Math.sqrt(k+.35),t=k*2.399963;return [Math.cos(t)*r,Math.sin(t)*r]}),R=Math.sqrt(N)+.6,now=A.lights.map(()=>0)
 const TONE=['#7fb4f0','#f28e80','#58c9b6','#f0c04f','#c9d6d8'],box=()=>{const w=cv.clientWidth,s=w/2/R;return [w,s]}
 const paint=()=>{raf=0;const [w,s]=box();if(!w)return;const d=Math.min(3,devicePixelRatio||1);if(cv.width!==Math.round(w*d)){cv.width=cv.height=Math.round(w*d)}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,w);let busy=0
  for(let k=0;k<N;k++){const want=A.lights[k][1]>=n?1:0,v=now[k]=calm.matches?want:Math.abs(want-now[k])<.03?want:now[k]+(want-now[k])*.2;if(v!==want)busy=1;const [x,y]=spot[k],X=w/2+x*s,Y=w/2+y*s,p=P[A.lights[k][0]],t=TONE[p.l>=0&&p.l<4?p.l:4]
   c.globalAlpha=.2+.8*v;c.fillStyle=t;c.beginPath();c.arc(X,Y,s*(.26+.3*v),0,7);c.fill();if(k===pick){c.globalAlpha=1;c.lineWidth=2.5;c.strokeStyle='#fff';c.beginPath();c.arc(X,Y,s*.86,0,7);c.stroke()}}
  c.globalAlpha=1;if(busy)raf=requestAnimationFrame(paint)},draw=()=>{if(!raf)raf=requestAnimationFrame(paint)}
 const words=()=>{const on=A.lights.filter(x=>x[1]>=n),t=on.length;say.replaceChildren(...(t===0?['Nobody in the family lived that long.']:t<4?['Only ',...on.flatMap(([i],k)=>[k?(k===t-1?' and ':', '):'',h('a',{href:'#person-'+i},P[i].n)]),(t>1?' were':' was')+` still living at ${n}.`]:[h('b',t),' of ',String(N),` were still living at ${n}.`]).filter(Boolean));cv.setAttribute('aria-label',`${t} of ${N} lights are lit at age ${n}`)}
 const rows=()=>{const a=actsAt(A,n,round);head.textContent=`Age ${n}`;list.replaceChildren(...a.rows.map(x=>actRow(x,n)));more.hidden=!a.more;if(!a.rows.length)list.append(h('li',h('b.ay',''),h('p','Nothing with a clear date at this age.')))}
 const slide=h('input.agebar',{type:'range',min:0,max:OLDEST,value:start,'aria-label':'Your age',oninput:e=>set(+e.target.value,1)})
 const set=(k,from)=>{n=k;round=0;if(from)dial.put(k);else slide.value=k;slide.style.setProperty('--at',k/OLDEST*100+'%');AGE.set(k);words();rows();draw()},dial=ageDial(start,k=>set(k))
 slide.style.setProperty('--at',start/OLDEST*100+'%')
 cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),[w,s]=box(),x=(e.clientX-r.left-w/2)/s,y=(e.clientY-r.top-w/2)/s;let best=-1,far=2.6;spot.forEach((p,k)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<far){far=d;best=k}});if(best<0)return;pick=best;const [i,a]=A.lights[best],p=P[i];who.replaceChildren(h('a',{href:'#person-'+i},p.n),` lived ${a<1?'less than a year':a===1?'one year':a+' years'}, ${dates(p)}.`);draw()})
 who.textContent='Touch a light to see whose it is. The longest life is in the middle.'
 words();rows();let ro
 return {leave:()=>{ro?.disconnect();cancelAnimationFrame(raf)},ready:()=>{ro=new ResizeObserver(draw);ro.observe(cv);draw()},view:[
  h('section.agetop',h('div.agectl',h('h1','At your age'),h('p.lede','Who in the family was still living at your age, and what happened to them that year.'),dial.el,slide,say),h('div.agesky',cv,who)),
  h('section.band.ageband',h('div.split2',head,sendIt(()=>({title:`At ${n}, in our family`,hash:'age-'+n}),'btn')),list,more,
   h('p.soft.small.agenote',`Each light is an ancestor, or an ancestor’s brother or sister, whose years of birth and death are both clear in the records. Children who died young are often missing from the tree, so the real numbers were harder than these.`))]}}
// The same idea in one band on Home.
async function ageBox(){const A=await load('ages');let n=AGE.get()||40;const line=h('div.ageline'),go=h('a.btn.solid',{href:'#age-'+n}),draw=()=>{const best=x=>(x[2]==='sea'?0:P[x[1]].p?1:x[2]==='wed'?2:x[2]==='told'?3:x[2]==='death'?6:4),a=actsAt(A,n,0).rows.sort((x,y)=>best(x)-best(y)).slice(0,2);line.replaceChildren(...a.length?a.map(x=>h('p',h('b',x[3]),h('span',actLine(x)))):[h('p','Nothing with a clear date at this age.')]);go.textContent=`Everyone at ${n}`;go.href='#age-'+n}
 const dial=ageDial(n,k=>{n=k;AGE.set(k);draw()});draw();return h('section.band.agebox',h('div',h('h2','At your age'),dial.el),h('div',line,go))}

;
// tales.js
// Picture stories: a handful of cards to tap through, each with one picture, map or large line and two or three sentences.
// The words are in assets/tales.json. Every card that states a fact carries its source or leads to the page that does.
const TALEMORE={person:'Open the profile',story:'Read the life story',trip:'See the journey on the map',line:'Read the family history',tale:'Read that story',learn:'More about this',atlas:'See it on the map',notables:'Meet all of them',record:'See the record'}
const taleSeen={get:()=>{try{return JSON.parse(localStorage.getItem('tales')||'{}')}catch{return {}}},set:(k,n,all)=>{try{const o=taleSeen.get();if((o[k]||0)<n){o[k]=Math.min(n,all);localStorage.setItem('tales',JSON.stringify(o))}}catch{}}}
// A card that opens a story. big = the one that leads the page.
function taleCard(t,M,big){
 const m=t.c!=null&&M.find(m=>m.i===t.c),seen=taleSeen.get()[t.i]||0,n=t.s.length
 return h('a.tcard'+(big?'.lead':'')+(m?'':'.plain'),{href:'#tale-'+t.i,style:`--f:var(--f${t.l>=0?t.l:4})`},m?h('img',{src:big?'img/'+m.n+'.jpg':thumb(m),alt:'',loading:big?'eager':'lazy'}):h('span.tyear',{'aria-hidden':'true'},t.s[0].y),
  h('span.tcap',h('b',t.t),h('span',t.b),h('small',seen>=n?'Read':seen>1?`${seen} of ${n} cards read`:n+' cards'),big&&h('span.btn.sun',seen>1&&seen<n?'Carry on':'Start the story')))}
routes.tale=async arg=>{
 const [D,M,G]=await Promise.all([load('tales'),load('media'),mapData()]),a=String(arg||'').match(/^([a-z]+)(?:-(\d+))?$/)||[],k=D.tales.findIndex(t=>t.i===a[1]);if(k<0)return routes.stories()
 const t=D.tales[k],N=t.s.length,next=D.tales[(k+1)%D.tales.length],lc=LC[t.l>=0?t.l:4];let at=-1,q=0,t0=0,ro
 const bars=h('div.tbars',{'aria-hidden':'true'},t.s.map(()=>h('i')),h('i')),vis=h('div.tvis'),txt=h('div.tltext',{'aria-live':'polite'}),count=h('span.tcount')
 const close=()=>{if(past.at>0)history.back();else location.hash='stories'}
 // The map on a journey or place card. A journey draws itself once, then stays.
 const mapOf=s=>{const cv=h('canvas.tlmap',{'aria-label':s.r!=null?'Map of the journey: '+G.trips[s.r].t:'Map showing '+G.places[s.j].n}),cam={},js=s.r!=null?G.trips[s.r].stops:[s.j],short=n=>n.split(/[,·(]/)[0].trim()
  const draw=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;if(!cv.isConnected||!cv.clientWidth)return;const [w,hh,dpr]=setup(cv),c=cv.getContext('2d');hold(frame(cam,js.map(j=>G.places[j].pt),w,hh,phone()?46:80,js.length>1?14000:5200),w,hh);base(c,cam,w,hh,dpr,draw);c.textBaseline='middle'
   const f=calm.matches?1:Math.min(1,(performance.now()-t0)/1500),used=[],pts=js.map(j=>{const [x,y]=project(G.places[j].pt);return [x*cam.k+cam.x,y*cam.k+cam.y,j]});if(js.length>1)trail(c,curve(cam,js.map(j=>G.places[j].pt)),1-Math.pow(1-f,3),lc,4.5)
   pts.forEach(([x,y],n)=>{const end=n===0||n===pts.length-1;c.beginPath();c.arc(x,y,end?9:5.5,0,7);c.fillStyle=end?'#ffd34e':lc;c.fill();c.lineWidth=end?3:2;c.strokeStyle=end?'#14262c':'#fff';c.stroke();used.push([x-11,y-11,22,22])})
   c.font='700 15px "Hanken Grotesk",sans-serif';for(const [x,y,j] of [pts[0],pts.at(-1),...pts.slice(1,-1)].filter((p,n,l)=>p&&l.indexOf(p)===n)){const s=short(G.places[j].n),m=c.measureText(s).width,z=x+m+26>w,u=[z?x-m-16:x+16,y-11,m,22];if(used.some(v=>u[0]<v[0]+v[2]&&u[0]+u[2]>v[0]&&u[1]<v[1]+v[3]&&u[1]+u[3]>v[1]))continue;used.push(u);c.textAlign='left';c.lineJoin='round';c.lineWidth=4.5;c.strokeStyle='#fffffff2';c.strokeText(s,u[0],y);c.fillStyle='#14262c';c.fillText(s,u[0],y)}
   words(c,cam,w,hh,used);if(f<1)draw()})}
  t0=performance.now();ro?.disconnect();ro=new ResizeObserver(draw);ro.observe(cv);return cv}
 const show=(n,quiet)=>{n=Math.max(0,Math.min(N,n));if(n===at)return;at=n;[...bars.children].forEach((b,i)=>b.className=i<n?'done':i===n?'on':'');count.textContent=n<N?`${n+1} of ${N}`:'';taleSeen.set(t.i,Math.min(N,n+1),N)
  if(!quiet)try{history.replaceState(history.state,'','#tale-'+t.i+(n?'-'+(n+1):''))}catch{}
  if(n===N){ro?.disconnect();const m=next.c!=null&&M.find(m=>m.i===next.c);vis.className='tvis tv-end';setKids(vis,m?h('img.tbg',{src:thumb(m),alt:''}):'',h('div.tend',h('p','That is the end of this one.'),taleCard(next,M)))
   setKids(txt,h('h2','Next: '+next.t),h('p',next.b),h('div.row',h('a.btn.sun',{href:'#tale-'+next.i},'Read it'),h('button.btn.glass',{type:'button',onclick:()=>show(0)},'Read this one again'),h('a.btn.glass',{href:'#stories'},'All stories')));return}
  const s=t.s[n],m=s.m!=null&&M.find(m=>m.i===s.m)
  if(m){vis.className='tvis tv-pic';setKids(vis,h('img.tbg',{src:thumb(m),alt:''}),h('button.tshot',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,[])},h('img',{src:'img/'+m.n+'.jpg',alt:m.t})),h('p.tnote',label(m),m.lim&&h('span',' '+m.lim)))}
  else if(s.g){vis.className='tvis tv-big';setKids(vis,h('div.tbig'+(s.g.length>1?'.steps':'')+(s.g.at(-1).length>18?'.long':''),s.g.map((x,i)=>h(i===s.g.length-1?'b':'span',x))))}
  else{vis.className='tvis tv-map';setKids(vis,mapOf(s))}
  const [kind,rest]=(s.o||'').split(/-(.*)/),more=s.o&&(kind==='person'&&P[+rest]?'Open '+P[+rest].n.split(' ')[0]+'’s page':TALEMORE[kind]||'More')
  setKids(txt,h('p.when',s.y),h('h2',s.h),h('p',s.x),(s.ids||s.o||s.u)&&h('div.tlinks',(s.ids||[]).filter(i=>!s.o||s.o!=='person-'+i).slice(0,3).map(i=>h('a.tchip',{href:'#person-'+i},face(P[i]),P[i].n)),s.o&&h('a.tgo',{href:'#'+s.o},more),s.u&&h('span.tsrc',ext('Source: '+s.u[0],s.u[1]))))
  // Have the next picture ready.
  const nx=t.s[n+1];if(nx?.m!=null){const i=new Image;i.src='img/'+M.find(m=>m.i===nx.m).n+'.jpg'}}
 const step=d=>show(at+d),key=e=>{if($('#photo').open)return;if(e.key==='ArrowRight'||e.key===' '&&!e.target.closest('a,button')){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='Escape')close()}
 // A tap on the left third goes back, anywhere else goes on. Links and buttons keep their own job. A sideways swipe does the same.
 let x0=null;const stage=h('div.tstage',{onclick:e=>{if(e.target.closest('a,button'))return;const r=e.currentTarget.getBoundingClientRect();step(e.clientX-r.left<r.width*.3?-1:1)},ontouchstart:e=>{x0=e.touches.length===1?e.touches[0].clientX:null},ontouchend:e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>50){e.preventDefault();step(d<0?1:-1)}}},vis,txt)
 const view=h('article.tale'+(t.q?'.somber':''),{style:`--f:var(--f${t.l>=0?t.l:4})`},bars,h('header.tlhead',h('a.tback',{href:'#stories','aria-label':'All picture stories',onclick:e=>{e.preventDefault();close()}},'×'),h('h1',t.t),count,sendIt(()=>({title:t.t,hash:'tale-'+t.i}),'btn.glass.tsend','Send')),stage,
  h('div.tnav',h('button',{type:'button','aria-label':'Previous card',onclick:()=>step(-1)},'‹'),h('button',{type:'button','aria-label':'Next card',onclick:()=>step(1)},'›')))
 return {full:1,view,leave:()=>{removeEventListener('keydown',key);ro?.disconnect();cancelAnimationFrame(q)},ready:()=>{addEventListener('keydown',key);show(a[2]?+a[2]-1:0,1)}}}

;
// year.js
// Pick a year: who was alive, how old they were, where the records put them, and what was going on around them.
// data/years.json holds [person, first year, last year, [[year, place], …]] for every ancestor with both years known or closely estimated.
const YEARS=[1500,2000],LAND={F:'Finland',D:'Denmark',N:'Norway',S:'Sweden',G:'Germany',U:'America'}
const YR={get:()=>{try{return +localStorage.getItem('year')||0}catch{return 0}},set:n=>{try{localStorage.setItem('year',n)}catch{}}}
// Everyone alive in year y, with the place the latest record puts them (or none).
function aliveIn(Y,y){const out=[];for(const [i,a,b,s] of Y.rows){if(y<a||y>b||!inV(i))continue;let j=null;for(const x of s)if(x[0]<=y)j=x[1];out.push([i,y-a,j])}return out}
// How many were alive in each year, for the small graph under the slider.
const aliveCurve=Y=>(Y.curve??={})[VIEW.k]??=(()=>{const c=new Array(YEARS[1]-YEARS[0]+1).fill(0);for(const [i,a,b] of Y.rows)if(inV(i))for(let y=Math.max(a,YEARS[0]);y<=Math.min(b,YEARS[1]);y++)c[y-YEARS[0]]++;return c})()
function yearGraph(Y,get){const cv=h('canvas.ygraph',{'aria-hidden':'true'}),c=aliveCurve(Y),top=Math.max(...c,1)
 const draw=()=>{const w=cv.clientWidth,hh=cv.clientHeight;if(!w)return;const d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=hh*d;const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);const n=Math.max(40,Math.floor(w/5)),bw=w/n,cur=(get()-YEARS[0])/(YEARS[1]-YEARS[0])*n
  for(let i=0;i<n;i++){const a=Math.floor(i/n*c.length),b=Math.max(a+1,Math.floor((i+1)/n*c.length)),v=Math.max(...c.slice(a,b))/top,bh=Math.max(2,v*(hh-2));x.fillStyle=Math.abs(i+.5-cur)<.75?'#ffd34e':i<cur?'#ffffff8c':'#ffffff3d';x.fillRect(i*bw+.5,hh-bh,Math.max(1,bw-1.5),bh)}}
 return {el:cv,draw}}
const yearDial=(n,set)=>{const num=h('output.agenum.yearnum',{'aria-live':'polite'},String(n)),put=k=>{n=Math.max(YEARS[0],Math.min(YEARS[1],k));num.textContent=n;set(n)},step=d=>{let t,w=380;const run=()=>{put(n+d);t=setTimeout(run,w);w=Math.max(45,w*.8)},end=()=>clearTimeout(t);return {onpointerdown:e=>{if(e.button)return;e.currentTarget.setPointerCapture?.(e.pointerId);run()},onpointerup:end,onpointercancel:end,onlostpointercapture:end,onclick:e=>{if(!e.detail)put(n+d)},onkeydown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();put(n+d)}},oncontextmenu:e=>e.preventDefault()}}
 return {el:h('div.agedial.yeardial',h('button',{type:'button','aria-label':'One year earlier',...step(-1)},'−'),num,h('button',{type:'button','aria-label':'One year later',...step(1)},'+')),put:k=>{n=k;num.textContent=k}}}
const yearSay=(Y,y,a)=>{const by={};for(const [, ,j] of a)if(j!=null)by[Y.land[j]]=(by[Y.land[j]]||0)+1;const lands=Object.entries(by).sort((p,q)=>q[1]-p[1]);return {by:lands,line:a.length?[h('b',a.length.toLocaleString()),a.length===1?' of your ancestors was alive in ':' of your ancestors were alive in ',String(y),'.']:[`Nobody in the tree has clear dates for ${y}.`]}}
routes.year=async raw=>{
 const [Y,G,W]=await Promise.all([load('years'),mapData(),load('world')]),start=/^\d{4}$/.test(raw||'')?Math.max(YEARS[0],Math.min(YEARS[1],+raw)):YR.get()||1740;let y=start,round=0,now=[],hit=[],q=0,tm=0
 const say=h('p.agesay',{role:'status'}),lands=h('div.ylands'),nordic=h('canvas.ymap',{'aria-label':'Map of the Nordic countries with a dot for each place where ancestors lived that year'}),usa=h('canvas.ymap.us',{'aria-label':'Map of the American Midwest with a dot for each place where ancestors lived that year'}),usbox=h('figure.yus',{hidden:true},usa,h('figcaption')),at=h('p.ywhere'),list=h('ol.acts.ypeople'),ev=h('div.yworld'),head=h('h2'),more=h('button.btn',{type:'button',onclick:()=>{round++;people()}},'Show others'),graph=yearGraph(Y,()=>y)
 const paint=(cv,us)=>{if(!cv.isConnected||!cv.clientWidth)return;const [w,hh,dpr]=setup(cv),c=cv.getContext('2d'),cam=hold(frame({},us?[[43.3,-98.2],[48.2,-91.5]]:[[54.6,4.4],[70.4,31.5]],w,hh,us?10:phone()?6:22),w,hh);base(c,cam,w,hh,dpr,draw);const at={};for(const [i, ,j] of now)if(j!=null&&(Y.land[j]==='U')===!!us)(at[j]??=[]).push(i)
  const dots=Object.entries(at).map(([j,ids])=>{const [px,py]=project(G.places[j].pt),n=[0,0,0,0,0];for(const i of ids)n[P[i].l>=0&&P[i].l<4?P[i].l:4]++;return [px*cam.k+cam.x,py*cam.k+cam.y,+j,ids,n.indexOf(Math.max(...n))]}).sort((a,b)=>b[3].length-a[3].length)
  for(const [px,py, ,ids,l] of dots){const r=3.5+Math.sqrt(ids.length)*2.6;c.beginPath();c.arc(px,py,r,0,7);c.fillStyle=LC[l]+'e6';c.fill();c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke()}
  if(!us){hit=hit.filter(d=>d[5]);for(const d of dots)hit.push([...d,0])}else{hit=hit.filter(d=>!d[5]);for(const d of dots)hit.push([...d,1])}
  words(c,cam,w,hh,dots.map(([px,py])=>[px-8,py-8,16,16]))}
 const draw=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;paint(nordic);if(!usbox.hidden)paint(usa,1);graph.draw()})}
 const pickDot=(e,us)=>{const r=e.currentTarget.getBoundingClientRect(),x=e.clientX-r.left,yy=e.clientY-r.top;let best=null,far=26;for(const d of hit){if(!!d[5]!==!!us)continue;const k=Math.hypot(d[0]-x,d[1]-yy);if(k<far){far=k;best=d}}if(!best)return;const ids=best[3].slice().sort((a,b)=>(P[a].g||99)-(P[b].g||99))
  setKids(at,h('a',{href:'#atlas-'+best[2]},h('b',G.places[best[2]].n.split(/[,·(]/)[0].trim())),ids.length===1?': ':`, ${ids.length} people: `,ids.slice(0,5).flatMap((i,n)=>[n?', ':'',h('a',{href:'#person-'+i},P[i].n)]),ids.length>5?` and ${ids.length-5} more.`:'.')}
 nordic.addEventListener('click',e=>pickDot(e));usa.addEventListener('click',e=>pickDot(e,1))
 const people=()=>{const pool=shuffled(now,y*13+round).sort((a,b)=>(P[b[0]].t?2:0)+(P[b[0]].p?3:0)-(P[a[0]].t?2:0)-(P[a[0]].p?3:0)),fam={},out=[];for(const x of pool){const l=P[x[0]].l;if((fam[l]||0)>=2&&out.length<pool.length)continue;fam[l]=(fam[l]||0)+1;out.push(x);if(out.length>=8)break}
  head.textContent=now.length?`Some of the people alive in ${y}`:'';setKids(list,...out.sort((a,b)=>b[1]-a[1]).map(([i,age,j])=>h('li',{style:color(P[i])},h('b.ay',age<1?'0':String(age)),h('p',h('a',{href:P[i].t?'#story-'+i:'#person-'+i},P[i].n),age<1?' was born about this year':age===1?' was one year old':` was ${age}`,j!=null?[', at ',G.places[j].n.split(/[,·(]/)[0].trim()]:'','.',h('small','Scott’s '+kin(P[i]).toLowerCase()+(P[i].t?'. Has a life story':''))))));more.hidden=now.length<=8}
 const world=()=>{const live=new Set(now.map(x=>x[2]!=null?Y.land[x[2]]:'')),fit=W.events.filter(e=>e.y<=y&&(e.to||e.y)>=y-12&&(e.r.includes('W')||[...e.r].some(r=>live.has(r)))).sort((a,b)=>(b.y<=y&&(b.to||b.y)>=y)-(a.y<=y&&(a.to||a.y)>=y)||b.k-a.k||b.y-a.y).slice(0,3)
  setKids(ev,...(fit.length?[h('h2','What was going on'),...fit.map(e=>h('article',h('b.ay',e.to&&e.to!==e.y?`${e.y} to ${e.to}`:String(e.y)),h('div',h('h3',e.t),h('p',e.b),h('p.small',ext('Source: '+e.s[0],e.s[1])))))]:[]))}
 const slide=h('input.agebar.yearbar',{type:'range',min:YEARS[0],max:YEARS[1],value:start,'aria-label':'Year',oninput:e=>set(+e.target.value,1)})
 const set=(k,from)=>{y=k;round=0;if(from)dial.put(k);else slide.value=k;slide.style.setProperty('--at',(k-YEARS[0])/(YEARS[1]-YEARS[0])*100+'%');YR.set(k);now=aliveIn(Y,k);const s=yearSay(Y,k,now);setKids(say,...s.line)
  setKids(lands,...s.by.map(([c,n])=>h('span',h('b',n),' in '+LAND[c])),(n=>n?h('span.soft2',`${n} with no place known that year`):'')(now.filter(x=>x[2]==null).length))
  const us=now.filter(x=>x[2]!=null&&Y.land[x[2]]==='U').length;usbox.hidden=!us;usbox.lastChild.textContent=us?`${us} in Minnesota and South Dakota`:'';at.textContent=now.length?'Touch a dot to see who lived there.':'';people();clearTimeout(tm);tm=setTimeout(()=>{world();try{history.replaceState(history.state,'','#year-'+k)}catch{}},260);draw()},dial=yearDial(start,k=>set(k))
 let ro;const top=(c=>c.indexOf(Math.max(...c))+YEARS[0])(aliveCurve(Y)),jumps=[[1627,'A foreign army takes Jutland',[0]],[1658,'The Swedes attack Halden',[1],1],[1697,'The great hunger',[2,3],1],[top,'Most of them alive at once',VIEW.lines,1],[1809,'Finland gets a new ruler',[2,3]],[1867,'The first leave for America',[1],1],[1881,'The Kobberøs leave for America',[0]],[1885,'The Heikkinens leave for America',[3]],[1887,'Olof Lake comes to America',[2]],[1900,VIEW.lines.some(l=>l>1)?'Farms in Minnesota':'Farms in South Dakota',VIEW.lines,1]].filter(x=>VIEW.all?x[3]:x[2].some(l=>VIEW.lines.includes(l))).sort((a,b)=>a[0]-b[0])
 return {leave:()=>{ro?.disconnect();cancelAnimationFrame(q);clearTimeout(tm)},ready:()=>{ro=new ResizeObserver(draw);ro.observe(nordic);set(start)},view:[
  h('section.agetop.yeartop',h('div.agectl',h('h1','Pick a year'),h('p.lede','Slide to any year and see who in the family was alive, how old they were and where they lived.'),dial.el,h('div.yslide',graph.el,slide),say,lands,h('div.chips.yjump',jumps.map(([k,t])=>h('button.chip',{type:'button',onclick:()=>set(k)},h('b',k),' '+t)))),h('div.ymaps',nordic,usbox,at)),
  h('section.band.ageband.yearband',h('div.ycols',h('div',h('div.split2',head,sendIt(()=>({title:`Our family in ${y}`,hash:'year-'+y}),'btn')),list,more),ev),
   h('p.soft.small.agenote','This counts ancestors whose first and last years are known or closely estimated. Living people are not shown. A dot is the place the latest record puts someone, so a person who moved without leaving a record stays at the old place.'))]}}
// The same idea in one band on the Stories page.
async function yearBox(){const Y=await load('years');let y=YR.get()||1740;const say=h('p.agesay'),go=h('a.btn.sun'),num=h('output.agenum.yearnum'),graph=yearGraph(Y,()=>y)
 const set=k=>{y=k;num.textContent=k;slide.style.setProperty('--at',(k-YEARS[0])/(YEARS[1]-YEARS[0])*100+'%');const a=aliveIn(Y,k),s=yearSay(Y,k,a);setKids(say,...s.line,s.by.length?' '+s.by.slice(0,3).map(([c,n])=>`${n} in ${LAND[c]}`).join(', ')+'.':'');go.href='#year-'+k;go.textContent=`See ${k} on the map`;graph.draw()},slide=h('input.agebar.yearbar',{type:'range',min:YEARS[0],max:YEARS[1],value:y,'aria-label':'Year',oninput:e=>set(+e.target.value)})
 const box=h('section.yearbox',h('div',h('h2','Pick a year'),h('p.lede','Who in the family was alive, and where they lived.')),num,h('div.yslide',graph.el,slide),say,go);set(y);new ResizeObserver(()=>graph.draw()).observe(graph.el);return box}

;
// birthdays.js
// Shared birthdays: who in the family was born on the same day of the year. Read live from the people's own records (d0.json …),
// so a new birth date shows up as soon as the data is synced. Baptism days are left out, because a baptism is not a birthday.
const BM=['January','February','March','April','May','June','July','August','September','October','November','December'],BDAYS=[31,29,31,30,31,30,31,31,30,31,30,31]
// "6 Apr 1895, Hamlin Co., SD" gives [4, 6, 1895, sure?]. Only a date that opens the birth line and has a day, a month and a year counts.
const birthOf=t=>{const m=/^(\d{1,2}) ([A-Z][a-z]{2})[a-z]*\.? (\d{4})(?!\d)(.*)$/s.exec(t||''),k=m?BM.findIndex(x=>x.startsWith(m[2])):-1;return k<0||+m[1]<1||+m[1]>BDAYS[k]?null:[k+1,+m[1],+m[3],!/probable|candidate|alternat|disput|conflict|another book|\bor \d|book gives|books? give|under review/i.test(m[4])]}
// Nobody is listed who was born in the last 110 years and has no death on record.
const maybeLiving=(i,y)=>P[i].e==null&&new Date().getFullYear()-y<110
let bdays=null,bview=null
const birthdays=()=>bdays??=Promise.all([...Array(Math.ceil(P.length/200)).keys()].map(n=>load('d'+n))).then(F=>{const all=[];for(const f of F)for(const d of f){if(P[d.i].x)continue;const b=birthOf(d.born);if(b&&!maybeLiving(d.i,b[2]))all.push({i:d.i,m:b[0],d:b[1],y:b[2],ok:b[3]})}
 const on=new Map;for(const x of all){const k=x.m+'-'+x.d;on.has(k)?on.get(k).push(x):on.set(k,[x])}for(const a of on.values())a.sort((p,q)=>p.y-q.y)
 return {all,on,of:new Map(all.map(x=>[x.i,x]))}}).catch(e=>{bdays=null;throw e})
const dayName=(m,d)=>d+' '+BM[m-1]
// The same, for the chosen tree only.
const viewDays=async()=>{const B=await birthdays();if(VIEW.all)return B;if(bview?.v===VIEW)return bview;const all=B.all.filter(x=>inV(x.i)),on=new Map;for(const [k,a] of B.on){const b=a.filter(x=>inV(x.i));if(b.length)on.set(k,b)}return bview={v:VIEW,all,on,of:B.of}}
// Two records that may be one man (the record says to keep them apart for now), so they are not called a coincidence.
const MAYBE_ONE=new Set(['563-588'])
const sibs=(a,b)=>P[a].u.some(([x,g])=>g!==3&&P[b].u.some(([y,k])=>k!==3&&x===y))
const bornLine=(x,me)=>[`born ${x.y}`,me&&x.y===me.y?(sibs(x.i,me.i)?'the same day, a twin':'the very same day'):'',!x.ok&&'date not certain'].filter(Boolean).join(', ')
const bdayRow=(x,me)=>{const p=P[x.i];return h('a.pl',{href:'#person-'+x.i},face(p),h('span',h('b',p.n,vmark(x.i)),h('small',bornLine(x,me)),h('small',about(p))))}
// On a profile: filled in when it comes near the screen, because it reads every person's record.
function sharedBirthday(i,born){const b=birthOf(born);if(!b||P[i].x||maybeLiving(i,b[2]))return '';const box=h('div.bdaybox'),io=new IntersectionObserver(async es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect()
  try{const B=await viewDays(),me=B.of.get(i),a=(B.on.get(b[0]+'-'+b[1])||[]).filter(x=>x.i!==i),near=x=>(x.y===b[2]?-100:0)+(P[x.i].g??40);setKids(box,h('h3','Shares a birthday'),a.length?[h('p.small.soft',`${firstName(i)} was born on ${dayName(b[0],b[1])}. So ${a.length===1?'was':'were'}:`),plist(a.slice().sort((p,q)=>near(p)-near(q)).slice(0,5).map(x=>bdayRow(x,me)))]:h('p.small.soft',`Nobody else in the ${VIEW.all?'family':'chosen tree'} has ${dayName(b[0],b[1])} on record as a birthday.`),h('p',h('a.btn',{href:`#birthdays-${b[0]}-${b[1]}`},a.length>5?`All ${a.length+1} born on ${dayName(b[0],b[1])}`:'Find another birthday')))}catch{box.remove()}},{rootMargin:'400px'});requestAnimationFrame(()=>io.observe(box));box.append(h('h3','Shares a birthday'),h('p.small.soft','Looking…'));return box}
routes.birthdays=async raw=>{
 const B=await viewDays(),now=new Date,q=/^(\d{1,2})-(\d{1,2})$/.exec(raw||'');let m=q?+q[1]:now.getMonth()+1,d=q?+q[2]:now.getDate();if(m<1||m>12)m=1;d=Math.max(1,Math.min(BDAYS[m-1],d))
 const at=(m,d)=>B.on.get(m+'-'+d)||[],big=h('p.bdate'),say=h('p.lede',{role:'status'}),list=h('div.bwho'),grid=h('div.bgrid',{role:'group'}),months=h('div.chips.bmonths',{role:'group','aria-label':'Month'})
 const step=n=>{d+=n;if(d<1){m=m===1?12:m-1;d=BDAYS[m-1]}else if(d>BDAYS[m-1]){m=m===12?1:m+1;d=1}draw()}
 const draw=()=>{const a=at(m,d),today=m===now.getMonth()+1&&d===now.getDate();setKids(big,h('span',BM[m-1]),h('b',String(d)))
  say.textContent=(a.length?`${a.length===1?'One person':a.length+' people'} in the family ${a.length===1?'was':'were'} born on ${dayName(m,d)}`:`Nobody in the family has ${dayName(m,d)} on record as a birthday`)+(today?', which is today.':'.')
  setKids(list,a.length?plist(a.map(x=>bdayRow(x))):'')
  setKids(months,BM.map((t,n)=>h('button.chip',{type:'button','aria-pressed':String(n+1===m),'aria-label':t,onclick:()=>{m=n+1;d=Math.min(d,BDAYS[n]);draw()}},t.slice(0,3))))
  grid.setAttribute('aria-label','Days of '+BM[m-1]);setKids(grid,[...Array(BDAYS[m-1]).keys()].map(n=>{const w=at(m,n+1);return h('button',{type:'button',class:(n+1===d?'on':'')+(w.length?'':' none'),'aria-label':`${dayName(m,n+1)}, ${w.length} ${w.length===1?'person':'people'}`,'aria-pressed':String(n+1===d),onclick:()=>{d=n+1;draw();if(phone())big.parentNode.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'})}},h('b',String(n+1)),h('span.bdots',w.slice(0,6).map(x=>h('i',{style:color(P[x.i])}))))}))
  try{history.replaceState(history.state,'',`#birthdays-${m}-${d}`)}catch{}}
 draw()
 // The same day of the same year: twins, and pairs who were not brother and sister.
 const byDate=new Map;for(const x of B.all){if(!x.ok)continue;const k=[x.y,x.m,x.d].join('-');byDate.has(k)?byDate.get(k).push(x):byDate.set(k,[x])}
 const pairs=[...byDate.values()].filter(a=>a.length>1&&!MAYBE_ONE.has(a.map(x=>x.i).sort((p,q)=>p-q).join('-'))).sort((a,b)=>b[0].y-a[0].y),twins=pairs.filter(a=>sibs(a[0].i,a[1].i)),luck=pairs.filter(a=>!sibs(a[0].i,a[1].i))
 const pair=a=>h('article.bpair',h('p.bwhen',`${dayName(a[0].m,a[0].d)} ${a[0].y}`),plist(a.map(x=>{const p=P[x.i];return h('a.pl',{href:'#person-'+x.i},face(p),h('span',h('b',p.n),h('small',[p.h,about(p)].filter(Boolean).join(', '))))})))
 const top=[...B.on.entries()].filter(([,a])=>a.length>=(VIEW.all?5:2)).sort((a,b)=>b[1].length-a[1].length||a[1][0].m-b[1][0].m||a[1][0].d-b[1][0].d).slice(0,12),free=366-B.on.size
 const go=(a,b)=>{m=a;d=b;draw();view[0].scrollIntoView({behavior:calm.matches?'auto':'smooth'})}
 const view=[h('section.band.bpage',h('h1','Birthdays'),h('p.lede',`Pick any day, like your own birthday, and see who in the family was born on it. ${B.all.length} people have a full birth date on record.`),
   h('div.bcols',h('div',months,grid),h('div.bday',h('div.bhead',h('button.btn',{type:'button','aria-label':'The day before',onclick:()=>step(-1)},'‹'),big,h('button.btn',{type:'button','aria-label':'The day after',onclick:()=>step(1)},'›')),say,list))),
  h('section.band.wash',h('h2','The busiest birthdays'),h('p.soft',{style:'margin:8px 0 14px;max-width:70ch'},`${free} days of the year have nobody at all.`),h('div.chips',top.map(([,a])=>h('button.chip',{type:'button',onclick:()=>go(a[0].m,a[0].d)},dayName(a[0].m,a[0].d),h('small',a.length+' people'))))),
  luck.length?h('section.band',h('h2','Born on the very same day'),h('p.soft',{style:'margin:8px 0 4px;max-width:70ch'},'Same day, same year, and not brother and sister.'),h('div.bpairs',luck.map(pair))):'',
  twins.length?h('section.band.wash',h('h2','Brothers and sisters with the same birth date'),h('p.soft',{style:'margin:8px 0 4px;max-width:70ch'},'Most of these were twins. The ',h('a',{href:'#learn-twins'},'twins page'),' says what the records show.'),h('div.bpairs',twins.map(pair))):'',
  h('section.band',h('p.soft.small',{style:'max-width:75ch'},'Dates are as the records write them. Many older church books give only the day of baptism, and those people are left out here. Denmark and Norway changed calendars in 1700 and Sweden and Finland in 1753, so a day before then falls about ten days later on today’s calendar.'))]
 return {view}}

;
// cases.js
// Old records as cards that turn over, and the wheel that shows which ancestors rest on one link.
function recDeck(deck,R){const LANG={Norway:'no',Denmark:'da',Finland:'sv'}
 return h('div.rdeck',deck.map(([i,t])=>{const r=R[i],b=h('button.rflip',{type:'button','aria-pressed':'false',style:`--c:var(--l${r.l>=0&&r.l<4?r.l:4})`,onclick:e=>{const on=b.classList.toggle('over');b.setAttribute('aria-pressed',on)}},
   h('span.rfront',h('small',`${r.k}, ${r.yt||'undated'}`),h('b',t),h('span.rq',(x=>x[0].toUpperCase()+x.slice(1))(r.x)),h('i','Turn over for the words as written')),
   h('span.rback',h('small',`In ${r.a==='Finland'?'Swedish, the language of Finnish church and tax books':r.a==='Denmark'?'Danish':r.a==='Norway'?'Danish, as written in Norway then':'the original'}`),h('span.ro',{lang:LANG[r.a]||'en'},plain(r.o)),h('i',r.t)));return h('div.rcard',b,h('p.small',h('a',{href:'#record-'+r.i},'Open this record'),r.ids.slice(0,2).map(p=>[' · ',h('a',{href:'#person-'+p},P[p].n)])))}))}
// Pull a thread: every working ancestor as a dot on a wheel, hung from the child below. Choose a link and the ones who rest on it alone drop away.
function threadData(){
 const kid={},up={};for(const p of P)if(p.b!=null&&p.b<2&&p.g>0&&p.i!==VIEW.root&&VIEW.A.has(p.i)){const c=down[p.i].filter(([k,g])=>g<2&&VIEW.A.has(k)&&P[k].b!=null&&P[k].b<2&&P[k].g!=null).sort((a,b)=>P[a[0]].g-P[b[0]].g)[0];if(c){kid[p.i]=c[0];(up[c[0]]??=[]).push(p.i)}}
 const pos={},depth={[VIEW.root]:0};let leaves=0,deep=0;const order=[],walk=i=>{order.push(i);const a=(up[i]||[]).sort((x,y)=>(P[x].l-P[y].l)||(P[x].w==='f')-(P[y].w==='f'));for(const x of a){depth[x]=depth[i]+1;deep=Math.max(deep,depth[x]);walk(x)}pos[i]=a.length?(pos[a[0]]+pos[a.at(-1)])/2:leaves++};walk(VIEW.root)
 const reach=skip=>{const s=new Set([VIEW.root]);for(const c of s)for(const [p,g] of P[c].u)if(g<2&&c+'-'+p!==skip)s.add(p);return s},all=reach()
 return {kid,pos,depth,deep,leaves,order,all,lost:skip=>{const s=reach(skip);return new Set([...all].filter(i=>!s.has(i)))},firm:()=>{const s=new Set([VIEW.root]);for(const c of s)for(const [p,g] of P[c].u)if(g<1)s.add(p);return new Set([...all].filter(i=>!s.has(i)))}}}
function threadWheel(T,cv,get){const TONE=['#7fb4f0','#f28e80','#58c9b6','#f0c04f','#c9d6d8'];let pts={},raf=0,t0=0
 const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;const w=cv.clientWidth;if(!w)return;const d=Math.min(3,devicePixelRatio||1);if(cv.width!==Math.round(w*d))cv.width=cv.height=Math.round(w*d);const c=cv.getContext('2d'),{lost,link}=get(),R=w/2-10,f=calm.matches?1:Math.min(1,(performance.now()-t0)/650),e=1-Math.pow(1-f,3)
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,w);pts={};for(const i of T.order){const a=T.pos[i]/T.leaves*Math.PI*2-Math.PI/2,r=R*Math.pow(T.depth[i]/T.deep,.82)+(lost.has(i)?e*7:0);pts[i]=[w/2+Math.cos(a)*r,w/2+Math.sin(a)*r]}
  c.lineWidth=w<500?.6:.9;for(const i of T.order){const k=T.kid[i];if(k==null)continue;const gone=lost.has(i),g=(P[i].u&&P[k].u.find(x=>x[0]===i)||[0,0])[1];c.globalAlpha=gone?.5-.32*e:g?.5:.34;c.strokeStyle=gone?'#9fb2b8':g?'#ffd34e':TONE[P[i].l>=0&&P[i].l<4?P[i].l:4];c.setLineDash(g?[3,3]:[]);c.beginPath();c.moveTo(...pts[k]);c.lineTo(...pts[i]);c.stroke()}
  c.setLineDash([]);const s=w<500?1.7:2.4;for(const i of T.order){const gone=lost.has(i);c.globalAlpha=gone?1-.72*e:1;c.fillStyle=i===VIEW.root?'#fff':gone?'#9fb2b8':TONE[P[i].l>=0&&P[i].l<4?P[i].l:4];c.beginPath();c.arc(pts[i][0],pts[i][1],i===VIEW.root?5:s,0,7);c.fill()}
  c.globalAlpha=1;if(link){const [k,i]=link;if(pts[k]&&pts[i]){c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(...pts[k]);c.lineTo(...pts[i]);c.stroke();for(const q of [k,i]){c.beginPath();c.arc(pts[q][0],pts[q][1],q===i?7:5,0,7);c.strokeStyle='#fff';c.lineWidth=2;c.stroke()}}}
  if(f<1)draw()})}
 return {draw,go:()=>{t0=performance.now();draw()},near:(x,y)=>{let best=null,far=22;for(const i of T.order){if(i===VIEW.root)continue;const k=Math.hypot(pts[i][0]-x,pts[i][1]-y);if(k<far){far=k;best=i}}return best}}}
routes.thread=async arg=>{
 const O=(await standing()).open.filter(o=>o.w&&P[o.p].b<2&&VIEW.A.has(o.c)&&VIEW.A.has(o.p)).sort((a,b)=>b.w-a.w||P[a.c].g-P[b.c].g),T=threadData(),cv=h('canvas.wheel',{role:'img'}),panel=h('div.wpanel',{'aria-live':'polite'}),m=String(arg||'').match(/^(\d+)-(\d+)$/);let link=m&&T.all.has(+m[2])?[+m[1],+m[2]]:O.length?[O[0].c,O[0].p]:null,lost=new Set,all=0
 const W=threadWheel(T,cv,()=>({lost,link:all?null:link})),total=T.all.size-1
 const show=()=>{all=0;const [c,p]=link,g=(P[c].u.find(x=>x[0]===p)||[0,0])[1],at=O.findIndex(o=>o.c===c&&o.p===p),o=O[at];lost=T.lost(c+'-'+p);const n=lost.size
  cv.setAttribute('aria-label',`${n} of ${total} ancestors rest on the link between ${P[c].n} and ${P[p].n}`)
  setKids(panel,h('p.when',g?'A link that is still open':'A link the records name',rate(g,1)),h('h2',h('a',{href:'#person-'+p},P[p].n),h('span',' as the parent of '),h('a',{href:'#person-'+c},P[c].n)),
   h('p.wnum',h('b',n.toLocaleString()),n===1?(g?' ancestor would leave the tree if this link were wrong.':' ancestor stands on this link.'):g?' ancestors would leave the tree if this link were wrong.':' ancestors stand on this link.'),
   n>1&&h('p.soft',g?`${P[p].n.split(' ')[0]} and everyone found behind ${P[p].w==='f'?'her':P[p].w==='m'?'him':'them'}. They are the gray dots.`:'Records name it, so they stay. The gray dots show how much hangs here.'),
   o?.n&&h('div.cleft',h('h3','What would settle it'),h('p',step(o.n))),
   h('div.row',h('button.btn.sun',{type:'button',onclick:()=>{const k=O[(at+1)%O.length];link=[k.c,k.p];show()}},at<0?'Go to the weakest links':'Next open link'),at>0&&h('button.btn.glass',{type:'button',onclick:()=>{const k=O[at-1];link=[k.c,k.p];show()}},'Previous'),h('button.btn.glass',{type:'button',onclick:none},'Remove every Probable link')),at>=0&&h('p.soft.small',`${at+1} of ${O.length} open links that someone else depends on, heaviest first.`))
  try{history.replaceState(history.state,'','#thread-'+c+'-'+p)}catch{};W.go()}
 const none=()=>{all=1;lost=T.firm();const n=lost.size;cv.setAttribute('aria-label',`${n} of ${total} ancestors rest on at least one Probable link`)
  setKids(panel,h('p.when','Every Probable link at once'),h('h2',`${(total-n).toLocaleString()} of ${total.toLocaleString()} ancestors stay`),h('p.wnum',h('b',n.toLocaleString()),' rest on at least one link that no record settles yet.'),h('p.soft',`The colored dots are held up by records all the way down to ${firstName(VIEW.root)}. Each Probable link that is proven turns gray dots back to color.`),h('div.row',h('button.btn.sun',{type:'button',onclick:show},'Back to one link'),h('a.btn.glass',{href:'#progress'},'See the progress')));W.go()}
 cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),i=W.near(e.clientX-r.left,e.clientY-r.top);if(i==null)return;link=[T.kid[i],i];show()})
 let ro;return {leave:()=>ro?.disconnect(),ready:()=>{ro=new ResizeObserver(W.draw);ro.observe(cv);link?show():none()},view:h('section.wtop',h('div.whead',h('h1','Test a link'),h('p.lede',`Each dot is one of ${total.toLocaleString()} ancestors, hung from the child below. ${firstName(VIEW.root)} is the white dot in the middle. Touch any dot to see who rests on that one link.`),panel,h('p.wkey',VIEW.lines.map(i=>[LINE[i],i]).map(([n,i])=>h('span',h('i.dot',{style:`--c:${['#7fb4f0','#f28e80','#58c9b6','#f0c04f'][i]}`}),n)),h('span',h('i.dash'),'Probable link'))),h('div.wbox',cv))}}

;
// news.js
// On this day, for the top of Home, and What's new.
const FULL=['January','February','March','April','May','June','July','August','September','October','November','December']
// One sentence for a dated event. The parts come from almanac() in chronicle.mjs.
const dayLine=([,,y,k,i,o])=>{const p=P[i],w=o.w!=null&&P[o.w];return k==='Married'?[h('a',{href:'#person-'+i},p.n),w?[' married ',h('a',{href:'#person-'+o.w},w.n)]:' married','.']:[h('a',{href:'#person-'+i},p.n),{Born:' was born',Baptized:' was baptized',Buried:' was buried',Died:' died'}[k],o.p?' in '+o.p.replace(/^At home, /i,''):'',o.a!=null?`, ${o.a<1?'less than a year old':'aged '+o.a}`:'','.']}
async function today(){
 const [D0,R,T]=await Promise.all([load('days'),load('records'),load('told')]),D=D0.filter(x=>inV(x[4])),has=new Set(T.map(x=>x.i)),box=h('div.leaf'),now=new Date;let off=0
 const good=x=>(has.has(x[4])?4:0)+(x[5].r!=null?3:0)+(x[3]==='Married'?3:0)+(P[x[4]].p?3:0)+(x[5].p?1:0)+(x[5].a!=null?1:0)-(x[5].q?3:0)-(P[x[4]].g||20)/8-(x[3]==='Buried'?2:0)
 const of=n=>{const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+n),a=D.filter(x=>x[0]===d.getMonth()+1&&x[1]===d.getDate()),m=new Map;for(const x of a.sort((p,q)=>good(q)-good(p)))if(!m.has(x[4]))m.set(x[4],x);return [d,[...m.values()]]}
 const step=n=>{do off+=n;while(!of(off)[1].length&&Math.abs(off)<400);draw(1)}
 const draw=moved=>{let [d,a]=of(off);if(!a.length&&!moved){step(1);return}const x=a[0],ago=now.getFullYear()-x[2],r=x[5].r!=null&&R[x[5].r],rest=a.slice(1,4),near=off===0
  box.replaceChildren(h('div.leafhead',h('p.leafday',h('span',FULL[d.getMonth()]),h('b',d.getDate())),h('div.row',h('button.btn.glass',{type:'button','aria-label':'The day before',onclick:()=>step(-1)},'‹'),!near&&h('button.btn.glass',{type:'button',onclick:()=>{off=0;draw(1)}},'Today'),h('button.btn.glass',{type:'button','aria-label':'The day after',onclick:()=>step(1)},'›'))),
   h('div.leafbody',h('p.leafago',near?`${ago} years ago today`:`${ago} years ago, ${x[2]}`),h('h2',dayLine(x)),h('p.leafkin',[near&&`The year was ${x[2]}.`,P[x[4]].b>0?`Probably Scott’s ${kin(P[x[4]]).toLowerCase()}.`:`Scott’s ${kin(P[x[4]]).toLowerCase()}.`].filter(Boolean).join(' ')),
    r&&h('a.leafq',{href:'#record-'+r.i+'-'+x[4]},h('span',r.x),h('small','From the '+r.k.toLowerCase()+' record, in English')),
    h('div.row',has.has(x[4])?h('a.btn.sun',{href:'#story-'+x[4]},'Read the life story'):h('a.btn.sun',{href:'#person-'+x[4]},'See the profile'),h('a.btn.glass',{href:'#tree-'+x[4]},'In the tree'),h('a.btn.glass',{href:'#today-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},'The whole day'))),
   rest.length?h('ul.leafmore',{'aria-label':'Also on this day'},rest.map(q=>h('li',h('b',q[2]),h('span',dayLine(q)))),a.length>4&&h('li',h('b'),h('span.soft2',`And ${a.length-4} more.`))):'')}
 draw();return box}
const newsDay=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})
const newsLink=x=>x.h?'#'+x.h:x.ids?.length?'#person-'+x.ids[0]:x.f!=null?'#learn-facts':'#progress'
// The date of the newest thing this browser has seen, so new items can be marked. Kept only on the reader's own device.
const seen={get:()=>{try{return +localStorage.getItem('newsseen')||0}catch{return 0}},set:n=>{try{localStorage.setItem('newsseen',n)}catch{}}},newsCount=N=>N.reduce((n,d)=>n+d.items.length,0)
// News for the family. Items written as notes between research tools stay out until they are reworded, and so does any sentence about DNA matches.
const TOOLNEWS=/^Pass \d|\bWired\b|#\d{3}|\bGen \d|\bbrick.wall|promoted\b|master files/
const loadNews=async()=>(await load('news')).map(d=>({...d,items:d.items.filter(x=>!TOOLNEWS.test(x.t+' '+x.b)).map(x=>/\bDNA\b/.test(x.b)?{...x,b:x.b.split(/(?<=[.!?]) /).filter(s=>!/\bDNA\b/.test(s)).join(' ')}:x)})).filter(d=>d.items.length)
async function newsBox(){const N=await loadNews(),all=N.flatMap(d=>d.items.map(x=>({...x,d:d.d}))).filter(x=>VIEW.all||anyV(x.ids)),old=seen.get(),fresh=old&&VIEW.all?Math.max(0,newsCount(N)-old):0
 return h('div.newsbox',h('div.split2',h('h2','What’s new'),fresh>0&&h('span.num',{title:fresh+' since your last visit'},fresh)),h('ul',all.slice(0,3).map(x=>h('li',h('a',{href:newsLink(x)},h('b',x.t),h('span',x.b.length>118?x.b.slice(0,x.b.lastIndexOf(' ',112)).replace(/[,.;:]$/,'')+'…':x.b))))),h('a.btn',{href:'#new'},'All recent finds'))}
routes.new=async()=>{
 const [N0,M]=await Promise.all([loadNews(),load('media')]),N=N0.map(d=>({...d,items:d.items.filter(x=>VIEW.all||anyV(x.ids))})).filter(d=>d.items.length),old=seen.get(),total=newsCount(N0);let left=old?Math.max(0,total-old):0;seen.set(total)
 // The first twenty finds, then more on request. A day is never cut in two.
 const pages=(days,draw)=>{let k=0;const box=h('div'),more=h('p',{style:'margin-top:26px'},h('button.btn',{type:'button',onclick:()=>add()},'Show more')),add=()=>{let n=0;while(k<days.length&&n<20){n+=days[k].items.length;box.append(draw(days[k++]))}more.hidden=k>=days.length};add();return [box,more]}
 return {view:h('section.band.news',h('h1','What’s new'),h('p.lede','Recent finds in the family record, newest first.'),pages(N,d=>h('section.nday',h('h2',newsDay(d.d)),h('div',
  d.items.map(x=>{const m=x.m!=null&&M.find(q=>q.i===x.m),mark=left-->0;return !VIEW.all&&!anyV(x.ids)?'':h('article.nitem',h('div',h('h3',h('a',{href:newsLink(x)},x.t),mark&&h('span.r.r0','New')),h('p',x.b),(x.ids||[]).length?h('div.foot',x.ids.slice(0,4).map(i=>h('a.who1',{href:'#person-'+i,style:color(P[i])},P[i].n))):''),m?h('button.npic',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,[])},h('img',{src:thumb(m),alt:m.t,loading:'lazy'})):'')}),
  VIEW.all&&(d.n||d.add)?h('div.ncount',d.n&&h('p',h('b',d.n.toLocaleString()),d.n===1?' parent confirmed by records or published research.':' parents confirmed by records or published research.'),d.add&&h('p',h('b',d.add),' people added to the tree.'),(d.links||[]).length?h('details',h('summary',d.links.length<d.n?`The ${d.links.length} closest to Scott`:'Who they are'),h('div',h('ul.brief',d.links.map(([c,p])=>h('li',h('a',{href:'#person-'+p},P[p].n),h('span.soft',', parent of '),h('a',{href:'#person-'+c},P[c].n)))))):''):''))))}}

;
// find.js
// One search box for everything: people, life stories, places, records, facts, family stories, events, journeys, pictures and pages.
{const PAGES=[['Family tree','tree','ancestors chart pedigree'],['Ancestor fan','fan','circle chart'],['Lifetimes','lives','chart bars alive years'],['Depth','depth','how far back generations oldest line'],['All people','people','names list everyone people'],['Map','atlas','places satellite farms'],['Who lived where','where','counts table places country county parish farm born died location'],['Follow one line','follow','map ancestor homes generation line places migration'],['Stayed longest','longest','deepest roots parish oldest place years'],['Shaded parishes','parishes','map borders parish counts colored heat'],['Neighbors','near','who lived together same time village knew each other'],['Distance moved','moved','distance miles moved away home'],['Plan a visit','visit','travel trip directions drive churches still standing'],['Tour of the home villages','tour','villages parishes school history'],['Picture stories','stories','stories tap through pictures'],['Pick a year','year','who was alive slider year map'],['The four families','families','history madsen tarum lake hepola'],['Life stories','told','biography lives'],['Timeline','timeline','dates events years'],['At your age','age','how old lifespan'],['Birthdays','birthdays','birthday birth date born same day shared'],['Photos and records','album','pictures photographs farms coat of arms'],['Family facts','learn','learn education findings questions'],['Causes of death','learn-causes','died illness disease'],['Twins','learn-twins','twin'],['Names','names','popular common first name names meaning english version spelling'],['Forest Finn clans','learn-clans','clan finnskogen kinship savolainen soikkainen tribe'],['Vikings','learn-viking','viking norse'],['Test a link','thread','wheel link depends rests'],['More','more','everything else'],['Research progress','progress','probable lead conflict links to settle'],['Research journal','journal','decisions notes'],['What’s new','new','recent finds latest'],['Records','records','church books census court'],['Notable people','notables','famous royal']]
const KIND=[['people','People'],['told','Life stories'],['places','Places'],['records','Records'],['facts','Short facts'],['stories','Family stories'],['events','Events and journeys'],['photos','Pictures'],['pages','Pages']]
let index=null,making=null
const build=()=>making??=Promise.all(['told','places','records','facts','lines','times','media','tour','notables','tales'].map(n=>load(n))).then(([T,A,R,F,L,E,M,V,N,D])=>{
 const strip=t=>t.replace(/\[\[\d+\|(.*?)\]\]|\{\{\d+\|(.*?)\}\}/g,(m,a,b)=>a||b),row=(k,t,s,u,x,o)=>({k,t,s,u,...o,key:norm(t+' '+s+' '+(x||'')),head:norm(t),...o})
 index=[...T.map(x=>row('told',P[x.i].n,x.ch.map(c=>c.t).slice(1,4).join(', '),'story-'+x.i,x.ch.map(c=>c.t+' '+strip(c.p.join(' '))).join(' ')+' '+(x.w||''),{i:x.i,ids:[x.i]})),
  ...A.places.map(p=>row('places',p.n,p.who.length+(p.who.length===1?' record here':' records here'),'atlas-'+p.i,p.about.map(a=>a[1]).join(' '),{w:p.who.length,ids:p.who.map(x=>x[0]).filter(i=>i!=null)})),
  ...R.map(r=>row('records',`${r.k}${r.yt?', '+r.yt:''}`,r.x||plain(r.o),'record-'+r.i,[r.t,r.o,...r.ids.map(i=>P[i].n)].join(' '),{ids:r.ids})),
  ...F.map(f=>row('facts',f.t,f.b,f.who?.length?'person-'+f.who[0]:'learn-facts',(f.who||[]).map(i=>P[i].n).join(' '),f.who?.length&&{ids:f.who})),
  ...L.flatMap(l=>l.sections.map(s=>row('stories',s.h,`${l.name} family, ${s.years}. ${strip(s.p[0])}`,'line-'+l.slug,strip(s.p.join(' '))))),
  ...V.stops.map(s=>row('stories',s.name+', a tour stop',s.lede,'tour-'+s.id,s.sections.map(x=>x.h+' '+x.p.map(q=>q[0]).join(' ')).join(' '))),
  ...N.map(n=>row('stories',P[n.i].n+(n.t?', '+n.t:''),n.b,'notables','notable famous',{ids:[n.i]})),
  ...D.tales.map(t=>row('stories',t.t+', a picture story',t.b,'tale-'+t.i,t.s.map(s=>s.h+' '+s.x).join(' '))),
  ...E.filter(t=>t.pic==null).map(t=>row('events',t.t,`${t.d||t.y}. ${t.b||''}`,t.trip!=null?'trip-'+t.trip:t.ids[0]!=null?'person-'+t.ids[0]:'timeline',t.ids.map(i=>P[i].n).join(' ')+' '+t.y,{ids:t.ids})),
  ...M.map(m=>row('photos',label(m),m.lim||m.by||'','',m.t+' '+(m.c||'')+' '+m.ids.map(i=>P[i]?.n).join(' '),{m,ids:m.ids})),
  ...PAGES.map(([t,u,x])=>row('pages',t,'',u,x))]
 // Work and cause of death sit on the profiles, so "smith" or "drowned" finds the person.
 return load('find').then(W=>{for(const [i,w] of W)P[i].more=norm(w),P[i].moreText=w}).catch(()=>{}).then(()=>index)})
const terms=q=>norm(q).split(/\s+/).filter(Boolean)
// People first by name; then by work, cause of death or the like.
const people=(q,n)=>{const a=search(q,n),w=terms(q);if(q.trim().length<3||(a.length>=n&&!a.near))return a;const has=new Set(a.near?[]:a.map(p=>p.i)),b=P.filter(p=>p.more&&inV(p.i)&&!has.has(p.i)&&w.every(x=>p.key.includes(x)||p.more.includes(x))).sort((x,y)=>(x.g??99)-(y.g??99));if(!b.length)return a;const all=[...(a.near?[]:a),...b].slice(0,n);all.by=new Set(b.map(p=>p.i));return all}
const others=q=>{const w=terms(q);if(!index||q.trim().length<2||!w.length)return{};const out={};for(const r of index)if((!r.ids||anyV(r.ids))&&w.every(x=>r.key.includes(x))){r.rank=w.every(x=>r.head.includes(x))?0:w.every(x=>norm(r.s).includes(x))?1:2;(out[r.k]??=[]).push(r)}for(const k in out)out[k].sort((a,b)=>a.rank-b.rank||(b.w||0)-(a.w||0));return out}
// Mark the words that matched.
const mark=(t,w)=>{const s=String(t),n=norm(s);if(n.length!==s.length||!w.length)return [s];const hit=[];for(const x of w)for(let i=n.indexOf(x);i>=0&&hit.length<20;i=n.indexOf(x,i+x.length))hit.push([i,i+x.length]);hit.sort((a,b)=>a[0]-b[0]);const out=[];let at=0;for(const [a,b] of hit){if(a<at)continue;out.push(s.slice(at,a),h('mark',s.slice(a,b)));at=b}out.push(s.slice(at));return out}
// The part of a long text around the first match.
const near=(t,w,n)=>{if(t.length<=n)return t;const k=norm(t),i=k.length===t.length?Math.min(...w.map(x=>k.indexOf(x)).filter(i=>i>=0),1e9):0,a=i>n*.7&&i<1e9?t.indexOf(' ',Math.max(0,i-n*.35))+1:0,b=t.length>a+n?t.lastIndexOf(' ',a+n):t.length;return (a?'…':'')+t.slice(a,b)+(b<t.length?'…':'')}
const personRow=(p,w,o,by)=>h('a',{href:'#person-'+p.i,...o},face(p),h('span',mark(p.n,w),h('small',vmark(p.i),by?.has(p.i)?mark(near(p.moreText,w,90),w):[dates(p),about(p)].filter(Boolean).join(', '))))
const rowOf=(r,w,o,n=90)=>{const kid=[r.k==='told'?face(P[r.i]):r.k==='photos'?h('img.fpic',{src:thumb(r.m),alt:''}):'',h('span',mark(r.t,w),r.s&&h('small',mark(near(r.s,w,n),w)))];return r.k==='photos'?h('a',{href:'#',...o,onclick:e=>{e.preventDefault();e.stopPropagation();close();photo(r.m,[])}},kid):h('a',{href:'#'+r.u,...o},kid)}
// Words to try. Each family has its own, and only words that find something in the chosen tree are offered.
const TRY=[['blacksmith','Hundborg','miller','soldier','twins','Viborg'],['Aurland','drowned','Vinger','soldier','homestead','twins'],['Vardø','miner','Utajärvi','drowned','twins','1866'],['Mertala','Vardø','drowned','Menahga','twins','Kalajoki']],tries={},tryNow=()=>{if(VIEW.all)return ['Vardø','blacksmith','drowned','1866','twins','Mertala'];if(!index)return [];return tries[VIEW.k]??=[...new Set([0,1,2,3,4,5].flatMap(k=>VIEW.lines.map(l=>TRY[l][k])))].filter(t=>people(t,1).length&&!people(t,1).near||Object.values(others(t)).some(a=>a.some(r=>r.ids))).slice(0,6)},opt={role:'option'}
const f=$('#find'),box=$('#found');let on=-1
const close=()=>{box.hidden=true;f.setAttribute('aria-expanded','false');f.blur();$('.top').classList.remove('search');$('#findbtn').setAttribute('aria-expanded','false')}
// Look in the whole tree instead of the chosen one.
const widen=e=>{e.stopPropagation();pickView('scott');f.focus();show()}
const show=()=>{const q=f.value.trim(),w=terms(q);on=-1
 if(!q){box.replaceChildren(h('p.soft.small','Search people, farms, records, stories, facts and pictures.'),h('div.chips.try',tryNow().map(t=>h('button.chip',{type:'button',onclick:()=>{f.value=t;f.focus();show()}},t))));box.hidden=false;f.setAttribute('aria-expanded','true');return}
 const o=others(q),rest=KIND.slice(1).filter(([k])=>o[k]?.length),a=people(q,rest.length?6:12);if(a.near&&rest.length)a.length=Math.min(2,a.length)
 const sum=rest.reduce((n,[k])=>n+o[k].length,0),quota=rest.length>5?2:3
 box.replaceChildren(...(sum||a.length?[h('a.seeall',{href:'#search-'+encodeURIComponent(q),...opt},h('span','See all results for “'+q+'”'))]:[]),...(a.length?[h('h4',a.near?'Close spellings':'People'),...a.map(p=>personRow(p,w,opt,a.by))]:!sum?[h('p.none1',index?'Nothing found. Try another spelling, a farm or a year.':'Searching…')]:[]),...rest.flatMap(([k,t])=>[h('h4',t),...o[k].slice(0,quota).map(r=>rowOf(r,w,opt))]),...(VIEW.all?[]:[h('button.seeall.wide1',{type:'button',onclick:widen},`Searching ${VIEW.t}. Search everyone`)]));box.hidden=false;f.setAttribute('aria-expanded','true')}
f.addEventListener('input',show);f.addEventListener('focus',()=>{show();if(!index)build().then(()=>{if(document.activeElement===f)show()}).catch(()=>{making=null})})
f.addEventListener('keydown',e=>{const a=[...box.querySelectorAll('a')];if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!a.length)return;on=(on+(e.key==='ArrowDown'?1:on<0?0:-1)+a.length)%a.length;a.forEach((x,i)=>x.classList.toggle('on',i===on));a[on].scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){const x=on>=0?a[on]:null,q=f.value.trim();if(x)x.click();else if(q)location.hash='search-'+encodeURIComponent(q);if(x||q){f.value='';close()}}else if(e.key==='Escape')close()})
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)||e.key==='k'&&(e.metaKey||e.ctrlKey)){e.preventDefault();$('.top').classList.add('search');f.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('.find')&&!e.target.closest('#findbtn'))box.hidden=true;else if(e.target.closest('#found a')){f.value='';close()}})
// Every result, by kind.
let only='';routes.search=async raw=>{
 let q='';try{q=decodeURIComponent(raw||'')}catch{q=raw||''}
 await build();const input=h('input.box',{type:'search',id:'allq',value:q,placeholder:'A name, farm, year or word','aria-label':'Search everything'}),list=h('div'),chips=h('div.chips'),more={};let t=0
 const draw=()=>{const w=terms(q),o=others(q),a=q.trim()?people(q,400):[];o.people=a;const have=KIND.filter(([k])=>o[k]?.length),sum=have.reduce((n,[k])=>n+o[k].length,0);if(only&&!o[only]?.length)only=''
  chips.replaceChildren(...(have.length>1?[['','All',sum],...have.map(([k,t])=>[k,t,o[k].length])]:[]).map(([k,t,n])=>h('button.chip',{type:'button','aria-pressed':String(only===k),onclick:()=>{only=k;draw()}},t,h('small',n))))
  list.replaceChildren(...(!q.trim()?[h('p.lede','Search people, farms, records, stories, facts and pictures in one place.')]:!sum?[h('p.lede','Nothing found. Try another spelling, a farm or a year.')]:have.filter(([k])=>!only||only===k).map(([k,t])=>{const n=more[k]||(only===k?40:6);return h('section.sec',h('h2',k==='people'&&a.near?'Close spellings':t),h('div.hits.'+k,o[k].slice(0,n).map(r=>k==='people'?personRow(r,w,{},a.by):rowOf(r,w,{},170))),o[k].length>n&&h('p',{style:'margin-top:12px'},h('button.btn',{type:'button',onclick:()=>{more[k]=n+60;draw()}},`Show more (${o[k].length-n})`)))})))}
 input.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{q=input.value;for(const k in more)delete more[k];history.replaceState(null,'','#search-'+encodeURIComponent(q));draw()},160)});draw()
 return {view:h('section.band.findall',h('h1','Search'),h('div.row',{style:'margin:16px 0'},input),chips,list,VIEW.all?'':h('p',{style:'margin-top:26px'},h('button.btn',{type:'button',onclick:()=>pickView('scott')},`These are results for ${VIEW.t}. Search everyone`))),ready:()=>{if(!q)input.focus()}}}
}

;
// trail.js
// Written by trail.py from the website history. Each row: day, ancestors held, found or probable, deepest generation, deepest proven generation, links found in records, all links.
const TRAIL=[["2026-12-29",1548,1330,19,17,1176,1662],["2026-12-30",1548,1330,19,17,1176,1662],["2026-12-31",1567,1351,19,17,1192,1681],["2027-01-01",1616,1375,19,17,1155,1734]]
// One entry per day after the first: what changed since the day before.
const TRAILD=[{"d":"2026-12-30","add":[],"ok":[],"out":0,"shut":[],"rated":[]},{"d":"2026-12-31","add":[2676,2677,2678,2679,2680,2681,2682,2683,2684,2685,2686,2687,2688,2703,2704,2705,2706,2707,2708],"ok":[1405,1411],"out":0,"shut":[97,956,1413,1483,1967,2013],"rated":[[329,2583,1,0],[1211,1218,1,0],[1402,1405,2,1],[1408,1411,2,0],[1481,1484,1,0],[1751,1898,1,0],[1853,1860,1,0],[1853,1888,1,0]]},{"d":"2027-01-01","add":[831,832,833,834,835,836,837,838,839,840,841,842,1197,1198,1199,1200,1201,1202,1203,1204,1205,1206,1207,1208,2613,2709,2710,2711,2712,2713,2714,2715,2716,2717,2718,2719,2720,2723,2724,2725,2726,2727,2728,2729,2730,2735,2739,2740,2741,2743,2744,2745,2746,2747,2748,2749,2750,2751,2752,2753,2754,2755,2756,2757,2758,2759,2760,2761,2762,2765,2766,2767,2768,2769,2770,2771,2772,2773,2774,2775,2776,2777,2778,2779,2780,2781,2782,2783,2785,2786,2787,2788],"ok":[],"out":43,"shut":[142,150,292,314,346,1606,1619,1633,1770,1772,1794,1965,1969,2481,2555,2582,2584,2685],"rated":[[18,310,1,2],[19,264,0,1],[53,126,0,1],[55,265,0,1],[74,104,0,1],[74,230,0,1],[102,43,0,1],[119,591,0,1],[146,170,0,1],[166,82,0,1],[180,745,0,1],[180,1614,0,1],[194,24,0,1],[213,649,0,1],[274,47,0,1],[312,307,0,1],[312,415,0,1],[324,102,0,1],[350,273,0,1],[354,1035,0,1],[363,1486,0,1],[379,749,0,1],[504,506,1,2],[594,595,1,2],[608,614,0,1],[613,1286,0,1],[613,1289,0,1],[647,648,1,2],[670,701,1,2],[710,670,0,1],[710,700,0,1],[745,1615,0,1],[749,753,0,1],[756,760,0,1],[756,1654,0,1],[804,805,1,2],[907,904,0,1],[907,905,1,2],[910,909,0,1],[993,1025,0,1],[1247,1248,1,2],[1279,1278,1,2],[1286,1285,0,1],[1321,1797,0,1],[1329,1327,1,2],[1388,1390,0,1],[1425,1428,0,1],[1430,1247,1,2],[1478,1480,0,1],[1693,1753,0,1],[1693,1900,0,1],[1696,1700,0,1],[1704,1711,0,1],[1707,1712,0,1],[1707,1713,0,1],[1710,1714,0,1],[1711,1717,0,1],[1715,1722,0,1],[1715,1723,0,1],[1731,1737,0,1],[1731,1738,0,1],[1744,1745,0,1],[1748,1765,0,1],[1754,1755,0,1],[1831,1833,0,1],[1848,1833,0,1],[1907,1909,0,1],[1967,2677,1,0]]}]

;
// stand.js
// Where the research stands. Every figure here is counted from the parent links in people.json when the page opens,
// never from a saved total. Scott, 1 Jan 2027: "usefulness is tracking where we are and how far we go back", and
// "review this entire page to ensure it is accurate".
const standing=(()=>{let at=null,memo=null;return async()=>{if(at===VIEW&&memo)return memo
 const [O,J]=await Promise.all([load('open'),load('journal')]),root=VIEW.root,ids=[...VIEW.A],is=i=>VIEW.one!=null||i!==root
 const links=[];for(const c of ids)for(const [p,g] of P[c].u)links.push({c,p,g})
 const n=[0,0,0,0,0];for(const l of links)n[l.g]++
 // Generations by the shortest way up, first by any link and then by proven links only.
 const walk=(ok,skip)=>{const d=new Map([[root,P[root].g||0]]);for(const [c,k] of d)for(const [a,g] of P[c].u)if(ok(g)&&!(skip&&skip.c===c&&skip.p===a)&&!d.has(a))d.set(a,k+1);return d}
 const all=walk(()=>true),sure=walk(g=>g<2),held=ids.filter(is).length,found=[...sure.keys()].filter(is).length
 // Links not proven yet, each with the number of ancestors who would drop out of the tree if it were wrong.
 const note=new Map(O.map(o=>[o.c+'-'+o.p,o.n])),open=links.filter(l=>l.g>0).map(l=>({...l,n:note.get(l.c+'-'+l.p)||'',w:all.size-walk(()=>true,l).size}))
 const told=new Set;for(const e of J)for(const x of String(e.k||'').split('-'))if(x!=='')told.add(+x)
 // A line stops at a proven ancestor with no proven parent. One parent missing is a gap too.
 const gaps=[];for(const [i,g] of sure){if(!is(i)||P[i].x)continue;const p=P[i],ok=p.u.filter(u=>u[1]<2),poss=p.u.filter(u=>u[1]>1)
  if(ok.length>1)continue;const aside=unknownOk(i)||!!p.nk
  gaps.push({i,g,half:ok.length===1,poss,have:ok[0]?.[0],why:poss.length?'poss':aside?'ok':told.has(i)?'none':'new'})}
 const ends=gaps.filter(x=>!x.half),half=gaps.filter(x=>x.half)
 const lines=VIEW.lines.map(l=>{const G=LG[l],gen=[];let f=0,q=0,deep=0,deepP=0,old=null;for(const [i,[g,b]] of G){(gen[g]??=[0,0])[b<2?0:1]++;if(b<2){f++;deep=Math.max(deep,g);if(P[i].y&&(!old||P[i].y<P[old].y))old=i}else q++;deepP=Math.max(deepP,g)}
  const mine=ends.filter(x=>G.has(x.i));let r=null;for(const [i,[g]] of G)if(r==null||g<G.get(r)[0])r=i
  return {l,root:r,g0:G.get(r)[0],gen,found:f,poss:q,deep,deepP,old,ends:mine.length,endsPoss:mine.filter(x=>x.why==='poss').length}})
 at=VIEW;return memo={n,links,held,found,poss:held-found,deep:Math.max(...all.values()),deepSure:Math.max(...sure.values()),open,ends,half,gaps,lines,journal:J.length}}})()
// The ladder: one row per family, one cell per generation, out to the goal.
const ladder=S=>h('div.ladder',h('div.lrow.lhead',h('span.lname','Generation'),h('div.lcells',{'aria-hidden':'true'},Array.from({length:GOAL},(x,k)=>h('span',String(k+1))))),
 S.lines.map(L=>h('div.lrow',{style:`--f:var(--f${L.l});--t:var(--l${L.l})`},h('a.lname',{href:'#depth-'+L.root},LINE[L.l]),
  h('div.lcells',Array.from({length:GOAL},(x,k)=>{const g=k+1,c=L.gen[g];return h('span.'+(g<L.g0?'pre':c?.[0]?'has':c?.[1]?'poss':'none')+(g===GOAL?'.goal':''),{title:g<L.g0?'':`Generation ${g}: ${c?.[0]||0} found${c?.[1]?', '+c[1]+' possible':''}`},c?.[0]?String(c[0]):c?.[1]?String(c[1]):'')})),
  h('p.lsay',h('b',`Proven to generation ${L.deep}`),L.deepP>L.deep?`, possible to ${L.deepP}`:'',`. ${L.found.toLocaleString('en-US')} ancestors found`,L.poss?` and ${L.poss} possible`:'',L.old!=null?`. Oldest known year ${P[L.old].y}`:'',`. ${L.ends} lines stop`,L.endsPoss?`, ${L.endsPoss} of them with a possible parent named`:'','.'))),
 h('p.soft.small.lkey',h('i.has'),'Ancestors found in that generation',h('i.poss'),'Only possible ancestors, not proven yet',h('i.none'),'Nobody yet',h('i.goal'),`The goal, generation ${GOAL}`))
// Why a line stops, in plain words.
const gapWhy=x=>{const who=a=>h('a',{href:'#person-'+a[0]},P[a[0]].n),p=P[x.i],miss=x.half?(P[x.have].w==='f'?'Father':P[x.have].w==='m'?'Mother':'One parent'):''
 if(x.why==='poss')return [x.half?miss+': a possible one is named, ':x.poss.length>1?'Possible parents are named, ':'A possible parent is named, ',x.poss.flatMap((a,n)=>[n?' and ':'',who(a)]),'. Waiting for proof.']
 if(x.why==='ok')return (x.half?miss+' accepted as unknown for now. ':'Accepted as unknown for now. ')+(p.nk?.both||p.nk?.mother||'')
 return (x.half?miss+' not found yet':'No parent named yet')+(x.why==='new'?', and no research note on this person yet.':'.')}
const gapState={k:'all',l:-1,n:12,v:null}
function gapList(S){const st=gapState,box=h('div');if(st.v!==VIEW){st.v=VIEW;st.l=-1;st.n=12}
 const draw=()=>{const f=S.gaps.filter(x=>(st.k==='all'||(st.k==='half'?x.half:st.k==='end'?!x.half:x.why===st.k))&&inL(x.i,st.l)).sort((a,b)=>a.g-b.g||(P[b.i].y||0)-(P[a.i].y||0))
  box.replaceChildren(h('p.soft',{role:'status',style:'margin-top:14px'},f.length.toLocaleString('en-US')+(f.length===1?' gap':' gaps')+', the closest to Scott first'),f.length?h('table.tbl.stack',h('thead',h('tr',['Ancestor','Generation','First known year','Why the line stops here'].map(t=>h('th',t)))),h('tbody',f.slice(0,st.n).map(x=>h('tr',h('td',plink(x.i)),h('td',h('span.ph','Generation '),String(x.g)),h('td',h('span.ph','First known year '),P[x.i].y?String(P[x.i].y):'unknown'),h('td',gapWhy(x)))))):h('p.lede','None here.'),
   f.length>st.n?h('p',{style:'margin-top:20px'},h('button.btn',{type:'button',onclick:()=>{st.n+=60;draw()}},'Show more')):'')}
 const sel=(id,k,label,o)=>h('select',{id,'aria-label':label,onchange:e=>{st[k]=isNaN(+e.target.value)?e.target.value:+e.target.value;st.n=12;draw()}},o.map(([v,t])=>h('option',{value:v,selected:st[k]===v},t)));draw()
 return [h('div.row',{style:'margin-top:16px'},sel('gk','k','Show',[['all','Every gap'],['end','Both parents missing'],['half','One parent missing'],['poss','A possible parent is named'],['new','No research note yet'],['ok','Accepted as unknown']]),VIEW.lines.length>1&&sel('gl','l','Family line',lineOpts('All families'))),box]}
// Day by day, from the website's own history. The last row is counted now.
const trailTable=S=>{const now=[null,S.held,S.found,S.deep,S.deepSure,S.n[0],S.links.length],last=TRAIL.at(-1),rows=last&&last.slice(1).every((v,k)=>v===now[k+1])?TRAIL:[...TRAIL,now],first=rows[0],d=t=>t?new Date(t+'T12:00').toLocaleDateString('en-US',{month:'long',day:'numeric'}):'Now'
 return [h('p.soft',{style:'margin-top:8px;max-width:70ch'},`Since ${d(first[0])}, ${first[0].slice(0,4)}: ${(now[1]-first[1]).toLocaleString('en-US')} more ancestors held, ${(now[2]-first[2]).toLocaleString('en-US')} more of them found in records or probable, and ${now[5]-first[5]} more links found in records. The deepest line ${now[3]>first[3]?`moved from generation ${first[3]} to ${now[3]}`:`is still generation ${now[3]}`}. The website’s history starts on that day, so earlier days are not shown.`),
  h('table.tbl.stack.daylog',h('thead',h('tr',['Day','Ancestors held','Found or probable','Possible','Deepest generation','Links found in records'].map(t=>h('th',t)))),h('tbody',rows.map(r=>h('tr',h('td',h('b',d(r[0]))),h('td',r[1].toLocaleString('en-US'),h('span.ph',' ancestors held')),h('td',r[2].toLocaleString('en-US'),h('span.ph',' found or probable')),h('td',String(r[1]-r[2]),h('span.ph',' possible')),h('td',`${r[4]} proven, ${r[3]} possible`),h('td',`${r[5].toLocaleString('en-US')} of ${r[6].toLocaleString('en-US')}`,h('span.ph',' links found in records'))))))]}
// The bar of link ratings, counted now. A rating with no links is left out.
const ratingBar=S=>{const fill=['var(--p0)','var(--p1)','var(--p2)','var(--p3)','var(--m4)'],tot=S.links.length,on=[0,1,2,3,4].filter(g=>S.n[g])
 return [h('div.bar',{role:'img','aria-label':on.map(g=>RATING[g]+' '+S.n[g]).join(', ')},on.map(g=>h('i',{style:`width:${S.n[g]/tot*100}%;min-width:4px;background:${fill[g]}`}))),h('div.barkey',on.map(g=>h('span',h('span.dot',{style:'--c:'+fill[g]}),h('b',S.n[g].toLocaleString('en-US')+' '+RATING[g]))))]}
// Findings for Home (Scott, 1 Jan 2027: "what am i learning... trends, analytics, info about my bloodline"). Each one is worked out
// from people.json as it is now: ancestors found in records or probable, and only years written plainly as birth and death.
const lifeOf=p=>{const m=/^(c\. )?(\d{4})\s*[–-]\s*(\d{4})$/.exec(p.d||'');return m&&+m[3]>+m[2]&&+m[3]-+m[2]<111?{b:+m[2],e:+m[3],c:!!m[1]}:null}
function recordShows(L){const root=VIEW.root,A=[...VIEW.A].filter(i=>i!==364&&P[i].b<2&&!P[i].x&&P[i].m==null),live=A.map(i=>({i,...lifeOf(P[i])})).filter(x=>x.b),out=[],who=i=>h('a',{href:'#person-'+i},P[i].n),first=i=>P[i].n.split(' ')[0]
 // Lifetimes that overlap, end to end: each person was a child of at least eight when the one before died, and the two were born
 // at least fifty years apart. Only exact years and only lines found in records all the way, so the headline needs no "about".
 const firm=live.filter(x=>!x.c&&P[x.i].b===0),chain=[];let cur=firm.slice().sort((x,y)=>y.e-x.e||x.b-y.b)[0];while(cur){chain.push(cur);const at=cur;cur=firm.filter(c=>c.b<=at.b-50&&c.e>=at.b+8).sort((x,y)=>x.b-y.b)[0]}
 if(chain.length>2){const nm=i=>chain.filter(c=>first(c.i)===first(i)).length>1?P[i].n:first(i),lo=chain.at(-1).b-6,hi=chain[0].e+6,pc=v=>((v-lo)/(hi-lo)*100).toFixed(2)+'%',last=chain.at(-1)
  out.push(h('div.shcard.wide',h('h3',`${chain.length} lifetimes reach back to ${last.c?'about ':''}${last.b}`),h('div.lifebars',chain.map(c=>h('a.lifebar',{href:'#person-'+c.i,style:`--f:var(--f${P[c.i].l>=0&&P[c.i].l<4?P[c.i].l:4})`},h('span',h('b',P[c.i].n),`, ${c.c?'about ':''}${c.b} to ${c.e}`),h('i',{style:`margin-left:${pc(c.b)};width:calc(${pc(c.e)} - ${pc(c.b)})`})))),
   h('p',chain.slice(0,-1).map((c,n)=>`${nm(c.i)} was ${chain[n+1].e-c.b} when ${nm(chain[n+1].i)} died.`).join(' ')),h('p.soft.small',`Each of them shared at least eight years of life with the next. It shows how few lifetimes lie between now and ${last.b}.`)))}
 // Mother to mother and father to father, as far as the record goes.
 const line=w=>{const a=[];let c=root;for(;;){const u=P[c].u.find(([p,g])=>g<2&&P[p].w===w);if(!u)break;a.push(c=u[0])}return a},mum=line('f'),dad=line('m'),end=a=>{const p=P[a.at(-1)],l=lifeOf(p);return [who(a.at(-1)),p.y?`, ${l?'born '+(l.c?'about ':'')+l.b:'first named in '+p.y}`:'',p.h?` at ${p.h}`:'']}
 if(mum.length>2&&dad.length>2)out.push(h('div.shcard',h('h3',`Mother to mother, ${mum.length} generations`),h('p',`From ${firstName(root)}, the line from mother to mother is known for ${mum.length} generations. It ends with `,end(mum),'.'),h('p',`Father to father it is known for ${dad.length}, and ends with `,end(dad),'.'),h('p.row',h('a.btn',{href:'#walk-'+mum[Math.min(1,mum.length-1)]},'Walk the mothers’ line'))))
 // Two families with the same ancestors.
 let best=null;for(const a of VIEW.lines)for(const b of VIEW.lines)if(a<b){const s=[...LG[a]].filter(([i,[,r]])=>r<2&&LG[b].has(i)&&LG[b].get(i)[1]<2).map(([i,[g]])=>[i,Math.min(g,LG[b].get(i)[0])]).sort((x,y)=>x[1]-y[1]||(P[y[0]].y||0)-(P[x[0]].y||0));if(s.length&&(!best||s.length>best.s.length))best={a,b,s}}
 if(best){const near=best.s[0][0],fa=L[best.a].from,fb=L[best.b].from;out.push(h('div.shcard',h('h3',`The ${LINE[best.a]} and ${LINE[best.b]} families share ${best.s.length} ancestors`),h('p',fa===fb?`Both families came from ${fa}, and further back they are partly the same people. `:'Further back, these two families are partly the same people. ','The nearest ancestor they share is ',who(near),P[near].d?` (${dates(P[near])})`:'','.'),h('p.row',h('a.btn',{href:'#learn-kin'},'Repeated ancestors'))))}
 // How long they lived, family by family.
 if(VIEW.lines.length>1){const R=VIEW.lines.map(l=>{const a=live.filter(x=>!x.c&&LG[l].has(x.i)&&LG[l].get(x.i)[1]<2).map(x=>x.e-x.b).sort((x,y)=>x-y);return {l,n:a.length,mid:a.length?a[Math.floor(a.length/2)]:0,old:a.filter(v=>v>=80).length}}).filter(r=>r.n>=20).sort((x,y)=>y.mid-x.mid)
  if(R.length>1&&R[0].mid>R.at(-1).mid)out.push(h('div.shcard',h('h3',`${PAIR(R.filter(r=>r.mid===R[0].mid).map(r=>LINE[r.l]))} ancestors lived the longest`),h('div.agebars',R.map(r=>h('div',{style:`--f:var(--f${r.l})`},h('span',LINE[r.l]),h('i',{style:`width:${(r.mid/95*100).toFixed(1)}%`}),h('b',String(r.mid)),h('small',`${Math.round(r.old/r.n*100)}% passed 80`)))),h('p.soft.small',`The age half of them reached, from ${R.reduce((x,r)=>x+r.n,0).toLocaleString('en-US')} ancestors with an exact birth and death year. All of them lived long enough to have children, so these ages are higher than for everyone born then.`),h('p.row',h('a.btn',{href:'#learn-lives'},'Life spans'))))}
 return out.length?h('section.band.shows',h('div.split2',h('h2','Family facts'),h('a.btn',{href:'#learn'},'More family facts')),h('div.shgrid',out)):null}

;
// today.js
// On this day: one page for any date of the year. Scott, 1 Jan 2027: "add an 'on this day' that shows relevant info across the
// application and worldwide events". Three parts: what happened in the family (read live from every person's page), the dated
// documents in the records, and world events of that date from Wikipedia's public list, each tied to an ancestor who was alive.
{const MO3='JanFebMarAprMayJunJulAugSepOctNovDec',DOUBT=/probable|candidate|alternat|disput|conflict|another book|\bor \d|book gives|books? give|under review|\?/i
 const pad=n=>String(n).padStart(2,'0'),key=(m,d)=>pad(m)+'-'+pad(d),CAP=/^[A-ZÅÄÖØÆÉ]/
 // A date that opens the line: "18 Sep 1798, Pudasjärvi" or "1775-06-09 · Hillerslev". Gives [year, month, day, the rest].
 const open=s=>{s=String(s||'');let m=/^(\d{1,2})(?:st|nd|rd|th)? ([A-Z][a-z]{2})[a-z]*\.? (\d{4})(?!\d)(.*)$/s.exec(s);if(m){const k=MO3.indexOf(m[2]);return k<0||k%3||+m[1]<1||+m[1]>BDAYS[k/3]?null:[+m[3],k/3+1,+m[1],m[4]]}m=/^(\d{4})-(\d\d)-(\d\d)(?!\d)(.*)$/s.exec(s);return m&&+m[2]>0&&+m[2]<13&&+m[3]>0&&+m[3]<=BDAYS[m[2]-1]?[+m[1],+m[2],+m[3],m[4]]:null}
 const place=t=>{const a=String(t||'').replace(/^[\s,·]+/,'').split(/\s*[·(;]/)[0].split(', '),out=[];for(const x of a){if(out.length>1||!CAP.test(x)||/\d/.test(x)||x.length>28)break;out.push(x.trim())}return out.join(', ').replace(/^At home,? ?/i,'')}
 const ageAt=(b,d)=>d[0]-b[0]-(d[1]<b[1]||d[1]===b[1]&&d[2]<b[2]?1:0)
 const FULLDATE=/(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})/g
 let idx=null
 const build=()=>idx??=Promise.all([Promise.all([...Array(Math.ceil(P.length/200)).keys()].map(n=>load('d'+n).catch(()=>[]))),load('records').catch(()=>[])]).then(([F,R])=>{
  const on=new Map,recs=new Map,put=(map,m,d,x)=>{const k=key(m,d);map.has(k)?map.get(k).push(x):map.set(k,[x])},now=new Date().getFullYear()
  for(const f of F)for(const d of f){const p=P[d.i];if(!p||p.x||p.m!=null)continue;const life=open(d.born)
   // Nobody who may still be living: born in the last 110 years with no death on record.
   if(p.e==null&&(life?life[0]:p.y||0)>now-110)continue
   const add=(k,s,extra)=>{const o=open(s);if(!o||DOUBT.test(o[3]||''))return;put(on,o[1],o[2],{k,i:d.i,y:o[0],at:place(o[3]),...extra})}
   const dd=open(d.died),mm=/married (\d{1,2} [A-Z][a-z]+ \d{4})/.exec(d.marriageRecord||'')
   add('Born',d.born);add('Baptized',d.baptized);add('Died',d.died,dd&&life&&!DOUBT.test(life[3])&&dd[0]>life[0]?{age:ageAt(life,dd)}:dd&&life&&dd[0]===life[0]?{age:0}:null)
   add('Buried',/^Buried /i.test(d.died||'')?d.died.replace(/^Buried /i,''):d.buried);add('Married',mm?mm[1]:d.marriageRecord)
   for(const e of d.events||[]){const o=open(e.d);if(o)put(on,o[1],o[2],{k:'Event',i:d.i,y:o[0],t:e.t,b:(e.f||[]).map(x=>String(x[1])).sort((a,b)=>b.length-a.length)[0]||''})}}
  for(const r of R){const m=[...String(r.t).matchAll(FULLDATE)].pop();if(m)put(recs,FULL.indexOf(m[2])+1,+m[1],{r,y:+m[3]})}
  return {on,recs}}).catch(e=>{idx=null;throw e})
 // World events of a date, from Wikipedia's "On this day" list. Read by the visitor's own browser; nothing about the family is sent.
 const wcache=new Map,WIKI=['https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/','https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/events/']
 const world=(m,d)=>{const k=key(m,d);if(!wcache.has(k))wcache.set(k,(async()=>{for(const u of WIKI){try{const r=await fetch(u+pad(m)+'/'+pad(d),{headers:{accept:'application/json'}});if(!r.ok)continue;const j=await r.json(),a=j.events||j.selected||[];if(a.length)return a.filter(e=>e&&typeof e.text==='string'&&Number.isFinite(+e.year)).map(e=>({y:+e.year,t:e.text,u:(e.pages||[]).map(p=>p?.content_urls?.desktop?.page).find(x=>/^https:\/\/en\.wikipedia\.org\/wiki\//.test(x||''))}))}catch{}}wcache.delete(k);return null})());return wcache.get(k)}
 const HERE=/Norw|Denmark|Danish|Swed|Finland|Finnish|Copenhagen|Oslo|Christiania|Bergen|Helsinki|Stockholm|Scandinav|Minnesota|Dakota|Kalmar|Baltic|Great Northern War/,US=/United States|American|U\.S\.|Russia|Napoleon/,SPORT=/\b(Cup|League|football|baseball|basketball|Olympic|championship|fans)\b/i
 const HOME=['D','N','F','F']
 routes.today=async at=>{
  const now=new Date,m0=/^(\d\d)-(\d\d)$/.exec(at||''),st=m0&&+m0[1]>0&&+m0[1]<13&&+m0[2]>0&&+m0[2]<=BDAYS[m0[1]-1]?{m:+m0[1],d:+m0[2]}:{m:now.getMonth()+1,d:now.getDate()}
  const [{on,recs},W,T]=await Promise.all([build(),load('world').catch(()=>({events:[]})),load('told').catch(()=>[])]),told=new Set(T.map(x=>x.i)),year=now.getFullYear(),box=h('div'),isToday=()=>st.m===now.getMonth()+1&&st.d===now.getDate()
  // The closest ancestor who was alive in a year, with the age.
  const lives=[...VIEW.A].filter(i=>P[i].g>0&&P[i].b<2&&!P[i].x).map(i=>({i,g:P[i].g,l:lifeOf(P[i])})).filter(x=>x.l&&!x.l.c).sort((a,b)=>a.g-b.g)
  // Someone from the country the event happened in, if one was alive, and nobody twice on one page.
  const alive=(y,lines,used)=>{const a=lives.filter(x=>x.l.b<=y&&x.l.e>=y),pick=a.find(x=>lines.includes(P[x.i].l)&&!used.has(x.i))||a.find(x=>!used.has(x.i))||a[0];if(pick)used.add(pick.i);return pick}
  const first=Math.min(...lives.map(x=>x.l.b),1600)
  const whose=p=>p.g==null||p.o!=null?'Wider family':p.b>1?`Possibly Scott’s ${kin(p).toLowerCase()}, not proven yet`:`${p.b?'Probably ':''}Scott’s ${kin(p).toLowerCase()}`
  const name=i=>h('a',{href:'#person-'+i},P[i].n),ago=y=>year-y===1?'1 year ago':`${year-y} years ago`
  const same=(y,l)=>W.events.filter(e=>e.y===y&&(e.r==='W'||e.r.includes(HOME[l]||'-'))).sort((a,b)=>b.k-a.k)[0]
  const line=x=>x.k==='Married'?[name(x.i),x.w!=null?[' married ',name(x.w)]:' was married',x.at?' in '+x.at:'','.']:x.k==='Event'?[h('b',x.t+'. '),x.b.length>230?x.b.slice(0,x.b.lastIndexOf(' ',224))+'…':x.b,' ',h('span.soft',['(',name(x.i),')'])]
   :[name(x.i),{Born:x.both?' was born and baptized the same day':' was born',Baptized:' was baptized',Buried:' was buried',Died:' died'}[x.k],x.at?' in '+x.at:'',x.age!=null?x.age<1?', less than a year old':', aged '+x.age:'','.']
  const go=(m,d)=>{st.m=m;st.d=d;history.replaceState(null,'',location.pathname+location.search+'#today-'+key(m,d));draw()},step=n=>{const t=new Date(2024,st.m-1,st.d+n);go(t.getMonth()+1,t.getDate())}
  const has=(m,d)=>(on.get(key(m,d))||[]).some(x=>inV(x.i)),seek=n=>{for(let k=1;k<367;k++){const t=new Date(2024,st.m-1,st.d+n*k);if(has(t.getMonth()+1,t.getDate()))return t}return null}
  function draw(){const k=key(st.m,st.d),all=(on.get(k)||[]).filter(x=>inV(x.i)).map(x=>({...x})).sort((a,b)=>a.y-b.y||(P[a.i].g??99)-(P[b.i].g??99))
   // A husband and wife both carry the wedding, and a child born and baptized the same day carries two lines: say each once.
   const fam=[];for(const x of all){const twin=fam.find(q=>q.y===x.y&&(x.k==='Married'&&q.k==='Married'&&q.w==null&&q.i!==x.i||q.i===x.i&&q.k==='Born'&&x.k==='Baptized'));if(twin){x.k==='Married'?twin.w=x.i:twin.both=1}else fam.push(x)}
   // A note copied from the same church entry repeats the line above it in the clerk's own words, so it is left out.
   for(let n=fam.length-1;n>=0;n--){const x=fam[n];if(x.k==='Event'&&fam.some(q=>q!==x&&q.i===x.i&&q.y===x.y&&q.k!=='Event'))fam.splice(n,1)}
   const used=new Set,rs=(recs.get(k)||[]).filter(x=>(x.r.ids||[]).some(inV)),recOf=x=>{const q=rs.find(q=>q.y===x.y&&x.k!=='Event'&&(q.r.ids||[]).includes(x.i)&&q.r.x);if(q)used.add(q.r.i);return q?.r}
   const items=fam.map(x=>{const p=P[x.i],r=recOf(x),w=same(x.y,p.l);return h('li',h('b.otdy',String(x.y)),h('div',h('p.otdl',line(x)),h('p.small.soft',[whose(p),ago(x.y)].join(' · ')),r&&h('a.otdq',{href:'#record-'+r.i+'-'+x.i},h('span',r.x.length>260?r.x.slice(0,r.x.lastIndexOf(' ',250))+'…':r.x),h('small','What the record says, in English')),
     w&&h('p.small.otdw',h('b',`Also in ${x.y}: `),w.t+'. ',w.b),h('p.otdgo',told.has(x.i)&&h('a',{href:'#story-'+x.i},'Life story'),h('a',{href:'#tree-'+x.i},'In the tree'))))})
   const rest=rs.filter(x=>!used.has(x.r.i)).sort((a,b)=>a.y-b.y),docs=rest.map(({r,y})=>{const ids=(r.ids||[]).filter(i=>P[i]&&inV(i)&&!P[i].x),t=r.x||r.t;return h('li',h('b.otdy',String(y)),h('div',h('p.otdl',t.length>280?t.slice(0,t.lastIndexOf(' ',270))+'…':t),h('p.small.soft',r.k,ids.length?[' · ',ids.slice(0,3).map((i,n)=>[n?', ':'',name(i)])]:''),ids.length?h('p.otdgo',h('a',{href:'#record-'+r.i+'-'+ids[0]},'Open the record')):''))})
   const wbox=h('div',h('p.soft','Looking up the world’s events for this day…')),before=seek(-1),after=seek(1),dn=d=>FULL[d.getMonth()]+' '+d.getDate()
   box.replaceChildren(h('section.band.otdhead',h('div',h('p.otdk',isToday()?'On this day':'On this day of the year'),h('h1',FULL[st.m-1]+' '+st.d),h('p.lede',fam.length?`${fam.length} ${fam.length===1?'thing':'things'} in the family record happened on this date${rest.length?`, and ${rest.length} more ${rest.length===1?'document is':'documents are'} dated to it`:''}.`:'Nothing in the family record falls on this date.')),
     h('div.otdnav',h('button.btn',{type:'button','aria-label':'The day before',onclick:()=>step(-1)},'‹ Day before'),!isToday()&&h('button.btn.solid',{type:'button',onclick:()=>go(now.getMonth()+1,now.getDate())},'Today'),h('button.btn',{type:'button','aria-label':'The day after',onclick:()=>step(1)},'Day after ›'),
      h('span.otdpick',h('select',{'aria-label':'Month',onchange:e=>go(+e.target.value,Math.min(st.d,BDAYS[e.target.value-1]))},FULL.map((t,n)=>h('option',{value:n+1,selected:n+1===st.m},t))),h('select',{'aria-label':'Day',onchange:e=>go(st.m,+e.target.value)},Array.from({length:BDAYS[st.m-1]},(_,n)=>h('option',{value:n+1,selected:n+1===st.d},String(n+1))))))),
    h('section.band.otd',h('h2','In the family'),items.length?h('ul.otdlist',items):h('p.soft',{style:'margin-top:10px'},'No birth, baptism, wedding, death or burial in the record has this date. ',before&&h('button.btn',{type:'button',onclick:()=>go(before.getMonth()+1,before.getDate())},'‹ '+dn(before)),' ',after&&h('button.btn',{type:'button',onclick:()=>go(after.getMonth()+1,after.getDate())},dn(after)+' ›')),
     h('p.small.soft',{style:'margin-top:16px;max-width:72ch'},'Only exact dates are used, and nobody is listed who may still be living. ',h('a',{href:'#birthdays-'+st.m+'-'+st.d},'See who shares this birthday'),'.')),
    docs.length?h('section.band.wash.otd',h('h2','In the records'),h('p.soft',{style:'margin-top:6px;max-width:72ch'},'Documents written or dated on this day: court sittings, probates, church entries for the wider family.'),h('ul.otdlist',docs)):'',
    h('section.band.otd'+(docs.length?'':'.wash'),h('h2','Around the world'),wbox))
   world(st.m,st.d).then(a=>{if(k!==key(st.m,st.d))return;if(!a){wbox.replaceChildren(h('p.soft','The world’s events could not be loaded just now. They come from Wikipedia and need a connection.'));return}
    // Events in the family's own countries first, then the United States, no more than two from one century, and sport last.
    const score=e=>(HERE.test(e.t)?6:US.test(e.t)?2:0)-(SPORT.test(e.t)?4:0),per=new Map,used=new Set,pick=[]
    for(const e of a.filter(e=>e.y>=first&&e.y<=year).map(e=>({...e,s:score(e)})).sort((p,q)=>q.s-p.s||p.y-q.y)){const c=Math.floor(e.y/100);if(pick.length>7||(per.get(c)||0)>1)continue;per.set(c,(per.get(c)||0)+1);pick.push(e)}
    pick.sort((p,q)=>p.y-q.y);for(const e of pick)e.who=alive(e.y,/Norw|Christiania|Bergen|Oslo/.test(e.t)?[1]:/Denmark|Danish|Copenhagen/.test(e.t)?[0]:/Finland|Finnish|Swed|Russia|Stockholm|Helsinki/.test(e.t)?[2,3]:[],used)
    wbox.replaceChildren(pick.length?h('ul.otdlist',pick.map(e=>h('li',h('b.otdy',String(e.y)),h('div',h('p.otdl',e.t.replace(/\.?$/,'.')),e.who&&h('p.small.otdw',name(e.who.i),`, Scott’s ${kin(P[e.who.i]).toLowerCase()}, was ${e.y-e.who.l.b<1?'a baby':e.y-e.who.l.b+(e.y-e.who.l.b===1?' year old':' years old')} that year.`),e.u&&h('p.otdgo',h('a',{href:e.u,target:'_blank',rel:'noopener'},'Read more on Wikipedia')))))):h('p.soft','Wikipedia lists nothing for this date in the years the family record covers.'),
     h('p.small.soft',{style:'margin-top:14px;max-width:72ch'},`Events from ${first} on, chosen from `,h('a',{href:`https://en.wikipedia.org/wiki/${FULL[st.m-1]}_${st.d}`,target:'_blank',rel:'noopener'},`Wikipedia’s list for ${FULL[st.m-1]} ${st.d}`),'. Events in the Nordic countries and the United States come first. The ages use ancestors whose birth and death years are both known.'))})}
  draw();return {view:box}}
}

;
// review.js
// Research by ancestor: one row for each ancestor of the chosen tree, with what the record holds for that person and what is
// still open. Scott, 2 Jan 2027: "add any features that help me review the status by generation, ancestor, or any other
// thoughtful or meaningful way to assist in this research". Every figure is counted from people.json, the detail files and
// the journal when the page opens. Rules kept here: a linked parent who is not proven is "possible, not proven", never "not
// named"; parents set aside as unknown (UNKNOWN_OK, nk) are not counted as missing; living people, Scott and merged rows
// never show; only ancestors of the chosen tree are counted.
{const num=x=>x.toLocaleString('en-US'),MO='JanFebMarAprMayJunJulAugSepOctNovDec',mon=m=>{const k=MO.indexOf(m);return k>=0&&k%3===0}
 // The same doubt words as family.js, so "exact" means the same on both pages.
 const DOUBT=/\bor \d|disputed|probabl|candidate|under review|\?|uncertain|possibl|perhaps|either/i,MONTH='(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?'
 // "18 Sep 1798, Pudasjärvi", "1775-06-09 · …" and "December 11, 1709 · Kälviä" give a day.
 const exactDay=s=>{let m=/^(\d{1,2})(?:st|nd|rd|th)? ([A-Z][a-z]{2})[a-z]*\.?,? (\d{4})\b/.exec(s);if(m)return mon(m[2])&&+m[1]>0&&+m[1]<32
  m=/^([A-Z][a-z]{2})[a-z]*\.? (\d{1,2}),? (\d{4})\b/.exec(s);if(m)return mon(m[1])&&+m[2]>0&&+m[2]<32;return /^\d{4}-\d\d-\d\d\b/.test(s)}
 const RITE={b:/^(?:home[- ])?(?:bapti[sz]ed\b|bapt\.|christened\b|presented in church\b)/i,d:/^buried\b/i}
 const DAYIN=new RegExp('\\b\\d{1,2}(?:st|nd|rd|th)? '+MONTH+' \\d{4}\\b'),PLAIN=new RegExp('^(?:(?:buried|bapti[sz]ed) )?(?:'+MONTH+',? )?\\d{4}\\b(?!\\s*(?:[–/-]|to\\b|or\\b))','i')
 // What a date text gives: day (exact), rite (the day of the baptism or burial), year (a plain year or month and year),
 // unsure (an estimate, a limit, alternatives, or a date the text doubts), none (text with no date in it), or null (no text).
 const dateOf=(s,kind)=>{s=String(s||'').trim();if(!s)return null
  const doubt=DOUBT.test(s),head=s.split(/ · |\(|;/)[0].trim()
  if(exactDay(s))return doubt?'unsure':'day'
  if(RITE[kind].test(s)&&DAYIN.test(head))return doubt?'unsure':'rite'
  if(!/\b(?:1\d{3}|20\d\d)\b/.test(head))return /\d{4}/.test(s)?'unsure':'none'
  // "Baptized on the 8th Sunday after Trinity, 1698" names a day of the church year: the year is plain, the day is not worked out.
  return !doubt&&(PLAIN.test(head)||(RITE[kind].test(s)&&!/\b(?:about|around|before|after|by|between|or|probably)\b/i.test(head)))?'year':'unsure'}
 // The short dates line of people.json, used only where the detail file has no text: "1700 – 1760", "b. 1700", "d. by 1760".
 const rowDate=(p,kind)=>{const t=String(p.d||'').trim(),yr=x=>/^\d{4}(?:,|$)/.test(x)?'year':/\d{4}/.test(x)?'unsure':'none';let m
  if(kind==='b'){if(m=/^b\.\s*(.+)$/i.exec(t))return yr(m[1]);if(m=/^(c\. |about )?\d{4}\s*[–-]/i.exec(t))return m[1]?'unsure':'year';return /^(?:c\. |about )\d{4}$/i.test(t)?'unsure':'none'}
  if(m=/^(?:d\.|bur\.|died)\s*(.+)$/i.exec(t))return yr(m[1])
  if(m=/[–-]\s*([^–-]+)$/.exec(t)){const tail=m[1].trim(),lim=/^(?:by|about|after|before|c\.|probably|d\.)\s/i.test(tail)
   if(/^(?:living|recorded|active|married|m\.|named|alive)/i.test(t))return lim&&/\d{4}/.test(tail)?'unsure':'none'
   return /^(?:living|alive|recorded)/i.test(tail)?'none':yr(tail)}
  return 'none'}
 const dated=(p,d,kind)=>{const own=kind==='b'?d.born:d.died,rite=kind==='b'?d.baptized:d.buried;let k=dateOf(own,kind),t=own||''
  if(!k||k==='none'){const r=dateOf(rite,kind);if(r&&r!=='none'){k=r==='day'?'rite':r;t=(kind==='b'?'Baptized ':'Buried ')+rite}else{const q=rowDate(p,kind);if(q!=='none'){k=q;t=p.d}else k='none'}}
  return {k,t}}
 // Father and mother, each by the best link on record. Found in records and Probable are accepted; anything weaker is a
 // possible parent. With nobody linked, a parent set aside as unknown is "ok", and only then is the place "none".
 const slot=(p,w,spare)=>{const c=[...p.u.filter(([a])=>P[a]&&P[a].m==null&&P[a].w===w),...spare].sort((x,y)=>x[1]-y[1])[0]
  if(c)return {k:c[1]===0?'found':c[1]===1?'prob':'poss',id:c[0]}
  const nk=p.nk||{},why=nk.both||(w==='f'?nk.mother:nk.father)||'';return {k:unknownOk(p.i)||why?'ok':'none',why}}
 const parents=p=>{const odd=p.u.filter(([a])=>P[a]&&P[a].m==null&&P[a].w!=='m'&&P[a].w!=='f'),has=w=>p.u.some(([a])=>P[a]?.w===w),fa=slot(p,'m',has('m')?[]:odd.slice(0,1));return [fa,slot(p,'f',has('f')?[]:odd.slice(has('m')?0:1,has('m')?1:2))]}
 const homeOf=(p,d)=>p.j!=null?'map':(d.places||[]).length?'other':p.h?'named':'none'
 // Never listed: living people, Scott, merged rows, and anyone born in the last 110 years with no death on record.
 const hidden=(p,d)=>!!p.x||p.i===364||p.m!=null||/^living$/i.test(String(p.d||'').trim())||(p.y>new Date().getFullYear()-110&&!d.died&&!/[–-]\s*(?:c\. )?\d{4}\s*$/.test(p.d||''))
 const OKD={day:1,rite:1},OKP={found:1,prob:1,ok:1}
 const check=(p,d,jr)=>{const b=dated(p,d,'b'),x=dated(p,d,'d'),[fa,mo]=parents(p),src=(d.src||[]).length,rec=(d.rec||[]).length,hm=homeOf(p,d)
  return {b,x,fa,mo,src,rec,jr,hm,log:(d.log||[]).length,note:!!d.note,open:[!OKD[b.k],!OKD[x.k],!OKP[fa.k],!OKP[mo.k],hm!=='map',!src,!rec,!jr].filter(Boolean).length}}
 // Journal entries that name a person, as the child or as the parent of the link the entry is about (the rule stand.js uses).
 const named=J=>{const n=new Map;for(const e of J)for(const x of new Set(String(e.k||'').split('-')))if(x!=='')n.set(+x,(n.get(+x)||0)+1);return n}
 // One row per ancestor of the chosen tree. Generation and rating are read before anything is awaited, while the view is certain.
 let done=null,going=null
 const model=()=>{if(done?.v===VIEW)return Promise.resolve(done);if(going?.v===VIEW)return going.p
  const v=VIEW,base=[...v.A].filter(counted).map(i=>({i,g:P[i].g,acc:P[i].b<2}))
  const p=Promise.all([standing(),load('journal'),...[...new Set(base.map(r=>Math.floor(r.i/200)))].map(k=>load('d'+k))]).then(([S,J,...F])=>{
   const D=new Map,jn=named(J);for(const f of F)for(const x of f)D.set(x.i,x)
   const rows=base.filter(r=>!hidden(P[r.i],D.get(r.i)||{})).map(r=>({...r,...check(P[r.i],D.get(r.i)||{},jn.get(r.i)||0)}))
   return done={v,rows,held:S.held,left:base.length-rows.length}})
  going={v,p};p.catch(()=>{if(going?.p===p)going=null});return p}
 // The words for each state, and the colour of its mark. The words always say it; the colour only helps the eye.
 const BW={day:'Exact day',rite:'Baptism day',year:'Year only',unsure:'Uncertain',none:'None'},DW={...BW,rite:'Burial day'},PW={found:'Found in records',prob:'Probable',poss:'Possible, not proven',ok:'Accepted as unknown',none:'Not named'},HW={map:'On the map',other:'Other places only',named:'Named, not on the map',none:'None'}
 const TONE={day:'ok',rite:'ok',year:'part',unsure:'part',none:'no',found:'ok',prob:'near',poss:'part',ok:'aside',map:'ok',other:'part',named:'part'}
 const mark=(k,text,href,title)=>h('span.rv-s.rv-'+TONE[k],{title:title||null},href?h('a',{href},text):text)
 const FAM=LINE.map(n=>n.toLowerCase())
 const MISS=[['nobirth','No exact birth date',r=>r.b.k!=='day'],['nodeath','No death date',r=>r.x.k==='none'],['nofather','Father not named',r=>r.fa.k==='none'],['nomother','Mother not named',r=>r.mo.k==='none'],['noparents','Neither parent named',r=>r.fa.k==='none'&&r.mo.k==='none'],['possparent','Only a possible parent',r=>r.fa.k==='poss'||r.mo.k==='poss'],
  ['nosource','No source listed',r=>!r.src],['nodoc','No document attached',r=>!r.rec],['noplace','No home place on the map',r=>r.hm!=='map'],['nojournal','Not in the research journal',r=>!r.jr]]
 const SORT=[['','Nearest first'],['byname','By name'],['bymissing','Most missing first']],WHO=[['','All ancestors'],['proven','Found in records or probable'],['possible','Possible, not proven yet']]
 // The filters travel in the address: #review-lake-g8-12-nofather-byname. a340 keeps one person and everyone behind them.
 const parse=arg=>{const st={l:-1,g0:0,g1:0,who:'',miss:'',sort:'',a:null,n:60},t=String(arg||'').split('-').filter(Boolean)
  for(let k=0;k<t.length;k++){const x=t[k];let m
   if(FAM.includes(x))st.l=FAM.indexOf(x);else if(m=/^g(\d+)$/.exec(x)){st.g0=+m[1];st.g1=/^\d+$/.test(t[k+1]||'')?+t[++k]:+m[1]}else if(m=/^a(\d+)$/.exec(x))st.a=+m[1]
   else if(x==='proven'||x==='possible')st.who=x;else if(x==='byname'||x==='bymissing')st.sort=x;else if(MISS.some(y=>y[0]===x))st.miss=x}
  return st}
 const behind=i=>{const s=new Set([i]);for(const c of s)for(const [a] of P[c].u)s.add(a);return s}
 const his=w=>w==='m'?'his':w==='f'?'her':'their',him=w=>w==='m'?'him':w==='f'?'her':'them',cap=s=>s[0].toUpperCase()+s.slice(1)
 const list2=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1)
 let kept={arg:null,n:60}
 const page=(M,st,arg)=>{const rows=M.rows,gens=[...new Set(rows.map(r=>r.g))].sort((a,b)=>a-b),lo=gens[0]??1,hi=gens.at(-1)??1,many=VIEW.lines.length>1
  if(!many||!VIEW.lines.includes(st.l))st.l=-1;if(st.a!=null&&!rows.some(r=>r.i===st.a))st.a=null
  st.g0=Math.min(hi,Math.max(lo,st.g0||lo));st.g1=Math.max(st.g0,Math.min(hi,st.g1||hi));if(kept.arg===(arg||''))st.n=kept.n
  const toArg=()=>[st.a!=null&&'a'+st.a,st.l>=0&&FAM[st.l],(st.g0>lo||st.g1<hi)&&`g${st.g0}-${st.g1}`,st.who,st.miss,st.sort].filter(Boolean).join('-')
  const put=()=>{const t=toArg(),to='#review'+(t?'-'+t:'');kept={arg:t,n:st.n};if(location.hash!==to)try{history.replaceState(history.state,'',location.pathname+location.search+to)}catch{}}
  const only=h('div'),sum=h('p.rv-sum',{role:'status'}),cover=h('div.rv-cover'),status=h('p.soft.rv-status',{role:'status'}),out=h('div'),listHead=h('h2',{id:'rv-list',tabindex:'-1'},'The list')
  const pick=(label,k,opts)=>{const s=h('select',{onchange:e=>{const v=e.target.value;st[k]=typeof st[k]==='number'?+v:v;if(k==='g0'&&st.g1<st.g0)st.g1=st.g0;if(k==='g1'&&st.g0>st.g1)st.g0=st.g1;st.n=60;sync();draw();put()}},opts.map(([v,t])=>h('option',{value:v},t)));return [h('label.rv-f',h('span',label),s),s]}
  const genOpts=gens.map(g=>[g,'Generation '+g]),ctl={l:many&&pick('Family','l',lineOpts('All families')),g0:pick('From','g0',genOpts),g1:pick('To','g1',genOpts),who:pick('Which ancestors','who',WHO),miss:pick('What is missing','miss',[['','Show everyone'],...MISS]),sort:pick('Order','sort',SORT)}
  const sync=()=>{for(const k in ctl)if(ctl[k])ctl[k][1].value=String(st[k])}
  const jump=k=>{st.miss=k;st.n=60;sync();draw();put();listHead.scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});listHead.focus({preventScroll:true})}
  // One line of the summary: how many have it, what the others have, and a way to list the ones without.
  const one=t=>t.replace(/^have\b/,'has').replace(/^are (exact|burial) days$/,'is an $1 day').replace(/^is an burial/,'is a burial').replace(/^are\b/,'is')
  const bar=(S,label,have,rest,key,ask,lead='The others: ')=>{const n=S.filter(have).length,N=S.length,parts=rest.map(([t,f])=>[S.filter(f).length,t]).filter(x=>x[0]),miss=S.filter(MISS.find(m=>m[0]===key)[2]).length
   return h('div.rv-bar',h('b.rv-t',label),h('span.rv-track',{'aria-hidden':'true'},h('i',{style:`width:${N?n/N*100:0}%`})),h('span.rv-n',`${num(n)} of ${num(N)}`),
    h('small',parts.length?lead+list2(parts.map(([c,t])=>`${num(c)} ${c===1?one(t):t}`))+'. ':'',miss?h('button.linky.rv-go',{type:'button',onclick:()=>jump(key)},`List the ${num(miss)} ${ask}`):''))}
  function draw(){const br=st.a!=null?behind(st.a):null,S=rows.filter(r=>inL(r.i,st.l)&&r.g>=st.g0&&r.g<=st.g1&&(!st.who||(st.who==='proven')===r.acc)&&(!br||br.has(r.i))),f=MISS.find(m=>m[0]===st.miss)
   const name=(a,b)=>P[a.i].n.localeCompare(P[b.i].n),near=(a,b)=>a.g-b.g||name(a,b),L=(f?S.filter(f[2]):S).sort(st.sort==='byname'?name:st.sort==='bymissing'?(a,b)=>b.open-a.open||near(a,b):near)
   const whole=S.length===rows.length,exact=S.filter(r=>r.b.k==='day').length
   setKids(only,st.a!=null&&h('p.rv-only',h('span','Only ',h('a',{href:'#person-'+st.a},P[st.a].n),br.size>1?` and the ancestors behind ${him(P[st.a].w)}.`:'.'),h('button.btn',{type:'button',onclick:()=>{st.a=null;st.n=60;draw();put()}},'Show all ancestors')))
   sum.textContent=!S.length?'No ancestor matches these choices.':S.length===1?`The one ancestor chosen has ${exact?'an':'no'} exact birth date.`:`${exact?num(exact):'None'} of ${whole?'':'these '}${num(S.length)} ancestors ${exact>1?'have':'has'} an exact birth date.`
   setKids(cover,S.length?[
    bar(S,'Exact birth date',r=>r.b.k==='day',[['have a baptism day',r=>r.b.k==='rite'],['have a year only',r=>r.b.k==='year'],['have an uncertain date',r=>r.b.k==='unsure'],['have none',r=>r.b.k==='none']],'nobirth','without an exact birth date'),
    bar(S,'A death date',r=>r.x.k!=='none',[['are exact days',r=>r.x.k==='day'],['are burial days',r=>r.x.k==='rite'],['are a year only',r=>r.x.k==='year'],['are uncertain',r=>r.x.k==='unsure']],'nodeath','with no death date','Of these dates, '),
    ...[['fa','Father','father'],['mo','Mother','mother']].map(([k,T,t])=>bar(S,T+' found or probable',r=>r[k].k==='found'||r[k].k==='prob',[[`have a possible ${t} named, not proven yet`,r=>r[k].k==='poss'],[`have the ${t} accepted as unknown for now`,r=>r[k].k==='ok'],[`have no ${t} named`,r=>r[k].k==='none']],'no'+t,`with no ${t} named`)),
    bar(S,'Home place on the map',r=>r.hm==='map',[['have other places on the map',r=>r.hm==='other'],['have a home place named that is not on the map',r=>r.hm==='named'],['have none',r=>r.hm==='none']],'noplace','with no home place on the map'),
    bar(S,'At least one source listed',r=>r.src>0,[],'nosource','with no source listed'),bar(S,'At least one document attached',r=>r.rec>0,[],'nodoc','with no document attached'),bar(S,'Named in the research journal',r=>r.jr>0,[],'nojournal','not in the journal')]:[])
   status.textContent=`${num(L.length)} ${L.length===1?'person':'people'}${f?' match: '+f[1].toLowerCase():''}. ${st.sort==='byname'?'In order of name':st.sort==='bymissing'?'Those with the most still open come first':'The nearest generations come first'}.`
   const par=s=>mark(s.k,PW[s.k],s.id!=null&&'#person-'+s.id,s.id!=null?P[s.id].n:s.why),count=(n,one,more)=>n?mark('day',String(n),null,n===1?one:`${n} ${more}`):mark('none','None')
   setKids(out,L.length?h('table.rv-tbl',h('thead',h('tr',['Ancestor','Generation','Birth date','Death date','Father','Mother','Home place','Sources','Documents','Journal'].map(t=>h('th',{scope:'col'},t)))),
     h('tbody',L.slice(0,st.n).map(r=>{const p=P[r.i];return h('tr',h('td',plink(r.i,many&&p.l>=0&&p.l<4?LINE[p.l]:''),!r.acc&&h('span.rv-tag','Possible ancestor')),h('td.rv-g',{'data-l':'Generation'},String(r.g)),h('td.rv-d',{'data-l':'Born'},mark(r.b.k,BW[r.b.k],null,r.b.t)),h('td.rv-d',{'data-l':'Died'},mark(r.x.k,DW[r.x.k],null,r.x.t)),
      h('td',{'data-l':'Father'},par(r.fa)),h('td',{'data-l':'Mother'},par(r.mo)),h('td',{'data-l':'Home'},mark(r.hm,HW[r.hm],r.hm==='map'&&'#atlas-'+p.j,p.h)),h('td',{'data-l':'Sources'},count(r.src,'1 source listed','sources listed')),h('td',{'data-l':'Documents'},count(r.rec,'1 document attached','documents attached')),h('td',{'data-l':'Journal'},count(r.jr,'Named in 1 journal entry','journal entries name this person')))}))):h('p.lede','Nobody matches. Change a choice above to see more.'),
    L.length>st.n&&h('p',{style:'margin-top:20px'},h('button.btn',{type:'button',onclick:()=>{st.n+=60;kept.n=st.n;draw()}},`Show more (${num(L.length-st.n)} left)`)))}
  sync();draw();kept={arg:toArg(),n:st.n}
  const where=VIEW.all?'':VIEW.one!=null?` on the ${VIEW.s} line`:` on ${VIEW.s}’s side`
  return [h('section.band',h('h1','Research by ancestor'),h('p.lede',`One row for each ancestor${where}, with what the record holds for that person and what is still open. Every figure is counted from the record when the page opens.`),
    M.left>0&&h('p.soft.small',{style:'margin-top:8px'},`The record holds ${num(M.held)} ancestors here. ${M.left===1?'One is':num(M.left)+' are'} left out of this page because ${M.left===1?'that person is living or may be':'they are living or may be'}.`),only,
    h('div.rv-filters',ctl.l&&ctl.l[0],ctl.g0[0],ctl.g1[0],ctl.who[0]),sum,h('details.rv-fold',{open:!narrow.matches},h('summary','What the record holds for them'),cover)),
   h('section.band.wash',listHead,h('div.rv-filters',ctl.miss[0],ctl.sort[0]),status,out),
   h('section.band',h('details.rv-fold',h('summary','What the words mean'),h('div.rv-words',
    h('p',h('b','Exact day. '),'The record gives the day, the month and the year, and does not doubt it.'),
    h('p',h('b','Baptism day and burial day. '),'The church book gives the day of the baptism or of the burial, and not the day of the birth or the death. In the old books that is often the only date written down.'),
    h('p',h('b','Year only. '),'A year, or a month and a year.'),
    h('p',h('b','Uncertain. '),'An estimate such as “about 1700”, a limit such as “by 1700”, two dates to choose between, or a date that the record itself doubts.'),
    h('p',h('b','Father and mother. '),`“${RATING[0]}” and “${RATING[1]}” are the two ratings that count as accepted. “Possible, not proven” means a person is linked as a lead and waits for proof. “Accepted as unknown” means the search for that parent is set aside for now. “Not named” means nobody is linked at all.`),
    h('p',h('b','Possible ancestor. '),'At least one link between this person and the start of the tree is not proven yet.'),
    h('p',h('b','Sources, documents and journal. '),'Sources are the entries in the list of sources on the person’s page. Documents are the old pages attached to the person. The journal column counts the entries of the research journal that name the person, as the child or as the parent.'),
    h('p',h('b','Most missing first. '),'This order counts eight things for each person: an exact birth or baptism day, an exact death or burial day, a father, a mother, a home place on the map, a source, a document and a journal entry.'))))]}
 routes.review=async arg=>{const st=parse(arg),box=h('div.rv-page'),fill=M=>setKids(box,page(M,st,arg))
  const fail=()=>setKids(box,h('section.band',h('h1','Research by ancestor'),h('p.lede','The record could not be loaded. Check the connection and try again.'),h('p',{style:'margin-top:14px'},h('button.btn',{type:'button',onclick:()=>{box.replaceChildren(wait());model().then(M=>{if(M.v===VIEW)fill(M)},fail)}},'Try again'))))
  const wait=()=>h('section.band',h('h1','Research by ancestor'),h('p.lede',{role:'status'},'Reading the record for every ancestor. The first time takes a moment.'))
  if(done?.v===VIEW)fill(done);else{box.append(wait());model().then(M=>{if(M.v===VIEW)fill(M)},fail)}
  return {view:box}}
 // One person's checklist in words, for the profile page. Resolves to one element, or to null for living people, for Scott and
 // for anyone who is not an ancestor. The journal file is large, so it is only read here when it is already open or when
 // {journal:true} asks for it; otherwise the line counts the decisions the person's own page holds.
 window.researchCard=async(id,opt={})=>{let i=+id;if(P[i]?.m!=null)i=P[i].m;const p=P[i];if(!p||i===364||p.x||!(p.g>0))return null
  const d=await detail(i);if(hidden(p,d))return null
  const J=opt.journal||cache.journal?await load('journal').catch(()=>null):null,r={acc:p.b<2,...check(p,d,J?named(J).get(i)||0:0)},w=p.w,H=cap(his(w)),first=firstName(i),who=a=>h('a',{href:'#person-'+a},P[a].n)
  const date=(x,rite)=>x.k==='day'?'Exact day.':x.k==='rite'?`The ${rite} day is known. The day of the ${rite==='baptism'?'birth':'death'} is not.`:x.k==='year'?'Year only.':x.k==='unsure'?'Uncertain.':x.t?['None yet. The page says: ',x.t.length>90?x.t.slice(0,88)+'…':x.t]:'None yet.'
  const par=(s,t)=>s.k==='found'?['Found in records, ',who(s.id),'.']:s.k==='prob'?['Probable, ',who(s.id),'.']:s.k==='poss'?[`A possible ${t} is named, not proven yet: `,who(s.id),'.']:s.k==='ok'?['Accepted as unknown for now.',s.why?' '+s.why+'.':'']:'Not named yet.'
  const n=(c,one,more)=>c?`${num(c)} ${c===1?one:more}`:'no '+one,file=[n(r.src,'source listed','sources listed'),n(r.rec,'document attached','documents attached'),J?(r.jr?`named in ${n(r.jr,'journal entry','journal entries')}`:'not named in the journal'):r.log?n(r.log,`journal decision about ${his(w)} parents`,`journal decisions about ${his(w)} parents`):'']
  // The first thing still open, in the order a researcher would take it. It only says what is missing.
  const kids=down[i].filter(([k])=>k===364||P[k].g!=null),poss=[r.fa,r.mo].filter(s=>s.k==='poss'),none=[r.fa,r.mo].filter(s=>s.k==='none'),prob=[r.fa,r.mo].filter(s=>s.k==='prob'),role=w==='m'?'father':w==='f'?'mother':'parent',which=s=>s===r.fa?'father':'mother'
  const next=!r.acc?(kids.length&&kids.every(k=>k[1]>1)?[`Whether ${first} was the ${role} of `,who(kids[0][0]),' is not proven yet.']:`A link further down this line is not proven yet, so ${first} is a possible ancestor for now.`)
   :poss.length===2?['Possible parents are named, ',who(r.fa.id),' and ',who(r.mo.id),'. Neither link is proven yet.']:poss.length?[`A possible ${which(poss[0])} is named, `,who(poss[0].id),'. That link is not proven yet.']
   :none.length===2?'Neither parent is named yet.':none.length?`${H} ${which(none[0])} is not named yet.`
   :!r.src?`No source is listed on ${his(w)} page yet.`+(r.note?' The research notes say what was read.':''):r.b.k==='none'?'No birth date yet.':r.x.k==='none'?'No death date yet.'
   :prob.length===2?'Both parents are rated probable. No record settles those links yet.':prob.length?`${H} ${which(prob[0])} is rated probable. No record settles that link yet.`
   :r.b.k==='year'?'The birth date is known only to the year.':r.b.k==='unsure'?'The birth date is still uncertain.':r.x.k==='year'?'The death date is known only to the year.':r.x.k==='unsure'?'The death date is still uncertain.'
   :!r.rec?'No document is attached yet.':r.hm!=='map'?'No home place is on the map yet.':'Nothing on this list is open.'
  const back=VIEW.A.has(i)&&p.u.length?behind(i).size-1:0
  return h('section.rv-card',{'aria-label':'Where the research stands'},h('h3','Where the research stands'),!r.acc&&h('p',h('span.rv-tag','Possible ancestor')),
   h('dl.rv-cl',[['Birth date',date(r.b,'baptism')],['Death date',date(r.x,'burial')],['Father',par(r.fa,'father')],['Mother',par(r.mo,'mother')],['Home place',r.hm==='map'?['On the map, ',h('a',{href:'#atlas-'+p.j},p.h||'see the place'),'.']:r.hm==='other'?'No home place is chosen. Other places are on the map.':r.hm==='named'?`${p.h} is named, but it is not on the map yet.`:'None yet.'],['On file',cap(list2(file.filter(Boolean)))+'.']].map(([k,v])=>h('div',h('dt',k),h('dd',v)))),
   h('p.rv-next',h('b','Still open: '),next),h('p',h('a',{href:back?'#review-a'+i:'#review'},back?`The research for the ${num(back)} ${back===1?'ancestor':'ancestors'} behind ${him(w)}`:'Research by ancestor, the whole list')))}
}

;
// stops.js
// Where the lines stop, by place and by time (#stops). Scott, 2 Jan 2027: "add any features that help me review the status by
// generation, ancestor, or any other thoughtful or meaningful way". One church book, tax roll or court book can close many lines at
// once, so this page groups the line ends of the chosen tree by parish and by first known year. Every figure is counted from
// standing() (stand.js) and places.json when the page opens. The page states where the ends are and when. It gives no advice.
{const num=x=>x.toLocaleString('en-US'),nkey=s=>norm(s).replace(/\s+/g,' ').trim(),NUMW=['no','one','two','three','four','five']
// "Kuhmo (Kuhmoniemi)", "Hørsted, Hassing herred, Thisted Amt" and "Oulu city parish" are Kuhmo, Hørsted and Oulu.
const clean=s=>String(s||'').replace(/\s*\(.*$/,'').split(/\s*[,\/·]\s*/)[0].replace(/\s+(church village|city parish|parish|church|kirke|sogn)$/i,'').trim()
// When parish registers begin. Only these three statements are made, and each is already on this website.
const BOOKS={Denmark:{at:1645,say:'Denmark ordered parish registers in 1645 and 1646.',mark:'1645'},
 Finland:{at:1686,say:'Sweden’s Church Law of 1686 ordered parish registers for Finland as well.',mark:'1686'},
 Norway:{at:1680,to:1740,say:'Most Norwegian church books begin between the 1680s and the 1730s.',mark:'1680s to 1730s'}}
// Every place on the map gets a parish or municipality and a country, worked out once from its "about" pairs and its name.
const placed=d=>{if(d.wsR)return d.wsR
 const PL=new Map(d.places.map(p=>[p.i,p])),ab=new Map(d.places.map(p=>[p.i,Object.fromEntries(p.about||[])])),byName=new Map(d.places.map(p=>[p.n,p.i]))
 const c0=a=>String(a.Region||'').split(',').pop().trim(),C0=new Map;for(const a of ab.values())C0.set(c0(a),(C0.get(c0(a))||0)+1)
 // "Minnesota, USA" is the United States, and "Southern Denmark" is Denmark.
 const fixc=c=>{if(/^(USA|US)$/.test(c))return 'United States';const w=c.split(' ').pop();return w!==c&&C0.get(w)&&!(C0.get(c)>C0.get(w))?w:c}
 const regParts=a=>new Set(String(a.Region||'').split(/[,()\/]/).map(x=>nkey(clean(x))).filter(Boolean))
 const muni=a=>{const m=a.Municipality;return !m||/^(not recorded|unknown)/i.test(m)||regParts(a).has(nkey(clean(m)))?null:clean(m)}
 // Some places name another place on the map as their parish ("Kokkola, Finland"). Those are followed to that place.
 const parish=k=>{const v=ab.get(k).Parish;return !v||byName.has(v)?null:clean(v)}
 const parts=k=>{const drop=regParts(ab.get(k)),a=PL.get(k).n.split(/[,·]/).map(x=>x.trim()).filter(Boolean),b=a.filter(x=>!drop.has(nkey(clean(x))));return b.length?b:a}
 const known=new Map,learn=new Map,add=(t,c)=>{if(!t)return;const m=known.get(nkey(t))||known.set(nkey(t),{t,c:new Map}).get(nkey(t));m.c.set(c,(m.c.get(c)||0)+1)}
 for(const k of PL.keys()){const a=ab.get(k),c=fixc(c0(a)),v=parish(k);add(v,c);add(muni(a),c)
  // "Utgarden, Austmarka" has Vinger as its parish, so "Fagernes, Austmarka" belongs to Vinger too.
  if(v){const last=nkey(clean(parts(k).at(-1)));if(last&&last!==nkey(v))(learn.get(last)||learn.set(last,new Set).get(last)).add(v)}}
 const res=(k,deep=0)=>{const a=ab.get(k),n=PL.get(k).n,c=fixc(c0(a)),v=a.Parish
  if(v&&byName.has(v)&&byName.get(v)!==k&&deep<3){const r=res(byName.get(v),deep+1);return {t:r.t,c:c||r.c}}
  if(v)return {t:clean(v),c}
  const m=/^(.+?)\s+(?:church|parish|kirke)\b/i.exec(n);if(m)return {t:clean(m[1]),c}
  const ps=parts(k),last=clean(ps.at(-1))
  if(ps.length>1){if(known.has(nkey(last)))return {t:known.get(nkey(last)).t,c};const w=last.split(' ')[0];if(w.length>2&&known.has(nkey(w)))return {t:known.get(nkey(w)).t,c}
   const l=learn.get(nkey(last));if(l&&l.size===1)return {t:[...l][0],c}}
  const mu=muni(a);if(mu)return {t:mu,c}
  for(const x of String(a.Region||'').match(/\(([^)]*)\)/g)||[])for(const y of x.slice(1,-1).split(/[,\/]/))if(known.has(nkey(clean(y))))return {t:known.get(nkey(clean(y))).t,c}
  return {t:ps.length>1&&n.includes(',')&&!n.includes('·')?last:clean(ps[0]),c}}
 const R=new Map;for(const k of PL.keys())R.set(k,{...res(k),k})
 // A place name written on a person can be matched to a parish already on the map, or to the one farm of that name.
 const names=new Map([...known].map(([k,v])=>[k,v])),farm=new Map
 for(const r of R.values())if(!names.has(nkey(r.t)))names.set(nkey(r.t),{t:r.t,c:new Map([[r.c,1]])});else if(!names.get(nkey(r.t)).c.has(r.c))names.get(nkey(r.t)).c.set(r.c,1)
 for(const k of PL.keys()){const f=nkey(clean(PL.get(k).n));if(f)farm.set(f,farm.has(f)?null:k)}
 const text=t=>{if(!t)return null;const a=String(t).replace(/\([^)]*\)/g,'').split(/[,·]/).map(x=>x.trim()).filter(Boolean).reverse()
  for(const x of a){const m=names.get(nkey(clean(x)));if(m&&m.c.size===1)return {t:m.t,c:[...m.c.keys()][0]}}
  for(const x of a){const k=farm.get(nkey(clean(x)));if(k!=null)return {...R.get(k)}}
  return null}
 // Someone with no home place on the map may still be named at a place there. A farm they lived on comes before a church.
 const who=new Map;for(const p of d.places)for(const w of p.who||[])if(w[0]!=null)(who.get(w[0])||who.set(w[0],[]).get(w[0])).push([p.i,w[4]||''])
 const rank=c=>c.includes('h')?0:c.includes('f')?1:c===''?2:c.includes('c')?5:c.includes('o')?4:3
 const pick=i=>{const a=who.get(i);return a?a.slice().sort((x,y)=>rank(x[1])-rank(y[1])||x[0]-y[0])[0][0]:null}
 return d.wsR={PL,R,text,pick}}
// The part of a birth or death line after the date: "26 Mar 1700 · Pudasjärvi".
const after=t=>{const s=String(t||''),n=s.indexOf('·');return n<0?'':s.slice(n+1)}
const st={l:-1,c:'',k:'all',n:15,step:25,v:null,bin:null}
const SHOW=[['all','Every line end'],['end','Both parents missing'],['half','One parent missing'],['poss','A possible parent is named'],['none','No parent named yet'],['ok','Accepted as unknown']]
const isKind=(x,k)=>k==='all'||(k==='end'?!x.half:k==='half'?x.half:k==='none'?x.why==='none'||x.why==='new':x.why===k)
const yrs=a=>{const y=a.map(x=>P[x.i].y).filter(Boolean);if(!y.length)return '';const lo=Math.min(...y),hi=Math.max(...y);return lo===hi?String(lo):lo+' to '+hi}
// The people of one row. The reason is the Research page's own wording (gapWhy in stand.js), so the two pages never disagree.
const folk=(a,first=20)=>{const box=h('div'),rows=a.slice().sort((x,y)=>(P[y.i].y||0)-(P[x.i].y||0)||x.g-y.g);let n=first
 const draw=()=>box.replaceChildren(h('table.tbl.stack.ws-t',h('thead',h('tr',['Ancestor','Generation','First known year','Home place','Why the line stops here'].map(t=>h('th',t)))),h('tbody',rows.slice(0,n).map(x=>{const p=P[x.i];return h('tr',h('td',plink(x.i)),h('td',h('span.ph','Generation '),String(x.g)),h('td',h('span.ph','First known year '),p.y?String(p.y):'unknown'),h('td',h('span.ph','Home place '),p.h||h('span.soft','none written')),h('td',gapWhy(x)))}))),
  rows.length>n?h('p',{style:'margin-top:14px'},h('button.btn',{type:'button',onclick:()=>{n+=60;draw()}},`Show more (${num(rows.length-n)} left)`)):'')
 draw();return box}
// A row that opens. The people are only drawn when it is opened.
const openRow=(cls,sum,body)=>{const box=h('div.ws-in'),d=h('details.ws-p'+cls,h('summary',sum),box);d.addEventListener('toggle',()=>{if(d.open&&!box.firstChild)box.replaceChildren(...[body()].flat(3).filter(Boolean))});return d}
const hbar=(n,poss,top)=>h('span.ws-bar',{'aria-hidden':'true'},h('i.ws-en',{style:`width:${(n-poss)/top*100}%`}),h('i.ws-po',{style:`width:${poss/top*100}%`}))
const marks=extra=>h('p.ws-key.small',h('span',h('i.ws-en'),'The line stops here and nothing more is known'),h('span',h('i.ws-po'),'The line stops here, but a possible parent is named'),extra,h('span.soft','On other charts a fade-out means there is more behind. Nothing fades on this page, because everyone here is a line end.'))
routes.stops=async()=>{
 const [S,PD]=await Promise.all([standing(),load('places')]),M=placed(PD),now=new Date().getFullYear()
 if(st.v!==VIEW){st.v=VIEW;st.l=-1;st.c='';st.k='all';st.bin=null}st.n=15
 // The line ends of the chosen tree, as the Research page counts them. Living people and Scott are never among them.
 const ends=S.gaps.filter(x=>x.i!==364&&!P[x.i].x&&!(P[x.i].y>now-110&&P[x.i].e==null))
 // Birth and death lines are only read for the few people who have no place on the map and no home place that can be matched.
 const first=i=>{const p=P[i];if(p.j!=null&&M.R.has(p.j))return {...M.R.get(p.j),by:'home'};const k=M.pick(i);if(k!=null)return {...M.R.get(k),by:'map'};const r=M.text(p.h);return r?{...r,by:'text'}:null}
 const at=new Map,need=[];for(const x of ends){const r=first(x.i);r?at.set(x.i,r):need.push(x.i)}
 const D=new Map;if(need.length)try{for(const a of await Promise.all([...new Set(need.map(i=>Math.floor(i/200)))].map(k=>load('d'+k))))for(const d of a)D.set(d.i,d)}catch{}
 for(const i of need){const d=D.get(i)||{},b=M.text(after(d.born)),e=b?null:M.text(after(d.died));at.set(i,b?{...b,by:'born'}:e?{...e,by:'died'}:{t:null,c:'',by:P[i].h?'written':'none'})}
 const how={home:0,map:0,text:0,born:0,died:0,written:0,none:0};for(const x of ends)how[at.get(x.i).by]++
 const gid=x=>{const r=at.get(x.i);return r.t?nkey(r.t)+'|'+r.c:''},onMap=ends.filter(gid),off=ends.length-onMap.length
 // Groups: one per parish or municipality, with its country.
 const group=list=>{const G=new Map;for(const x of list){const r=at.get(x.i),id=gid(x);if(!id)continue;const g=G.get(id)||G.set(id,{id,t:r.t,c:r.c,a:[],pl:new Map}).get(id);g.a.push(x);if(r.k!=null)g.pl.set(r.k,(g.pl.get(r.k)||0)+1)}
  return [...G.values()].map(g=>({...g,n:g.a.length,poss:g.a.filter(x=>x.why==='poss').length})).sort((x,y)=>y.n-x.n||y.poss-x.poss||x.t.localeCompare(y.t))}
 const ALL=group(ends),lands=[...ALL.reduce((m,g)=>m.set(g.c,(m.get(g.c)||0)+g.n),new Map)].sort((x,y)=>y[1]-x[1]),land=c=>c||'No place on the map'
 if(st.c&&!lands.some(l=>l[0]===st.c))st.c=''
 // The finding at the top: how much of the whole sits in the three largest places. Places tied with the third are named too.
 const lead=()=>{if(!ends.length)return 'No line stops in this tree yet.';if(!ALL.length)return `None of the ${num(ends.length)} line ends has a place on the map yet.`
  if(ALL.length<4)return `The ${num(onMap.length)} line ends with a place are in ${NUMW[ALL.length]} ${ALL.length===1?'place':'places'}: ${PAIR(ALL.map(g=>g.t+' '+num(g.n)))}.`
  let k=3;while(k<5&&ALL[k]&&ALL[k].n===ALL[k-1].n)k++
  // More places are tied than can be named: keep only the places that hold more than the tied ones.
  if(ALL[k]&&ALL[k].n===ALL[k-1].n)k=ALL.findIndex(g=>g.n===ALL[k].n)
  if(k<1)return `No place stands out. The most that any one place holds is ${num(ALL[0].n)} of the ${num(ends.length)} line ends.`
  const top=ALL.slice(0,k),sum=top.reduce((s,g)=>s+g.n,0),f=sum/ends.length,near=[[1/4,'A quarter'],[1/3,'A third'],[1/2,'Half'],[2/3,'Two thirds'],[3/4,'Three quarters']].find(([v])=>Math.abs(f-v)<.012)
  return `${near?near[1]:num(sum)} of the ${num(ends.length)} line ends (${near?num(sum):Math.round(f*100)+'%'}) are in ${k===1?'one place':NUMW[k]+' places'}: ${PAIR(top.map(g=>g.t+' '+num(g.n)))}.`}
 const both=ends.filter(x=>!x.half).length,poss=ends.filter(x=>x.why==='poss').length,dated=ends.filter(x=>P[x.i].y)
 // The fifty years that hold the most first known years.
 const busy=(()=>{const m=new Map;for(const x of dated){const b=Math.floor(P[x.i].y/50)*50;m.set(b,(m.get(b)||0)+1)}return [...m].sort((x,y)=>y[1]-x[1]||x[0]-y[0])[0]})()
 const list=h('div'),time=h('div'),say=h('p.soft',{role:'status',style:'margin-top:14px'})
 const shown=()=>ends.filter(x=>isKind(x,st.k)&&inL(x.i,st.l)),inLand=x=>!st.c||at.get(x.i).c===st.c
 function drawPlaces(){const f=shown(),G=group(f.filter(inLand)),top=Math.max(1,...G.map(g=>g.n)),nowhere=st.c?[]:f.filter(x=>!gid(x)),wr=nowhere.filter(x=>at.get(x.i).by==='written'),no=nowhere.filter(x=>at.get(x.i).by==='none'),tot=G.reduce((s,g)=>s+g.n,0)+nowhere.length
  say.textContent=`${num(tot)} ${tot===1?'line end':'line ends'}${G.length?` in ${num(G.length)} ${G.length===1?'place':'places'}`:''}${nowhere.length?`, and ${num(nowhere.length)} of them with no place on the map`:''}. The place with the most comes first.`
  const row=g=>openRow('',[h('span.ws-name',h('b',g.t),h('small',land(g.c))),hbar(g.n,g.poss,top),h('b.ws-num',num(g.n)),h('span.ws-sub',`${g.n===1?'1 line stops here':num(g.n)+' lines stop here'}. ${g.poss?`${num(g.poss)} ${g.poss===1?'has':'have'} a possible parent named already`:'None has a possible parent named yet'}. ${yrs(g.a)?`First known ${yrs(g.a).includes(' to ')?'years '+yrs(g.a):'year '+yrs(g.a)}.`:'No year is known.'}`)],
   ()=>{const pl=[...g.pl].sort((x,y)=>y[1]-x[1]),hid=g.a.length-pl.reduce((s,x)=>s+x[1],0);return [pl.length?h('p.soft.small.ws-from','Places on the map counted here: ',pl.slice(0,8).flatMap(([k,n],j)=>[j?', ':'',h('a',{href:'#atlas-'+k},M.PL.get(k).n),' '+n]),pl.length>8?`, and ${pl.length-8} more`:'',hid?`. ${hid} more ${hid===1?'is':'are'} placed by a place name written on the person`:'','.'):h('p.soft.small.ws-from','Placed here by a place name written on the person. None of them has a place on the map yet.'),folk(g.a)]})
  list.replaceChildren(...[G.length?h('div.ws-list',G.slice(0,st.n).map(row)):!nowhere.length&&h('p.lede','None here.'),
   G.length>st.n&&h('p',{style:'margin-top:18px'},h('button.btn',{type:'button',onclick:()=>{st.n=999;drawPlaces()}},`Show all ${num(G.length)} places`)),
   nowhere.length&&h('div.ws-list.ws-off',h('h3','Not on the map'),wr.length&&openRow('',[h('span.ws-name',h('b','A place is written, but it is not on the map yet')),h('span'),h('b.ws-num',num(wr.length)),h('span.ws-sub','The record names a farm or village for these people. It cannot be tied to a parish from the map yet.')],()=>folk(wr)),
    no.length&&openRow('',[h('span.ws-name',h('b','No place at all')),h('span'),h('b.ws-num',num(no.length)),h('span.ws-sub','The record gives no place for these people.')],()=>folk(no)))].filter(Boolean))}
 function drawTime(){const f=shown().filter(inLand),ys=f.map(x=>P[x.i].y).filter(Boolean),step=st.step
  if(!ys.length){time.replaceChildren(h('p.lede','No line end here has a first known year.'));return}
  const lo=Math.floor(Math.min(...ys)/step)*step,hi=(Math.floor(Math.max(...ys)/step)+1)*step,bins=[];for(let y=lo;y<hi;y+=step)bins.push(y)
  const pos=y=>Math.max(0,Math.min(100,(y-lo)/(hi-lo)*100))+'%',by=new Map;for(const x of f){const c=at.get(x.i).c;(by.get(c)||by.set(c,[]).get(c)).push(x)}
  const tick=bins.length>12?100:50,C=[...by].sort((x,y)=>y[1].length-x[1].length),big=C.filter(c=>c[1].filter(x=>P[x.i].y).length>=8||C.length===1),small=C.filter(c=>!big.includes(c))
  const chart=([c,a])=>{const d=a.filter(x=>P[x.i].y),none=a.filter(x=>!P[x.i].y),rows=bins.map(y=>{const m=d.filter(x=>P[x.i].y>=y&&P[x.i].y<y+step);return {y,m,n:m.length,p:m.filter(x=>x.why==='poss').length}}),top=Math.max(1,...rows.map(r=>r.n)),B=BOOKS[c],peak=rows.reduce((x,r)=>r.n>x.n?r:x,rows[0]),under=h('div.ws-pick')
   const open=r=>{st.bin=r?c+'|'+r.y:null;for(const b of cols.children)b.setAttribute('aria-pressed',String(!!r&&+b.dataset.y===r.y));under.replaceChildren(...(r?[h('h4',`${land(c)}, first known year ${r.y} to ${r.y+step-1}: ${num(r.n)} ${r.n===1?'line end':'line ends'}`),folk(r.m,12)]:[]))}
   const cols=h('div.ws-cols',rows.map(r=>h('button.ws-col',{type:'button','data-y':r.y,disabled:!r.n,'aria-pressed':'false','aria-label':`${r.y} to ${r.y+step-1}: ${r.n} line ends${r.p?', '+r.p+' with a possible parent named':''}`,title:`${r.y} to ${r.y+step-1}: ${r.n}`,onclick:()=>open(st.bin===c+'|'+r.y?null:r)},r.n?h('span.ws-v',String(r.n)):'',h('i.ws-po',{style:`height:${r.p/top*100}%`}),h('i.ws-en',{style:`height:${(r.n-r.p)/top*100}%`}))))
   const before=B?d.filter(x=>P[x.i].y<B.at).length:0,mid=B?.to?d.filter(x=>P[x.i].y>=B.at&&P[x.i].y<B.to).length:0
   const out=h('div.ws-land',h('div.ws-say',h('h3',land(c)),h('p',h('b',num(a.length)),` ${a.length===1?'line end':'line ends'}. `,d.length?`${yrs(d).includes(' to ')?'The first known years run from '+yrs(d):'The only first known year is '+yrs(d)}. The ${step} years with the most are ${peak.y} to ${peak.y+step-1}, with ${num(peak.n)}.`:''),
     B?h('p.ws-books',h('b',B.say),d.length?` ${num(before)} of the ${num(d.length)} line ends with a year are first known before ${B.at}${B.to?`, and ${num(mid)} between ${B.at} and ${B.to-1}`:''}.`:''):h('p.soft.small','This website does not say when parish registers begin in this country.'),
     none.length?openRow('.ws-mini',[h('span.ws-name',`${num(none.length)} more ${none.length===1?'has':'have'} no year in the record`)],()=>folk(none,12)):''),
    h('div.ws-chart',{role:'group','aria-label':`${land(c)}: line ends by first known year. Choose a column to list the people.`},h('div.ws-plot',B&&B.at>lo&&B.at<hi?h('span.ws-wall'+(B.to?'.band':'')+((B.to||B.at)-lo>(hi-lo)*.6?'.flip':''),{style:`left:${pos(B.at)}`+(B.to?`;width:calc(${pos(B.to)} - ${pos(B.at)})`:''),'aria-hidden':'true'},h('em',B.mark)):'',cols),
     h('div.ws-axis',{'aria-hidden':'true'},bins.filter(y=>y%tick===0).map(y=>h('span',{style:`left:${pos(y)}`},String(y))))),under)
   if(st.bin&&st.bin.startsWith(c+'|')){const r=rows.find(r=>c+'|'+r.y===st.bin);if(r&&r.n)open(r)}
   return out}
  time.replaceChildren(...big.map(chart),small.length?h('div.ws-rest',h('h3','Smaller groups'),small.map(([c,a])=>openRow('.ws-mini',[h('span.ws-name',h('b',land(c)),`: ${num(a.length)} ${a.length===1?'line end':'line ends'}${yrs(a)?', first known '+(yrs(a).includes(' to ')?'years ':'year ')+yrs(a):''}`)],()=>folk(a,12)))):'')}
 const redraw=()=>{st.n=15;drawPlaces();drawTime()}
 const sel=(id,k,label,o)=>h('select',{id,'aria-label':label,onchange:e=>{const v=e.target.value;st[k]=k==='l'?+v:v;st.bin=null;redraw()}},o.map(([v,t])=>h('option',{value:v,selected:st[k]===v},t)))
 const seg=h('div.seg',{role:'group','aria-label':'Width of each column'},[[25,'25 years'],[50,'50 years']].map(([v,t])=>h('button',{type:'button','aria-pressed':String(st.step===v),onclick:e=>{st.step=v;st.bin=null;for(const b of seg.children)b.setAttribute('aria-pressed',String(b===e.currentTarget));drawTime()}},t)))
 redraw()
 const whose=VIEW.all?'the whole tree':VIEW.one!=null?`the ${VIEW.s} line`:`${VIEW.s}’s side`
 return {view:[
  h('section.band',h('h1','Where the lines stop'),h('p.lede.ws-lead',lead()),
   h('p.soft',{style:'margin-top:10px;max-width:70ch'},`A line end is an ancestor with no proven father, no proven mother, or neither. This page counts them for ${whose} and sorts them by the parish they are tied to and by their first known year, because one church book, tax roll or court book can answer for many of them at once.`),
   h('div.whys.ws-tiles',[[ends.length,'line ends in all'],[both,'of them have both parents missing'],[ends.length-both,'have one parent found and the other missing'],[poss,'have a possible parent named, waiting for proof'],[ALL.length,ALL.length===1?'place holds them':'places hold them'],[how.none,how.none===1?'line end has no place at all':'line ends have no place at all']].map(([n,t])=>h('div',h('b',num(n)),h('span',t)))),
   busy?h('p.soft',{style:'margin-top:16px;max-width:70ch'},`The fifty years with the most first known years are ${busy[0]} to ${busy[0]+49}, with ${num(busy[1])} line ends.`,ends.length>dated.length?` ${num(ends.length-dated.length)} line ends have no year at all.`:''):'',
   h('p.row',{style:'margin-top:18px'},h('a.btn',{href:'#research'},'Research'),h('a.btn',{href:'#depth'},'The chart of every line'))),
  h('section.band.wash',h('h2','By place'),h('p.soft',{style:'margin-top:8px;max-width:70ch'},'Each row is one parish. Where the map gives no parish, the row is the municipality, which is the local district of today. Open a row to see the people, the most recent first. A line stops at an ancestor whose parents are not proven. It does not mean the old books run out there.'),
   h('div.row',{style:'margin-top:16px'},VIEW.lines.length>1&&sel('wsl','l','Family line',lineOpts('All families')),lands.length>1&&sel('wsc','c','Country',[['','All countries'],...lands.map(([c,n])=>[c,`${land(c)} (${num(n)})`])]),sel('wsk','k','Show',SHOW)),
   say,marks(),list),
  h('section.band',h('div.split2',h('h2','By time'),seg),h('p.soft',{style:'margin-top:8px;max-width:72ch'},'Each column counts the line ends whose first known year falls in those years. The first known year is the earliest year the record gives for a person. It is often a birth year, but it can be a marriage, a tax list or a death. The family, country and kind chosen above apply here too. Choose a column to list the people.'),
   h('div.why.ws-why',h('h3','Before the church books'),h('p','Before the books a line can only be followed through tax rolls, court records, land deeds and probates. A probate is the official list of what a dead person owned, made to share it among the heirs.'),h('p.soft','A person’s parents were born a generation earlier. So a line can stop some years after the books begin and still be waiting for a record from before them.')),
   marks(h('span',h('i.ws-wl'),'When the parish registers begin')),time),
  h('section.band.wash',h('h2','How this page counts'),
   h('p',{style:'margin-top:10px;max-width:72ch'},`The Research page counts ${num(S.ends.length)} lines that stop with both parents missing, and ${num(S.half.length)} ancestors with one parent found and the other missing. This page counts both together, ${num(S.gaps.length)}, because in each case a parent is still to be found. Of the ${num(poss)} with a possible parent named, ${num(ends.filter(x=>x.why==='poss'&&!x.half).length)} have both parents missing and ${num(ends.filter(x=>x.why==='poss'&&x.half).length)} have one parent found.`,ends.length<S.gaps.length?` ${num(S.gaps.length-ends.length)} of them are left out here to keep recent people private.`:''),
   h('p',{style:'margin-top:10px;max-width:72ch'},`Where each person is placed: ${num(how.home)} by their home place on the map. ${num(how.map)} by another place on the map where the record names them. ${num(how.text+how.born+how.died)} by a place name written on the person that matches a parish or a single farm on the map (${num(how.text)} from the home place, ${num(how.born)} from the birth line and ${num(how.died)} from the death line). ${num(how.written)} have a place written that cannot be matched yet, and ${num(how.none)} have no place at all.`),
   h('p.soft',{style:'margin-top:10px;max-width:72ch'},'A place counts under its parish where the map names one, and otherwise under its municipality. Someone who moved is counted once, at the home place the record gives. An ancestor who is on two family lines is counted once in the totals and shows under both families in the family filter.'))]}}
}

;
// geo.js
// Geography for "Who lived where" (where.js). No people here. GEO.T: country, county, district, parishes, by the old borders the church books follow
// (Danish amt and herred, Finnish and Norwegian counties before the reforms). GEO.N: farms and old spellings in each parish. GEO.A: other spellings of a parish. GEO.D: map dots by
// name, each checked against the official parish borders on 1 January 2027. A dot that is not listed falls back to the map's own parish field.
const GEO={"T":{"Denmark":{"Thisted County":{"Hillerslev":["Hillerslev","Kåstrup","Sennels","Hunstrup","Østerild","Hjardemål","Tved","Nors","Ræhr","Vigsø","Øster Vandet","Vester Vandet","Klitmøller"],"Hundborg":["Skinnerup","Hundborg","Jannerup","Kallerup","Sjørring","Torsted","Skjoldborg","Thisted"],"Hassing":["Hørsted","Hørdum","Sønderhå","Snedsted","Stagstrup"],"Refs":["Gettrup","Vestervig"]},"Viborg County":{"Lysgård":["Thorning","Elsborg","Levring","Vium","Hinge","Højbjerg","Hørup"],"Fjends":["Vroue","Frederiks"],"Middelsom":["Vindum","Vester Velling","Øster Velling","Skjern","Sønder Vinge","Torup","Langå"],"Nørlyng":["Asmild","Viborg"],"Hids":["Serup","Balle"],"Sønderlyng":["Ålum","Hammershøj","Vorning","Tjele"],"Houlbjerg":["Gullev","Sahl"],"Rinds":["Testrup","Simested","Vester Tostrup"]},"Aalborg County":{"Slet":["Skarp Salling"],"Gislum":["Binderup"],"Års":["Ejdrup","Ulstrup"],"Fleskum":["Ferslev"]},"Randers County":{"Støvring":["Mellerup"],"Onsild":["Hem"],"Gjerlev":["Udbyneder"],"Randers town":["Randers"]},"Ribe County":{"":["Ribe"]},"Vejle County":{"":["Fredericia"]},"Skanderborg County":{"":["Horsens"]},"Frederiksborg County":{"":["Tikøb"]},"Copenhagen":{"":["Copenhagen"]}},"Finland":{"Oulu County":{"Pudasjärvi and the northeast":["Pudasjärvi","Ranua","Kuusamo"],"Oulu and the lower rivers":["Oulu","Oulujoki","Ii","Ylikiiminki","Kiiminki","Haukipudas","Muhos","Utajärvi","Säräisniemi","Siikajoki","Simo","Kempele","Oulunsalo"],"Kainuu":["Paltamo","Puolanka","Suomussalmi","Hyrynsalmi","Sotkamo","Kuhmo"],"Raahe and the southern rivers":["Raahe","Vihanti","Pyhäjoki","Kalajoki","Ylivieska","Nivala","Liminka","Paavola"]},"Vaasa County":{"Kokkola coast":["Kokkola","Kälviä","Lohtaja","Kannus","Toholampi","Kronoby","Alaveteli","Terjärv"],"Perho river and inland":["Veteli","Kaustinen","Halsua","Lestijärvi","Evijärvi","Lappajärvi","Vimpeli","Kauhava","Viitasaari","Jurva"]},"Savo":{"Savo":["Juva","Rantasalmi","Mikkeli"]},"Kuopio County":{"":["Rautalampi","Pielavesi"]},"Central Finland":{"":["Laukaa"]}},"Norway":{"Sogn og Fjordane":{"":["Aurland","Vik","Leikanger","Luster","Førde","Innvik","Sogndal","Hafslo"]},"Hedmark":{"":["Vinger","Eidskog","Brandval","Trysil","Elverum","Hof"]},"Hordaland":{"":["Bergen"]},"Vest-Agder":{"":["Kristiansand"]},"Østfold":{"":["Halden","Fredrikstad"]},"Oslo":{"":["Oslo"]},"Buskerud":{"":["Kongsberg","Hole"]},"Sør-Trøndelag":{"":["Trondheim","Røros","Meldal"]},"Møre og Romsdal":{"":["Norddal"]},"Telemark":{"":["Bø","Skien"]},"Oppland":{"":["Østre Gausdal"]},"Finnmark":{"":["Vardø","Sør-Varanger"]},"Akershus":{"":["Eidsvoll"]}},"Sweden":{"Värmland":{"":["Gräsmark"]}}},"N":{"Denmark":{"Thorning":["Ungstrup","Ildkom","Ildkum","Knudstrup","Skræ","Frederiksmose","Stenrøgel","Kjærsholm","Vattrup"],"Hillerslev":["Kjelstrup","Kelstrup","Skovsted","Brund","Lille Hillerslev","Gammel Hillerslev","Kortegaard"],"Hunstrup":["Kløv","Klastrup","Lynderup","Lynnerup"],"Hørup":["Almtoft","Kjellerup"],"Simested":["Guldager"],"Vester Velling":["Terp"],"Levring":["Midstrup"],"Snedsted":["Årup","Aarup","Gjersbøl"],"Jannerup":["Snejstrup","Snedstrup"],"Sønder Vinge":["Rønge"],"Serup":["Resdal"],"Ejdrup":["Skjørbæk"],"Elsborg":["Mosgård","Moesgaard"],"Asmild":["Overlund"],"Skjoldborg":["Støvring"],"Østerild":["Hovsør"],"Skjern":["Løvskal"],"Vorning":["Hvidding"],"Ræhr":["Sårup"],"Balle":["Hvinningdal"],"Hem":["Kvottrup"],"Ulstrup":["Søttrup"],"Tved":["Ballerum"],"Hørsted":["Tyrhove","Tyrhov"],"Skarp Salling":[],"Højbjerg":["Høbjerg","Palstrup","Tange"],"Hjardemål":["Hjardemaal"],"Kåstrup":["Kaastrup"],"Torsted":["Thorsted"],"Binderup":["Store Binderup"],"Copenhagen":["København"],"Ålum":["Aalum"],"Thisted":["Tingstrup"]},"Finland":{"Ii":["Yli-Ii","Tannila","Karjala","Ijo"],"Kronoby":["Svinkrok","Storskrubb","Finholm","Sunde"],"Terjärv":["Teerijärvi"],"Kokkola":["Kankkonen","Närvilä"],"Alaveteli":[],"Kälviä":["Kelviå","Riippa","Krekilä","Vähä-Peitso"],"Lohtaja":[],"Veteli":["Räyrinki"],"Raahe":["Salo"],"Oulu":["Oulunsuu"],"Oulujoki":["Sangijärvi","Marttila"],"Muhos":["Laitasaari","Hämälä no. 4"],"Utajärvi":["Niska"],"Pudasjärvi":["Livo","Pintamo","Pindama","Jongu","Jonku","Hetejärvi","Kynsijärvi","Sotkajärvi","Kollaja","Korpinen","Tyräjärvi","Parkkila","Puhos","Jokijärvi","Siurua","Naamanka","Namanga","Aittajärvi","Kaukua","Jongu"],"Kuhmo":["Lentua","Katerma","Lentiira"],"Sotkamo":["Nuasjärvi","Alasotkamo"],"Puolanka":["Suolijärvi"],"Suomussalmi":[],"Paltamo":[],"Ranua":["Simojärvi"],"Kuusamo":["Raistakka","Kitka","Jurmu"],"Simo":["Kärppälä"],"Viitasaari":["Kumpulamäki"],"Nivala":["Harju","Pidisjärvi"]},"Norway":{"Aurland":["Bjelde","Midje","Nesbø","Tærum","Loven","Onstad","Steine","Veum","Ty","Kvam","Vinjum","Flåm","Fretheim","Undredal","Stigen","Nedberge","Dyrdal"],"Vik":["Stadheim","Hove","Føli","Grønsberg","Hønsi","Åse","Sæbø","Moene","Vikøren","Seimsøyri and Lilleøren","Ofstedal","Mørkeskog","Tryti","Fjærestad","Tenål","Nummedal","Refsdal","Vikøyri","Vange"],"Leikanger":["Lagmannsås","Bøyum","Fjærland","Fresvik"],"Luster":["Flahamar","Tandle","Solvorn","Kroken","Krogen"],"Vinger":["Fagernes","Skullerud","Kolbjørnsrud","Hammer","Østgaarden","Utgarden","Jonsrud","Masterud","Karterud","Åserud","Tomteberget","Vastaberget","Svartberget","Aronstorpet","Holer","Holeråa","Tekstebakken","Børslungen","Boger","Nordre Nord","Ovra","Øyset","Haug","Solberg","Sagen","Bottilsrud","Mangen","Punnerud","Gumpingsrud","Hagen","Purkanshagen","Sigernesholen","Føsker","Austmarka","Østmarka","Kongsvinger","Fagernæs","Skulerud","Nytorpet","Merildsagen","Fagernæstangen","Midtskog","Kabberud"],"Eidskog":["Pramhus","Trandem","Åklangberget","Grasmo","Buholtet","Billingsø","Matrand","Gjermshus","Magnor","Hundkjølen"],"Brandval":["Viker","Lindberget"],"Trysil":["Sætre"],"Innvik":["Stryn","Glomnæs","Glomnes","Brekke","Rake","Nordfjord","Flo","Grov","Oppstryn"],"Halden":[],"Trondheim":["Trondhjem"],"Oslo":[],"Sør-Varanger":["Kirkenes","Kirkkoniemi"]}},"A":{"Finland":{"Kokkola":["Karleby","Kaarlela","Kaarela","Gamlakarleby"],"Veteli":["Vetil"],"Alaveteli":["Nedervetil"],"Lohtaja":["Lohtå","Lochteå"],"Kaustinen":["Kaustby"],"Ylikiiminki":["Öfverkiming","Öfverkiiming"],"Kiiminki":["Nederkiming"],"Suomussalmi":["Kianta"],"Puolanka":["Puolango"],"Oulu":["Uleåborg"],"Raahe":["Brahestad"],"Kronoby":["Kruunupyy"]},"Norway":{"Oslo":["Christiania","Kristiania"],"Halden":["Fredrikshald"]},"Denmark":{"Skarp Salling":["Salling"],"Hem":["Hem ved Mariager"]}},"D":{"Finland":{"Veteli":["Kainu, Veteli","Veteli, Finland"],"Kaustinen":["Nikula, Kaustinen","Kaustinen, Finland"],"Kokkola":["Korplax, Kokkola","Palo, Kokkola","Närvilä, Kokkola","Hilli, Kokkola","Rödsö, Kokkola","Kaustar, Kokkola","Kokkola, Finland"],"Kronoby":["Finholm, Kronoby","Sunde, Kronoby","Påras, Kronoby","Kruunupyy, Finland","Skrubb (Storskrubb), Kronoby"],"Kälviä":["Hyyppä, Kälviä","Kälviä parish, Kokkola","Vuolle (Wuolte), Kälviä","Tuomaala","Peitso (Lill-Peitså), Kälviä"],"Lohtaja":["Hillilä, Lohtaja","Lohtaja","Marinkainen, Lohtaja","Koskenkylä · Kolppanen and Herlevi"],"Halsua":["Halsua, Finland"],"Kannus":["Kannus, Finland"],"Alaveteli":["Alaveteli, Finland","Markusbacka, Alaveteli"],"Lestijärvi":["Lestijärvi, Finland"],"Toholampi":["Toholampi, Finland"],"Suomussalmi":["Peranganniemi, Suomussalmi","Kiannanniemi, Suomussalmi","Näljänkä, Suomussalmi"],"Kuhmo":["Kuhmo (Kuhmoniemi)","Katerma, Kuhmo","Kyllölä, Lentua, Kuhmo","Lentua, Kuhmo","Pulkkila, Lentua, Kuhmo"],"Sotkamo":["Alasotkamo, Sotkamo","Jormasjärvi, Sotkamo","Sotkamo, Finland","Nuasjärvi, Sotkamo"],"Puolanka":["Puolanka, Kainuu","Suolijärvi, Puolanka","Väyrälä (Väyrylä), Puolanka"],"Paltamo":["Paltamo, Kainuu"],"Kuusamo":["Raistakka, Posio","Ahola, Posio","Posio district (Kuusamo parish)","Soivio, Kuusamo","Kitka, Kuusamo","Kuusamo","Lämsä district (Kuusamo parish)"],"Ranua":["Petäjäjärvi / Kuha, Ranua","Ranua","Simojärvi (Toljamo settlement)"],"Raahe":["Raahe (Brahestad)"],"Pudasjärvi":["Pintamo, Pudasjärvi","Mursu, Pudasjärvi","Siira, Sotkajärvi, Pudasjärvi","Oinas, Hetejärvi, Pudasjärvi","Tyräjärvi (now in Taivalkoski)","Kynsijärvi, Posio","Kollaja, Pudasjärvi","Kurki (Kurjenkylä), Pudasjärvi","Livo, Pudasjärvi","Mäntyjärvi (Mändyjärvi) farm No. 32, Pudasjärvi","Pudasjärvi church village","Sirniö (¼ farm), Pudasjärvi","Aittojärvi, Pudasjärvi","Jonku, Pudasjärvi","Puhos, Pudasjärvi","Hetejärvi, Pudasjärvi","Sotkajärvi, Pudasjärvi","Mertala No. 47","Siurua","Saarijärvi","Naamanka (Namanga), Pudasjärvi"],"Vihanti":["Ahola, Vihanti","Vihanti, Finland"],"Ylikiiminki":["Karahka, Ylikiiminki","Jolos, Ylikiiminki","Juopuli, Ylikiiminki","Vesala, Ylikiiminki","Ylikiiminki, Finland"],"Ii":["Ii","Karjalankylä (Kariala), Ii","Tannila, Ii","Oijärvi, Ii (Erkkilänaho)"],"Kalajoki":["Kalajoki","Siironen (village), Kalajoki"],"Muhos":["Hangaskangas (Laitasaari No. 43), Muhos","Kärnä farm (Laitasaari No. 1), Muhos","Kondu farm (Laitasaari No. 31), Muhos","Laitasaari, Muhos","Määttä-Rönkkö farm (Laitasaari No. 18), Muhos","Muhos","Hämälä no. 4, Laitasaari","Perttunen no. 21, Laitasaari","Määttä no. 29 · Wiinikka family, Laitasaari","Hyrkäs no. 12, Laitasaari","Kosunen no. 9, Laitasaari","Määttä no. 17, Laitasaari","Määttä no. 16, Laitasaari","Huovila No. 32","Lusikka No. 62","Vuotunki (Wuotungi), Utajärvi"],"Oulu":["Oulu (city parish)"],"Kiiminki":["Huttukylä, Kiiminki","Kiiminki, Finland"],"Haukipudas":["Haukipudas, Finland"],"Pyhäjoki":["Pyhäjoki, Finland"],"Utajärvi":["Juorkuna, Utajärvi","Sangijärvi (Pirttikoski farm No. 19), Utajärvi","Särkijärvi, Utajärvi","Utajärvi","Sanginkylä, Utajärvi","Kemilä","Niska, Utajärvi"],"Säräisniemi":["Oterma, Vaala","Säräisniemi, Vaala","Veneheitto, Vaala"],"Ylivieska":["Ylivieska, Finland","Seppälä, Raudaskylä","Raudaskoski (Raudaskylä), Ylivieska"],"Terjärv":["Hästbacka, Terjärv","Terjärv (Teerijärvi), Finland"],"Evijärvi":["Evijärvi, Finland"],"Kauhava":["Kauhava, Finland"],"Lappajärvi":["Lappajärvi, Finland"],"Vimpeli":["Vimpeli, Finland"],"Juva":["Juva, Finland"],"Rantasalmi":["Rantasalmi, Finland"],"Laukaa":["Valkola, Laukaa"],"Mikkeli":["Mikkeli, Finland"],"Liminka":["Liminka"],"Rautalampi":["Rautalampi parish"],"Nivala":["Katajala","Nivala, Finland"],"Oulunsalo":["Oulunsalo, Finland"],"Oulujoki":["Oulujoki, Finland"],"Viitasaari":["Viitasaari, Finland"]},"Norway":{"Eidskog":["Åklangberget, Eidskog","Pramhus, Eidskog","Søndre Gjermshus (Gjermshus), Eidskog","Trandem (farm), Eidskog","Grasmo, Eidskog","Matrand, Eidskog","Buholtet, Eidskog","Langfoss, Eidskog","Nordre Pramhus","Billingsø"],"Vinger":["Åserud (Aaserud), Vinger","Fagernes, Austmarka","Føsker (Vinger)","Karterud, Vinger","Kolbjørnsrud, Vinger","Masterud, Vinger","Maurbakken, under Karterud","Østmarka (Austmarka), Vinger","Skullerud (Skulerud), Austmarka","Søndre Svartberget · Varaldskogen","Vinger (Kongsvinger)","Øvre Sigernesholen, Vinger","Aronstorpet, Varaldskogen","Tomteberget, Fagernes","Østre Vastaberget, Vinger","Søndre Holeråa, Vinger","Tekstebakken, Skinnarbøl","Jonsrud, Austmarka","Holer · Søndre Holer, Vinger","Utgarden, Austmarka","Ovra, Vinger","Østgaarden (Austgarden)","Lier (farm), Vinger","Kongsvinger Fortress","Solberg (Nordre Solberg)","Holmby","Hamar (Hammer)","Boger","Øvre Øyset (Øiset)","Bottilsrud","Børslungen (Bøslungen)","Børslungsæter (Bøslungsætra)","Nor (Nordre Nord), Vinger","Kabberud, Vinger"],"Bergen":["Bergen"],"Aurland":["Bjelde (Belle), Aurland","Dyrdal, Aurland","Flåm, Aurland","Fretheim, Flåm","Loven (now Låvi), Aurland","Midje, Aurland","Nedberge (Nedbergo), Undredal","Nesbø (Næsbø), Aurland","Onstad, Aurland","Steine, Vassbygdi, Aurland","Tærum (now Tero), Aurland","Ty, Aurland","Veum (now Veim), Vassbygdi, Aurland","Kvam, Aurland","Stigen, Aurland","Aurlandsvangen (Vangen), Aurland","Vinjane (Vinjum)"],"Brandval":["Øvre Lindberget, Brandval","Viker, Brandval"],"Trysil":["Trysil, Sætre district","Sætre (Vestre Sætre)"],"Vik":["Vikøyri · Vik i Sogn","Stadheim (Stadem) · Vik","Hove, Vik","Grønsberg, Vik","Åse (Aase), Vik","Føli (Følie), Vik","Hønsi, Vik","Vange · Vik","Moane (Moene)","Sæbø","Vik parsonage (Grov)"],"Halden":["Halden (Fredrikshald)"],"Røros":["Røros"],"Kristiansand":["Kristiansand"],"Trondheim":["Trondheim, Norway"],"Oslo":["Oslo (Christiania), Norway"],"Kongsberg":["Kongsberg, Norway"],"Fredrikstad":["Fredrikstad, Norway"],"Luster":["Luster, Norway","Tandle (Tandla), Luster","Flahamar (Flahammer) · Luster","Kroken, Luster"],"Leikanger":["Leikanger, Norway","Lagmannsås (Fresvik)","Bøyum, Fjærland"],"Norddal":["Norddal, Sunnmøre"],"Innvik":["Brekke (Brække), Stryn","Glomnes (Glomnæs), Stryn","Grov, Stryn","Innvik, Nordfjord","Øvre Flo, Stryn","Oppstryn, Stryn","Utvik, Nordfjord"],"Vardø":["Vardø, Finnmark"],"Sør-Varanger":["Kirkenes (Kirkkoniemi)"],"Hole":["Hole parish"],"Førde":["Førde, Sunnfjord"],"Skien":["Skien"],"Elverum":["Elverum"],"Eidsvoll":["Eidsvoll"],"Meldal":["Løkken Verk, Orkland"],"Bø":["Bø, Telemark"],"Hafslo":["Hafslo, Luster"]},"Denmark":{"Tikøb":["Tikøb · Zealand"],"Ribe":["Ribe"],"Copenhagen":["Copenhagen · Royal chapel"],"Fredericia":["Fredericia"],"Vestervig":["Vestervig, Thy"],"Randers":["Randers (Sankt Mortens parish)"],"Torsted":["Thorsted, Thy"],"Binderup":["Store Binderup"],"Ålum":["Ålum (Aalum)"],"Snedsted":["Elsted, Snedsted parish","Gjersbøl, Snedsted parish","Snedsted, Thy","Årup (Aarup), Snedsted parish"],"Gettrup":["Gettrup, Thy","Kobberø village, Gettrup parish"],"Hillerslev":["Hillerslev, Thy","Kjelstrup (Kelstrup), Hillerslev parish","Skovsted, Hillerslev parish","Brund, Hillerslev parish","Lille Hillerslev, Hillerslev parish"],"Hjardemål":["Hjardemål, Thy"],"Hørdum":["Hørdum, Thy"],"Hørsted":["Hørsted, Thy","Tyrhove, Hørsted"],"Hundborg":["Hundborg, Thy"],"Hunstrup":["Hunstrup, Thy","Kløv, Hunstrup parish","Klastrup, Thy"],"Jannerup":["Jannerup, Thy","Snejstrup (Snedstrup), Jannerup parish"],"Kallerup":["Kallerup, Thy"],"Thorning":["Kjærsholm Mølle (Thorning parish)","Thorning","Thorning, farm no. 5 (Christen Michelsen, 1683)","Ungstrup (Thorning parish)","Vattrup (Thorning parish)","E Thueninghus (Blicheregnens Museum), Thorning"],"Skjern":["Løvskal (Skjern parish)","Skjern Kirkegård (Skjern parish, Viborg Municipality)"],"Tved":["Østre Ballerum, Tved parish","Tved, Thy"],"Højbjerg":["Palstrup (manor, landlord of Thorning farms)","Tange, near Bjerringbro"],"Serup":["Resdal (Serup parish)"],"Sønder Vinge":["Rønge, Sønder Vinge parish","Sønder Vinge"],"Sennels":["Sennels, Thy"],"Sjørring":["Sjørring, Thy","Dollerup, Sjørring parish"],"Skarp Salling":["Skarp Salling"],"Skinnerup":["Skinnerup, Thy"],"Ejdrup":["Skjørbæk (Ejdrup parish)"],"Torup":["Torup (Viborg Amt)"],"Vester Velling":["Vester Velling"],"Viborg":["Viborg"],"Vroue":["Vroue, Viborg Amt"],"Asmild":["Asmild Church, Viborg","Asmildkloster, Asmild","Overlund, Asmild","Holmsgård, Lille Asmild"],"Elsborg":["Elsborg Church, Viborg"],"Levring":["Levring, Silkeborg"],"Vindum":["Vindum Church, Viborg","Brandstrup, Vindum parish"],"Frederiks":["Grønhøj (once Frederikshøj)","Havredal (once Frederikshede)","Frederiks"],"Skjoldborg":["Skjoldborg, Thy"],"Stagstrup":["Stagstrup, Thy"],"Nors":["Nors, Thy"],"Gullev":["Gullev, near Bjerringbro"],"Kåstrup":["Kåstrup, Thy"],"Øster Vandet":["Øster Vandet, Thy"],"Østerild":["Østerild, Thy","Hovsør, Østerild parish"],"Hinge":["Hinge, near Kjellerup"],"Hammershøj":["Hammershøj, near Viborg"],"Vester Vandet":["Vester Vandet, Thy"],"Mellerup":["Mellerup, on Randers Fjord"],"Testrup":["Testrup, near Aalestrup"],"Vorning":["Hvidding, near Viborg","Vorning"],"Ræhr":["Sårup, Thy"],"Langå":["Langå"],"Ferslev":["Ferslev, Aalborg"],"Ulstrup":["Søttrup, Ulstrup parish"],"Balle":["Hvinningdal, Balle parish"],"Hem":["Hem ved Mariager, Hem parish"],"Tjele":["Tjele"],"Sahl":["Sahl, near Bjerringbro"],"Øster Velling":["Øster Velling"],"Sønderhå":["Sønderhå, Thy"],"Thisted":["Tingstrup, near Thisted"]},"Sweden":{"Gunnarskog":["Gunnarskog, Sweden"]}}}

;
// where.js
// Who lived where (#where). Scott, 2 Jan 2027: "aggregated counts in a table or view in research showing who lives where from top level
// to bottom level at house or farm", "like we are doing for the excel files but a tool on the application", "it would make it easier to
// catch errors in location", "we may have to have it set to be by death or birth". Every count is worked out from the people and the map
// when the page opens. The only thing written down here is geography (geo.js): which farm is in which parish, and which parish in which county.
{const num=x=>x.toLocaleString('en-US'),words=s=>[...String(s||'').matchAll(/[A-Za-zÀ-ÿ]+/g)].map(m=>({w:m[0],at:m.index,f:fold(norm(m[0]))})),keyOf=s=>words(s).map(x=>x.f).join(' ')
const KINDS=[['home','Home or farm'],['born','Born'],['died','Died or buried'],['all','Every place']]
const SAY={home:'Each person is counted once, at the home or farm the record gives for them.',born:'Each person is counted once, where the record says they were born or baptized.',died:'Each person is counted once, where the record says they died or were buried.',all:'Each person is counted at every place the record ties them to, so one person can be in several rows. A parish or county still counts each person once, so its number can be smaller than its rows added up.'}
const NONE={home:'No home or farm in the record',born:'No birthplace in the record',died:'No place of death in the record',all:'No place at all in the record'}
const TIMES=[['Before 1650',-1e4,1650],['1650–1699',1650,1700],['1700–1749',1700,1750],['1750–1799',1750,1800],['1800–1849',1800,1850],['1850 on',1850,1e4]],span=y=>y?TIMES.findIndex(t=>y>=t[1]&&y<t[2]):6
const WHO=[['all','Everyone'],['a','Ancestors'],['q','Possible ancestors'],['r','Relatives']]
const LAND=/\b(Denmark|Norway|Finland|Sweden|Germany|Russia|India|United States|Danmark|Norge|Suomi|Sverige)\b/,US={'South Dakota':/South Dakota|\bSD\b|, S\. ?D|Hamlin Co/,Minnesota:/Minnesota|\bMN\b|Wadena|Red Eye\b/,Iowa:/\bIowa\b|\bIA\b/,Nebraska:/Nebraska/,Wisconsin:/Wisconsin/,Washington:/Washington State/,Michigan:/Michigan/,California:/California/,Montana:/Montana/,Oregon:/Oregon/,'North Dakota':/North Dakota|\bND\b/,Illinois:/Illinois|Chicago/,Idaho:/Idaho/}
// Words that start with a capital letter but are not places.
const PLAIN=new Set('january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec about baptized baptised before after buried born died by circa probably possibly perhaps around age aged between early late living and or the of in at on near unknown not no birth birthplace death date year record recorded estimated estimate per family study church parish farm house home village town city county district index age his her from with first named alive widow estate probate census roll tax unresolved christened confirmed given same see confirmation household communion book amt herred sogn kirke spring summer autumn winter christmas easter sunday lake mentioned between likely calculated based only if when this he she reported deceased living unknown living study register account pedigree dictionary biographical danish exact another under review origin existence place only sometime first second third probate page seems united states zealand thy holstein savolax ringerike murman coast toft obituary mnhs tree lead doubtful unverified mid bapt twp co son daughter wife husband child still was is one two three'.split(' '))
const short=n=>n.split(/[,·(]/)[0].trim()
// The place book: names to parishes, worked out once from geo.js and the map's own dots.
const book=pl=>{if(pl.wbook)return pl.wbook
 const UP={},DOT=new Map,NAMES={},later=[];for(const [c,cs] of Object.entries(GEO.T)){UP[c]={};NAMES[c]=new Map;for(const [co,ds] of Object.entries(cs))for(const [di,ps] of Object.entries(ds))for(const p of ps){UP[c][p]=[co,di];NAMES[c].set(keyOf(p),{p,top:1});for(const n of GEO.A[c]?.[p]||[])NAMES[c].set(keyOf(n),{p,top:1})}}
 const add=(c,p,name,leaf,k)=>{const key=keyOf(name);if(!key)return;const m=NAMES[c]??=new Map,o=m.get(key);if(o?.top)return;if(!o)m.set(key,{at:[{p,leaf,k}]});else{const x=o.at.find(x=>x.p===p);if(!x)o.at.push({p,leaf,k});else if(x.k==null){x.k=k;x.leaf=leaf}}}
 const dot=new Map;for(const [c,ps] of Object.entries(GEO.D))for(const [p,a] of Object.entries(ps))for(const n of a)dot.set(n,[c,p])
 for(const p of pl.places){const a=Object.fromEntries(p.about||[]),R=String(a.Region||'').split(',').map(x=>x.trim()),c0=R.at(-1)==='USA'?'United States':R.at(-1);let c,co,di,pa;const d=dot.get(p.n)
  if(d){[c,pa]=d;[co,di]=UP[c][pa]||['','']}
  else if(c0==='United States'){c=c0;co=R.at(-2)||'';const cm=p.n.match(/([A-Z][\w ]+ County)/);di=R.length>2?R[0]:cm?cm[1].replace(/^.*·\s*/,''):a.Municipality||'';if(di===short(p.n)&&!/County$/.test(di))di+=' County';pa=short(p.n.split(' · ').find(x=>/Township/.test(x))||p.n).replace(/^.*Hayti.*$/,'Hayti');if(/rural Hayti/.test(p.n))pa='Hayti'}
  else{c=c0;const hit=UP[c]&&[a.Parish,...p.n.split(/[,·()]/).slice(1)].map(x=>NAMES[c].get(keyOf(String(x||'').replace(/\b(hist|parish)\b\.?/gi,'')))).find(x=>x?.top);if(hit){pa=hit.p;[co,di]=UP[c][pa]}else{co=R.length>1?R[0]:'';di='';pa=short(a.Parish||p.n)}}
  if(c==='United States'&&/^[\w ]+ County$/.test(pa)){DOT.set(p.i,{c,co,di:pa,pa:'',leaf:'',k:p.i,exact:'county'});continue}
  const exact=(p.about.find(x=>x[0]==='Precision')||[])[1]||'',name=short(p.n),same=keyOf(name)===keyOf(pa)||/^(Only the parish|Village or parish center|The village or town)/.test(exact)&&((keyOf(name)+' ').startsWith(keyOf(pa)+' ')||/district|parish\b/i.test(p.n)&&!/\(.*parish|, .*parish/i.test(p.n)),leaf=same?'':name
  DOT.set(p.i,{c,co,di,pa,leaf,k:p.i,exact});NAMES[c]??=new Map;if(same){if(!NAMES[c].has(keyOf(pa)))NAMES[c].set(keyOf(pa),{p:pa,top:1});UP[c]??={};UP[c][pa]??=[co,di]}else{UP[c]??={};UP[c][pa]??=[co,di];add(c,pa,name,leaf,p.i);for(const n of new Set([short(a['Modern name']||''),short(a['As written']||''),...[...p.n.matchAll(/\(([^)]+)\)/g)].map(m=>short(m[1])).filter(x=>!/parish|county|now |once |manor|municip|farm|village|amt/i.test(x))]))later.push([c,pa,n,leaf,p.i])}}
 // A dot's other names count only where no dot has that name as its own.
 for(const x of later)add(...x)
 for(const [c,ps] of Object.entries(GEO.N))for(const [p,a] of Object.entries(ps))for(const n of a)add(c,p,n,n,null)
 // Township names are often written without the word.
 if(NAMES['United States'])for(const [k,o] of [...NAMES['United States']])if(o.top&&/ Township$/.test(o.p)){const s=keyOf(o.p.replace(/ Township$/,''));if(!NAMES['United States'].has(s))NAMES['United States'].set(s,o)}
 const top=new Map;for(const [i,d] of DOT)if(!d.leaf&&d.pa&&!top.has(d.c+d.pa))top.set(d.c+d.pa,i)
 return pl.wbook={UP,DOT,NAMES,top}}
// Reads one written place ("26 Mar 1700 · Pudasjärvi", "1809, Fagernæs-Tangen") in the country the person's page names first.
function spot(text,B,hint){const raw=String(text||'').replace(/\bTwp\b\.?/g,'Township').replace(/\bSt\. Louis\b/g,'Saint Louis');if(!raw)return null
 const st=Object.entries(US).find(([,r])=>r.test(raw));if(st)hint='United States';const say=raw.match(LAND)?.[1];if(say&&!st)hint={Danmark:'Denmark',Norge:'Norway',Suomi:'Finland',Sverige:'Sweden'}[say]||say
 const book=m=>' '.repeat(m.length),plain=raw.replace(/\([^)]*\)/g,book).replace(/[A-ZÀ-Þ][\wÀ-ÿ’-]*( [A-ZÀ-Þ][\wÀ-ÿ’-]*)*( [a-zà-ÿ]+)? (family|household|register|court|study|pedigree|index|estate|dictionary)\b.*$/g,(m,...a)=>/^(Muhos|Pudasjärvi|Haukipudas|Sotkamo|Kuusamo|Vinger|Ii|Paltamo|Namanga|Paavola|Hirvi|Borg|Wuolte)/.test(m)?m:book(m)),read=(t,c)=>{const W=words(t),M=B.NAMES[c];if(!M)return null;let pa=null,farms=[];const used=new Set
  for(let i=0;i<W.length;i++){if(!/^[A-ZÀ-Þ]/.test(W[i].w))continue;for(let n=Math.min(4,W.length-i);n>0;n--){const o=M.get(W.slice(i,i+n).map(x=>x.f).join(' '));if(!o)continue
    const tail=t.slice(W[i+n-1].at+W[i+n-1].w.length),head=t.slice(0,W[i].at);if(/^\s*(amt|county|co\b|herred|kommune|municip|river)/i.test(tail)||/\bnear\s+$/i.test(head)&&(pa||farms.length))break
    if(o.top)pa??=o.p;else farms.push(o.at);for(let k=i;k<i+n;k++)used.add(k);i+=n-1;break}}
  if(!pa&&!farms.length)return null;let f=null;if(pa)f=farms.flat().find(x=>x.p===pa);else{f=farms[0].length===1?farms[0][0]:farms.slice(1).flat().find(x=>farms[0].some(y=>y.p===x.p))||farms[0][0];pa=f.p}
  let leaf=f?.leaf||'',k=f?.k??null
  if(!leaf)for(const part of t.replace(/^[^·]*·/,'').split(/[,·;]/)){let s=part.trim();if(keyOf(s).startsWith(keyOf(pa)+' '))s=s.split(/\s+/).slice(words(pa).length).join(' ');const w=words(s);if(!w.length||w.length>3||/[\d:/)]/.test(s)||/^[A-Z]{2}$/.test(s)||!/^[A-ZÀ-Þ]/.test(s)||w.some(x=>PLAIN.has(norm(x.w)))||LAND.test(s)||M.get(keyOf(s))?.top||Object.values(B.UP[c]).some(u=>u.some(v=>v&&keyOf(v).startsWith(keyOf(s)))))continue;leaf=s;break}
  // Fagernæs and Fagernes are one farm.
  if(leaf&&k==null){const e=s=>keyOf(s.replace(/æ/g,'e')),x=(B.leaves??=[...B.DOT.values()].filter(d=>d.leaf)).find(d=>d.c===c&&d.pa===pa&&e(d.leaf)===e(leaf));if(x){leaf=x.leaf;k=x.k}}
  const [co,di]=B.UP[c][pa]||['',''];
  // In America a second name is a township or town of its own, not a farm in the first one.
  if(c==='United States'&&leaf){const o=M.get(keyOf(leaf+' Township'));return o?.top?{c,co:B.UP[c][o.p][0],di:B.UP[c][o.p][1],pa:o.p,leaf:'',k:null}:{c,co,di,pa:leaf,leaf:'',k:null}}
  return {c,co,di,pa,leaf,k}}
 const order=[...new Set([hint,...(say||st?[]:['Finland','Norway','Denmark','Sweden','Germany','Russia','India'])])].filter(Boolean)
 for(const t of plain===raw?[raw]:[plain,raw])for(const c of order){const r=read(t,c);if(r)return r}
 if(st){const co=(raw.match(/([A-Z][a-z]+(?: [A-Z][a-z]+)?) Co(?:unty\b|\b\.?)/)||[])[1],town=plain.replace(/^[^·]*·/,'').split(/[,·;]/).map(s=>s.trim()).find(s=>/^[A-Z]/.test(s)&&!/\d| Co\b| County|Cemetery|Hospital| or /.test(s)&&!/^[A-Z]{2}\b/.test(s)&&!US[s]&&words(s).length<4&&!words(s).some(w=>PLAIN.has(norm(w.w))))||''
  return {c:'United States',co:st[0],di:co?co+' County':'',pa:town,leaf:'',k:null}}
 if(say)return {c:hint,co:'',di:'',pa:'',leaf:'',k:null}
 // Something that looks like a place name is written, but no parish on file has it.
 const left=words(plain).filter(x=>/^[A-ZÀ-Þ]/.test(x.w)&&x.w.length>2&&!PLAIN.has(norm(x.w)));return left.length?{lost:raw}:null}
const same=(a,b)=>a&&b&&a.c===b.c&&a.pa===b.pa,label=s=>!s?'':s.lost?s.lost:[s.leaf,s.pa||s.co||s.c].filter((x,i,a)=>x&&a.indexOf(x)===i).join(', ')
// Everyone's places, for the whole tree at once. The chosen tree only filters them.
let memo=null
async function read(){if(memo)return memo
 const [pl,...ds]=await Promise.all([load('places'),...Array.from({length:Math.ceil(P.length/200)},(x,k)=>load('d'+k))]),LV=livePlaces(pl),B=book(pl),D=new Map(ds.flat().map(d=>[d.i,d])),TIE=new Map
 for(const p of LV.places)for(const w of p.who)if(w[0]!=null)(TIE.get(w[0])||TIE.set(w[0],[]).get(w[0])).push([p.i,w[4]||'',w[3],w[2]])
 const rank=c=>c.includes('h')?0:c.includes('f')?1:c===''?2:c.includes('o')?3:c.includes('c')?5:4,R=new Map
 for(const p of P){if(p.x||p.o||p.m!=null||p.i===364)continue
  const d=D.get(p.i)||{},hint=(String(d.side||'').match(/Denmark|Norway|Finland/)||[])[0]||['Denmark','Norway','Finland','Finland'][p.l],tie=(TIE.get(p.i)||[]).filter(t=>!t[2]),role=r=>{const t=(d.places||[]).find(x=>x[0]!=null&&!x[2]&&r.test(String(x[1]).split(' · ').pop())&&String(x[1]).split(' · ').pop().length<50);return t&&B.DOT.get(t[0])}
  const one=(texts,r)=>{let lost=null,wide=null;const q=role(r);for(const t of texts){const s=spot(t,B,hint);if(!s)continue;if(s.lost){lost??=s;continue}if(!s.pa){wide??=s;continue}return q&&same(q,s)&&q.leaf&&!s.leaf?q:s}return q||wide||lost}
  const born=one([d.born,d.baptized],/\b(birth|baptism)\b/),died=one([d.died,d.buried],/\b(death|burial)\b/)
  // Home: the person's own dot. A dot elsewhere in the parish gives way to the farm their page names there.
  let home=p.j!=null?B.DOT.get(p.j):null,put='dot';const say=p.h?spot(p.h,B,home?.c||hint):null
  if(home&&say?.leaf&&same(home,say)&&say.leaf!==home.leaf&&!keyOf(home.leaf).includes(keyOf(say.leaf))){home=say;put='page'}
  if(!home&&say&&!say.lost&&say.pa){home=say;put='page'}
  if(!home&&tie.length){home=B.DOT.get(tie.slice().sort((a,b)=>rank(a[1])-rank(b[1])||a[0]-b[0])[0][0]);put='tie'}
  if(!home&&say){home=say;put='page'}
  const all=[];for(const s of [home,born,died,...tie.map(t=>B.DOT.get(t[0]))])if(s&&!s.lost&&!all.some(x=>x.c===s.c&&x.co===s.co&&x.pa===s.pa&&x.leaf===s.leaf))all.push(s)
  // A parish on its own adds nothing when a farm in the same parish is already counted.
  const every=all.filter(s=>s.leaf||!all.some(x=>x!==s&&x.leaf&&same(x,s)));R.set(p.i,{i:p.i,home,born,died,all:every.length?every:[home,born,died].filter(s=>s?.lost).slice(0,1),put,hint,tie,h:p.h||'',bt:d.born||d.baptized||'',dt:d.died||d.buried||''})}
 return memo={R,B,LV}}
window.__where=read
const at=(r,k)=>k==='all'?r.all:r[k]?[r[k]]:[]
const group=i=>{const A=VIEW.A.has(i);return A?P[i].b<2?'a':'q':'r'}
const st={k:'home',who:'all',l:-1,sort:'n',down:true,open:new Set,pick:null,q:'',times:true,v:null}
// Another page can ask for one parish: its row opens, with everyone the record ties to it.
window.whereAt=s=>{let k='';const L=[s.c,s.co,s.di===s.co?'':s.di,s.pa].filter(Boolean),open=new Set;for(const v of L){k+='/'+v;open.add(k)}Object.assign(st,{k:'all',who:'all',l:-1,v:VIEW,q:'',open,pick:{key:k,col:'n'},go:k})}
routes.where=async arg=>{
 const M=await read(),m0=String(arg||'');if(KINDS.some(k=>k[0]===m0))st.k=m0
 if(st.v!==VIEW){st.v=VIEW;st.l=-1;st.pick=null;st.open=new Set;st.q=''}
 const everyone=[...M.R.values()].filter(r=>inV(r.i)),table=h('div'),find=h('div'),tell=h('p.lede'),foot=h('p.soft',{style:'max-width:86ch'}),checks=h('div')
 const pool=()=>everyone.filter(r=>(st.l<0||inL(r.i,st.l))&&(st.who==='all'||group(r.i)===st.who))
 // The tree of places. Each level holds the set of people counted under it.
 const LV=['','country','county','district','parish','farm'],build=()=>{const root={name:'All places',key:'',lv:0,ids:new Set,kids:new Map},lost=[],none=[],far=pool()
  for(const r of far){const S=at(r,st.k),ok=S.filter(s=>!s.lost);if(!ok.length){(S.length?lost:none).push(r.i);continue}
   for(const s of ok){let n=root;n.ids.add(r.i);const us=s.c==='United States';for(const [lv,v,tag] of [[1,s.c,'country'],[2,s.co,us?'state':'county'],[3,s.di===s.co?'':s.di,us?'county':'district'],[4,s.pa||'\u0001',us?'town or township':'parish'],[5,s.pa?s.leaf||'\u0001':'',us?'place':'farm or village']]){if(!v)continue
     const key=n.key+'/'+(lv===5?keyOf(v)||'-':v);let c=n.kids.get(key);if(!c)n.kids.set(key,c={name:v==='\u0001'?lv===4?us?'Town not given':'Parish not given':us?'In the town, house not given':'Farm or village not given':v,blank:v==='\u0001',key,lv,tag:v==='\u0001'?'':tag,ids:new Set,kids:new Map,ks:new Set,up:n});c.ids.add(r.i);if(lv===5&&s.k!=null&&!c.blank)c.ks.add(s.k);if(lv===5&&c.blank&&M.B.top.has(s.c+s.pa))c.ks.add(M.B.top.get(s.c+s.pa));n=c}}}
  return {root,lost,none,far}}
 const cells=ids=>{const o={n:0,a:0,q:0,r:0,t:[0,0,0,0,0,0,0]};for(const i of ids){o.n++;o[group(i)]++;o.t[span(P[i].y)]++}return o},val=(n,k)=>{const c=n.c??=cells(n.ids);return k==='name'?n.name:k==='n'||k==='a'||k==='q'||k==='r'?c[k]:c.t[+k.slice(1)]}
 const sorted=n=>[...n.kids.values()].sort((a,b)=>(a.blank?1:0)-(b.blank?1:0)||(st.sort==='name'?a.name.localeCompare(b.name)*(st.down?-1:1):(val(a,st.sort)-val(b,st.sort))*(st.down?-1:1))||a.name.localeCompare(b.name))
 const only=(ids,col)=>[...ids].filter(i=>!col||col==='n'||(col[0]==='t'?span(P[i].y)===+col.slice(1):group(i)===col))
 const COL=()=>[['n','People'],...(st.who==='all'?[['a','Ancestors'],['q','Possible'],['r','Relatives']]:[]),...(st.times?[...TIMES.map((t,k)=>['t'+k,t[0]]),['t6','No year']]:[])]
 const TIT={q:'Possible ancestors: a link on the way is not proven yet',r:'Brothers, sisters, husbands, wives and other kin',t6:'No year in the record'}
 // One line for a person: where the record has them born, living and dying. A place outside the row they were opened from is marked.
 const people=(ids,here,title)=>{let n=30;const box=h('div.wh-people'),L=ids.map(i=>M.R.get(i)).sort((a,b)=>(P[a.i].y||9999)-(P[b.i].y||9999)||P[a.i].n.localeCompare(P[b.i].n)),inside=s=>!here||!s||s.lost||(here.lv===0||s.c===here.path[1]&&(here.lv<2||s.co===here.path[2]||!here.path[2])&&(here.lv<4||!here.path[4]||s.pa===here.path[4])),cell=(t,s,raw)=>h('td'+(s&&!inside(s)?'.else':''),h('span.ph',t+' '),s?s.k!=null?h('a',{href:'#atlas-'+s.k},label(s)):s.lost?[s.lost,h('small.soft',' (not matched to a parish)')]:label(s):h('span.soft',raw&&/\d/.test(raw)?'date only':'not recorded'))
  const draw=()=>box.replaceChildren(h('div.wh-ph',h('b',title),h('button.btn',{type:'button',onclick:()=>{st.pick=null;draw1()}},'Close')),h('table.tbl.stack.wh-t',h('thead',h('tr',['Person','Born','Home or farm','Died or buried'].map(t=>h('th',t)))),h('tbody',L.slice(0,n).map(r=>h('tr',h('td',plink(r.i,group(r.i)==='r'?'relative':group(r.i)==='q'?'possible ancestor':'generation '+P[r.i].g)),cell('Born',r.born,r.bt),cell('Home',r.home),cell('Died',r.died,r.dt))))),L.length>n?h('p',h('button.btn',{type:'button',onclick:()=>{n+=100;draw()}},`Show more (${num(L.length-n)} left)`)):'');draw();return box}
 let T=null
 const path=n=>{const p=[];for(let x=n;x&&x.lv;x=x.up)p[x.lv]=x.blank?'':x.name;return p},full=n=>{const p=[];for(let x=n;x&&x.lv;x=x.up)p.push(x.name);return p.join(', ')||'All places'}
 const rowOf=(n,cols,more)=>{const o=st.open.has(n.key),kids=n.kids?.size||0,dot=n.ks?.size===1?[...n.ks][0]:null,c=k=>val(n,k)
  const numb=([k])=>{const v=c(k),on=st.pick&&st.pick.key===n.key&&st.pick.col===k;return h('td.wh-n'+(k==='n'?'.main':k[0]==='t'?'.time':'.grp'),v?h('button',{type:'button','aria-pressed':String(!!on),'aria-label':`${v} in ${full(n)}. Show them`,onclick:()=>{st.pick=on?null:{key:n.key,col:k};draw1()}},num(v)):h('span.zero','0'))}
  const tr=h('tr',{class:`wh-l${n.lv}`+(n.blank||more?' blank':''),'data-key':n.key},h('th',{scope:'row'},h('div',{style:`--in:${Math.max(0,n.depth||0)}`},kids?h('button.wh-open',{type:'button','aria-expanded':String(o),onclick:()=>{o?st.open.delete(n.key):st.open.add(n.key);draw1()}},h('i',{'aria-hidden':'true'},o?'−':'+'),h('span',n.name,n.tag?h('small',n.tag):'')):h('span.wh-leaf',h('span',n.name,n.tag?h('small',n.tag+(n.lv===5&&!n.ks.size&&n.tag?', not on the map yet':'')):'',more?h('small',more):'')),dot!=null&&h('a.wh-map',{href:'#atlas-'+dot,'aria-label':'See '+n.name+' on the map'},'Map')),h('p.wh-sub',[c('a')&&num(c('a'))+(c('a')===1?' ancestor':' ancestors'),c('q')&&num(c('q'))+' possible',c('r')&&num(c('r'))+(c('r')===1?' relative':' relatives')].filter(Boolean).join(', '))),cols.map(numb)),out=[tr]
  if(st.pick?.key===n.key){const ids=only(n.ids,st.pick.col),name=cols.find(x=>x[0]===st.pick.col)?.[1]||'People';out.push(h('tr.wh-in',h('td',{colspan:cols.length+1},people(ids,{lv:n.lv||0,path:path(n)},`${num(ids.length)} in ${full(n)}${st.pick.col==='n'?'':', '+name.toLowerCase()}`))))}
  return out}
 const draw1=()=>{const cols=COL(),q=keyOf(st.q),rows=[],hit=n=>keyOf(n.name).includes(q)
  // With a search, only matching places and the levels above them show.
  const keep=new Set;if(q){const go1=n=>{let any=!n.blank&&n.lv&&hit(n);for(const c of n.kids.values())any=go1(c)||any;if(any)keep.add(n.key);return any};go1(T.root)}
  const walk=(n,d)=>{for(const c of sorted(n)){if(q&&!keep.has(c.key)&&!(n.lv&&hit(n)))continue;c.depth=d;rows.push(...rowOf(c,cols));if(st.open.has(c.key)||q&&keep.has(c.key)&&[...c.kids.values()].some(x=>keep.has(x.key)))walk(c,d+1)}}
  walk(T.root,0)
  const extra=(key,name,ids,more)=>ids.length&&!q?rowOf({key,name,ids:new Set(ids),lv:0,depth:0,ks:new Set},cols,more):[]
  const head=([k,t])=>h('th',{scope:'col',class:k==='name'?'wh-name':'wh-n'+(k==='n'?' main':k[0]==='t'?' time':' grp'),'aria-sort':st.sort===k?st.down?'descending':'ascending':'none',title:TIT[k]||null},h('button',{type:'button',onclick:()=>{st.sort===k?st.down=!st.down:(st.sort=k,st.down=k!=='name');draw1()}},t,h('i',{'aria-hidden':'true'},st.sort===k?st.down?' ↓':' ↑':'')))
  const shownY=scrollY;table.replaceChildren(h('div.wh-wrap',h('table.wh',h('thead',h('tr',head(['name','Place']),cols.map(head))),h('tbody',rows.length?rows:h('tr',h('td',{colspan:cols.length+1},h('p.lede',`No place here matches “${st.q.trim()}”.`))),extra('lost','A place is written, but not matched to a parish yet',T.lost,'open the number to see what is written'),extra('none',NONE[st.k],T.none,'counted here so that the total adds up')),!q&&h('tfoot',h('tr',h('th',{scope:'row'},'Everyone counted'),(c=>cols.map(([k])=>h('td.wh-n'+(k==='n'?'.main':k[0]==='t'?'.time':'.grp'),h('b',num(k==='n'||k.length===1&&k!=='n'?c[k]:c.t[+k.slice(1)])))))(cells(T.far.map(r=>r.i))))))));if(scrollY!==shownY)scrollTo(0,shownY)}
 const level=()=>{const o={};const go1=n=>{for(const c of n.kids.values()){(o[c.lv]??=[]).push(c);go1(c)}};go1(T.root);return o}
 const draw=()=>{T=build();const by=level(),par=(by[4]||[]).filter(x=>!x.blank).sort((a,b)=>b.ids.size-a.ids.size),total=T.far.length,placed=T.root.ids.size,farm=new Set((by[5]||[]).filter(x=>!x.blank).flatMap(x=>[...x.ids])).size
  tell.replaceChildren(h('b',num(placed)),` of ${num(total)} people have ${{home:'a home or farm',born:'a birthplace',died:'a place of death or burial',all:'at least one place'}[st.k]} we can put in a country`,par.length>2?`. The parishes and towns with the most are ${PAIR(par.slice(0,3).map(x=>`${x.name} (${num(x.ids.size)})`))}.`:'.')
  foot.replaceChildren(SAY[st.k],' ',h('b',`A farm, village or house is known for ${num(farm)} of the ${num(placed)}.`),' The rest stop at the parish, in the row “Farm or village not given”. For some of them the farm is in our notes but has not been added to their record yet, so that row will shrink.')
  draw1();drawChecks()}
 // Places that disagree with each other. Most are real moves. A wrong dot shows up here first.
 const drawChecks=()=>{const L=pool(),eq=(a,b)=>same(a,b),has=s=>s&&!s.lost&&s.pa,land=new Map(M.LV.places.map(p=>[p.i,p]))
  const C=[
   ['country','On a dot in a country their family did not come from',`The dot is in Denmark, Norway or Finland, but the person belongs to a family from another of the three, and neither their birth nor their death is written there. Some are real moves, such as the Finns who went to the Arctic coast. One that makes no sense is usually a wrong number in the data.`,L.filter(r=>['Denmark','Norway','Finland'].includes(r.hint)).flatMap(r=>{const t=r.tie.map(t=>M.B.DOT.get(t[0])).find(s=>['Denmark','Norway','Finland'].includes(s.c)&&s.c!==r.hint&&r.born?.c!==s.c&&r.died?.c!==s.c);return t?[[r.i,`on the dot “${land.get(t.k).n}”. The family is from ${r.hint}.`]]:[]})],
   ['both','Born and died in one parish, but the home is in another','The home may be right, if they moved and came back. If not, the home dot is wrong.',L.filter(r=>has(r.home)&&has(r.born)&&has(r.died)&&eq(r.born,r.died)&&!eq(r.home,r.born)).map(r=>[r.i,`born and died in ${r.born.pa}. Home: ${label(r.home)}.`])],
   ['farm','The farm is written, but the dot is somewhere else in the parish','Their record names a farm, while their dot is the parish itself or another place in it. The table uses the farm.',L.filter(r=>r.put==='page'&&P[r.i].j!=null&&M.B.DOT.get(P[r.i].j).leaf!==r.home.leaf).map(r=>[r.i,`the record says ${label(r.home)}. The dot is ${land.get(P[r.i].j).n}.`])],
   ['born','Born in one parish, home in another','Mostly husbands, wives and tenants who moved, so this is a list to read through, not a list of errors.',L.filter(r=>has(r.home)&&has(r.born)&&!eq(r.home,r.born)&&!(has(r.died)&&eq(r.born,r.died))).map(r=>[r.i,`born: ${label(r.born)}. Home: ${label(r.home)}.`])],
   ['off','Ancestors with no dot on the map','They are in the tree and in the table above if any place is written, but the map can’t show them yet.',L.filter(r=>VIEW.A.has(r.i)&&!M.LV.places.some(p=>p.who.some(x=>x[0]===r.i))).map(r=>[r.i,r.all.length?r.all[0].lost?'written: '+r.all[0].lost:'counted above at '+label(r.all[0])+'.':'no place in the record.'])]]
  checks.replaceChildren(...C.map(([id,t,say,a])=>{const box=h('div'),d=h('details.wh-c',{id:'wh-'+id,open:m0===id},h('summary',h('b',num(a.length)),h('span',t)),h('p.soft',say),box);const fill=()=>{if(!d.open||box.firstChild)return;let n=25;const go1=()=>box.replaceChildren(a.length?plist(a.slice(0,n).map(([i,x])=>plink(i,x))):h('p','None right now.'),a.length>n?h('button.btn',{type:'button',onclick:()=>{n+=100;go1()}},`Show more (${num(a.length-n)} left)`):'');go1()};d.addEventListener('toggle',fill);fill();return d}))}
 const save=()=>{const q=x=>/[",\n]/.test(x=String(x??''))?'"'+x.replace(/"/g,'""')+'"':x,W=s=>s&&!s.lost?[s.c,s.co,s.di,s.pa,s.leaf]:['','','','',s?.lost||''],H=k=>['country','county','district','parish','farm'].map(x=>k+' '+x),rows=[['Number','Name','Kind','Generation','Dates','First known year',...H('Home'),...H('Born'),...H('Died')],...pool().map(r=>{const p=P[r.i];return [r.i,p.n,{a:'Ancestor',q:'Possible ancestor',r:'Relative'}[group(r.i)],group(r.i)==='r'?'':p.g,dates(p),p.y||'',...W(r.home),...W(r.born),...W(r.died)]})],a=h('a',{href:URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'})),download:'Who lived where.csv'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
 const seg=(list,k,name,f)=>h('div.seg',{role:'group','aria-label':name},list.map(([v,t])=>h('button',{type:'button','aria-pressed':String(st[k]===v),onclick:e=>{st[k]=v;st.pick=null;for(const b of e.currentTarget.parentNode.children)b.setAttribute('aria-pressed',String(b===e.currentTarget));f?.();draw()}},t)))
 const openTo=lv=>{st.open=new Set;const go1=n=>{for(const c of n.kids.values())if(c.lv<lv){st.open.add(c.key);go1(c)}};go1(T.root);draw1()}
 T=build();if(!st.open.size&&T.root.kids.size===1)st.open.add([...T.root.kids.keys()][0])
 draw()
 const LO=lineOpts('All families')
 return {view:h('section.band.wh-page',h('a.back',{href:'#research'},'‹ Research'),h('h1','Who lived where'),tell,
  h('div.wh-ctl',h('div',h('h2.wh-h','Count people by'),seg(KINDS,'k','Count people by',()=>{try{history.replaceState(history.state,'',location.pathname+location.search+'#where-'+st.k)}catch{}})),h('div',h('h2.wh-h','Show'),seg(WHO,'who','Show')),
   LO.length?h('label.wh-f',h('span.wh-h','Family'),h('select',{onchange:e=>{st.l=+e.target.value;st.pick=null;draw()}},LO.map(([i,n])=>h('option',{value:i,selected:st.l===i},n)))):'',
   h('label.wh-f',h('span.wh-h','Open to'),h('select',{onchange:e=>{openTo(+e.target.value)}},[[1,'Countries'],[2,'Counties and states'],[4,'Parishes and towns'],[5,'Farms and houses']].map(([v,t])=>h('option',{value:v},t)))),
   h('label.wh-f.wide',h('span.wh-h','Find a place'),h('input.box',{type:'search',value:st.q,placeholder:'Parish, farm or county',oninput:e=>{st.q=e.target.value;draw1()}})),
   h('label.chip.wh-tm',h('input',{type:'checkbox',checked:st.times,onchange:e=>{st.times=e.target.checked;draw1()}}),'Show the years'),h('button.btn',{type:'button',onclick:save},'Download for Excel')),
  foot,h('p.soft.small','Press + to open a place, a number to see the people behind it, and a heading to sort. Years are the first known year of each person, usually birth.'),table,
  h('section',{id:'wh-checks'},h('h2','Places to check'),h('p.soft',{style:'max-width:80ch;margin-bottom:14px'},'Where a person’s places disagree with each other. The lists follow the choices above.'),checks),
  h('p.soft.small',{style:'max-width:86ch;margin-top:28px'},'Parishes are grouped by the old counties and districts that the church books follow, not today’s. A parish is a church district. A Danish district (herred) was a group of parishes with one court. People ruled out of the tree are not counted.')),
  ready:()=>{if(st.go){const r=[...table.querySelectorAll('tr')].find(r=>r.dataset.key===st.go);st.go=null;return r?.scrollIntoView({block:'center'})}const d=m0&&document.getElementById('wh-'+m0);if(d)d.scrollIntoView({block:'start'})}}}
}

;
// ground.js
// The map pages that stand still: one line (#follow), where the family stayed longest (#longest), old parishes shaded (#parishes) and places
// to visit (#visit). Scott, 1 Jan 2027, on the six proposals: "build them all!" What they share is here: the years the record puts a person
// in a parish, a point for each parish, and a map beside a list.
const YR4=/\b(1[0-9]\d\d|20\d\d)\b/g,MILE=.621371
// Birth, death and other years from a person's written dates. A year someone was only seen alive is never taken for a birth.
function bdOf(p){if(p.bd)return p.bd;const t=String(p.d||''),cut=t.search(/\s*(–|\s-\s|(?<=\d)-(?=\d{4})|·)/),a=cut<0?t:t.slice(0,cut),z=cut<0?'':t.slice(cut),Y=s=>(s.match(YR4)||[]).map(Number),o={s:[]},soft=s=>/c\.|about|\?|prob|\bby\b|bef/i.test(s),only=!/\bb\.|born|bapt?\b/i.test(a)&&/\b(living|alive|recorded|named|married|m\.|bef|aft|listed|seen|under age)|^by\b/i.test(a)
 const end=s=>{const y=Y(s);if(!y.length)return;if(/aft|living|alive|recorded|named/i.test(s))o.s.push(...y);else{o.e=y.at(-1);o.es=soft(s)}}
 if(/\b(d\.|died|bur)/i.test(a)&&!/\bb\.|born|bap/i.test(a))end(t);else{const y=Y(a);if(y.length){if(only)o.s.push(...y);else{o.b=y[0];o.bs=soft(a)}}if(z){if(only&&!/\bd\.|died/i.test(z))o.s.push(...Y(z));else end(z)}}
 if(o.e&&o.b&&(o.e<o.b||o.e-o.b>110)){o.s.push(o.e);delete o.e}
 return p.bd=o}
// First and last year the record shows someone alive. The birth of a child counts for both parents.
function aliveOf(i){const p=P[i];if(p.al)return p.al;const o=bdOf(p),s=[...o.s];for(const [k] of down[i]){const y=bdOf(P[k]).b;if(y&&(!o.b||y>o.b+12)&&(!o.e||y<=o.e+1))s.push(y)}const all=[o.b,o.e,...s].filter(Boolean);return p.al=all.length?{lo:o.b||Math.min(...all),hi:o.e||Math.max(...all),b:o.b,e:o.e,s}:{}}
const miles=(a,b)=>{const r=Math.PI/180,q=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742*Math.asin(Math.sqrt(q))*MILE}
const offDot=p=>false
const sayMiles=m=>m<1?'under a mile':m<10?`${Math.round(m)} ${Math.round(m)===1?'mile':'miles'}`:`${(m<100?Math.round(m):Math.round(m/10)*10).toLocaleString('en-US')} miles`
const okSpot=s=>s&&!s.lost&&s.pa,spotKey=s=>s.c+'|'+s.pa,spotName=s=>!s?'':[s.leaf,s.pa||s.co||s.c].filter((x,n,a)=>x&&a.indexOf(x)===n).join(', ')
const isMaybe=i=>VIEW.A.has(i)&&P[i].b>1
// Everyone's places by parish, and the years the record puts them there. One person can be born in one parish and live in another: then the
// birth year counts for the first and the rest for the second.
let GROUND=null
async function ground(){if(GROUND)return GROUND
 const [M]=await Promise.all([window.__where(),mapData()]),BY=new Map,pts=new Map,dot=k=>M.LV.places[k]
 const put=(s,i,lo,hi)=>{const k=spotKey(s),o=BY.get(k)||BY.set(k,{k,s:{c:s.c,co:s.co,di:s.di,pa:s.pa},who:[]}).get(k);o.who.push({i,lo,hi,s})},eq=(a,b)=>spotKey(a)===spotKey(b)
 const spotOf=i=>{const r=M.R.get(i);return r&&[r.born,r.home,r.died].find(s=>s&&!s.lost)}
 for(const r of M.R.values()){const o=bdOf(P[r.i]),H=okSpot(r.home)&&r.home,B=okSpot(r.born)&&r.born,D=okSpot(r.died)&&r.died
  // A death after 1880 with no place written may have been in America, so it does not hold the parish.
  // Someone on record in two countries left one for the other. Then the years of a child count only for the country the child was born in.
  const left=new Set([r.home,r.born,r.died,...r.all].filter(s=>s&&!s.lost).map(s=>s.c)).size>1
  if(H){const y=left?[]:[...o.s];for(const [k] of down[r.i]){const b=bdOf(P[k]).b,s=spotOf(k);if(b&&(!o.b||b>o.b+12)&&(!o.e||b<=o.e+1)&&(s?s.c===H.c:!left))y.push(b)}
   if(o.b&&(B?eq(B,H):!left))y.push(o.b);if(o.e&&(D?eq(D,H):!left&&!r.died&&o.e<1880))y.push(o.e);put(H,r.i,y.length?Math.min(...y):null,y.length?Math.max(...y):null)}
  if(B&&(!H||!eq(B,H)))put(B,r.i,o.b??null,o.b??null)
  if(D&&(!H||!eq(D,H))&&!(B&&eq(B,D)))put(D,r.i,o.e??null,o.e??null)}
 // A parish stands at its own dot, or in the middle of the dots inside it.
 for(const [n,d] of M.B.DOT){if(!d.pa)continue;const k=spotKey(d);(pts.get(k)||pts.set(k,[]).get(k)).push(n)}
 const at=s=>{const t=M.B.top.get(s.c+s.pa),a=t!=null?[t]:pts.get(spotKey(s))||[];if(!a.length)return null;return [0,1].map(x=>a.reduce((q,n)=>q+dot(n).pt[x],0)/a.length)}
 for(const o of BY.values()){o.pt=at(o.s);o.dot=M.B.top.get(o.s.c+o.s.pa)??pts.get(o.k)?.[0]??null}
 return GROUND={M,BY,at,point:s=>s.k==null?at(s):offDot(dot(s.k))?null:dot(s.k).pt,dot}}
// The longest time the record shows the family in a parish with no gap over 40 years.
const GAP=40
function runs(who){const a=who.filter(w=>w.lo).sort((x,y)=>x.lo-y.lo),out=[];for(const w of a){const c=out.at(-1);if(c&&w.lo-c.hi<=GAP){c.n++;c.who.push(w);if(w.hi>c.hi)c.hi=w.hi}else out.push({lo:w.lo,hi:w.hi,n:1,who:[w]})}return out}
const longest1=who=>runs(who).sort((a,b)=>(b.hi-b.lo)-(a.hi-a.lo))[0]
// A map on one side and a list on the other. paint(c,to,z) draws over the land and returns what can be pressed.
function groundPage(side,{pts,paint,pick,hint,most=2**16.5,floats=[],pad=46}){
 const cv=h('canvas.gcv',{'aria-label':'Map'}),view=h('div.canvas.gmap',cv),cam={x:0,y:0,k:900},small=phone(),z=small?1.2:1;let q=false,hits=[],was=pts
 const room=()=>Math.min(pad,view.clientWidth*.12,view.clientHeight*.07),paint1=()=>{q=false;if(!view.clientWidth)return;const [w,hh,dpr]=setup(cv),c=cv.getContext('2d');base(c,cam,w,hh,dpr,draw,null,false,false);c.textBaseline='middle';const vr=view.getBoundingClientRect(),used=[...view.querySelectorAll('.ggo,.gbig,.zoom')].map(e=>e.getBoundingClientRect()).filter(r=>r.width).map(r=>[r.left-vr.left,r.top-vr.top,r.width,r.height]),to=pt=>{const [x,y]=project(pt);return [x*cam.k+cam.x,y*cam.k+cam.y]}
   const label=(t,x,y,r,bold,size=14)=>{c.font=`${bold?700:600} ${size*z}px "Hanken Grotesk",sans-serif`;const m=c.measureText(t).width;for(const [lx,ly] of r==null?[[x-m/2,y]]:[[x+r+6,y],[x-r-6-m,y],[x-m/2,y-r-11*z],[x-m/2,y+r+11*z]]){const b=[lx-2,ly-9*z,m+4,18*z];if(b[0]<4||b[0]+b[2]>w-4||b[1]<4||b[1]+b[3]>hh-4||used.some(u=>b[0]<u[0]+u[2]&&b[0]+b[2]>u[0]&&b[1]<u[1]+u[3]&&b[1]+b[3]>u[1]))continue;used.push(b);c.textAlign='left';c.lineJoin='round';c.lineWidth=4.5;c.strokeStyle='#fffffff2';c.strokeText(t,lx,ly);c.fillStyle='#14262c';c.fillText(t,lx,ly);return true}return false}
   hits=paint(c,to,{z,w,hh,cam,used,label,small})||[];words(c,cam,w,hh,used,false,z)},draw=()=>{if(!q){q=true;requestAnimationFrame(paint1)}}
 const cm=camera(view,cam,draw,{min:420,max:(cx,cy)=>256*2**finest((cx-cam.x)/cam.k,(cy-cam.y)/cam.k)*2}),to=(a,m=most)=>hold(frame({},a,view.clientWidth,view.clientHeight,room(),m,[small?floats.length?58:10:24,0,small?34:30,0]),view.clientWidth,view.clientHeight),fly=(a,m)=>{if(a.length){was=a;glide(view,cam,to(a,m),draw,600)}},near=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return hits.find(t=>t.in?t.in(x,y):Math.hypot(t.x-x,t.y-y)<t.r+(small?14:5))}
 cv.addEventListener('click',e=>{const t=near(e);if(t)pick?.(t)});cv.addEventListener('mousemove',e=>{const t=near(e);cv.style.cursor=t?'pointer':'';t&&t.tip?tip(e,...[t.tip()].flat()):tip()});cv.addEventListener('mouseleave',()=>tip())
 const grd=h('div.grd',h('div.gside',side)),big=h('button.btn.float.gbig',{type:'button','aria-pressed':'false',onclick:()=>{const on=grd.classList.toggle('big');big.setAttribute('aria-pressed',on);big.textContent=on?'Show the list':'Bigger map';requestAnimationFrame(()=>fly(was))}},'Bigger map')
 view.append(...floats,big,zoomer(cm,()=>fly(was)));grd.append(view);const ro=new ResizeObserver(draw),mo=new MutationObserver(draw)
 return {draw,fly,see:()=>{if(!small)return;grd.classList.remove('big');big.textContent='Bigger map'},page:{full:true,view:h('div.stage',grd),leave:()=>{ro.disconnect();mo.disconnect()},ready:()=>{Object.assign(cam,to(pts.length?pts:[[55,8],[66,30]]));ro.observe(view);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});draw();document.fonts?.ready.then(draw)}}}}
// Buttons that go to one country, for a page whose places lie in several. list: [country, point]; go gets the points to show.
const LANDS=[['Finland','Finland'],['Norway','Norway'],['Denmark','Denmark'],['United States','America']]
// The part of a country where nearly everyone is, so that one far town does not push the rest into a corner. list: [country, point, people].
const coreOf=list=>{const n=x=>x[2]||1,all=list.reduce((s,x)=>s+n(x),0);if(list.length<4)return list.map(x=>x[1]);const mid=[0,1].map(k=>{let s=0;for(const x of list.slice().sort((a,b)=>a[1][k]-b[1][k])){s+=n(x);if(s>=all/2)return x[1][k]}}),far=list.slice().sort((a,b)=>miles(b[1],mid)-miles(a[1],mid));let cut=0;while(far.length>3&&cut+n(far[0])<=all*.07)cut+=n(far.shift());return far.map(x=>x[1])}
const landBtns=(list,go)=>{const a=LANDS.map(([c,t])=>[t,(L=>L.length?coreOf(L):[])(list.filter(x=>x[0]===c))]).filter(x=>x[1].length);return a.length<2?[]:[h('div.float.ggo',[...a,['All',list.map(x=>x[1])]].map(([t,p])=>h('button.btn',{type:'button',onclick:()=>go(p)},t)))]}
const pill=(c,x,y,t,z,fill,on,dash)=>{c.font=`700 ${13*z}px "Hanken Grotesk",sans-serif`;const r=13*z,w=Math.max(r*2,c.measureText(t).width+13*z);c.save();c.shadowColor='#0007';c.shadowBlur=6;c.shadowOffsetY=1.5;c.beginPath();c.roundRect(x-w/2-2.5,y-r-2.5,w+5,r*2+5,r+2.5);c.fillStyle=on?'#ffd34e':'#fff';c.fill();c.restore();c.beginPath();c.roundRect(x-w/2,y-r,w,r*2,r);c.fillStyle=fill;c.fill();if(dash){c.setLineDash([4,3]);c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.setLineDash([])}c.textAlign='center';c.fillStyle='#fff';c.fillText(t,x,y+.5);return w/2}
// Links between the map pages, at the foot of each.
const MAPS=[['follow','Follow one line','One ancestor’s line, home by home'],['longest','Stayed longest','Parishes with the longest unbroken run'],['parishes','Shaded parishes','How many ancestors lived in each old parish'],['near','Neighbors','Who was alive in one place at the same time'],['moved','Distance moved','From the parents’ home to the child’s'],['visit','Plan a visit','Trips worth taking, near where we lived']]
const mapLinks=me=>h('nav.glinks',{'aria-label':'More about the places'},h('h3','More about the places'),MAPS.filter(m=>m[0]!==me).map(([u,t,s])=>h('a.pl',{href:'#'+u},h('span',h('b',t),h('small',s)))))
const gback=()=>h('a.back',{href:'#atlas'},'‹ Map')

;
// follow.js
// Follow one line (#follow-123): the homes between one ancestor and the root of the chosen tree, numbered by generation. It stands still.
// Scott turned down a moving playback, so nothing here runs by itself.
{const nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th')
routes.follow=async id=>{
 const G=await ground(),M=G.M
 let i=P[+id]?.m??(P[+id]?+id:null);const bad=i==null||!VIEW.A.has(i)||i===VIEW.root||P[i].x
 // The furthest ancestor of each family whose whole line is found in records or probable, and best filled with places.
 const way=k=>{const w=cutWay(route(k))||route(k);return w?w.slice().reverse().filter(x=>x!==364):null}
 const placed=k=>{const r=M.R.get(k);return r&&(okSpot(r.home)?r.home:okSpot(r.born)?r.born:okSpot(r.died)?r.died:null)}
 const starts=VIEW.lines.flatMap(l=>{const a=[...LG[l]].filter(([k,x])=>x[1]<2&&VIEW.A.has(k)&&!P[k].x&&placed(k)).sort((x,y)=>y[1][0]-x[1][0]).slice(0,60),b=a.map(([k])=>{const w=way(k);return w&&{k,l,n:w.length,got:w.filter(placed).length}}).filter(Boolean).sort((x,y)=>y.got-x.got);return b.slice(0,1)})
 if(bad)i=starts.sort((a,b)=>b.got-a.got)[0]?.k
 if(i==null)return {view:h('div.band',h('h1','Follow one line'),h('p.lede','No line in this tree has a place on record yet.'))}
 const line=way(i)||[i],steps=line.map(k=>{const s=placed(k),r=M.R.get(k);return {k,s,pt:s&&G.point(s),from:s?s===r.home?'':s===r.born?'Born here':'Died here':'',g:P[k].g}})
 // Steps at one point on the map share a marker.
 const spots=[];for(const x of steps){if(!x.pt)continue;const o=spots.find(o=>miles(o.pt,x.pt)<.15);if(o)o.a.push(x);else spots.push(x.at={pt:x.pt,a:[x]});x.at=o||x.at}
 const gens=a=>{const g=[...new Set(a.map(x=>x.g))].sort((x,y)=>x-y),out=[];for(const n of g){const c=out.at(-1);c&&n===c[1]+1?c[1]=n:out.push([n,n])}return out.map(([a,b])=>a===b?a:a+'–'+b).join(', ')}
 const fam=P[i].l>=0&&P[i].l<4?P[i].l:4,col=LC[fam];let sel=null
 const par=s=>s&&spotKey(s),have=steps.filter(x=>x.s),runsP=[];for(const x of have){const c=runsP.at(-1);c&&c.k===par(x.s)?c.a.push(x):runsP.push({k:par(x.s),s:x.s,a:[x]})}
 const best=runsP.slice().sort((a,b)=>b.a.length-a.a.length)[0],parishes=new Set(have.map(x=>par(x.s))).size,missing=steps.length-have.length
 const rows=steps.map((x,n)=>{const p=P[x.k],prev=steps.slice(0,n).reverse().find(y=>y.pt),d=x.pt&&prev?miles(prev.pt,x.pt):null,same=x.s&&prev?.s&&par(prev.s)===par(x.s),skip=prev&&steps.indexOf(prev)<n-1
  const move=d==null?'':d<.15?'Same place as '+(skip?'the last one known':'their child'):same?`Same parish, ${sayMiles(d)} away`:`${sayMiles(d)} from ${skip?'the last place known':'their child’s home'}`
  return h('li',{'data-k':x.k,class:x.s?'':'gap'},h('button.gnum',{type:'button',style:`--c:${col}`,disabled:!x.pt,'aria-label':x.pt?`Generation ${x.g}. Show ${spotName(x.s)} on the map`:`Generation ${x.g}`,onclick:()=>show(x)},String(x.g)),h('div',h('a.gname',{href:'#person-'+x.k},p.n),h('small',[kin(p),dates(p)].filter(Boolean).join(', ')),
   x.s?h('p.gplace',h('b',spotName(x.s)),x.from?h('small',x.from+'. No home on record'):'',move&&h('small',move),!x.pt&&h('small','Not on the map yet')):h('p.gplace.none','No place on record yet'),n&&p.u&&P[steps[n-1].k].u.find(u=>u[0]===x.k)?.[1]>1?h('small.gpos','Possible '+(p.w==='f'?'mother':p.w==='m'?'father':'parent')+', not proven yet'):''))})
 const mark=()=>{for(const li of rows)li.classList.toggle('on',!!sel&&sel.a.some(x=>x.k===+li.dataset.k))}
 const show=x=>{sel=x.at;mark();B.fly([x.pt],2**15.5);B.draw()}
 const find=h('input.box',{type:'search',placeholder:'Name of an ancestor','aria-label':'Pick another ancestor',oninput:()=>{const q=find.value.trim(),a=q.length>1?search(q,40).filter(p=>VIEW.A.has(p.i)&&p.i!==VIEW.root&&!p.x).slice(0,8):[];out.replaceChildren(...(a.length?a.map(p=>h('li',h('a.pl',{href:'#follow-'+p.i},face(p),h('span',h('b',p.n),h('small',[dates(p),p.h].filter(Boolean).join(', ')))))):q.length>1?[h('li.soft','No ancestor in this tree matches that name.')]:[]))}}),out=h('ul.plist.gfound')
 const root=VIEW.all?'Scott':VIEW.s&&P[VIEW.root].n.split(' ')[0]
 const side=[gback(),h('h1','Follow one line'),h('p.glede',h('b',P[i].n),`, ${kin(P[i]).toLowerCase()}. `,`${have.length} of the ${steps.length} ${steps.length===1?'person':'people'} on this line ${have.length===1?'has':'have'} a place on record, in ${parishes} ${parishes===1?'parish or town':'parishes and towns'}.`,best&&best.a.length>2?` The longest stay is ${best.a.length} in a row in ${best.s.pa}.`:'',missing?` The ${missing===1?'gap is':missing+' gaps are'} shown as a broken circle.`:''),
  h('label.gpick',h('span.wh-h','Pick another ancestor'),find),out,
  starts.length>1||bad?h('div.gstart',h('span.wh-h','Or start from'),h('div.chips',starts.sort((a,b)=>a.l-b.l).map(x=>h('a.chip',{href:'#follow-'+x.k,'aria-current':x.k===i&&'true'},h('i.gdot',{style:`--c:${LC[x.l]}`}),`${LINE[x.l]}: ${P[x.k].n}`)))):'',
  h('ol.gline',rows),h('p.soft.small',`The numbers are generations back from Scott, whose parents are 1. Lines join one home to the next. They are not a known route, and a broken line jumps over someone with no place. Each person has one home on record, so moves within a life do not show. Distances are straight lines and often measure from the middle of a parish.`),h('div.row',h('a.btn',{href:'#person-'+i},'Profile of '+P[i].n.split(' ')[0]),sendIt(()=>({title:'The line of '+P[i].n,hash:'follow-'+i}),'btn','Send this line')),mapLinks('follow')]
 const pts=spots.map(o=>o.pt),east=pts.filter(p=>p[1]>-30),west=pts.filter(p=>p[1]<=-30)
 const go1=(t,a)=>h('button.btn',{type:'button',onclick:()=>{sel=null;mark();B.fly(a)}},t),split=east.length&&west.length?h('div.float.ggo',go1('Old country',east),go1('America',west),go1('Both',pts)):''
 const B=groundPage(side,{pts:east.length>=west.length&&east.length?east:pts,floats:[split].filter(Boolean),pick:t=>{sel=t.o;mark();B.draw();const li=rows.find(r=>+r.dataset.k===t.o.a[0].k);li.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'})},
  paint:(c,to,{z,label,used})=>{const on=steps.map((x,n)=>({...x,n})).filter(x=>x.pt);c.lineCap='round';for(let n=1;n<on.length;n++){const a=to(on[n-1].pt),b=to(on[n].pt);if(Math.hypot(a[0]-b[0],a[1]-b[1])<3)continue;c.setLineDash(on[n].n-on[n-1].n>1?[7,8]:[]);for(const [s,w] of [['#fffffff0',6.5],[col,3]]){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=s;c.lineWidth=w*z;c.stroke()}}c.setLineDash([])
   // Markers that would cover each other are drawn as one.
   const bins=[];for(const o of spots){const [x,y]=to(o.pt),b=bins.find(b=>Math.abs(b.x-x)<44*z&&Math.abs(b.y-y)<27*z);b?(b.a.push(...o.a),b.os.push(o)):bins.push({x,y,a:[...o.a],os:[o],o})}
   return bins.map(b=>{const t=gens(b.a),r=pill(c,b.x,b.y,t,z,col,b.os.includes(sel));used.push([b.x-r-3,b.y-16*z,r*2+6,32*z]);return {...b,r,t}}).map(b=>{const N=[...new Set(b.a.map(x=>x.s.leaf||x.s.pa))];label(N.slice(0,2).join(', ')+(N.length>2?' and more':''),b.x,b.y,b.r,1);return {x:b.x,y:b.y,r:b.r,o:{a:b.a,pt:b.o.pt},tip:()=>[h('b',N.join(', ')),...b.a.map(x=>h('span',`${x.g}. ${P[x.k].n}`))]}})}})
 return B.page}}

;
// longest.js
// Where the family stayed longest (#longest): parishes by the longest time the record shows family there with no gap over 40 years.
routes.longest=async()=>{
 const G=await ground(),all=[];for(const o of G.BY.values()){const who=o.who.filter(w=>inV(w.i)),firm=who.filter(w=>!isMaybe(w.i)),r=longest1(firm),q=longest1(who);if(!r||r.hi-r.lo<50||new Set(r.who.map(w=>w.i)).size<3)continue;const count=[0,0,0,0];for(const w of firm)for(const l of VIEW.lines)if(inL(w.i,l))count[l]++;all.push({...o,r,q:q&&q.lo<=r.lo&&q.hi>=r.hi&&(q.lo<r.lo||q.hi>r.hi)?q:null,who,n:new Set(r.who.map(w=>w.i)).size,len:r.hi-r.lo,l:count.indexOf(Math.max(...count)),count})}
 all.sort((a,b)=>b.len-a.len);const num=x=>x.toLocaleString('en-US'),shown=all.filter(o=>o.pt);let sel=null,n=12
 if(!all.length)return {view:h('div.band',gback(),h('h1','Stayed longest'),h('p.lede','No parish in this tree has 50 years of records in a row yet.'))}
 const y0=Math.floor(Math.min(...all.map(o=>o.q?.lo??o.r.lo))/50)*50,y1=Math.ceil(Math.max(...all.map(o=>o.q?.hi??o.r.hi))/50)*50,X=y=>(y-y0)/(y1-y0)*100,ticks=[];for(let y=Math.ceil(y0/100)*100;y<=y1;y+=100)ticks.push(y)
 const list=h('ol.glong'),fams=o=>VIEW.lines.filter(l=>o.count[l]>1&&o.count[l]>=Math.max(...o.count)*.05),first=o=>o.r.who.slice().sort((a,b)=>a.lo-b.lo)[0],last=o=>o.r.who.slice().sort((a,b)=>b.hi-a.hi)[0]
 const more=o=>{const f=first(o),l=last(o);return h('div.gmore',h('p',`${num(o.n)} of the family are on record here from ${o.r.lo} to ${o.r.hi}, with never more than ${GAP} years between one and the next.`),h('p',h('small','First'),h('a',{href:'#person-'+f.i},P[f.i].n),`, ${f.lo}`,bdOf(P[f.i]).bs?' (about)':''),h('p',h('small','Last'),h('a',{href:'#person-'+l.i},P[l.i].n),`, ${l.hi}`),o.q?h('p.soft',`With possible ancestors, who are not proven yet, it runs from ${o.q.lo} to ${o.q.hi}.`):'',h('div.row',o.dot!=null&&h('a.btn',{href:'#near-'+o.dot},'Who lived here together'),h('a.btn',{href:'#where',onclick:()=>whereAt(o.s)},'Everyone here')))}
 const draw=()=>list.replaceChildren(...all.slice(0,n).map((o,k)=>h('li',{class:sel===o?'on':'','data-k':o.k},h('button',{type:'button','aria-expanded':String(sel===o),onclick:()=>{pick(sel===o?null:o)}},h('span.gr',String(k+1)),h('span.gt',h('b',o.s.pa),h('small',[o.s.co,o.s.c].filter(Boolean).join(', '))),h('span.gy',h('b',num(o.len)),h('small','years')),
   h('span.glb',{'aria-hidden':'true'},ticks.map(y=>h('u',{style:`left:${X(y)}%`})),o.q&&h('i.q',{style:`left:${X(o.q.lo)}%;width:${X(o.q.hi)-X(o.q.lo)}%;--c:var(--l${o.l})`}),h('i',{style:`left:${X(o.r.lo)}%;width:${X(o.r.hi)-X(o.r.lo)}%;--c:var(--l${o.l})`})),h('span.gspan',`${o.r.lo} to ${o.r.hi}`,fams(o).length?h('small',PAIR(fams(o).map(l=>LINE[l]))):'')),sel===o?more(o):'')),all.length>n?h('li.gall',h('button.btn',{type:'button',onclick:()=>{n=all.length;draw()}},`Show all ${all.length}`)):'')
 const pick=(o,scroll)=>{sel=o;if(o&&all.indexOf(o)>=n)n=all.length;draw();if(o?.pt)B.fly([o.pt],2**14.5);B.draw();if(scroll&&o)list.querySelector('.on')?.scrollIntoView({block:'start',behavior:calm.matches?'auto':'smooth'})}
 const t=all[0],side=[gback(),h('h1','Stayed longest'),h('p.glede',h('b',t.s.pa),` leads: the record shows family there from ${t.r.lo} to ${t.r.hi}, ${num(t.len)} years`,all[1]?`. Next ${all[2]?'are':'is'} ${PAIR(all.slice(1,3).map(o=>`${o.s.pa} (${num(o.len)})`))}.`:'.'),
  h('div.gaxis',{'aria-hidden':'true'},ticks.map(y=>h('span',{style:`left:${X(y)}%`},y))),list,h('p.soft.small',all.some(o=>o.q)?h('i.gswatch'):'',all.some(o=>o.q)?'The pale end of a bar rests on possible ancestors, who are not proven yet. ':'',`A stay is unbroken when no more than ${GAP} years pass without someone of the family on record. It counts everyone in the tree with their home, birth or death in the parish, not one household in one house. The start is the first record we have, not the year they came: church books often begin around 1700.`),mapLinks('longest')]
 const B=groundPage(side,{pts:(a=>{const e=a.filter(o=>o.pt[1]>-30);return (e.length?e:a).map(o=>o.pt)})(shown),floats:landBtns(shown.map(o=>[o.s.c,o.pt,o.n]),p=>{pick(null);B.fly(p)}),pick:t=>pick(t.o,1),paint:(c,to,{z,label,used,cam})=>{const R=o=>(5+o.len/18)*z*Math.max(.55,Math.min(1,cam.k/7500)),L=shown.slice().map(o=>{const [x,y]=to(o.pt);return {o,x,y,r:R(o)}});for(const b of L.slice().reverse()){c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fillStyle=LC[b.o.l]+'c4';c.fill();c.lineWidth=b.o===sel?4:2;c.strokeStyle=b.o===sel?'#ffd34e':'#fff';c.stroke()}
   for(const b of L){const in1=b.x>0&&b.y>0&&!used.some(u=>b.x>u[0]&&b.x<u[0]+u[2]&&b.y>u[1]&&b.y<u[1]+u[3]);if(in1&&b.r>12*z){c.font=`700 ${13*z}px "Hanken Grotesk",sans-serif`;c.textAlign='center';c.fillStyle='#fff';c.fillText(b.o.len,b.x,b.y);used.push([b.x-14*z,b.y-8*z,28*z,16*z])}}
   for(const b of L)if(b.o===sel||b.o.len>90||cam.k>20000)label(b.o.s.pa,b.x,b.y,b.r,b.o===sel||b.o.len>150)
   return L.slice().sort((a,b)=>a.r-b.r).map(b=>({...b,tip:()=>[h('b',b.o.s.pa),h('span',`${b.o.r.lo} to ${b.o.r.hi}, ${b.o.len} years`)]}))}})
 draw();return B.page}

;
// near.js
// Neighbors (#near-12): who was alive in one parish in each ten years, and which families were there at once. Many dates are estimates, so the
// page says people could have known each other, never that they did.
{const num=x=>x.toLocaleString('en-US'),dec=y=>Math.floor(y/10)*10
// Ten-year counts from a list of {i,lo,hi}. Someone without years is left out here and counted in words.
const tens=who=>{const m=new Map;for(const w of who)if(w.lo)for(let y=dec(w.lo);y<=w.hi;y+=10)(m.get(y)||m.set(y,new Set).get(y)).add(w.i);return m}
// People joined by a parent link, or as the two parents of a child, are one family.
const clans=ids=>{const S=new Set(ids),up=new Map(ids.map(i=>[i,i])),top=i=>{while(up.get(i)!==i)i=up.get(i);return i},tie=(a,b)=>up.set(top(a),top(b));for(const i of ids){const ps=P[i].u.map(x=>x[0]);for(const p of ps)if(S.has(p))tie(i,p);for(const [k] of down[i])for(const [q] of P[k].u)if(q!==i&&S.has(q))tie(i,q);
  // Brothers and sisters whose parents are gone by then are still one family.
  for(const p of ps)for(const [k] of down[p])if(k!==i&&S.has(k))tie(i,k)}
 const g=new Map;for(const i of ids){const t=top(i);(g.get(t)||g.set(t,[]).get(t)).push(i)}return [...g.values()].sort((a,b)=>b.length-a.length)}
const lineOf=i=>{const a=VIEW.lines.filter(l=>inL(i,l));return a.length>1?4:a[0]??4}
// The small chart on a place page.
window.nearBox=(p,who)=>{const L=[...new Map(who.filter(x=>x[0]!=null&&P[x[0]]&&!P[x[0]].x).map(x=>[x[0],{i:x[0],...aliveOf(x[0])}])).values()],m=tens(L);if(!m.size)return '';const ys=[...m.keys()].sort((a,b)=>a-b),most=Math.max(...[...m.values()].map(s=>s.size)),at=ys.find(y=>m.get(y).size===most),n=(ys.at(-1)-ys[0])/10+1
 return h('div.nearbox',h('h3','Neighbors'),most>1?h('p',`At most ${most} of the people above were alive at once, in the ${at}s.`):h('p','No two of the people above are known to have been alive at the same time.'),n>1&&most>1?h('div.nbars',{role:'img','aria-label':`People alive in each ten years, ${ys[0]}s to ${ys.at(-1)}s`},Array.from({length:n},(_,k)=>{const y=ys[0]+k*10,v=m.get(y)?.size||0;return h('i',{style:`height:${v/most*100}%`,title:`${y}s: ${v}`})})):'',n>1&&most>1?h('p.nbx',h('span',ys[0]+'s'),h('span',ys.at(-1)+'s')):'',h('a.btn',{href:'#near-'+p.i},'Who lived in this parish together'))}
routes.near=async id=>{
 const G=await ground(),B=G.M.B,firstTwo=o=>{const m=tens(o.who.filter(w=>inV(w.i))),t=[...m].sort((a,b)=>b[1].size-a[1].size||a[0]-b[0])[0];return t&&{o,y:t[0],n:t[1].size}}
 const d=id!=null?B.DOT.get(+id):null,o=d?.pa&&G.BY.get(spotKey(d)),list=()=>[...G.BY.values()].filter(o=>o.dot!=null).map(firstTwo).filter(x=>x&&x.n>2).sort((a,b)=>b.n-a.n)
 const rows=(L,cut)=>{const box=h('div');let n=cut;const go1=()=>box.replaceChildren(plist(L.slice(0,n).map(x=>h('a.pl',{href:'#near-'+x.o.dot},h('span.ncount',String(x.n)),h('span',h('b',x.o.s.pa),h('small',`${x.o.s.co||x.o.s.c}, most in the ${x.y}s`))))),L.length>n?h('button.btn',{type:'button',onclick:()=>{n=L.length;go1()}},`Show all ${L.length}`):'');go1();return box}
 if(!o){const L=list();return {view:h('section.band.nearp',gback(),h('h1','Neighbors'),h('p.lede',d&&!d.pa?'That dot is a whole county, so nobody can be called a neighbor there. Pick a parish or town instead.':'Pick a parish or town to see who was alive there in the same years, and which families could have known each other. The number is the most people on record there at one time.'),L.length?rows(L,24):h('p','No place in this tree has three people on record at the same time yet.'),mapLinks('near'))}}
 const who=o.who.filter(w=>inV(w.i)),m=tens(who),none=new Set(who.filter(w=>!w.lo).map(w=>w.i)).size,ys=[...m.keys()].sort((a,b)=>a-b)
 const head=[gback(),h('h1','Neighbors in '+o.s.pa)],foot=[h('h2',{style:'margin-top:44px'},'Other parishes and towns'),rows(list().filter(x=>x.o!==o),8),mapLinks('near')]
 if(!ys.length)return {view:h('section.band.nearp',head,h('p.lede',who.length?`${num(who.length)} of the family are tied to ${o.s.pa}, but none of them has a year on record there.`:`Nobody in the chosen tree is tied to ${o.s.pa}.`),foot)}
 const all=[];for(let y=ys[0];y<=ys.at(-1);y+=10)all.push(y);const most=Math.max(...[...m.values()].map(s=>s.size)),peak=ys.find(y=>m.get(y).size===most);let at=peak
 const LN=[...VIEW.lines,4].filter(l=>who.some(w=>w.lo&&lineOf(w.i)===l)),name=l=>l===4?VIEW.lines.length>1?'More than one family':'Other kin':LINE[l],W=new Map;for(const w of who)if(w.lo)W.set(w.i,w)
 const chart=h('div.ncols',{role:'group','aria-label':'People on record in each ten years'}),below=h('div')
 const fam=(g,k)=>{const old=g.slice().sort((a,b)=>(bdOf(P[a]).b||aliveOf(a).lo)-(bdOf(P[b]).b||aliveOf(b).lo))[0],farms=[...new Set(g.map(i=>W.get(i).s.leaf).filter(Boolean))],ls=[...new Set(g.map(lineOf))].sort(),box=h('div.nfam',{style:`--c:var(--l${ls.length===1?ls[0]:4})`});let n=g.length>7?5:g.length
  const row=i=>{const b=bdOf(P[i]),a=b.b?[at-b.b,at+9-b.b]:null,say=!a?'age not known':a[1]<=0?'born that decade':a[0]<0?'born that decade':`${b.bs?'about ':''}${a[0]} at the start`;return plink(i,[say,W.get(i).s.leaf,isMaybe(i)?'not proven yet':''].filter(Boolean).join(', '))}
  const go1=()=>box.replaceChildren(h('h3',g.length>1?`Family of ${P[old].n}`:P[old].n,h('small',[g.length>1?`${g.length} people`:'on their own here',farms.slice(0,3).join(', ')+(farms.length>3?' and more':''),VIEW.lines.length>1?ls.map(name).join(', '):''].filter(Boolean).join(' · '))),plist(g.slice().sort((a,b)=>aliveOf(a).lo-aliveOf(b).lo).slice(0,n).map(row)),n<g.length?h('button.btn',{type:'button',onclick:()=>{n=g.length;go1()}},`Show all ${g.length}`):'');go1();return box}
 // Where two of these families later became one: the first child whose two parents come from different ones.
 const joins=gs=>{const from=new Map;gs.forEach((g,k)=>{for(const i of g){const q=[i];for(const x of q){const s=from.get(x)||from.set(x,new Set).get(x);if(s.has(k))continue;s.add(k);for(const [c,r] of down[x])if(r<2&&!P[c].x&&P[c].m==null)q.push(c)}}});const out=[],seen=new Set
  for(const [c] of [...from].filter(([c,s])=>s.size>1&&inV(c)).sort((a,b)=>(aliveOf(a[0]).lo||9999)-(aliveOf(b[0]).lo||9999))){const ps=P[c].u.filter(u=>u[1]<2).map(u=>[u[0],from.get(u[0])]).filter(x=>x[1]);if(ps.length<2)continue;for(const a of ps[0][1])for(const b of ps[1][1]){if(a===b||ps[0][1].has(b)||ps[1][1].has(a))continue;const key=Math.min(a,b)+'-'+Math.max(a,b);if(seen.has(key))continue;seen.add(key);out.push({a,b,c,ps:ps.map(x=>x[0])})}}return out}
 const draw=()=>{chart.replaceChildren(...all.map(y=>{const s=[...(m.get(y)||[])],c=LN.map(l=>s.filter(i=>lineOf(i)===l).length);return h('button',{type:'button','aria-pressed':String(y===at),'aria-label':`${y}s: ${s.length} people`,title:`${y}s: ${s.length}`,onclick:()=>{at=y;draw()}},h('span.ngcol',{style:`height:calc((100% - 25px)*${(s.length/most).toFixed(4)})`},c.map((v,k)=>v?h('i',{style:`flex:${v};background:var(--l${LN[k]})`}):'')),h('small',y%50===0?String(y):''))}))
  const s=[...(m.get(at)||[])],gs=clans(s),k=all.indexOf(at),J=joins(gs),nm=g=>P[g.slice().sort((a,b)=>aliveOf(a).lo-aliveOf(b).lo)[0]].n
  below.replaceChildren(h('div.nhead',h('button.btn',{type:'button',disabled:k===0,'aria-label':'Ten years earlier',onclick:()=>{at-=10;draw()}},'‹'),h('h2',at+'s'),h('button.btn',{type:'button',disabled:k===all.length-1,'aria-label':'Ten years later',onclick:()=>{at+=10;draw()}},'›')),
   h('p.lede',s.length?gs.length>1?`${s.length} people on record, in ${gs.length} family groups. Nobody in one group is the parent, child, brother, sister, husband or wife of anyone in another, as far as we know, but they could have known each other.`:s.length>1?`${s.length} people on record, all of one family.`:'One person on record.':'Nobody on record in these ten years.'),
   J.length?h('div.njoin',h('h3','Separate then, family later'),h('ul',J.slice(0,6).map(x=>h('li',`The families of ${nm(gs[x.a])} and ${nm(gs[x.b])} came together in `,h('a',{href:'#person-'+x.c},P[x.c].n),(y=>y?`, born ${bdOf(P[x.c]).bs?'about ':''}${y}`:'')(bdOf(P[x.c]).b),'.'))),J.length>6?h('p.soft.small',`And ${J.length-6} more pairs.`):''):'',h('div.nfams',gs.map(fam)))
  const c=chart.children[k];if(c&&chart.scrollWidth>chart.clientWidth)chart.scrollLeft=c.offsetLeft-chart.clientWidth/2}
 const full=new Set(who.map(w=>w.i)).size
 draw()
 return {view:h('section.band.nearp',head,h('p.lede',h('b',num(full)),` of the family are on record in ${o.s.pa}${o.s.co?', '+o.s.co:''}. The most at one time is `,h('b',num(most)),`, in the ${peak}s.`),h('p.soft','Press a column to see who was there.'),chart,LN.length>1?h('div.gkey',LN.map(l=>h('span',h('i',{style:`background:var(--l${l})`}),name(l)))):'',below,
  h('p.soft.small',{style:'max-width:82ch;margin-top:26px'},'A person is counted from the first to the last year the record shows them alive, so someone with only a birth year counts in that decade alone and the real number was higher. Many years are estimates. “Could have known each other” means the same parish in the same years, not that a record says so.',none?` ${num(none)} more ${none===1?'person has':'people have'} no year on record here.`:''),h('div.row',h('a.btn',{href:'#atlas-'+o.dot},'On the map'),h('a.btn',{href:'#where',onclick:()=>whereAt(o.s)},'Everyone here, by farm')),foot),ready:()=>draw()}}}

;
// moved.js
// How far each generation moved (#moved): the distance from a parents' home to the child's own home, by family and by half century.
{const KM=[['Same parish or town'],['Another parish, under 10 miles'],['10 to 50 miles'],['50 to 500 miles'],['Over 500 miles']],SH=['#b9d3cf','#7fb5ad','#3f9186','#17695f','#0a3f3a'],SD=['#2b5a58','#3f8880','#62b3a6','#9ad8cb','#dcf5ee']
const num=x=>x.toLocaleString('en-US')
routes.moved=async()=>{
 const G=await ground(),R=G.M.R,rows=[];let no=0,off=0,total=0
 for(const i of VIEW.A){if(i===VIEW.root&&VIEW.one==null||P[i].x||i===364)continue;const ps=P[i].u.filter(u=>u[1]<2&&VIEW.A.has(u[0]));if(P[i].b>1||!ps.length)continue;total++
  const s=R.get(i)?.home,y=bdOf(P[i]).b||aliveOf(i).lo;if(!okSpot(s)){no++;continue}let best=null,bad=false
  for(const [q] of ps){const t=R.get(q)?.home;if(!okSpot(t))continue;const same=spotKey(s)===spotKey(t),a=G.point(s),b=G.point(t);if(!same&&(!a||!b)){bad=true;continue}const m=same?0:miles(a,b),k=same?0:m<10?1:m<50?2:m<500?3:4;if(!best||m<best.m||m===best.m&&k<best.k)best={i,q,m,k,y,s,t,near:same&&a&&b?miles(a,b):null}}
  if(best)rows.push(best);else bad?off++:no++}
 if(!rows.length)return {view:h('div.band',gback(),h('h1','Distance moved'),h('p.lede','No parent and child in this tree both have a home on record yet.'))}
 const dated=rows.filter(r=>r.y),t0=r=>r.y<1600?1550:Math.floor(r.y/50)*50,cols=[...new Set(dated.map(t0))].sort((a,b)=>a-b),name=y=>y<1600?'Before 1600':`${y}–${String(y+49).slice(2)}`,col=k=>`light-dark(${SH[k]},${SD[k]})`;let sel=null
 const stay=rows.filter(r=>!r.k).length,sea=rows.filter(r=>r.k===4),out=h('div'),panels=h('div.mpan')
 const who=r=>h('a.pl',{href:'#person-'+r.i},face(P[r.i]),h('span',h('b',P[r.i].n),h('small',r.k||spotName(r.t)!==spotName(r.s)?`${r.k?sayMiles(r.m)+': ':''}${spotName(r.t)} to ${spotName(r.s)}`:spotName(r.s)),h('small',`Child of ${P[r.q].n}${r.y?', '+(bdOf(P[r.i]).b?'born ':'on record ')+r.y:''}`)))
 const list=(L,t,n=8)=>{const box=h('div.mlist');const go1=()=>box.replaceChildren(h('h3',t),plist(L.slice(0,n).map(who)),L.length>n?h('button.btn',{type:'button',onclick:()=>{n+=40;go1()}},`Show more (${num(L.length-n)} left)`):'');go1();return box}
 const panel=l=>{const L=l==null?dated:dated.filter(r=>LG[l].has(r.i)),all=l==null?rows:rows.filter(r=>LG[l].has(r.i));if(!all.length)return '';const st=all.filter(r=>!r.k).length
  return h('section.mfam',h('h3',l==null?VIEW.t||VIEW.s:LINE[l],h('small',`${num(all.length)} measured, ${Math.round(st/all.length*100)}% stayed in the parish`)),h('div.mcols',cols.map(y=>{const C=L.filter(r=>t0(r)===y),few=C.length<5;return h('div.mcol'+(few?'.few':''),h('div.mst',C.length?KM.map((k,n)=>{const a=C.filter(r=>r.k===n);return a.length?h('button',{type:'button',style:`flex:${a.length};background:${col(n)}`,'aria-pressed':String(sel?.key===l+'-'+y+'-'+n),'aria-label':`${l==null?'':LINE[l]+', '}${name(y)}, ${k[0]}: ${a.length} of ${C.length}`,onmousemove:e=>tip(e,h('b',k[0]),h('span',`${a.length} of ${C.length}, ${name(y)}`)),onmouseleave:()=>tip(),onclick:()=>{tip();const key=l+'-'+y+'-'+n;sel=sel?.key===key?null:{key,a,t:`${l==null?'':LINE[l]+', '}${name(y)}: ${k[0].toLowerCase()} (${a.length})`};draw()}}):''}).reverse():h('span.mno','')),h('small',y<1600?'<1600':String(y)),h('small.mn',String(C.length)))})))}
 const draw=()=>{panels.replaceChildren(...(VIEW.lines.length>1?VIEW.lines.map(panel):[panel(VIEW.lines[0])]).filter(Boolean));out.replaceChildren(sel?list(sel.a.slice().sort((a,b)=>b.m-a.m),sel.t,6):'');if(sel)out.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})}
 const far=rows.filter(r=>r.k>1&&r.k<4).sort((a,b)=>b.m-a.m),local=rows.filter(r=>r.k===1)
 draw()
 return {view:h('section.band.movedp',gback(),h('h1','Distance moved'),h('p.lede',h('b',`${Math.round(stay/rows.length*100)}%`),` of the ${num(rows.length)} ancestors we can measure lived in the same parish or town as a parent. ${Math.round((stay+local.length)/rows.length*100)}% stayed within 10 miles.`,sea.length?` ${num(sea.length)} ${sea.length===1?'made a move':'made moves'} of more than 500 miles, most of them to America.`:''),
  h('div.gkey',KM.map((k,n)=>h('span',h('i',{style:`background:${col(n)}`}),k[0]))),h('p.soft.small','Each column is the children born in those 50 years, as shares of 100%. The number under it is how many we could measure. Pale columns have fewer than five, so read them lightly. Press a color to see the people.'),panels,out,
  h('div.duo2',far.length?list(far,'Longest moves under 500 miles'):'',sea.length?list(sea.sort((a,b)=>(a.y||9999)-(b.y||9999)),'Over 500 miles, earliest first'):''),
  h('h2',{style:'margin-top:40px'},'Limits'),h('ul.glim',h('li',`${num(no)} of ${num(total)} ancestors with a known parent are left out, because they or the parent have no home on record.`),off?h('li',`${num(off)} more ${off===1?'is':'are'} left out because a map dot is known to be in the wrong place.`):'',h('li','Each person has one home on record. Someone who moved twice shows once, and the nearer of the two parents’ homes is used.'),h('li','Many homes are known only to the parish. A move from farm to farm inside a parish counts as staying.'),h('li','Distances are straight lines, often from the middle of one parish to the middle of the next.'),h('li','Possible ancestors, who are not proven yet, are not counted.')),mapLinks('moved'))}}}

;
// visit.js
// Plan a visit (#visit). Scott, 1 Jan 2027: "youve basically provided churches. Zero chance id vacation to go to churches. Do better".
// So: trips built around things worth traveling for, each near places the family lived. Old churches are folded away at the foot of each trip.
// Facts and links were looked up on 1 Jan 2027. q is what Google Maps is asked for, pt only places the number on our map.
const VKIND={r:'Rides and views',o:'Outdoors',s:'Swim and sauna',w:'Wildlife',e:'Food and drink',h:'See and do',f:'Festivals',b:'Special stays'}
const VTRIPS=[
{t:'The fjords',c:'Norway',pic:'p-vik-2',R:16,go:'4 to 6 days. June to September for everything, though the train, the cruise and the sauna run all year. Fly to Bergen.',
 b:'Fjord villages, a mountain railway and a Viking village, in the valleys the Tarum and Brekke families farmed for centuries.',s:[
 ['r','Flåm Railway',[60.8626,7.1131],'Flåm station, Norway','An hour by train from the fjord up to Myrdal, about 2,800 feet higher. It is one of the steepest ordinary railways in the world.','All year','https://www.norwaysbest.com/en/things-to-do/the-flam-railway'],
 ['o','Bike back down the valley',[60.7353,7.123],'Myrdal stasjon, Norway','Take the train up, rent a bike at Myrdal station and ride about two hours down to Flåm. The turns are steep and sharp, so it suits people used to a bike.','July to late September','https://www.visitnorway.com/listings/rallarvegen-the-navvies%E2%80%99-road/233829/'],
 ['r','Nærøyfjord cruise',[60.9,6.93],'Flåm harbour, Norway','Two hours by boat from Flåm to Gudvangen, through a fjord on the UNESCO World Heritage list.','All year','https://www.norwaysbest.com/en/flam/things-to-do/fjord-cruise-naeroyfjord'],
 ['h','Viking village',[60.8777,6.838],'Viking Valley, Gudvangen, Norway','A village of people living and working as Vikings, with a guided tour, crafts and food. It is where the fjord cruise ends.','All year, longest hours April to October','https://en.vikingvalley.no/'],
 ['r','Stegastein lookout',[60.9083,7.2131],'Stegastein viewpoint, Aurland','A walkway that runs out into the air 2,100 feet above the Aurlandsfjord. The road up has seven tight bends.','All year','https://www.fjordtours.com/en/norway/places-to-visit/fjords/aurlandsfjord'],
 ['s','Floating sauna',[60.865,7.122],'FjordSauna Flåm','Heat up on the water, then jump off the roof into the fjord.','All year, book ahead','https://norwaysbest.com/en/flam/things-to-do/fjordsauna-flam'],
 ['e','Ægir brewery pub',[60.8618,7.119],'Ægir BrewPub, Flåm','Beer made on site, a big open fire and the Viking Plank: five small courses with five beers.','All year, evenings','https://www.visitnorway.com/listings//aegir-brew-pub/120869'],
 ['e','Goat cheese in Undredal',[60.9501,7.1019],'Undredal, Norway','A village with more goats than people. Fast boats run from Flåm for a cheese tasting and stories.','Ask for boat times','https://www.norwaysbest.com/en/flam/things-to-do/the-undredal-experience'],
 ['e','The cheese bar in Vik',[61.0871,6.5791],'Ostebaren Vik i Sogn','Try gamalost, the strong brown cheese that Vik is known for, and hear how it is made. The village holds a festival for it every summer.','Check hours','https://www.visitnorway.com/listings/the-cheese-bar-in-vik/267021/'],
 ['o','Glaciers at Fjærland',[61.4233,6.7633],'Norwegian Glacier Museum, Fjærland','Look at the Bøyabreen glacier from the parking lot, try experiments with thousand-year-old ice at the glacier museum, or book a guided walk on the ice. Bikes are for rent at Bøyum Camping next door.','Summer','https://www.fjordtours.com/inspiration/articles/a-closer-look-fjaerland/'],
 ['h','The book town',[61.404,6.738],'Mundal, Fjærland','About a dozen secondhand bookshops in old barns and boathouses beside the fjord.','Summer','https://www.visitnorway.com/things-to-do/art-culture/literature/book-towns']]},
{t:'Bergen',c:'Norway',pic:'p-bergenhus-over-the-roofs',R:12,go:'1 to 2 days, at the start or end of the fjords.',b:'The port the family sailed from, and a good city for a weekend.',s:[
 ['r','Fløibanen cable railway',[60.3963,5.3285],'Fløibanen, Bergen','Six minutes from the city streets to a mountaintop view, with walks from there.','All year','https://en.visitbergen.com/things-to-do/fl%C3%B8ibanen'],
 ['e','Fish market and the old wharf',[60.3955,5.3252],'Fisketorget, Bergen','Eat seafood at the harbor, then wander the crooked wooden lanes of Bryggen, the old trading wharf.','All year','https://en.visitbergen.com/Things-to-do'],
 ['h','Bergenhus Fortress',[60.4,5.3167],'Bergenhus Fortress','The grounds are free. Climb the Rosenkrantz Tower for the view over the harbor.','All year','https://en.visitbergen.com/Things-to-do',[1699,'was commandant here']]]},
{t:'The great forest at Kongsvinger',c:'Norway',pic:'p-varaldskogen-1',R:26,go:'2 to 4 days. May to September. Fly to Oslo, then under two hours by car or train.',
 b:'Moose, log cabins, spa days and a new museum, in the border forest where the Vinger and Forest Finn families lived.',s:[
 ['w','Moose safari',[60.43,12.43],'Svullrya, Norway','An evening in the forest looking for moose, by coach with a stop at a campfire, or on foot with a guide and a moose hound.','Book ahead','https://www.visitnorway.com/listings/moose-safari-in-finnskogen-the-finnforest/203828/'],
 ['h','Forest Finn Museum',[60.4178,12.4024],'Norsk Skogfinsk Museum, Svullrya','The story of the Finns who settled these woods, our own among them. The Queen of Norway opened the new building in October 2025. It has a café.','All year, closed Mondays','https://skogfinskmuseum.no/en/opening-hours-and-prices'],
 ['b','Finnskogtoppen spa hotel',[60.395,12.5],'Finnskogtoppen, Grue Finnskog','A quiet spa hotel by a forest lake, a few hundred yards from Sweden. Pools, yoga, guided walks and home cooking.','All year','https://www.visitnorway.com/listings/finnskogtoppen-spa/229023/'],
 ['b','Sleep in a fortress',[60.1989,12.0114],'Kongsvinger Fortress','Kongsvinger Fortress has a 28-room hotel. Walking the walls above the river is free, all year.','Museum daily May to August','https://www.visitnorway.com/listings/kongsvinger-fortress/268956/'],
 ['h','Magnor glassworks',[59.9509,12.2015],'Magnor Glassverk','Watch glass blown by hand, as it has been here since 1896, then visit the factory shop and café.','Check hours','https://www.visitnorway.com/listings/magnor-glassworks/270289/'],
 ['o','Hike the Finnskogen trail',[59.93,12.245],'Morokulien','The whole trail is 150 miles and keeps crossing the Swedish border. Pick one stage for a day. The first is 9 miles.','Late spring to fall','https://visitvarmland.com/torsby/en/activities/hiking-2/finnskogleden']]},
{t:'Oslo, Halden and the silver mine',c:'Norway',pic:'p-halden-and-fortress-skarpmoen',R:12,go:'2 to 4 days. May to September. Fly to Oslo.',b:'A harbor city with saunas on the water, a fortress no one ever took, and a train ride into a mountain.',s:[
 ['s','Saunas on the Oslo harbor',[59.9066,10.752],'Oslo Badstuforening Sukkerbiten','Floating saunas in the middle of the city. The roof of the Opera House is next door, and you can walk up it.','All year, book ahead','https://www.nationalgeographic.com/travel/article/how-to-spend-the-perfect-day-in-oslo-norway'],
 ['h','The Munch museum',[59.9059,10.7553],'MUNCH, Oslo','See The Scream, in a tower on the waterfront. It owns three versions and shows them in turn.','All year','https://www.lonelyplanet.com/articles/top-things-to-do-in-oslo'],
 ['r','Train into the silver mine',[59.625,9.6049],'Sølvgruvene, Saggrenda, Kongsberg','A mine train runs about a mile and a half into the mountain, then a guide walks you through the King’s Mine, 1,100 feet down. Bring a warm jacket. Not for anyone uneasy in tight spaces.','Summer, sells out','https://norskbergverksmuseum.no/silvermines',[1755,'lived in this mining town in the 1600s']],
 ['h','Fredriksten Fortress',[59.1198,11.3968],'Fredriksten Fortress, Halden','Attacked six times and never taken. King Charles XII of Sweden was shot dead outside it in 1718. Guides in uniform lead tours, ghost walks included, and there is a hotel on the hill.','Tours in summer','https://en.visitoestfold.com/halden/activities-and-attractions/sights/fredriksten-fortress/guided-tours-at-fredriksten/',[1745,'was the first mayor of the town below']]]},
{t:'The Thy surf coast',c:'Denmark',R:20,go:'3 to 5 days. June to September for warm days, fall for surf and oysters. Fly to Aalborg.',b:'Big dunes, surf towns, oysters and giant bunkers, a few minutes from the villages where the Madsen side lived for generations.',s:[
 ['o','Learn to surf at Cold Hawaii',[57.0407,8.4914],'Klitmøller, Denmark','Klitmøller is Denmark’s surf town. Beginner lessons take two hours, with board and wetsuit. A lake two miles inland is calm and shallow for first-timers.','March to December','https://www.visitdenmark.com/denmark/plan-your-trip/surf-pro-gdk684598'],
 ['h','The Hanstholm bunkers',[57.1155,8.6172],'Bunkermuseum Hanstholm','The largest World War II gun battery in northern Europe. An ammunition train carries you through the bunkers.','February to November, train daily in summer','https://bunkermuseumhanstholm.dk/en/'],
 ['o','Thy National Park',[56.95,8.42],'Nationalpark Thy','Denmark’s oldest national park: miles of dunes and heath to walk or bike along the North Sea. In fall people pick mushrooms and cranberries.','All year','https://www.visitdenmark.com/denmark/things-do/outdoor-nature/thy-national-park'],
 ['w','Bulbjerg bird cliff',[57.1575,9.0259],'Bulbjerg, Denmark','A limestone cliff 150 feet above the beach, full of nesting seabirds. The sky here is dark enough for serious stargazing.','Free, birds in spring and summer','https://www.visit-nordvestkysten.com/northwest-coast/inspiration/bulbjerg-bird-cliff-and-bunker'],
 ['e','Limfjord oysters',[56.7611,8.8681],'Glyngøre Shellfish, Denmark','Eat them at the water’s edge in Glyngøre, or pull on waders and gather your own on a guided oyster safari from the island of Mors.','Oyster season starts in fall','https://www.visitdenmark.com/denmark/explore/oyster-safari-gdk994722']]},
{t:'The Danish lakes',c:'Denmark',R:17,go:'2 to 4 days. May to September. Fly to Billund or Aarhus.',b:'Canoes, a coal-fired paddle steamer and miles of tunnels, around the Thorning and Viborg villages.',s:[
 ['r','Hjejlen, the 1861 paddle steamer',[56.1703,9.5545],'Hjejlen, Silkeborg','The oldest coal-fired paddle steamer still running takes you across the lakes to the Himmelbjerget hill in about an hour and a quarter.','May to September','https://www.visitdenmark.com/denmark/plan-your-trip/the-paddle-steamer-hjejlen-gdk1080778'],
 ['o','Canoe the Gudenå river',[56.175,9.562],'Silkeborg Kanocenter','Rent by the hour or the day in Silkeborg, or paddle down from Ry and stop to climb Himmelbjerget.','Summer','https://www.visitdenmark.com/silkeborg-kanocenter-gdk604619'],
 ['h','Tollund Man',[56.1685,9.553],'Museum Silkeborg','A man who died about 2,300 years ago, so well kept by a bog that you can see his stubble.','Daily in summer','https://museumsilkeborg.dk/english'],
 ['h','Mønsted limestone mines',[56.4549,9.177],'Mønsted Kalkgruber','Some 35 miles of old tunnels, home to cheese set to ripen and thousands of bats. A little train runs in summer.','April to October','https://www.visitdenmark.com/denmark/plan-your-trip/monsted-limestone-mines-near-viborg-gdk601327'],
 ['o','Hald Lake and the Dollerup hills',[56.392,9.345],'Niels Bugges Kro, Viborg','Steep heather hills around a deep lake. The full loop is 8 miles from the inn at Niels Bugges Kro. An easier 5-mile walk starts nearby.','All year','https://www.visitdenmark.com/denmark/plan-your-trip/hald-so-trail-in-viborg-gdk1143162']]},
{t:'Copenhagen',c:'Denmark',R:8,go:'1 to 3 days, on the way in or out.',b:'Most flights to the Danish side land here anyway.',s:[
 ['h','Tivoli Gardens',[55.6747,12.5657],'Tivoli Gardens, Copenhagen','Rides, gardens, music and food in the middle of the city.','2027: March 19 to 29, then March 30 to September 26','https://www.tivoli.dk/en/tivoli-garden'],
 ['r','The palace tower',[55.6761,12.5806],'Christiansborg Tower, Copenhagen','The tallest tower in the city, with an elevator. It is free.','Check hours','https://www.visitcopenhagen.com/copenhagen/planning/tower-christiansborg-palace-gdk917422',[1734,'played music at the castle that stood on this spot in the 1500s']]]},
{t:'Syöte and Kuusamo',c:'Finland',R:40,go:'4 to 7 days. June to September for hiking and rafting, December to April for snow. Fly to Oulu or Kuusamo.',b:'Wilderness with good hotels, in the parishes where more of our ancestors lived than anywhere else.',s:[
 ['b','Sleep under the northern lights',[65.6254,27.6044],'Hotel Iso-Syöte','A hotel on top of a hill in Pudasjärvi. Its Eagle View suite has a glass roof. They also run husky, reindeer and snowmobile trips.','Lights from fall to spring','https://www.visitfinland.com/en/product/23e8103b-31b9-41af-a830-2796d200fef0/arctic-hilltop-boutique-hotel-iso-syote/'],
 ['o','Syöte National Park',[65.66,27.55],'Syöte Visitor Centre','Hills, old forest and marked trails for an hour or a day, with snowshoe and fat bike routes in winter.','All year','https://www.nationalparks.fi/syotenp/directions'],
 ['o','The Little Bear’s Ring',[66.2716,29.3913],'Pieni Karhunkierros, Juuma','Finland’s best-known day hike: 7 miles of rapids, a waterfall and swinging bridges. Allow three to five hours.','Best June to September','https://luontoon.fi/en/trails/pieni-karhunkierros-trail-kuusamo-42308-en'],
 ['o','Raft the Kitka river',[66.1662,29.1342],'Ruka, Kuusamo','A gentle trip for families or a wild one for adults, through the same rapids you see on the hike. Ask about reindeer yoga.','Summer','https://www.ruka.fi/en/events/summer-weekly-programme'],
 ['w','Ranua Wildlife Park',[65.942,26.465],'Ranua Wildlife Park','Finland’s only polar bears, plus wolves, lynx, wolverines and moose in large forest pens.','Every day of the year','https://ranuaresort.com/en/animals']]},
{t:'Oulu and Rokua',c:'Finland',pic:'oulu',R:24,go:'2 to 3 days. June to August. Fly to Oulu.',b:'A seaside city with a sauna on the river, an hour from the Muhos and Utajärvi farms.',s:[
 ['s','Sauna raft on the Oulu river',[65.018,25.5],'Koivurannan saunalautta, Oulu','A wood-fired log sauna on a raft, a hot tub and a plunge in the river. In winter they cut a hole in the ice. They rent floating igloos for the night too.','All year, check public hours','https://www.visitfinland.com/en/articles/5-must-experience-saunas-in-the-coast-and-archipelago/'],
 ['e','Market square',[65.0135,25.464],'Oulu Market Square','Food stalls and old red warehouses on the waterfront.','Best in summer','https://www.timeout.com/finland/things-to-do/oulu-best-attractions'],
 ['s','Nallikari beach',[65.03,25.4116],'Nallikari beach, Oulu','Over half a mile of sand on the Baltic, known for late sunsets. You can bike there from downtown.','June to August for swimming','https://www.timeout.com/finland/things-to-do/oulu-best-attractions'],
 ['o','Rokua dunes and lakes',[64.56,26.4953],'Rokua National Park','Old sand dunes covered in white lichen, small clear lakes for a swim, and a lookout tower. There is a spa hotel at the trailhead.','All year','https://www.luontoon.fi/en/destinations/rokua-national-park']]},
{t:'Bears and music in Kainuu',c:'Finland',R:36,go:'3 to 4 days. Late April to August for bears. Fly to Kajaani.',b:'Wild bears, a music festival and sandy lakes, near the Kuhmo, Sotkamo and Paltamo farms.',s:[
 ['w','A night with wild bears',[64.13,30.05],'Wild Brown Bear Centre, Kuhmo','Spend the night in a small cabin at the edge of the forest and watch bears, eagles and sometimes wolverines come out in the midnight light.','April to August, book ahead','https://arcticlakeland.com/en/product/wild-brown-bear-adventure/'],
 ['f','Kuhmo Chamber Music',[64.1333,29.5167],'Kuhmo Arts Centre','Two weeks of concerts by players from all over the world, in a small town in the woods.','July 11 to 24, 2027','https://kuhmofestival.fi/en/kuhmo-chamber-music-celebrated-across-84-events/'],
 ['s','Hiukka beach and Vuokatti',[64.13,28.39],'Hiukka beach, Sotkamo','A shallow sandy lake beach for children, with hills, river rafting and golf under the night sun nearby.','June to August','https://vuokatti.fi/en/summer-in-vuokatti/']]},
{t:'Kokkola and the fiddle country',c:'Finland',R:24,go:'2 to 3 days, best in the second week of July. Fly to Kokkola.',b:'A lighthouse island, a wooden old town and the biggest folk festival in the Nordic countries, held in one of our own parishes.',s:[
 ['f','Kaustinen Folk Music Festival',[63.5488,23.6885],'Kaustinen, Finland','The 60th year. Fiddles, dancing and a whole village playing. It overlaps with the music festival in Kuhmo, so one trip can take in both.','July 12 to 18, 2027','https://kaustinen.net/en/festival-guide/'],
 ['r','Tankar lighthouse island',[63.9493,22.8453],'Tankar boat, Kokkola','An hour and a half by boat to a small island with a lighthouse, a café and an inn in the old pilots’ station.','June to August','https://visitkokkola.fi/en/see-and-experience/sights'],
 ['h','Neristan old town',[63.8385,23.1307],'Neristan, Kokkola','Twelve blocks of wooden houses and courtyards, with guided walks in summer.','All year','https://visitkokkola.fi/en/see-and-experience/sights']]},
{t:'Salzwedel, the cake town',c:'Germany',R:10,go:'A day, from Hamburg or Berlin.',b:'A half-timbered town that makes one famous cake.',s:[
 ['e','Baumkuchen from the spit',[52.853,11.153],'Baumkuchen Salzwedel','Tree cake is baked in thin layers on a turning spit over an open fire, so a slice shows rings like a tree. The bakeries give tours on request.','Ask ahead','https://www.invest-in-saxony-anhalt.com/report-invest/newsletter-iisa/2015/01/salzwedeler-baumkuchen-is-an-internation',[1896,'was mayor here']]]},
{t:'The South Dakota prairie',c:'America',R:30,go:'A long weekend. June to August.',b:'Little House country, next door to where the Tarums and Brekkes homesteaded.',s:[
 ['h','Ingalls Homestead',[44.369,-97.524],'Ingalls Homestead, De Smet, SD','Laura Ingalls Wilder’s family claim. Ride in a covered wagon, drive a pony cart, twist hay, and sleep in a covered wagon if you like.','Summer','https://www.travelsouthdakota.com/de-smet/ingalls-homestead'],
 ['f','Laura Ingalls Wilder Pageant',[44.3745,-97.53],'Laura Ingalls Wilder Pageant, De Smet, SD','Her stories acted out on an open-air stage on the prairie at dusk.','Three weekends in July','https://www.travelsouthdakota.com/trip-ideas/laura-ingalls-wilder-trip-through-de-smet'],
 ['s','Lake Poinsett',[44.535,-97.083],'Lake Poinsett Recreation Area, SD','One of the state’s largest lakes, with a swimming beach, boats, fishing and camping cabins.','Summer','https://gfp.sd.gov/parks/detail/lake-poinsett-recreation-area'],
 ['h','Redlin Art Center',[44.883,-97.065],'Redlin Art Center, Watertown, SD','The original outdoor paintings of Terry Redlin. Free.','All year','https://www.travelsouthdakota.com/watertown/terry-redlin-art-center']]},
{t:'Menahga and the Mississippi',c:'America',pic:'p-leander-farm',R:26,go:'A weekend. June to August.',b:'The Finnish corner of Minnesota, where the Lake and Hepola families farmed.',s:[
 ['h','St. Urho and his grasshopper',[46.748,-95.1],'St. Urho statue, Menahga, MN','The made-up saint who drove the grasshoppers out of Finland, holding one on a pitchfork. The town celebrates him every March.','All year','https://www.exploreminnesota.com/event/st-urho-days/9273'],
 ['s','Spirit Lake beach',[46.753,-95.105],'Spirit Lake, Menahga, MN','A sugar-sand town beach with a fishing pier and free music by the water in summer. The campground has disc golf.','Summer','https://wikipedia.com/wiki/Menahga'],
 ['o','Walk across the Mississippi',[47.2397,-95.2075],'Mississippi Headwaters, Itasca State Park','Step across the river on stones where it begins, in Minnesota’s oldest state park.','Best May to October','https://www.lonelyplanet.com/points-of-interest/itasca-state-park/1135185'],
 ['o','Bike the Heartland Trail',[46.9222,-95.0586],'Heartland State Trail, Park Rapids, MN','49 paved miles through woods and lake towns, from Park Rapids to Cass Lake. Walker is 27 miles along.','Spring to fall','https://www.dnr.state.mn.us/state-trails/heartland/index.html'],
 ['f','Finn Creek Summer Festival',[46.48,-95.32],'Finn Creek Open Air Museum, New York Mills, MN','Finnish music, food and crafts at an old Finnish farm.','Late August, check the date','https://en.wikipedia.org/wiki/Finn_Creek_Museum']]}]
routes.visit=async()=>{
 const G=await ground(),d=placesOf(G.M.LV),med=await load('media').catch(()=>[]),anc=p=>[...new Set(p.who.map(w=>w[0]).filter(i=>i!=null&&VIEW.A.has(i)&&!P[i].x))],num=x=>x.toLocaleString('en-US'),short=n=>n.split(/[,·(]/)[0].trim(),n1=(k,a,b)=>`${num(k)} ${k===1?a:b}`
 const L=d.places.filter(p=>!p.off).map(p=>({p,pt:p.pt,who:anc(p)})).filter(q=>q.who.length),lived=L.filter(q=>!/church|cemetery|chapel|county|parsonage/i.test(q.p.n)&&!/^Only the parish/.test((q.p.about.find(a=>a[0]==='Precision')||[])[1]||''))
 const still=d.places.filter(p=>!p.off).flatMap(p=>(p.m?.v||[]).filter(x=>x.up===1).map(x=>({p,x,pt:p.pt,who:anc(p)}))),pics=Object.fromEntries((Array.isArray(med)?med:[]).map(m=>[m.n,m]))
 // A trip shows only when someone in the chosen tree lived near one of its stops.
 const T=VTRIPS.map(t=>{const s=t.s.map(([k,n,pt,q,b,w,u,f])=>({k,n,pt,q,b,w,u,f})),in1=q=>s.some(x=>miles(x.pt,q.pt)<=t.R),fam=L.filter(in1),who=new Set(fam.flatMap(q=>q.who));return {...t,s,who,farms:lived.filter(in1).sort((a,b)=>b.who.length-a.who.length),old:[]}}).filter(t=>t.who.size),rest=[]
 for(const o of still){let b=null;for(const t of T)for(const s of t.s){const m=miles(s.pt,o.pt);if(m<=45&&(!b||m<b[0]))b=[m,t]}(b?b[1].old:rest).push(o)}
 const go=q=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q),near=s=>{let b=null;for(const q of lived){const m=miles(s.pt,q.pt);if(!b||m<b[0])b=[m,q]}return b&&b[0]<=40?b:null}
 let sel=null,cur=null,kind='',B
 const oldList=a=>h('ul.gold',a.slice().sort((x,y)=>y.who.length-x.who.length).map(o=>h('li',h('b',o.x.t),' ',h('a',{href:'#atlas-'+o.p.i},'On our map'),' ',ext('Directions',go(o.pt.map(v=>v.toFixed(5)).join(','))),o.x.b?h('small',o.x.b):'')))
 const first=t=>t.s.filter(s=>!kind||s.k===kind),show=t=>{sel=null;cur=t;B.fly(first(t).map(s=>s.pt),2**16);B.draw()}
 const card=(t,n)=>{const m=t.pic&&pics[t.pic],S=first(t),el=h('details.gtrip',{open:n===0,ontoggle:e=>{if(e.currentTarget.open&&B)show(t)}},h('summary',h('b',t.t),h('small',t.c),h('p',t.b)),
  m?h('figure.gpic',h('button',{type:'button','aria-label':'Enlarge '+m.t,onclick:()=>photo(m,[])},h('img',{src:'img/'+m.n+'.jpg',alt:m.t,loading:'lazy',width:m.w,height:m.h})),h('figcaption',m.t)):'',
  h('p.gwhen',h('b','Plan on: '),t.go),
  h('ol.gstops',S.map((s,k)=>{const b=near(s),f=s.f&&VIEW.A.has(s.f[0])&&!P[s.f[0]].x?s.f:null;return h('li',{'data-s':t.s.indexOf(s)},h('button.gnum',{type:'button',style:`--c:${LC[4]}`,'aria-label':`Show ${s.n} on the map`,onclick:()=>{sel=s;B.fly([s.pt],2**16);B.draw();B.see()}},String(k+1)),h('div',h('b',s.n),h('small.gk',VKIND[s.k]),h('p',s.b),h('p.gwhen',s.w),
   f?h('p.gwho',h('a',{href:'#person-'+f[0]},P[f[0]].n.split(',')[0]),isMaybe(f[0])?', a possible ancestor, ':', our ancestor, ',f[1]+'.'):b?h('p.gwho',h('a',{href:'#atlas-'+b[1].p.i},short(b[1].p.n)),b[0]<1?' is right here. ':` is ${sayMiles(b[0])} away. `,n1(b[1].who.length,'ancestor','ancestors')+' on record there.'):'',
   h('p.glk',ext('Website',s.u),ext('Directions',go(s.q)))))})),
  t.farms.length>1?h('div.gfam',h('h3','Where the family lived nearby'),h('p',`${n1(t.who.size,'ancestor','ancestors')} on record around here. Places to drive past:`),h('ul',t.farms.slice(0,6).map(q=>h('li',h('a',{href:'#atlas-'+q.p.i},short(q.p.n)),h('small',n1(q.who.length,'ancestor','ancestors')))))):'',
  t.old.length?h('details.gmore',h('summary',`Old churches and buildings still standing nearby (${t.old.length})`),oldList(t.old)):'');el._t=t;return el}
 const box=h('div.gtrips'),ks=Object.keys(VKIND).filter(k=>T.some(t=>t.s.some(s=>s.k===k))),chips=h('div.row.gkinds',{role:'group','aria-label':'What you like'},[['','Everything'],...ks.map(k=>[k,VKIND[k]])].map(([k,t])=>h('button.chip',{type:'button','aria-pressed':String(k===kind),'data-k':k,onclick:()=>{kind=k;fill();chips.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===k)));sel=null;B.fly(on().flatMap(t=>first(t).map(s=>s.pt)));B.draw()}},t))),on=()=>T.filter(t=>first(t).length),fill=()=>box.replaceChildren(...on().map((t,n)=>card(t,kind?0:n+1)))
 if(!T.length)return {view:h('div.band',gback(),h('h1','Plan a visit'),h('p.lede','No trips are planned for this part of the tree yet.'),h('button.btn',{type:'button',onclick:()=>pickView('scott')},'Show everyone'))}
 const count=T.reduce((n,t)=>n+t.s.length,0),side=[gback(),h('h1','Plan a visit'),h('p.glede',h('b',n1(T.length,'trip','trips')),` with ${count} things worth traveling for, each near a place the family lived.`),chips,box,
  rest.length?h('details.gmore',h('summary',`Other old buildings still standing (${rest.length})`),oldList(rest)):'',
  h('p.soft.small','Seasons and dates were looked up on January 1, 2027, so check each website before you book. Farms are private homes, so ask before you go past the road.'),mapLinks('visit')];fill()
 const land=c=>c==='America'?'United States':c
 const eu=T.filter(t=>t.c!=='America');B=groundPage(side,{pts:(eu.length?eu:T).flatMap(t=>t.s.map(s=>s.pt)),most:2**16.5,floats:landBtns(T.flatMap(t=>t.s.map(s=>[land(t.c),s.pt])),p=>{sel=null;B.fly(p)}),pick:x=>{const el=[...box.children].find(c=>c._t===x.t);if(!el)return;el.open=true;if(!x.s)return show(x.t);sel=x.s;setTimeout(()=>{el.querySelector(`[data-s="${x.t.s.indexOf(x.s)}"]`)?.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'});B.draw()},60)},
  paint:(c,to,{z,label,used})=>{const out=[],col=LC[4],big=[];for(const t of on()){const S=first(t),q=S.map(s=>to(s.pt)),wide=Math.max(...q.map(a=>Math.max(...q.map(b=>Math.hypot(a[0]-b[0],a[1]-b[1])))));
    if(S.length>1&&wide<(t===cur?20:46)*z*Math.sqrt(S.length)){const x=q.reduce((n,a)=>n+a[0],0)/q.length,y=q.reduce((n,a)=>n+a[1],0)/q.length;big.push([t,x,y,S]);continue}
    for(const f of t.farms.slice(0,6)){const [x,y]=to(f.pt);c.beginPath();c.arc(x,y,5*z,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=2.5;c.strokeStyle='#14262c';c.stroke();used.push([x-6,y-6,12,12]);out.push({x,y,r:6*z,t,tip:()=>[h('b',short(f.p.n)),h('span',n1(f.who.length,'ancestor','ancestors')+' on record here')]})}
    S.forEach((s,k)=>{const r=pill(c,...q[k],String(k+1),z*.92,col,s===sel);used.push([q[k][0]-r,q[k][1]-13*z,r*2,26*z]);out.push({x:q[k][0],y:q[k][1],r,s,t,tip:()=>[h('b',s.n),h('span',s.w)]})});S.forEach((s,k)=>label(S.length===1&&!kind?t.t:s.n,...q[k],13*z,1));for(const f of t.farms.slice(0,6))label(short(f.p.n),...to(f.pt),6*z,0,13)}
   for(const [t,x,y,S] of big){const r=pill(c,x,y,String(S.length),z,col,S.includes(sel));used.push([x-r,y-14*z,r*2,28*z]);out.push({x,y,r,t,tip:()=>[h('b',t.t),h('span',S.slice(0,4).map(s=>s.n).join(', '))]})}
   for(const [t,x,y] of big)label(t.t,x,y,13*z,1);return out.reverse()}})
 return B.page}

;
// borders.js
// Parish borders for the shaded map (parishes.js). Made by tests/mkborders.py. Longitude and latitude in thousandths of a degree, each point as the step
// from the one before. Denmark: church parishes, 2014, Geodatastyrelsen. Finland: municipalities about 1909, which followed the old parishes, from the
// Finnish SAPO record of old municipalities (FinnONTO, rOpenGov). Norway: today's municipalities, Kartverket, only where they come close to the old parish.
const PARISH_LINES={"Denmark":{"Hillerslev":[[8697,57015,11,8,30,-5,13,15,10,-1,-1,-2,35,-9,0,-6,10,-2,-5,-4,-14,-17,-21,6,-21,-29,-11,-1,0,6,-37,5,4,7,-3,18],[8735,57063,-9,-3,-5,2,3,3,-8,1,-2,3,5,6,12,-10],[8758,57080,3,-22,-5,-3,1,-3,-19,9,3,2,6,21],[8813,57097,-8,-10,-8,2,-15,1,7,9,9,-2,2,3]],"Kåstrup":[[8708,57023,30,-5,13,15,2,5,-16,1,-14,3,1,-4,-8,0,-11,-9,0,-6],[8765,57050,-11,-6,-12,3,-3,-2,-5,5,1,11,3,0,19,-9]],"Sennels":[[8762,56946,1,7,-19,8,4,7,-4,1,21,29,21,-6,14,17,21,-12,8,-4,-4,-1,3,-5,18,-7,1,-7,-12,-2,-6,-4,-13,-1,-24,-6,-4,-2,-3,-6,-8,-3]],"Hunstrup":[[8870,57071,-19,-27,-13,-5,-8,1,-3,-5,4,-4,-6,-17,10,-2,-6,-13,-8,-2,-21,12,5,4,-10,2,0,6,-35,9,1,2,13,16,4,-3,5,5,14,2,10,-3,16,-3,33,22]],"Østerild":[[8922,57072,-4,-11,28,-2,-8,-1,-1,-3,9,-1,0,5,28,-3,-39,-18,-30,9,-8,-12,29,-17,-6,-8,-11,1,-17,-6,-3,-14,-24,4,-7,-6,-4,-1,-2,8,-7,-1,-2,-3,-6,2,-8,-1,-8,4,8,2,6,13,-10,2,6,17,-4,4,3,5,8,-1,13,5,19,27,18,-5,11,7]],"Hjardemål":[[8758,57080,7,4,14,0,1,3,1,3,1,0,15,-1,8,-2,8,10,10,12,15,2,26,6,33,10,16,7,5,-27,27,-5,8,-4,-27,-10,-4,-16,-23,1,-11,-7,-18,5,-14,-3,-33,-22,-16,3,-10,3,-14,-2,-5,-5,-4,3,-9,2,-8,2,-1,3,5,3]],"Tved":[[8626,57076,22,-4,7,-5,11,-1,1,6,15,-2,0,4,23,-4,6,-6,7,0,-2,2,8,-1,-3,-3,5,-2,9,3,3,-2,-3,0,-1,-11,5,-5,3,2,12,-3,11,6,9,-2,-13,-16,-10,1,2,5,-16,1,-14,3,1,-4,-8,0,-11,-9,0,-6,3,0,-11,-8,-5,-1,6,7,-6,2,5,7,-16,5,-63,42]],"Nors":[[8549,57046,30,32,22,-3,17,2,63,-42,16,-5,-5,-7,6,-2,-6,-7,5,1,0,-11,-39,0,-2,-9,-8,7,1,6,-38,13,-2,9,-14,8]],"Ræhr":[[8781,57090,-31,3,5,6,7,0,27,0,-7,-9],[8709,57107,-10,-11,-5,1,6,-5,-9,-18,24,5,-10,-9,-23,4,0,-4,-15,2,-19,0,-22,4,-4,2,8,22,-23,6,6,3,14,-3,12,16,11,-2,30,-6,18,-5]],"Vigsø":[[8716,57066,2,-2,-7,0,-6,6,10,9,-24,-5,9,18,-6,5,5,-1,10,11,7,-3,25,-5,14,0,37,5,31,5,-10,-12,-13,3,-2,-3,-9,2,-27,0,-7,0,-5,-6,31,-3,-1,-3,-6,-1,-10,1,1,-3,-7,-4,-11,4,-6,-21,-3,-2,-3,2,-4,2,-12,10,-5,-6]],"Øster Vandet":[[8578,56989,9,15,20,-5,1,13,13,-3,2,2,9,-3,4,2,12,-8,8,-7,-5,-14,-5,-2,-14,3],[8537,57033,14,-4,-4,-1,6,-11,-16,10]],"Vester Vandet":[[8537,57033,12,13,46,-8,14,-8,2,-9,38,-13,-1,-6,-12,8,-4,-2,-9,3,-2,-2,-13,3,-1,-13,-20,5,-9,-15,-5,-1,-9,4,-28,6,24,3,-7,16,-6,11,4,1]],"Klitmøller":[[8579,57078,-30,-32,-12,-13,0,-6,16,-10,-94,12,10,10,7,5,15,-1,11,4,23,14,14,10,11,10]],"Skinnerup":[[8646,56979,5,2,5,14,2,9,39,0,3,-18,-4,-7,-5,-5,-9,-1,-3,3,-5,-1,-11,1,-3,-4,-5,2]],"Hundborg":[[8401,56944,32,-9,45,-4,8,2,-3,4,8,3,18,-3,13,18,32,-1,-2,-4,-13,-1,5,-17,-5,-4,-12,-2,0,-1,10,-1,-2,-9,-27,-5,-5,-15,-12,3,-3,6,-24,6,-2,5,-37,6,-18,4,3,13,-11,2]],"Jannerup":[[8401,56944,32,-9,45,-4,8,2,-3,4,8,3,18,-3,13,18,-18,3,-17,-2,-13,-4,-3,-6,-5,3,-6,-2,-80,17,-6,-3,25,-8,-7,-6]],"Kallerup":[[8544,56932,3,-5,15,-4,9,8,11,3,10,-4,-4,-21,-9,0,-4,-4,-12,3,-10,9,-7,-3,-11,1,2,9,-10,1,0,1,12,2]],"Sjørring":[[8592,56930,-10,4,-11,-3,-9,-8,-15,4,-3,5,-5,17,13,1,2,4,6,1,0,12,-13,3,3,16,14,6,9,-4,17,-21,29,-2,0,-2,8,-1,-7,-2,-2,-15,15,-2,-2,-6,4,-2,3,3,3,-2,-5,-7,-1,-10,-18,6,-11,7,2,1,-15,0]],"Torsted":[[8573,56988,5,1,54,-7,14,-3,9,-5,-3,-5,-10,2,-11,-7,-4,-2,-8,1,0,2,-29,2]],"Skjoldborg":[[8627,56884,-9,1,0,8,-15,-3,-20,4,-8,11,4,4,9,0,4,21,1,3,15,0,-2,-1,11,-7,18,-6,13,-2,-8,-6,0,-11,-15,-11]],"Thisted":[[8631,56964,11,7,10,-2,3,5,5,-2,3,4,11,-1,5,1,3,-3,9,1,5,5,37,-5,0,-6,11,1,4,-1,-4,-7,19,-8,-1,-7,-13,0,-19,4,-11,0,-14,3,-5,-1,-2,3,-5,-3,5,-2,-25,3,-6,-3,-18,6,3,2,-3,3,-13,2,-2,-2]],"Hørsted":[[8487,56863,-7,1,-4,3,-8,0,1,6,-4,3,12,3,9,0,1,3,19,1,22,-5,-4,-10,-18,1,-3,-1,-1,-5]],"Hørdum":[[8487,56863,15,0,16,-1,9,-7,26,1,5,-3,-3,-6,6,-1,-29,-24,-5,10,-15,5,-27,-5,-13,-6,-6,2,11,6,5,7,-6,7,-4,-1,-5,8,11,7]],"Sønderhå":[[8465,56890,6,-9,16,1,-1,-3,-9,0,-12,-3,4,-3,-1,-6,8,0,4,-3,7,-1,-9,-1,-11,-7,5,-8,-10,-3,-11,1,-2,-6,-13,-1,-14,17,-25,33,27,6,24,-5]],"Snedsted":[[8465,56890,26,8,12,-3,5,15,27,5,11,-1,7,3,10,-9,12,-3,8,-11,-8,-1,1,-8,-10,-8,-10,-3,-8,2,-13,-1,-7,3,-22,5,-19,-1,-16,-1]],"Stagstrup":[[8556,56874,10,3,10,8,-1,8,8,1,20,-4,15,3,0,-8,9,-1,4,-8,-8,-5,2,-4,8,-3,-7,-4,-13,-12,-39,9,-6,7,5,6,-11,1]],"Gettrup":[[8371,56741,8,-4,-2,-6,9,-9,-10,-14,-4,1,-6,10,1,5,-11,-3,0,-5,-5,1,-2,-6,-12,-8,-6,5,-14,7,-6,7,-2,5,11,5,8,-2,3,5,36,3]],"Vestervig":[[8309,56727,11,5,8,-2,3,5,36,3,4,3,7,5,8,8,0,17,13,3,2,7,-7,4,9,12,-45,8,-9,9,-24,-8,-14,1,-13,-13,-11,1,-12,-3,-19,-14,9,-2,2,-4,5,0,10,-3,11,-6,9,-9,0,-8,4,-14]],"Thorning":[[9249,56283,3,-3,10,4,-6,6,22,17,20,5,24,2,35,-5,20,8,7,-2,9,-8,-10,-6,15,-1,-6,-3,1,-5,-7,-2,5,-6,15,-5,1,-5,-5,-6,-14,0,-1,-5,-20,5,-10,-9,-33,-6,-5,7,-10,0,1,-8,18,-7,12,3,19,-5,-6,-12,4,-5,-30,-2,-12,-18,-34,2,-1,-3,-48,21,-10,8,1,24,8,14,19,1,-19,9]],"Elsborg":[[9481,56347,32,3,18,-1,-7,-4,-3,-7,-14,-9,-10,-1,-7,-4,-9,1,-9,-1,-11,18]],"Levring":[[9439,56304,-4,11,27,2,10,7,9,1,8,-12,19,-5,5,8,34,-3,3,-11,-10,-12,-32,-3,-7,-6,-31,6,-17,2,0,6]],"Vium":[[9298,56331,10,2,18,11,13,-3,36,4,-3,4,7,-2,-13,11,3,3,35,-11,-5,-8,8,-3,-1,-9,-23,-7,6,-5,-5,-3,-7,2,-20,-8,-35,5,-24,-2,-4,6,14,7]],"Hinge":[[9457,56267,10,7,3,13,31,-6,7,6,32,3,9,-7,23,-3,14,-13,-12,-4,-17,-2,-30,4,-2,-3,-36,-7,-28,1]],"Højbjerg":[[9547,56313,-34,3,-5,-8,-19,5,-8,12,9,-1,7,4,10,1,14,9,3,7,7,4,19,-1,15,2,1,5,41,2,-2,-6,-18,-8,-6,-15,4,-8,-28,-2]],"Hørup":[[9406,56279,-15,5,-5,6,7,2,-1,5,6,3,19,0,10,-3,4,6,8,1,14,-9,0,-6,17,-2,-3,-13,-10,-7,-43,6,-6,7]],"Vroue":[[9049,56475,1,5,6,-1,0,4,4,1,10,-7,0,-4,7,-1,1,-28,10,-8,2,-25,-59,0,-15,39,9,2,0,7,9,9,6,-1,1,7]],"Frederiks":[[9298,56331,10,-6,-14,-7,4,-6,-20,-5,-22,-17,6,-6,-10,-4,-3,3,-42,18,14,5,-3,4,-31,7,-13,7,-2,15,5,8,-24,19,-9,0,-8,11,33,5,5,11,56,-2,0,-13,18,-8,4,-5,44,-5,2,-7,-11,-5,1,-5,10,-1]],"Vindum":[[9614,56361,-7,-4,-41,-2,-1,-5,-15,-2,-19,1,-18,1,-32,-3,0,6,-32,12,9,11,38,6,25,-2,-4,16,30,4,24,1,25,-15]],"Vester Velling":[[9758,56421,-8,8,7,0,13,12,3,-2,3,11,12,-6,30,2,9,4,17,-3,6,-14,-8,-8,0,-9,-4,-1,-10,-4,-5,2,2,5,-17,2,-10,-6,-19,3,-2,4]],"Øster Velling":[[9906,56415,-9,-4,-20,4,-15,-2,-20,3,0,9,8,8,-6,14,19,0,20,-19]],"Skjern":[[9743,56482,18,-4,23,2,1,0,1,-20,-10,-10,-3,-11,-3,2,-13,-12,-7,0,-9,-1,-6,6,-22,-7,-17,-1,-2,5,16,8,-20,11,-15,0,20,7,4,8,7,1,6,-6,3,8,23,5]],"Sønder Vinge":[[9758,56421,19,0,2,-4,19,-3,6,-10,0,-11,-16,1,-19,-2,-26,-8,-12,1,-15,7,9,-1,18,8,-6,3,4,8,18,10]],"Torup":[[9838,56415,-1,-20,-19,1,-14,-3,0,11,-6,10,10,6,17,-2,-2,-5,5,-2]],"Langå":[[9842,56416,20,-3,15,2,20,-4,9,4,12,-5,-11,-8,4,-4,-3,-4,1,-11,-30,-4,-12,7,-20,2,-10,7,1,20]],"Asmild":[[9420,56450,3,0,5,11,20,-2,0,-2,5,2,3,-3,14,3,-12,-16,11,-11,-12,-9,4,-7,-8,-10,-21,-5,-26,23,10,7,-5,8]],"Viborg":[[9420,56450,3,0,5,11,0,12,8,8,9,4,6,10,-11,7,-10,-6,-15,-29,-19,-9,-4,-8]],"Serup":[[9557,56261,-30,4,-2,-3,-36,-7,-33,-11,-4,-22,15,2,18,-8,14,0,15,15,8,1,20,26]],"Balle":[[9448,56198,15,1,7,-3,20,3,3,3,16,3,2,5,10,-8,13,2,28,-2,7,-9,-11,1,0,-2,-19,1,2,-2,-13,-7,-3,-5,-6,-1,8,-4,-10,-6,-2,1,-5,-8,-10,-3,-6,1,-36,13,-15,-1,-1,9,-3,21]],"Ålum":[[9863,56447,-19,0,-17,3,-9,-4,-30,-2,-12,6,10,10,-1,20,39,6,6,4,17,-2,8,4,7,-11,-2,-5,24,-4,9,5,9,-4,-1,-25,-11,0,-10,5]],"Hammershøj":[[9725,56507,22,11,39,1,1,-4,2,-21,-5,-14,-23,-2,-18,4]],"Vorning":[[9725,56507,22,11,39,1,2,4,3,10,-10,13,15,16,-45,-7,-34,-7,-12,-12,-16,4,-5,-12,19,-15,14,-6]],"Tjele":[[9632,56534,7,-9,12,-3,-1,-4,14,-5,10,2,15,-2,-6,-8,-23,-7,-42,1,-27,-20,-32,-1,2,8,-16,10,2,3]],"Gullev":[[9647,56358,11,4,32,0,11,-4,5,-3,-4,-6,3,-6,18,-8,-1,-5,-22,-3,-29,1,-6,6,9,9,-3,3,-15,0,-11,5]],"Sahl":[[9647,56358,-2,-7,11,-5,15,0,3,-3,-9,-9,6,-6,-10,-13,-22,0,-33,-8,-21,13,-4,8,6,15,18,8,2,6,7,4,18,3]],"Testrup":[[9533,56738,2,-13,-17,-12,-3,-8,-30,4,1,3,-13,5,-8,8,3,8,11,0,19,6,20,4]],"Simested":[[9515,56705,3,8,17,12,-2,13,12,-1,32,-5,11,-23,38,-8,-3,-5,-2,-9,-10,-7,-33,6,-6,0,-5,-6,2,-6,-5,-2,-8,2,-1,-2,-10,4,-5,-1,1,-3,-14,-2,-4,2,6,7,-3,2,9,11,-8,0,-18,-1,-2,7]],"Vester Tostrup":[[9455,56637,7,15,43,-4,9,-10,-11,-8,-4,-20,-36,-5,-11,-4,2,-6,-28,4,0,9,7,5,-3,7,15,6,-24,7,8,2,2,4]],"Skarp Salling":[[9335,56939,-2,10,-4,17,33,5,1,9,11,4,24,2,-7,-7,16,-6,-1,-27,-18,2,-4,-6,-8,4,-2,-9,-24,-1]],"Binderup":[[9533,56738,-15,5,27,20,2,13,19,3,1,6,22,18,29,-8,3,-4,-6,-2,5,-7,-17,-4,-8,1,-28,-8,5,-16,-7,-7,1,-8,-18,0,-3,-3]],"Ejdrup":[[9514,56896,-10,6,17,18,-1,10,12,0,6,9,10,5,5,-8,3,0,11,-11,4,1,9,-12,-12,-4,4,-8,-9,-7,1,-6,-9,-2,2,-5,-24,-4,-24,8]],"Ulstrup":[[9442,56813,-1,6,-13,-2,-39,4,17,10,-15,11,-4,18,15,18,35,0,16,3,10,-20,20,-22,-8,-5,-4,-13,6,-14,-17,1]],"Ferslev":[[9892,56932,-11,20,-9,2,7,6,22,3,23,-2,10,4,7,0,10,-20,3,-14,-17,-12,-52,2]],"Mellerup":[[10222,56526,3,-12,-28,2,-8,-4,-2,3,-10,3,9,17,31,0]],"Hem":[[10033,56646,32,3,7,-24,11,-8,-41,-15,-31,-4,-16,25,-1,5,16,2,2,-3,8,4,8,7,5,0]],"Udbyneder":[[10205,56682,33,12,14,4,11,1,21,-6,18,4,8,4,28,0,11,-5,4,-5,10,-29,-63,-4,-1,-23,-16,1,-33,9,-8,-1,-7,2,-11,0,-6,-8,-7,-2,-31,-1,-1,18,21,9,-11,5,9,7,-4,10]],"Tikøb":[[12413,56051,17,6,23,-4,11,1,31,-7,8,7,22,-10,13,1,11,-21,8,2,7,-6,-47,-18,-15,-18,-11,5,-11,-7,-10,11,4,13,-32,-2,-13,-5,-18,12,-21,3,-1,5,11,8,-5,5,9,26]]},"Finland":{"Pudasjärvi":[[26542,66094,390,-19,131,38,193,7,384,-73,169,-87,-163,-16,-1,-15,59,-75,6,-82,93,-155,-37,-136,46,-78,143,-11,149,-60,49,-83,-124,-26,-5,-23,-68,-1,-75,-118,-224,18,-68,-25,-276,-14,-315,24,-95,-14,-292,6,-334,127,-127,124,-9,37,22,171,-8,10,27,147,9,111,-9,14,154,183,195,28]],"Ranua":[[27252,66205,23,-62,194,-39,-11,-134,-386,-240,-37,9,-211,-38,-666,25,2,96,-218,-48,-260,118,164,123,-82,74,302,55,25,26,38,-11,240,64,66,0,34,-34,165,36,-62,24,7,36,320,16,34,-34,5,-24,67,4,90,-45]],"Kuusamo":[[28222,66393,157,70,33,2,282,-20,890,-122,279,14,184,49,61,-13,83,34,114,-42,74,-73,-32,-19,30,-34,-56,-10,83,-104,26,-79,155,-105,-44,-113,-120,-51,-70,7,-92,-35,-89,-3,-7,-8,21,-11,-72,-50,3,-32,-22,-6,-107,29,-272,-47,-33,-24,79,-61,-2,-39,-58,-28,-330,30,-228,2,-288,130,-104,-45,-142,31,-22,102,-36,77,-79,31,-29,73,-91,36,-489,9,-81,27,-141,75,-384,73,8,5,-7,35,384,231,166,15,186,-11,121,15]],"Oulu":[[25621,65061,188,-27,230,-58,-58,-14,13,-7,-161,-64,-62,1,-10,-10,-38,28,-108,31,-122,2,-207,92,-38,-14,-124,30,11,11,201,-8,32,51,42,2,110,-27,89,3]],"Ii":[[26000,65195,-10,55,-46,38,-174,-10,-58,-43,-47,1,-21,13,-1508,-24,22,67,1130,192,395,111,209,-56,263,6,8,-10,-22,-171,9,-37,127,-124,151,-62,-236,-11,-5,28]],"Ylikiiminki":[[25940,65193,247,-35,5,-28,236,11,144,-56,-43,-15,-44,4,-11,-46,-27,-7,-7,-30,-32,-10,5,-23,31,-5,-23,-5,-149,-4,-244,18,-179,46,54,25,55,4,53,62,-77,59]],"Kiiminki":[[25546,65095,93,19,-73,34,227,61,147,-16,-6,-35,77,-59,-53,-62,-55,-4,-54,-25,-255,64,-47,0]],"Haukipudas":[[24734,65235,910,14,21,-13,47,-1,58,43,174,10,46,-38,10,-60,-207,19,-227,-61,73,-34,-93,-19,1,-23,-419,-38]],"Muhos":[[25739,64878,106,23,131,74,296,-31,149,4,23,5,-31,5,-5,23,32,10,7,30,16,0,60,-66,59,-5,98,-31,-4,-19,-82,-3,-7,-10,0,-19,31,-4,4,-22,126,0,3,20,74,30,290,-18,51,-32,-160,8,0,-15,-12,-4,-94,5,-59,-30,8,-18,-24,-5,-79,1,-71,20,-236,-9,-67,27,-39,-7,-103,31,-33,38,103,-4,-41,23,-189,8,-8,-7,20,-10,1,-15,184,-100,81,-92,-35,-15,8,-13,-19,-7,-114,19,-35,-10,98,-33,28,-23,86,4,32,-29,-76,-87,-223,149,-83,32,-48,36,11,12]],"Utajärvi":[[26393,64582,-28,27,-86,-4,-28,23,-98,33,35,10,114,-19,19,7,-8,13,35,15,-81,92,-184,100,-1,15,-20,10,63,10,56,-13,78,2,41,-23,-103,4,33,-38,103,-31,39,7,67,-27,236,9,71,-20,79,-1,24,5,-8,18,59,30,94,-5,12,4,0,15,160,-8,-51,32,-290,18,-74,-30,-3,-20,-126,0,-4,22,-31,4,0,19,7,10,82,3,4,19,-98,31,-59,5,-60,66,11,7,11,46,44,-4,43,15,331,-15,95,14,315,-24,-40,-53,98,-40,27,-42,-68,-36,67,-34,-56,-40,-245,11,-196,-60,23,-15,-19,-9,-51,0,-55,-62,83,-23,19,-51,-54,-48]],"Säräisniemi":[[27200,64776,39,-39,257,-5,16,-21,-37,-23,29,-44,-76,-2,-52,-16,29,-55,-64,-15,-52,-56,-126,-25,0,-35,90,-47,-8,-81,-22,-65,-83,-50,-23,-52,35,-12,-8,-11,59,-6,16,-29,28,-18,73,-14,7,-27,-23,-12,-4,-19,-134,-6,-379,75,-36,208,-97,45,-116,-7,-63,47,20,15,-52,59,-122,60,76,87,449,-22,54,48,-19,51,-83,23,55,62,51,0,19,9,-23,15,196,60]],"Siikajoki":[[25004,64917,-18,-74,-32,-31,19,-11,-74,-29,-33,-1,17,-19,1,-21,-24,-37,13,-28,-104,-39,20,24,-57,62,-102,73,-43,-10,-644,78,96,154,715,-110,237,69]],"Simo":[[26115,66124,423,-28,-7,-68,-195,-28,-154,-183,-385,-93,-336,11,-157,-69,-68,-14,-178,-100,-568,-153,-334,-69,-43,154,574,173,136,68,61,-7,73,97,274,94,-4,49,230,123,80,20,232,-31]],"Kempele":[[25515,64964,26,-1,175,-75,-103,-57,-214,20,89,25,-87,25,31,27]],"Oulunsalo":[[25382,65055,133,-91,-83,-36,-22,-26,-110,-11,-234,79,62,64]],"Paltamo":[[27871,64577,95,0,88,-53,-5,-34,31,-21,55,-4,-7,-9,335,-81,-93,-14,-31,-27,-124,6,-5,-10,-70,-8,-29,-16,-318,59,-27,-16,-114,1,-79,-42,-89,14,-57,-29,-239,17,3,40,62,43,-73,48,5,15,20,18,92,28,52,48,54,24,53,-39,33,9,2,-21,43,-20,56,15,28,-14,97,31,50,0]],"Puolanka":[[27995,65221,204,-17,21,-46,-14,-25,-69,-26,-7,-30,132,-70,32,-109,-146,-90,-92,1,19,-176,-176,-31,-69,-48,-82,-24,-33,5,-97,-31,-55,12,-29,-13,-43,20,-2,21,-33,-9,-43,38,-34,4,10,6,-39,14,20,8,-110,22,7,34,-41,52,54,4,-83,61,-79,37,30,20,207,-23,21,19,-15,12,41,12,-32,35,36,33,-29,18,17,5,-8,13,-124,68,68,64,241,3,96,27,226,-30,58,117]],"Suomussalmi":[[29320,65521,185,-33,44,18,206,-9,-21,-25,-6,-69,19,-55,-137,-72,-8,-16,33,-28,130,-3,121,-22,7,-14,-74,-49,76,-39,-163,-14,-105,-31,-27,-65,20,-35,-9,-32,35,-62,54,-29,-12,-18,52,-29,255,5,87,-19,10,-11,-49,-24,11,-28,82,-64,-16,-23,-130,-39,-368,49,-114,-20,1,-11,-49,-38,-113,46,-235,60,-233,36,-72,-4,-136,47,-115,66,-262,80,-32,109,-132,70,7,30,69,26,14,25,-21,46,-204,17,39,17,573,48,2,29,-39,5,43,6,44,46,-11,18,311,57,88,-10,70,10,104,47,-6,24]],"Hyrynsalmi":[[28294,64898,262,-80,115,-66,136,-47,72,4,233,-36,235,-60,113,-46,-44,-47,-253,-66,-103,-1,-115,16,-63,28,-231,47,-9,-7,-87,30,-20,-11,-18,9,4,10,-91,22,-109,-7,-75,46,-102,1,-31,19,-38,-23,-19,176,92,-1]],"Sotkamo":[[28463,64375,232,-68,57,3,104,-84,17,-55,-13,-13,24,-17,7,-43,110,-46,-19,-9,68,-41,161,-37,-52,-118,-345,-2,-312,37,-42,-11,14,-13,-200,-189,-73,41,-56,14,-84,58,-135,63,108,27,32,32,-63,66,-171,74,15,4,4,19,-14,15,-10,51,24,19,-54,9,44,-2,57,62,101,17,-17,10,111,49,65,11,-27,10,9,4,70,8,5,10,124,-6,31,27]],"Kuhmo":[[29553,64631,408,-17,59,-15,-27,-12,8,-10,-11,-44,43,-33,-5,-17,34,-33,-14,-48,65,-37,101,-15,156,-51,-6,-18,28,-12,94,-7,27,-41,-43,-17,87,-72,0,-31,-26,-53,-81,-66,-125,-72,-61,-88,-249,-55,-72,-2,-145,-51,-25,12,-48,60,-25,89,-513,-35,59,70,-17,29,-228,81,-39,24,9,14,-80,43,8,8,-94,95,21,12,-72,91,71,28,29,38,-20,112,69,6,48,-39,221,-11,243,44,35,80]],"Raahe":[[23943,64854,644,-78,43,10,102,-73,57,-62,-53,-64,104,-21,-55,-21,76,-96,41,-12,11,-20,-25,-6,32,-9,-42,-10,-64,41,-117,49,-121,3,-889,143,149,37]],"Vihanti":[[25463,64363,-45,10,-154,-54,-286,27,-100,46,42,10,-32,9,25,6,-11,20,-41,12,-76,96,55,21,149,-20,93,-28,78,-43,77,-8,180,-46]],"Pyhäjoki":[[23687,64628,889,-143,121,-3,117,-49,75,-46,-57,-4,-2,10,-150,-39,17,14,-108,12,-10,-2,9,-16,-43,11,-26,-5,10,-17,-79,-7,8,21,31,-3,-4,23,-15,0,-93,-23,26,-8,-47,-14,-7,-28,-20,0,8,22,-67,-24,-36,17,-249,50,-844,107]],"Kalajoki":[[22968,64235,20,118,21,41,56,50,77,39,1083,-154,61,9,74,-47,-41,-9,-21,8,-45,-13,-9,-22,-23,1,-20,-30,39,-13,-10,-15,-73,3,-13,-20,34,-31,-136,-63,-66,8,-69,29,-139,11,-140,79]],"Ylivieska":[[25022,64068,-109,-85,-36,6,-48,-12,-58,14,-47,-35,-87,10,2,-19,-28,-5,-227,51,-29,37,-51,-6,42,18,20,35,-19,17,27,-3,8,48,14,12,22,-4,171,38,102,-12,65,-31,150,-33]],"Nivala":[[25022,64068,121,-42,11,5,-7,11,44,10,9,-6,-17,-6,19,-11,-12,-14,177,-85,-97,6,-43,-73,-69,-35,-37,-36,62,0,-44,-26,-67,20,-6,20,-72,-9,26,17,-1,17,-52,-30,-41,29,8,6,-18,15,-47,16,-46,-5,-10,6,10,14,-89,40,-73,9,11,11,-33,5,-2,19,87,-10,47,35,58,-14,48,12,36,-6]],"Liminka":[[25258,64814,153,6,121,-37,-113,-36,156,-126,-340,67,-50,47,-40,8]],"Paavola":[[24866,64589,-31,7,230,62,-52,8,21,27,56,-5,-11,-8,12,-4,42,18,-1,11,65,18,38,-35,261,-54,-26,-17,2,-37,-38,-9,1,-28,60,-30,-44,-40,48,-32,22,-50,-3,-10,-35,-4,-9,37,-175,69,-118,8,-30,40,-99,29,-164,-4,-59,18]],"Kokkola":[[22970,63998,242,-74,88,-64,105,-53,23,-30,-36,-18,-100,-6,-50,-39,-212,74,-101,-10,-70,7,28,28,-137,135,-462,61,136,73]],"Kälviä":[[22432,64084,106,36,566,-84,201,-64,21,-43,473,-115,-197,-98,-134,54,-17,-11,15,-17,-7,-4,-65,20,28,18,-144,82,-29,44,-84,30]],"Lohtaja":[[23493,64108,147,-69,71,-61,15,8,61,-35,-63,-34,-51,17,-5,-24,55,-25,12,8,-18,13,25,8,23,-28,43,-20,-43,7,-31,-17,82,-7,-41,-19,-76,20,9,6,-34,13,8,6,-112,42,-44,-22,-170,43,-48,29,-192,64,-584,88,247,60]],"Kannus":[[24180,63938,37,-5,30,-56,-87,-13,-49,7,-178,-90,-32,1,2,13,-36,11,-43,42,-90,8,31,17,43,-7,-43,20,-9,22,-39,-2,18,-13,-12,-8,-55,25,5,24,51,-17,63,34,-53,30,41,15,69,-26,95,-1,-60,43,49,24,-18,30,35,7,41,-16,25,28,-6,7,82,-21,12,-65]],"Toholampi":[[24247,63877,178,-37,138,-152,51,-34,-134,-47,-71,-41,-78,35,-63,-9,-18,6,24,12,-64,29,17,8,-294,134,178,90,49,-7]],"Kronoby":[[23025,63794,-14,-12,46,-1,388,-194,-47,-16,-34,14,-51,-14,17,-31,25,-14,-29,-3,-52,32,-36,0,6,29,-66,47,-41,8,-59,-8,-137,55,22,10,-56,-5,-86,34,5,22,139,76]],"Alaveteli":[[23394,63758,72,-16,-15,17,17,11,177,-76,-130,-52,-24,7,-50,-18,-22,-12,13,-9,-11,-8,-182,93,28,16,1,20,70,22]],"Terjärv":[[23470,63579,58,26,39,-6,-32,-17,26,-8,-17,-9,48,-21,129,-153,-18,-7,-93,20,-55,36,-168,65,-57,35,-17,31,51,14,34,-14,47,16]],"Veteli":[[24087,63486,-20,-87,36,14,22,-17,0,-25,73,-18,-100,-43,-8,-28,-32,0,-6,-24,-97,18,-93,2,-92,35,-73,67,13,3,-50,52,-2,48,192,48,32,0,13,-7,-19,-7,9,-9,25,8,33,-18,97,24]],"Kaustinen":[[23924,63636,66,-44,138,-25,-30,-17,-19,6,-34,-26,-39,2,34,-10,-97,-24,-33,18,-25,-8,-9,9,19,7,-13,7,-32,0,-192,-48,-7,48,-72,22,-19,50,-73,-15,-64,28,38,-4,6,8,-13,9,31,11,-11,20,68,-26,107,37,55,-14,40,19]],"Halsua":[[24502,63510,30,15,24,-3,-27,-26,2,-16,-22,-12,36,-18,-71,-26,36,-32,-30,-8,6,-9,-80,-3,-37,-35,-147,9,-57,-14,-4,6,37,15,-73,18,0,25,-22,17,-36,-14,20,87,-47,36,-34,10,39,-2,34,26,19,-6,30,17,199,-70,77,36]],"Lestijärvi":[[24614,63654,207,-67,215,-129,-134,-27,-129,-72,-200,33,-80,-25,-13,17,30,8,-36,32,71,26,-36,18,22,12,-2,16,27,26,-24,3,-30,-15,-35,16,26,12,-84,28,71,41]],"Evijärvi":[[23420,63482,103,-17,12,7,30,-22,-6,-10,66,-39,72,-21,23,-23,-28,-9,32,-18,-28,-11,17,-11,-27,-6,-17,12,-37,-6,-16,12,-32,-8,26,-13,-25,-8,-37,24,-105,-33,-88,38,-50,-13,-79,36,-9,34,14,4,-24,18,58,70,128,29]],"Lappajärvi":[[23548,63315,37,-24,25,8,-26,13,32,8,16,-12,37,6,17,-12,27,6,-17,11,28,11,-32,18,28,9,50,-44,92,-35,-1,-60,-72,-18,-6,8,-85,-33,18,-64,-36,-24,-34,1,-9,-21,18,-21,-77,-31,-1,-15,-76,-21,13,50,-60,34,18,6,-27,69,-50,40,-114,28,10,11,83,-2,8,40,30,1,-6,9,24,2,-4,9]],"Vimpeli":[[24098,63245,136,-74,-69,-24,-34,9,-44,-20,-16,11,-134,-37,-52,-7,1,9,-20,1,-116,-38,-25,21,12,14,-21,1,-18,64,85,33,69,1,10,69,155,-9]],"Kauhava":[[23169,63186,18,-18,20,1,-12,14,93,24,107,-29,50,-40,27,-69,-118,-42,-150,15,-153,-12,-136,33,-51,44,-5,22,36,8,14,15,-6,21,57,18,64,40]],"Viitasaari":[[25366,63280,142,-11,72,-28,49,0,121,33,306,6,119,-13,47,-70,-37,-8,0,-24,84,-93,83,-35,7,-17,-52,8,-33,-12,20,-35,52,-25,-21,-33,-134,26,-91,-24,-66,6,-4,-10,34,-25,-29,-14,-56,18,-43,-15,-156,47,-86,-54,-21,-31,-50,50,-151,5,-93,75,-45,16,-82,71,22,12,99,8,-1,29,-37,66,-13,86]],"Jurva":[[21831,62845,11,-28,222,-53,61,3,75,-16,-63,-42,-37,-104,-81,3,-48,15,-31,-10,-4,-26,-32,2,-1,15,-25,3,-96,-10,32,21,-56,-4,-26,16,-25,-21,-52,3,15,11,26,-5,6,16,-38,6,127,54,-44,26,-18,37,-1,64,44,43]],"Juva":[[27641,62035,153,-47,57,26,248,-71,22,9,-19,10,29,14,96,-18,-6,-20,-33,5,-13,-33,-19,10,-67,-35,75,-21,-24,-3,-4,-17,-33,-13,-3,-16,88,-52,-17,-25,-33,15,-38,-8,25,-21,51,-7,-51,-34,-13,-27,20,-8,-11,-29,-38,17,-18,-9,-27,8,6,12,-14,6,-59,3,-4,-21,28,-30,-52,-8,-4,-23,35,-16,-74,-12,-33,39,10,23,-24,21,28,5,-4,19,-66,34,-40,-5,-67,21,-57,-3,-105,63,10,10,-12,18,-109,74,-11,25,20,24,-9,7,39,17,-78,45,1,46,-22,27,30,9,63,-30]],"Rantasalmi":[[28059,62227,79,5,82,-28,25,12,1,13,-25,15,11,9,40,6,39,-20,58,16,29,-6,34,-33,100,-20,69,-43,42,42,-6,13,36,8,34,-30,-37,-20,-1,-19,32,-15,-47,-6,-34,-37,17,-17,-41,-23,64,-71,53,-2,0,-14,-37,-14,14,-14,-11,-5,-31,21,-61,5,-32,-16,-47,4,3,-12,-40,-18,-130,38,-71,-14,-105,48,-50,2,-29,-15,10,-12,-18,-3,-42,20,-64,6,-33,-13,-35,23,8,7,-35,24,14,12,-31,18,28,7,5,42,22,-1,35,-28,18,5,33,26,-7,20,19,14,36,1,-24,49]],"Mikkeli":[[27185,61689,71,29,-2,14,12,3,15,-1,13,-20,57,3,-1,-12,12,1,-64,-44]],"Rautalampi":[[26066,62830,106,35,-27,28,44,10,26,-18,114,7,57,-66,113,23,23,-43,54,8,81,-11,34,23,-45,17,22,13,-47,40,21,15,57,-25,1,-11,30,-10,-2,-12,77,-13,127,-105,-3,-74,33,-29,-18,-13,32,-22,-105,-22,65,-27,-10,-13,-26,0,0,-13,36,-7,0,-17,-36,-34,-83,-33,-22,8,-36,-8,-11,15,-69,6,-98,39,-142,9,-91,35,-120,-4,-14,-7,11,-11,-14,-4,-55,17,24,23,-39,11,-26,-5,-10,-18,-80,43,114,19,28,49,61,29,-59,38,24,41,-107,44,7,6]],"Pielavesi":[[26165,63481,124,-18,41,5,-10,13,15,0,169,-48,4,25,17,4,2,-9,58,-4,30,16,12,-13,67,-8,4,16,32,-7,62,19,-25,24,17,16,41,4,27,-49,80,-12,10,-25,-9,-2,28,-26,-4,-28,61,-4,-1,-34,33,2,3,-39,81,25,0,-33,15,-9,-3,-9,-45,-1,23,-18,-70,13,-21,-11,21,-4,-17,-57,74,-32,-158,11,67,-32,-71,-8,8,-16,-53,-7,-29,18,-31,-2,15,-18,51,-17,-31,-12,-121,-8,-33,-25,-25,7,-93,-12,-114,70,-74,148,-103,47,5,33,-122,103,-23,-4,-38,18]],"Laukaa":[[25704,62729,85,-21,71,-35,-14,-17,7,-5,114,-28,138,-86,41,-50,33,-13,-14,-10,37,-37,109,-15,-3,-26,18,-14,-35,-35,-33,6,-14,-11,77,-57,-17,-19,51,-28,0,-15,-32,-17,-184,39,-71,-44,-32,8,-20,56,-65,3,-18,-17,-18,1,-10,3,3,17,-49,17,-31,40,2,17,34,11,0,17,-49,20,-63,1,-103,42,-65,4,32,55,44,10,11,85,-4,63,-11,12,6,20]]},"Norway":{"Vik":[[7030,61060,-7,-11,5,-16,-12,-2,-12,-5,-24,-14,-61,0,-44,-2,-27,-4,-14,-5,-35,-2,4,-4,-29,-10,2,-10,12,-6,-14,-5,-5,-5,5,-6,-25,-9,-4,-7,5,-3,-24,-3,-6,-2,-10,8,-1,7,-13,7,-6,6,-33,3,10,-26,-10,-8,-17,-6,-39,-3,-7,-7,-22,-15,-30,-3,-20,12,-22,6,4,6,9,6,-7,6,-6,17,-21,2,-18,-15,-13,-7,-21,-2,-19,2,-21,5,-40,-26,-43,-23,-36,11,-58,22,-53,8,-21,16,5,34,9,12,6,4,4,9,-7,28,12,15,3,12,16,12,-20,38,8,15,6,0,16,21,57,-18,119,-30,114,9,29,14,55,13,16,23,5,39,65,3,56,-24,125,-3,42,-7,29,-22,11,-33,44,-3,38,-7]],"Aurland":[[7030,61060,-7,-11,5,-16,-12,-2,-12,-5,-24,-14,-61,0,-44,-2,-27,-4,-14,-5,-35,-2,4,-4,-29,-10,2,-10,12,-6,-14,-5,-5,-5,5,-6,-25,-9,-4,-7,5,-3,-4,-11,5,-13,20,1,23,12,15,-3,-4,-6,18,-2,3,-16,-6,-4,-19,-4,-27,-8,-12,-1,-8,-3,-20,-22,-13,-1,8,-14,16,-5,9,3,23,-6,7,0,24,6,23,0,33,19,17,-2,68,-13,-14,-14,-55,-1,15,-10,-4,-17,-8,-13,-3,-9,-9,-9,32,2,19,5,63,-6,-8,-6,11,-28,-2,-16,9,-3,6,3,12,0,12,-8,70,-3,36,-15,36,-1,16,9,42,0,28,-4,65,-7,16,-4,136,-10,145,68,70,-12,19,7,9,11,13,11,-4,29,-18,3,14,16,32,33,-64,16,-37,28,-44,27,-66,29,-30,16,-35,3,-54,24,-41,-9,-25,5,-11,24,-8,4,-4,12,2,11,8,10,-18,-2,-12,-8,-27,-3,-78,12,-30,25,-39,0,-51,-21,-8,7,0,9,-21,-1]],"Luster":[[7615,61425,46,-25,-4,-4,5,-3,2,-10,-16,-6,8,-7,-53,-33,4,-7,13,-8,-11,-7,-13,-2,-9,3,-6,8,-24,4,-18,-1,-32,2,7,-6,-1,-11,-10,-3,-8,-9,-20,-4,-18,-8,3,-10,-7,-8,-6,-15,-18,-8,5,-7,0,-7,10,-13,-4,-3,-16,-1,-17,-5,-29,-12,29,-7,23,-9,-66,-1,-23,9,-13,9,-10,15,-15,30,1,3,-82,30,-8,6,-25,-11,-7,-1,4,8,-9,6,-15,3,-14,0,-26,4,-10,-4,-30,5,-14,14,-16,1,-8,3,-14,13,-4,15,-10,11,-69,21,-3,5,3,5,-3,7,7,8,6,11,-18,3,-4,-1,-26,2,-17,-2,-18,3,10,13,15,4,1,9,-7,15,-2,25,8,4,-12,17,-19,10,-2,7,4,16,-50,10,-11,27,-3,14,99,52,33,8,99,33,68,47,100,67,19,9,60,12,56,23,42,18,30,5,11,-13,69,-67,23,-18,-1,-33,58,8,57,6,56,2,68,12,89,-12,66,-21,-4,-43,-8,-35,37,-42,10,-20,4,-25,69,-17,102,-17,78,25,66,-14,11,-17,15,-27,16,-11,18,-23,-47,-25,-44,-1,-16,0,-23,9,-42,-12,-164,3,-59,14,-27,11,-28,6,-28,-6,-4,-10,-12,-2,-27,-1,-5,-10,-35,2,-22,-3,-68,16,-26,-5]],"Eidskog":[[11917,60088,6,2,14,-8,9,1,13,7,44,-1,54,2,11,4,5,7,7,1,-1,6,30,10,-2,2,23,8,-4,10,21,3,-2,-7,9,3,22,1,66,-2,26,-17,10,-17,1,-9,-13,-8,-28,-2,3,-10,42,-17,23,2,8,-3,-7,-11,12,-11,13,-10,-9,-9,5,-8,10,-5,11,-15,10,-5,-18,-16,-110,-38,-40,-27,-17,-11,-19,-3,-29,7,-73,-8,-20,3,-46,10,-2,2,-43,-11,-16,-6,-3,-7,-8,-5,-31,0,-3,-4,7,-9,-18,-9,-30,-9,-6,1,4,5,-5,6,3,10,-3,5,-12,6,4,6,-8,3,6,10,-11,-1,-7,7,3,3,-5,18,9,3,9,7,-12,17,-16,9,2,9,10,10,6,14,9,5,15,4,4,18,-20,8,3,6,0,22,2,8,6,6,33,6,29,0,21,-1,-2,5,11,5]],"Vinger":[[11917,60088,6,2,14,-8,9,1,13,7,44,-1,54,2,11,4,5,7,7,1,-1,6,30,10,-2,2,23,8,-4,10,21,3,-2,-7,9,3,22,1,66,-2,26,-17,10,-17,1,-9,-13,-8,-28,-2,3,-10,42,-17,23,2,8,-3,-7,-11,12,-11,13,-10,-9,-9,5,-8,10,-5,11,-15,10,-5,37,34,29,11,24,12,32,34,20,26,41,94,-17,31,-19,53,-5,6,-29,12,-6,14,-9,6,-2,7,-7,6,3,2,-9,17,-9,9,0,12,-5,7,-5,-1,-11,-10,-25,-8,-14,11,-15,7,-8,1,-5,-5,-13,-3,1,16,-19,15,-15,-1,-16,1,-24,-3,19,-20,7,-20,5,-5,-32,-5,-26,-2,12,-10,-11,-4,2,-17,-4,-1,-16,15,-21,12,-12,5,-7,-6,-17,7,5,4,-6,7,-12,4,-10,-1,-18,3,-18,5,-40,7,-9,-5,-30,1,-89,-18,-6,2,-17,-4,-28,5,-14,-3,-19,8,-11,0,-5,-5,18,-13,37,-22,12,-9,8,-1,3,-12,10,-2,-2,-6,14,-15,6,-10,-2,-9,-7,-4,-30,-10,-3,-4,14,-13,5,-15,-33,-10,13,-15,12,-2,1,-8,16,-4,-8,-11,5,-8,-7,-9,-9,-4,-8,1,6,-20,9,-15,-15,0,11,-11]],"Trysil":[[12161,61062,-22,15,1,3,-19,1,-25,8,-12,2,-30,-12,-8,-15,-35,3,-23,7,-38,-19,1,3,-31,15,-9,6,-16,6,-6,7,-18,11,0,9,-54,50,-14,9,-28,12,-38,21,28,6,65,23,20,14,66,22,-21,31,-14,27,-53,87,-12,17,-3,9,-11,15,-31,52,44,39,28,24,0,5,9,3,-2,17,4,10,-8,11,0,6,17,8,-9,5,8,15,11,27,26,22,68,-79,17,-17,27,1,13,2,15,-1,42,4,35,8,102,9,58,14,65,-25,79,-52,27,4,122,2,154,-108,82,-57,66,-48,-18,-48,-19,-50,-44,-61,-83,-54,-24,-82,-15,-6,-58,-8,-122,5,-40,-1,-153,-24,-53,-7,-18,-7]],"Elverum":[[12161,61062,-22,15,1,3,-19,1,-25,8,-12,2,-30,-12,-8,-15,-35,3,-23,7,-38,-19,1,3,-31,15,-9,6,-16,6,-6,7,-18,11,0,9,-54,50,-14,9,-28,12,-38,21,-26,-45,-103,-30,27,-25,-7,-3,-25,11,-14,4,-29,-20,-45,-33,-22,-13,-33,-15,-18,-1,-44,-10,-10,9,-37,-11,-6,2,-10,-3,-36,-6,41,-22,20,-19,50,-36,12,-6,25,-22,3,-6,0,-11,6,-16,32,-24,5,-11,1,-22,6,-16,6,-4,9,-13,1,-6,8,3,15,-6,10,0,33,-10,42,-27,26,9,54,-1,22,-2,15,0,7,-2,8,2,-2,5,8,1,11,9,23,1,7,6,-3,11,-5,0,1,8,21,3,22,7,69,14,17,-2,10,6,10,2,14,12,41,11,-13,4,-31,18,41,20,-9,15,3,8,8,48,11,-1,19,-7,11,0,12,4,17,1,21,-13,13,-2,21,-11,9,0,-8,5,-3,12,-15,20,2,13,19,1,-2,8,9,1,-1,11,3,8,-15,10,-11,2,3,6,-14,17,23,12]],"Hole":[[10403,59979,-11,0,-3,3,-18,-11,-13,-3,-8,-10,-10,-1,-3,9,-12,0,-19,-4,-12,13,-85,45,-84,24,30,53,25,0,15,6,7,12,25,0,0,4,25,-6,5,3,12,0,11,7,11,-2,3,5,27,-1,0,-4,8,-23,18,-2,4,-6,-8,-7,6,-6,-9,3,-3,-5,9,-4,57,-4,4,-16,16,1,44,6,0,-12,11,-14,-9,-3,-14,3,-19,-2,-1,-17,-18,-5,-2,-6,7,-14]],"Røros":[[12056,62612,50,-71,59,-83,17,-24,73,-103,-23,-4,-22,4,-18,-4,-9,-7,-14,-3,-2,-4,-9,2,-7,-4,-20,-1,-21,7,-35,18,-17,11,-39,6,-26,2,-5,5,-25,3,-175,17,-13,4,-9,-1,-10,-9,1,-4,-15,-9,-10,1,-3,-12,-9,-2,-32,5,1,14,-15,12,-2,4,-57,-6,-23,-3,-36,-1,-9,5,-15,13,-16,22,-25,25,-29,17,-2,4,-13,12,-18,10,-58,14,-31,21,-23,5,-19,2,-8,7,-8,0,-28,3,-9,12,7,8,-7,8,-1,7,-11,4,-29,1,-8,-1,0,23,-11,12,-18,8,-6,33,-15,3,-15,0,4,3,-12,8,12,12,0,6,31,-2,4,-1,36,21,20,10,17,6,28,-4,21,5,6,7,-2,5,6,7,4,11,21,0,7,2,26,-5,36,0,0,8,17,8,22,-2,9,5,25,-10,22,11,39,3,28,7,114,0,124,58,12,0,80,-24,8,-3,173,-34,67,-20]]}}

;
// parishes.js
// Shaded parishes (#parishes): each old parish colored by how many ancestors the record puts there, in all years or in one period.
{const BINS=[1,5,15,40,100],SAYB=['1 to 4','5 to 14','15 to 39','40 to 99','100 or more'],LIGHT=['#cfe3df','#93c4bc','#4e9c90','#1d7065','#0a3f3a'],WHEN=[['All years',0,9999],['Before 1650',0,1649],['1650–1699',1650,1699],['1700–1749',1700,1749],['1750–1799',1750,1799],['1800–1849',1800,1849],['1850 on',1850,9999]]
const st={t:0,maybe:true};let PATHS=null
const paths=()=>PATHS??=Object.entries(PARISH_LINES).flatMap(([c,ps])=>Object.entries(ps).map(([p,R])=>{const path=new Path2D,box=[9,9,-9,-9];for(const r of R){let x=0,y=0;for(let n=0;n<r.length;n+=2){x+=r[n];y+=r[n+1];const [u,v]=project([y/1000,x/1000]);n?path.lineTo(u*4096,v*4096):path.moveTo(u*4096,v*4096);box[0]=Math.min(box[0],u);box[1]=Math.min(box[1],v);box[2]=Math.max(box[2],u);box[3]=Math.max(box[3],v)}path.closePath()}return {k:c+'|'+p,path,box,size:(box[2]-box[0])*(box[3]-box[1])}}))
routes.parishes=async()=>{
 const G=await ground(),lines=new Map(paths().map(x=>[x.k,x])),num=x=>x.toLocaleString('en-US'),shade=n=>BINS.findLastIndex(b=>n>=b);let sel=null,L=[],cut=12
 // Everyone in the chosen tree who is an ancestor, with the years they are on record in the parish. Someone without years counts in “All years” only.
 const all=[...G.BY.values()].map(o=>({...o,A:o.who.filter(w=>VIEW.A.has(w.i)&&(VIEW.one!=null||w.i!==VIEW.root)),line:lines.get(o.k)})).filter(o=>o.A.length)
 const calc=()=>{const [,a,b]=WHEN[st.t];for(const o of all){const s=new Set,q=new Set;for(const w of o.A)if(!st.t||w.lo&&w.lo<=b&&w.hi>=a)(isMaybe(w.i)?q:s).add(w.i);o.firm=s.size;o.poss=q.size;o.n=s.size+(st.maybe?q.size:0)}L=all.filter(o=>o.n).sort((x,y)=>y.n-x.n||x.s.pa.localeCompare(y.s.pa))}
 const tell=h('p.glede'),list=h('ol.glong.gpar'),note=h('p.soft.small')
 const draw=()=>{calc();const no=L.filter(o=>!o.line&&o.pt).length,off=L.filter(o=>!o.pt).length
  tell.replaceChildren(...L.length?[h('b',num(L.length)),` ${L.length===1?'parish or town':'parishes and towns'} ${st.t?WHEN[st.t][0].replace(/^Before/,'before').replace(/^(\d{4})–/,'from $1 to ').replace(/^1850 on/,'from 1850 on')+' ':''}with an ancestor on record. ${L[0].s.pa} has the most, `,h('b',num(L[0].n)),L[1]?`, then ${L[1].s.pa} with ${num(L[1].n)}.`:'.']:['No ancestor has a year on record in this period yet.'])
  list.replaceChildren(...L.slice(0,cut).map(o=>h('li',{class:sel===o.k?'on':''},h('button',{type:'button','aria-expanded':String(sel===o.k),onclick:()=>pick(sel===o.k?null:o)},h('i.gsw',{style:`background:${LIGHT[shade(o.n)]}`}),h('span.gt',h('b',o.s.pa),h('small',[o.s.co,o.s.c].filter(Boolean).join(', '))),h('span.gy',h('b',num(o.n)))),sel===o.k?h('div.gmore',h('p',`${num(o.firm)} ${o.firm===1?'ancestor':'ancestors'}`,o.poss?` and ${num(o.poss)} possible, not proven yet${st.maybe?'':', left out of the count'}`:'',`, ${st.t?WHEN[st.t][0].toLowerCase():'in all years'}.`),o.k==='Norway|Vinger'?h('p.soft','The border is today’s Kongsvinger, which joins the old parishes of Vinger and Brandval. Brandval has its own circle.'):!o.line?h('p.soft',o.pt?'We have no old border for this place, so the map shows a circle.':'This place has no spot on the map yet.'):'',h('div.row',h('a.btn.solid',{href:'#where',onclick:()=>whereAt(o.s)},'Its rows in Who lived where'),o.dot!=null&&h('a.btn',{href:'#near-'+o.dot},'Who lived here together'))):'')),L.length>cut?h('li.gall',h('button.btn',{type:'button',onclick:()=>{cut=9999;draw()}},`Show all ${L.length}`)):'')
  note.textContent=`An ancestor counts in a parish if the record puts their home, birth or death there, so someone born in one and settled in another counts in both. In a single period, only people with a year on record there are counted. ${no?`${no} ${no===1?'place is':'places are'} drawn as a circle, because we have no old border for ${no===1?'it':'them'}. `:''}${off?`${off} more ${off===1?'has':'have'} no spot on the map. `:''}Borders are simplified. Old parishes changed over time, so an edge is a guide, not proof of where a farm belonged.`}
 const pick=(o,scroll)=>{sel=o?.k??null;if(o&&L.indexOf(o)>=cut)cut=9999;draw();if(o){if(o.line){const b=o.line.box;B.fly([ll(b[0],b[1]),ll(b[2],b[3])],2**16.5)}else if(o.pt)B.fly([o.pt],2**15)}B.draw();if(scroll&&o)list.querySelector('.on')?.scrollIntoView({block:'start',behavior:calm.matches?'auto':'smooth'})},ll=(x,y)=>[Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI,x*360-180]
 const seg=h('div.chips',{role:'group','aria-label':'Period'},WHEN.map(([t],n)=>h('button.chip',{type:'button','aria-pressed':String(st.t===n),onclick:()=>{st.t=n;sel=null;[...seg.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===n));draw();B.draw()}},t)))
 const key=h('div.gkey',h('span.soft','Ancestors:'),LIGHT.map((c,n)=>h('span',h('i',{style:`background:${c}`}),SAYB[n])))
 const side=[gback(),h('h1','Shaded parishes'),tell,h('div',h('span.wh-h','Period'),seg),h('label.chip.gmay',h('input',{type:'checkbox',checked:st.maybe,onchange:e=>{st.maybe=e.target.checked;draw();B.draw()}}),'Count possible ancestors'),key,h('p.soft.small','Press a parish to see what is behind it. Darker means more ancestors.'),list,note,h('p.credit','Borders: Denmark, church parishes of 2014, Geodatastyrelsen. Finland, municipalities about 1909, which followed the old parishes, FinnONTO Consortium (SAPO) through rOpenGov. A few Finnish towns use later borders. Norway, today’s municipalities, © Kartverket, where they come close to the old parish.'),mapLinks('parishes')]
 calc();const mid1=o=>o.line?ll((o.line.box[0]+o.line.box[2])/2,(o.line.box[1]+o.line.box[3])/2):o.pt,spots=()=>L.filter(o=>o.pt||o.line).map(o=>[o.s.c,mid1(o),o.n]),first=()=>{const t=L.find(o=>o.pt||o.line);return t?coreOf(spots().filter(x=>x[0]===t.s.c)):[]}
 const B=groundPage(side,{pts:first(),pad:60,floats:landBtns(spots(),p=>{sel=null;draw();B.fly(p)}),pick:t=>pick(t.o,1),paint:(c,to,{z,w,hh,cam,label})=>{const k=cam.k/4096,T=c.getTransform(),dpr=T.a,S=L.filter(o=>o.line).sort((a,b)=>b.line.size-a.line.size),out=[],mid=[]
   c.setTransform(dpr*k,0,0,dpr*k,dpr*cam.x,dpr*cam.y);c.lineJoin='round'
   // Every parish we have a border for gets a thin outline, so an empty one shows as empty.
   for(const o of S){const b=o.line.box;if(b[2]*cam.k+cam.x<0||b[0]*cam.k+cam.x>w||b[3]*cam.k+cam.y<0||b[1]*cam.k+cam.y>hh)continue;c.fillStyle=LIGHT[shade(o.n)]+'dd';c.fill(o.line.path);if(o.k!==sel){c.lineWidth=Math.min(1.4,(b[2]-b[0])*cam.k/22)/k;c.strokeStyle='#fff';c.stroke(o.line.path)}mid.push({o,x:(b[0]+b[2])/2*cam.k+cam.x,y:(b[1]+b[3])/2*cam.k+cam.y,wide:(b[2]-b[0])*cam.k})}
   const on=S.find(o=>o.k===sel);if(on){for(const [s,q] of [['#14262c',6],['#ffd34e',3.4]]){c.lineWidth=q/k;c.strokeStyle=s;c.stroke(on.line.path)}}
   c.setTransform(T)
   for(const o of L){if(o.line||!o.pt)continue;const [x,y]=to(o.pt),r=(6+Math.min(6,Math.sqrt(o.n)))*z;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=LIGHT[shade(o.n)];c.fill();c.lineWidth=o.k===sel?4:2;c.strokeStyle=o.k===sel?'#ffd34e':'#14262c';c.stroke();out.push({o,x,y,r});mid.push({o,x,y,wide:60,r})}
   for(const m of mid.sort((a,b)=>b.o.n-a.o.n))if(m.o.k===sel||m.wide>34*z||m.o.n>=40)label(`${m.o.s.pa} ${num(m.o.n)}`,m.x,m.y,m.r??(m.wide>34*z?null:4),m.o.n>=15,m.o.n>=40?14.5:13)
   const test=document.createElement('canvas').getContext('2d'),tip1=o=>()=>[h('b',o.s.pa),h('span',`${num(o.n)} ${o.n===1?'ancestor':'ancestors'}`)]
   for(const o of S.slice().reverse())out.push({o,in:(x,y)=>test.isPointInPath(o.line.path,(x-cam.x)/k,(y-cam.y)/k)})
   return out.map(t=>({...t,tip:tip1(t.o)}))}})
 draw();return B.page}}

;
// pages.js
// Home, families, people, profiles, album, notables and research.
// What the records say of one person: looks, work, things made, groups and American records (data: said, from assets/described.json).
// Every line keeps what it does not show, and its source.
const aboutBox=(a,p)=>{const by=new Map();for(const r of a){if(!by.has(r.l))by.set(r.l,[]);by.get(r.l).push(r)}
 const from=r=>r.u?ext('Source: '+r.s,r.u):r.s?'Source: '+r.s+'.':r.how==='Later account'?'From a later account.':'From the family record.'
 return h('section.sec.aboutp',h('h2','About '+p.n.split(' ')[0]),h('dl',[...by].map(([l,rs])=>h('div.abrow',h('dt',l),h('dd',rs.map(r=>h('div',h('p',r.g&&h('b',r.g+'. '),r.t),h('p.small.soft',r.lim&&r.lim+' ',from(r))))))))) }
const tally=l=>{const a=l==null?P.filter(p=>p.g>0&&p.b<2&&counted(p.i)).map(p=>p.b):[...LG[l].values()].filter(x=>x[1]<2).map(x=>x[1]);return [a.length,a.filter(b=>!b).length]}
// The parent links of the chosen tree, counted by rating.
const linkTally=()=>{const n=[0,0,0,0];for(const i of VIEW.A)for(const [,g] of P[i].u)if(g<4)n[g]++;return n}
const familyCards=L=>h('div.fams',L.map((l,n)=>VIEW.lines.includes(n)&&(()=>{const [all,full]=tally(n);return h('a',{href:'#line-'+l.slug,style:`--c:var(--l${n});--f:var(--f${n})`},h('figure',h('img',{src:'img/'+l.image+'.jpg',alt:'',loading:'lazy'})),h('div',h('h3',l.name),h('p.from',`${l.from} to ${l.to}`),h('p',l.short),h('p.cnt',h('b',all),' ancestors found')))})()))
// How much of each generation has a line made only of Reported links.
const byGeneration=()=>{const G=[];for(const p of P)if(p.g>0&&p.b<2&&counted(p.i))(G[p.g]??=[0,0])[p.b?1:0]++;const top=Math.max(...G.filter(Boolean).map(x=>x[0]+x[1]));return h('div.gens',G.map((x,g)=>x&&h('div',{title:`${x[0]} found in records all the way, ${x[1]} still resting on a Probable link`},h('span',g<3?['','Parents','Grandparents'][g]:kin({g})+'s'),h('i',h('u',{style:`width:${x[0]/top*100}%;background:var(--p0)`}),h('u',{style:`width:${x[1]/top*100}%;background:var(--p1)`})),h('b',x[0]+' of '+(x[0]+x[1])))).filter(Boolean))}
// Home is short on purpose: find someone, or start with a grandparent. Then a life to read, today's date in the family, and what is new.
const homeFind=()=>h('button.homefind',{type:'button',onclick:()=>{if(phone())$('#findbtn').click();else $('#find').focus()}},h('span',{'aria-hidden':'true'},'⌕'),'Find a person, a place or a year')
const grands=L=>h('div.quilt.grands'+(VIEW.lines.length<4?'.few':''),L.map((l,n)=>VIEW.lines.includes(n)&&(()=>{const p=P[l.root];return h('a',{href:'#line-'+l.slug,style:`--f:var(--f${n})`},h('img',{src:'img/'+l.image+(phone()?'-s':'')+'.jpg',alt:''}),h('span',h('b',l.name),h('small','From '+l.from),h('small.gname',p.n.replace(/ .* /,' ')+(p.x?'':', '+dates(p)))))})()))
routes.home=async()=>{
 const [L,a,leaf,fresh,T0,M]=await Promise.all([load('lines'),load('about'),today(),newsBox(),load('told'),load('media')]),mineL=VIEW.lines.map(l=>L[l]),T1=T0.filter(x=>inV(x.i)),told=VIEW.all||T1.length<2?T0:T1,names=PAIR(mineL.map(l=>l.name)),froms=PAIR([...new Set(mineL.map(l=>l.from))]),fams=mineL.length>1?'families':'family',day=Math.floor((Date.now()-6e4*new Date().getTimezoneOffset())/864e5),cv=h('canvas.heromap',{'aria-label':'Map of the family’s journeys from Denmark, Norway and Finland to Minnesota and South Dakota'}),pic=n=>M.find(m=>m.n===n)
 const shots=['Tarum-studio','p-taerum-1','Tarum-outdoors','p-midje-1888-1890','p-leander-farm','p-dyrdal-1','p-nesbo-2','oulu','p-loven-1','p-utvik-1'].map(pic).filter(m=>m&&anyV(m.ids));if(!VIEW.all)for(const m of M)if(shots.length<8&&!scan(m)&&!shots.includes(m)&&m.w>=500&&anyV(m.ids))shots.push(m)
 let off,eye;return {leave:()=>{eye?.disconnect();off?.()},ready:()=>{eye=new IntersectionObserver(a=>{if(a.some(x=>x.isIntersecting)){eye.disconnect();crossing(cv).then(f=>{off=f})}},{rootMargin:'700px'});eye.observe(cv)},view:[
  h('section.front',h('div.openhead',h('h1',`The ${names} ${fams}`),h('p',VIEW.all?`${VIEW.n.toLocaleString()} ancestors from Denmark, Norway and Finland. Look someone up, or start with a grandparent’s family.`:`${VIEW.n.toLocaleString()} ancestors from ${froms}, starting at ${firstName(VIEW.root)}. Look someone up, or open ${VIEW.one!=null?'the':'a'} family page.`),homeFind()),grands(L)),
  recordShows(L),
  h('section.band.meet',h('div.split2',h('h2','Read a life story'),h('a.btn',{href:'#told'},'All '+T0.length)),meetRow(told,M,L,day)),
  h('section.morning',leaf,fresh),
  shots.length>0&&h('section.band.album1',h('div.split2',h('h2','Family pictures'),h('a.btn',{href:'#album'},'All pictures')),h('div.shots',shots.map(m=>h('button',{type:'button',style:`--r:${(m.w/m.h).toFixed(3)}`,onclick:()=>photo(m,shots)},h('img',{src:phone()?thumb(m):'img/'+m.n+'.jpg',alt:m.t,loading:'lazy',width:m.w,height:m.h}),h('span',label(m)))))),
  h('section.hero',cv,h('div',h('h2','Coming to America'),h('p',VIEW.all?'They left farms in Denmark, Norway and Finland and settled in Minnesota and South Dakota.':`They left farms in ${froms} and settled in ${PAIR([...new Set(mineL.map(l=>l.to.split(', ').pop()))])}.`),h('div.row',h('a.btn.sun',{href:'#atlas'},'Open the map'),h('a.btn.glass',{href:'#tour'},'See the places they lived'))))].filter(Boolean)}
}
// The four written family histories keep a page of their own.
routes.families=async()=>{if(VIEW.one!=null)return routes.line(VIEW.k);const [L,N0]=await Promise.all([load('lines'),load('notables')]),N=N0.filter(n=>inV(n.i));return {view:[h('section.band',h('h1',VIEW.all?'The four families':`${VIEW.s}’s two families`),h('p.lede','One family for each grandparent. Open a family to meet its people, read its story and see where it lived.'),h('div',{style:'margin-top:26px'},familyCards(L)),h('p.row',{style:'margin-top:26px'},h('a.btn.solid',{href:'#people'},`All people in the tree (${P.filter(p=>p.m==null&&inV(p.i)).length.toLocaleString()})`),homeFind())),N.length>0&&h('section.band.wash',h('div.split2',h('h2','Notable people'),N.length>4&&h('a.btn',{href:'#notables'},`See all ${N.length}`)),h('div.nbs',[...FAME.map(i=>N.find(n=>n.i===i)).filter(Boolean),...N.filter(n=>!FAME.includes(n.i))].slice(0,4).map(notable)))].filter(Boolean)}}
// The Finnish family name a person carries, and in one line how we know it.
const kinLine=(k,p)=>{const who=p.w==='f'?'her':p.w==='m'?'him':'this person',o=k.o!=null&&P[k.o]
 return [k.n,h('small.soft',k.how==='r'?[`A page of the time gives ${who} this name`,k.w?`: “${k.w}”. `:'. ',k.u&&ext('The page',k.u),k.u&&' ']:k.how==='l'?[`It comes down the father’s line`,o?[' from ',h('a',{href:'#person-'+k.o},o.n),k.g?`, ${k.g===1?'one generation':k.g+' generations'} back`:'']:'','. ',k.wk?`One link on the way is ${RATING[k.wk]}. `:'']:`Only later accounts or our own notes use this name for ${who}. No page of the time has been quoted. `,k.also&&`Also called ${k.also.join(' and ')}. `,k.by&&'The name may have begun as a nickname or a farm name. ',h('a',{href:'#learn-clans'},'What a kin name was'))]}
// A door to a page that sits one tap behind the front of Stories or Research.
const door=([href,t,b,l])=>h('a.door',{href:'#'+href,style:l!=null?`--f:var(--f${l})`:null,class:l!=null?'door fam':'door'},h('b',t),h('span',b))
// Picture stories as a plain grid, then the life stories.
routes.stories=async()=>{
 const [D,M,L,T]=await Promise.all([load('tales'),load('media'),load('lines'),load('told')]),day=Math.floor((Date.now()-6e4*new Date().getTimezoneOffset())/864e5)
 return {view:[h('section.band.talesec',h('h1','Picture stories'),h('p.lede',`${D.tales.length} true stories from the family records. Each is a handful of cards with pictures, and takes about two minutes.`),h('div.talegrid',D.tales.map(t=>taleCard(t,M)))),
  h('section.band.meet',h('div.split2',h('h2','Read a whole life'),h('a.btn',{href:'#told'},'All '+T.length)),meetRow(T,M,L,day+3))]}}
// A family's page: its people by generation, its story in chapters, its places, the crossing, its stories and pictures.
const famGen=g=>{const t=g<3?['','Parents','Grandparents'][g]:kin({g})+'s';return VIEW.all?t:'Scott’s '+t.toLowerCase()}
const famCard=x=>h('a.pl',{href:'#person-'+x.i},face(x),h('span',h('b',x.n,vmark(x.i)),h('small',[dates(x)||(x.x?'Living':''),x.h].filter(Boolean).join(', ')||'No dates found')))
function famPeople(n,name){
 const by=[];for(const [i,[g,b]] of LG[n])if(b<2)(by[g]??=[]).push(P[i]);for(const a of by)a?.sort((x,y)=>(x.y||9999)-(y.y||9999))
 const all=by.flat().filter(Boolean),far=by.slice(5).flat().filter(Boolean),old=Math.min(...all.filter(p=>p.y).map(p=>p.y)),yrs=a=>{const y=a.filter(p=>p.y).map(p=>p.y);return y.length?`, born ${Math.min(...y)} to ${Math.max(...y)}`:''}
 return h('section.band.fpeople',{id:'fam-people'},h('h2','The people'),h('p.lede',`${all.length} ${name} ancestors, back to about ${old}. Choose anyone to open their page.`),
  by.map((a,g)=>a&&g<=4&&h('div.fgen',h('h3',famGen(g)),h('div.pgrid',a.map(famCard)))).filter(Boolean),
  far.length?h('details.fgen.ffar',h('summary',h('b','Further back'),h('span',`${far.length} people, from ${kin({g:5}).toLowerCase()}s to ${kin({g:by.length-1}).toLowerCase()}s`)),h('div',by.map((a,g)=>a&&g>4&&h('details.fgen',{ontoggle:e=>{const d=e.currentTarget.lastChild;if(e.currentTarget.open&&!d.firstChild)d.append(...a.map(famCard))}},h('summary',h('b',famGen(g)),h('span',`${a.length} ${a.length===1?'person':'people'}${yrs(a)}`)),h('div.pgrid'))).filter(Boolean))):'')}
routes.line=async slug=>{
 const [L,M,V,C,D,T,N]=await Promise.all([load('lines'),load('media'),load('tour'),load('clans'),load('tales'),load('told'),load('notables')]),n=Math.max(0,L.findIndex(l=>l.slug===slug)),l=L[n],next=L[VIEW.lines.includes(n)?VIEW.lines[(VIEW.lines.indexOf(n)+1)%VIEW.lines.length]:(n+1)%4],day=Math.floor(Date.now()/864e5)
 const chap=(s,k)=>{const im=(s.img||[]).map(i=>M.find(m=>m.i===i)).filter(m=>m&&!scan(m)).slice(0,2),d=h('details.fchap',h('summary',h('b',s.h),h('span',s.years)),h('div',s.p.map(t=>h('p',rich(t))),im.length?h('div.fpics',im.map(m=>h('button',{type:'button',onclick:()=>photo(m)},h('img',{src:thumb(m),alt:m.t,loading:'lazy'}),h('span',label(m))))):''));if(!k)d.open=true;return d}
 const stops=V.stops.filter(s=>s.lines[n]>0).sort((a,b)=>(a.am||0)-(b.am||0)||b.lines[n]-a.lines[n]),am=C.america.families.filter(f=>f.side===l.name),tales=D.tales.filter(t=>t.l===n),lives=T.filter(x=>inL(x.i,n)),famous=N.filter(x=>inL(x.route?x.route[0]:x.i,n)),mine=M.filter(m=>!scan(m)&&(m.ids||[]).some(i=>inL(i,n)))
 const first=phone()?1:3,amBox=h('div',h('div.amlist',am.slice(0,first).map(amCard)),am.length>first?h('p',{style:'margin-top:16px'},h('button.btn',{type:'button',onclick:e=>{e.currentTarget.parentNode.previousSibling.append(...am.slice(first).map(amCard));e.currentTarget.parentNode.remove()}},`Show all ${am.length} families`)):'')
 return {view:[h('section.linehead',{style:`--c:var(--f${n})`},h('div',h('h1','The '+l.name+' family'),h('p',l.short),h('div.row',h('a.btn.sun',{href:'#fam-people',onclick:e=>{e.preventDefault();document.getElementById('fam-people').scrollIntoView({behavior:'smooth'})}},'Meet the people'),h('a.btn.glass',{href:'#tree-'+l.root},'See the tree'),h('a.btn.glass',{href:'#person-'+l.root},P[l.root].n))),h('img',{src:'img/'+l.image+'.jpg',alt:{viborg:'Engraving of Viborg Cathedral, 1900',fjord:'The Nærøyfjord near Aurland, 1890s',oulu:'Boats at the market square in Oulu, about 1900','p-leander-farm':'Leander Siironen’s farm near Menahga, 1899'}[l.image]||l.name+' family picture'})),
  famPeople(n,l.name),
  h('section.band.wash',{id:'fam-story',style:`--c:var(--l${n})`},h('h2','Their story'),h('p.lede',`From ${l.from} to ${l.to}, in ${l.sections.length} chapters.`),l.sections.map(chap)),
  stops.length?h('section.band',{id:'fam-places'},h('h2','Where they lived'),h('div.doors',stops.map(s=>door(['tour-'+s.id,s.name,`${s.where}. ${s.lines[n]} of this family ${s.am?'lived here or passed through':'had a home here'}.`,n]))),h('p.row',{style:'margin-top:18px'},h('a.btn.solid',{href:'#atlas'},'Open the map'),h('a.btn',{href:'#tour'},'All the places'))):'',
  am.length?h('section.band.wash',{id:'fam-america'},h('h2','Coming to America'),h('p.lede','When they left, why, and what is still not known.'),amBox):'',
  tales.length||lives.length?h('section.band.meet',{id:'fam-stories'},h('div.split2',h('h2','Stories from this side'),h('a.btn',{href:'#stories'},'All picture stories')),tales.length?h('div.talegrid',{style:'margin-bottom:26px'},tales.slice(0,phone()?4:5).map(t=>taleCard(t,M))):'',lives.length?meetRow(lives,M,L,day):''):'',
  famous.length?h('section.band.wash',h('div.split2',h('h2','Notable people on this side'),h('a.btn',{href:'#notables'},'All notable people')),h('div.nbs',famous.slice(0,4).map(notable))):'',
  mine.length?h('section.band',{id:'fam-pictures'},h('div.split2',h('h2','Pictures'),h('a.btn',{href:'#album'},'All pictures')),pics(mine.slice(0,8),mine)):'',
  VIEW.one===n?'':h('section.band.wash',h('h2',h('a',{href:'#line-'+next.slug},'Next: the '+next.name+' family')),h('p.lede',next.short))]}
}
{const st={q:'',l:-1,b:-1,s:'near',n:90}
routes.people=async()=>{
 if(st.v!==VIEW){st.v=VIEW;st.l=-1}
 const list=h('div'),count=h('p.soft',{role:'status'})
 const draw=()=>{let a=st.q?search(st.q,2000):P.filter(p=>p.m==null&&inV(p.i));a=a.filter(p=>inL(p.i,st.l)&&(st.b<0||(st.b===9?p.g==null:st.b===7?p.g>0&&p.b>1:p.g>0&&p.b<2&&counted(p.i))))
  if(st.s==='name')a.sort((x,y)=>x.n.localeCompare(y.n));else if(st.s==='old')a.sort((x,y)=>(x.y||9999)-(y.y||9999));else if(!st.q)a.sort((x,y)=>(x.g??99)-(y.g??99)||x.l-y.l||x.i-y.i)
  count.textContent=a.length.toLocaleString()+(a.length===1?' person':' people')
  // Closest first is grouped by generation, so the list reads like a family.
  const out=[];let last=null,grid;for(const x of a.slice(0,st.n)){const k=st.s==='near'&&!st.q?(x.i===364?'Scott':x.g==null?'Wider family':famGen(x.g)):st.s==='name'?x.n[0].toUpperCase():st.s==='old'?(x.y?Math.floor(x.y/50)*50+' to '+(Math.floor(x.y/50)*50+49):'Birth year unknown'):'';if(k!==last){last=k;if(k)out.push(h('h2',k));out.push(grid=h('div.pgrid'))}
   grid.append(h('a.pl',{href:'#person-'+x.i},face(x),h('span',h('b',x.n,vmark(x.i)),h('small',[dates(x)||(x.x&&x.i!==364?'Living':''),x.h].filter(Boolean).join(', ')||(x.i===364?'Start of the tree':'No dates found')),x.g!=null&&st.s!=='near'&&h('small',kin(x)))))}
  list.replaceChildren(...out,a.length>st.n?h('p',{style:'margin-top:24px'},h('button.btn',{type:'button',onclick:()=>{st.n+=120;draw()}},'Show more')):'')}
 const sel=(id,k,label,o)=>h('select',{id,'aria-label':label,onchange:e=>{st[k]=isNaN(+e.target.value)?e.target.value:+e.target.value;st.n=60;draw()}},o.map(([v,t])=>h('option',{value:v,selected:st[k]===v},t)))
 const chips=(k,o)=>h('div.chips',o.map(([v,t,c])=>h('button.chip',{type:'button','aria-pressed':String(st[k]===v),style:c&&'--c:'+c,onclick:e=>{st[k]=v;st.n=60;for(const b of e.currentTarget.parentNode.children)b.setAttribute('aria-pressed',b===e.currentTarget);draw()}},c&&h('span.dot',{style:'--c:'+c}),t)))
 draw();return {view:h('section.band.browse',h('aside',h('h1',VIEW.all?'All people':VIEW.one!=null?'Everyone in the '+VIEW.t:'Everyone on '+VIEW.t),h('input.box',{type:'search',id:'pq',value:st.q,placeholder:'Name or year','aria-label':'Filter people',oninput:e=>{st.q=e.target.value;st.n=60;draw()}}),...folded(()=>(st.l>=0)+(st.b>=0)+(st.s!=='near'),VIEW.lines.length>1&&h('h3','Family'),chips('l',lineOpts('All')),h('h3','Show'),chips('b',[[-1,'All'],[8,'Ancestors'],[7,'Possible ancestors'],[9,'Wider family']]),h('h3','Order'),sel('ps','s','Order',[['near','Closest first'],['old','Oldest first'],['name','By name']]))),h('div',count,list))}
}}
// Is a marriage known? Yes where a marriage record of either one names the other or has the same year, where a wife of later times
// carries her husband's surname, or where a sentence on either page says so and names the other person.
function marriedTo(i,a,d,da){
 const key=s=>fold(norm(s)),name=x=>key(firstName(x)).slice(0,4),A=d.marriageRecord||'',B=da.marriageRecord||'',year=s=>yearOf(s)||true
 if(A&&key(A).includes(name(a)))return year(A);if(B&&key(B).includes(name(i)))return year(B);if(A&&B&&yearOf(A)&&yearOf(A)===yearOf(B))return yearOf(A)
 const last=x=>norm(P[x].n).split(/\s+/).at(-1),late=x=>P[x].x||/^living/.test(P[x].d||'')||(P[x].y||0)>=1820;if(late(i)&&late(a)&&last(i)===last(a))return true
 const says=(t,x)=>(t||'').split(/(?<=[.!?])\s+|\n+/).some(s=>/\b(married|marriage|marries|wife|husband|widow|widower|wedding)\b/i.test(s)&&!/\b(not|never|no|unmarried|may|might|possibl[ey]|probabl[ey]|perhaps|whether|if|lead|unproven|online)\b/i.test(s)&&(s.includes(`[[${x}|`)||key(s).split(/[^a-z0-9]+/).some(w=>w.startsWith(name(x)))))
 return [d.life,d.in,d.note].some(t=>says(t,a))||[da.life,da.in,da.note].some(t=>says(t,i))}
const wedWord=a=>{const w=new Set(a.map(x=>P[x].w));return w.size!==1||!['f','m'].includes([...w][0])?'Married to':w.has('f')?a.length>1?'Wives':'Wife':a.length>1?'Husbands':'Husband'}
// "Born 131 years ago": the birthday has to have passed this year. Without an exact date it is only about so many years.
function bornAgo(born,sp){if(!sp?.[2])return '';const now=new Date,m=String(born||'').match(/\b(\d{1,2})(?:st|nd|rd|th)? ([A-Z][a-z]{2})[a-z]* (\d{4})/),iso=String(born||'').match(/\b(\d{4})-(\d\d)-(\d\d)\b/),y=m?+m[3]:iso?+iso[1]:0,mo=m?'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m[2])/3:iso?iso[2]-1:-1,day=m?+m[1]:iso?+iso[3]:0
 const exact=sp[2]>1&&y===sp[0]&&mo>=0,n=now.getFullYear()-sp[0]-(exact&&(now.getMonth()<mo||now.getMonth()===mo&&now.getDate()<day)?1:0);return n>99?`Born ${exact?'':'about '}${n} years ago`:''}
// Research notes for the page. Notes about DNA matches stay off the website (Scott, 1 Jan 2027: only the mark is shown),
// and the labels that the research tools put in front of a note are left out.
const DNANOTE=/\bcM\b|\bGEDCOM \d|\bDNA\b(?=.{0,40}\bmatch)|\bDNA:|\bkit (?:no\.? ?)?[A-Z]{1,2}\d/
// A sentence that leans on somebody's online tree names a living relative, so it is left out as well.
const plainNotes=t=>(t||'').split(/\n+|(?=(?:Prior notes|Earlier notes|Earlier research) · )/).filter(s=>s.trim()&&!DNANOTE.test(s)).map(s=>s.replace(/\bPass \d+[A-Z]?(?: \(\d{4}-\d\d-\d\d\))?[.:] /g,'').replace(/(?:^|(?<=[.!?] ))[^.!?]*(?:\b[A-Z]\w+ [A-Z]\w+[’']s (?:online |MyHeritage |Ancestry )?tree\b|\(A\d{6}\))[^.!?]*[.!?] ?/g,'').replace(/\[NEW(?:[^\]]*)\] /g,'').replace(/Identity badge(?: remains)?:? [A-Z][a-z]+\. /g,'').replace(/(?:^|(?<=[.:] ))[^.]*\b(?:people\.json|u=\[\])[^.]*(?:\.json[^.]*)*\. ?/g,'')).filter(s=>!/^(?:Added \d+ \w+ \d{4}: ?)?$/.test(s.trim()))
const yearOf=s=>+(String(s||'').match(/\b(1[3-9]\d\d|20[0-2]\d)\b/)||[0])[0]
// How sure the line to Scott is, in one or two plain sentences, with the links that hold it back.
function sure(way,p,tie){const who=p.n.split(',')[0]
 if(p.g==null)return [h('p',`${who} is a relative, not one of Scott’s ancestors.`,p.u.some(([,g])=>g===4)?' The records name the family, but the link to the parents has not been checked yet.':''),tie&&h('p',tie)]
 const a=[];if(way)for(let k=1;k<way.length;k++){const g=P[way[k]].u.find(u=>u[0]===way[k-1])?.[1];if(g>0)a.push([way[k],way[k-1],g])}
 const only=unknownOk(p.i)&&h('p','Only the name is on record. Who this person was is not known yet.')
 a.reverse();const step=([c,q])=>[h('a',{href:'#person-'+c},P[c].n),' as a child of ',h('a',{href:'#person-'+q},P[q].n)]
 if(!p.b)return [h('p',`Every step from ${who} down to Scott is named in the records or in published research.`),only]
 return [h('p',{1:'Most of the line to Scott is named in the records. The evidence points the same way for the rest, but no record settles it.',2:'Part of the line to Scott is an idea that still has to be checked.',3:'The records disagree about part of the line to Scott.'}[p.b]),a.length?[h('p',a.length===1?'This step is not certain:':`These ${a.length} steps are not certain:`),h('ul.steps1',a.map(x=>h('li',step(x),' ',rate(x[2]))))]:'',only]}
// 1855-10-27 reads as 27 October 1855.
const said=s=>s.replace(/(?<![\d-])(\d{4})-(\d\d)-(\d\d)(?![\d-])/g,(x,y,m,d)=>+m>0&&+m<13?+d+' '+new Date(2024,m-1,1).toLocaleDateString('en-US',{month:'long'})+' '+y:x)
const mini2=(i,g)=>h('a.pl',{href:'#person-'+i},face(P[i]),h('span',h('b',P[i].n,vmark(i,g)),h('small',dates(P[i])||(P[i].x?'Living':''))),g?rate(g):'')
const recList=(a,i)=>{a.sort((x,y)=>(x.y||9999)-(y.y||9999));const g=h('div.recs',a.slice(0,4).map(r=>recCard(r,i)));return [g,a.length>4?h('p',{style:'margin-top:16px'},h('button.btn',{type:'button',onclick:e=>{g.append(...a.slice(4).map(r=>recCard(r,i)));e.currentTarget.remove()}},`Show all ${a.length}`)):'']}
routes.person=async id=>{
 const i=+id,p=P[i];if(p?.m!=null)return routes.person(p.m);if(!p)return {view:h('div.band',h('h1','No one has that number'),h('p',h('a',{href:'#people'},'See everyone')))}
 const d=p.x?{i}:await detail(i),[M,pl,R,L,W,T]=await Promise.all([load('media'),load('places'),d.rec?load('records'):[],load('lines'),d.sp?load('world'):null,d.sp?load('learn'):null]),bg=d.show?.bg!=null?(m=>({n:m.n,t:m.t}))(M.find(m=>m.i===d.show.bg)):backdrop(p,M,L)
 // Husbands and wives come from a marriage on record ("Spouses · 1881"). Anyone else who shares a child is the other parent
 // of that child, and is not called a spouse. Links that are named but not rated (4) count here; Lead and Conflict do not.
 const named=g=>g<2||g===4,kids=down[i].filter(([k])=>!P[k].a),mates=new Map,mate=a=>mates.get(a)||mates.set(a,{kids:[]}).get(a)
 for(const [k,g] of kids)if(named(g))for(const [a,g2] of P[k].u)if(a!==i&&named(g2))mate(a).kids.push(k)
 const other=[],wed=r=>(r||[]).filter(x=>/Spouse/.test(x[1]));for(const [b,k] of d.rel||[])/Spouse/.test(k)?mate(b).sp=k.match(/\d{4}/)?.[0]||true:other.push([b,k])
 const mine=p.u.filter(([,g])=>named(g)).map(u=>u[0]),[mateD,parD]=await Promise.all([[...mates.keys()],mine].map(a=>Promise.all(a.map(x=>P[x].x?{}:detail(x)))))
 ;[...mates].forEach(([a,m],n)=>{const r=wed(mateD[n].rel),me=r.find(x=>x[0]===i);if(me&&!m.sp)m.sp=me[1].match(/\d{4}/)?.[0]||true;m.sp||=marriedTo(i,a,d,mateD[n]);m.else=!m.sp&&(r.length>0||wed(d.rel).length>0)})
 const namesOf=a=>a.length<4?a.map(firstName).join(a.length===2?' and ':', ').replace(/, ([^,]*)$/,' and $1'):`${firstName(a[0])}, ${firstName(a[1])} and ${a.length-2} more`
 const role=w=>w==='f'?'Mother':w==='m'?'Father':'Parent',mateList=f=>[...mates].filter(([,m])=>f(m)).sort((a,b)=>(P[a[1].kids[0]]?.y||0)-(P[b[1].kids[0]]?.y||0))
 const wedTo=mateList(m=>m.sp).map(([a,m])=>plink(a,m.sp===true?'':'Married '+m.sp)),partners=mateList(m=>!m.sp&&!m.else).map(([a])=>plink(a)),coParents=mateList(m=>m.else).map(([a,m])=>plink(a,role(P[a].w)+' of '+namesOf(m.kids)))
 // A parent's husband or wife who is not this person's parent is a step-parent.
 const steps=mine.flatMap((a,n)=>wed(parD[n].rel).filter(([b])=>b!==i&&!mine.includes(b)).map(([b,k])=>[b,a,k.match(/\d{4}/)?.[0]]))
 const stepWord=b=>P[b].w==='f'?'Stepmother':P[b].w==='m'?'Stepfather':'Step-parent',stepNote=([b,a,y])=>`${firstName(a)}’s ${P[b].w==='f'?'wife':P[b].w==='m'?'husband':'spouse'}${y?', married '+y:''}`+(P[b].e&&p.y&&P[b].e<p.y?`. Died ${P[b].e}, before ${firstName(i)} was born`:'')
 // Brothers and sisters share both parents. With one parent in common and a different second parent on each side, they are half.
 const sibs=new Map;for(const a of mine)for(const [k,g2] of down[a])if(k!==i&&named(g2)&&!P[k].a){const theirs=P[k].u.filter(([,g])=>named(g)).map(u=>u[0]),both=mine.filter(x=>theirs.includes(x));sibs.set(k,mine.length>1&&theirs.length>1&&both.length===1?both[0]:null)}
 const byYear=(a,b)=>(P[a].y||9999)-(P[b].y||9999),full=[...sibs].filter(x=>x[1]==null).map(x=>x[0]).sort(byYear),half=[...sibs].filter(x=>x[1]!=null).sort((a,b)=>byYear(a[0],b[0]))
 // A relative's tie to the tree, in a sentence: married to an ancestor, or the parent or forebear of an ancestor's child.
 const kinOf=a=>kin(P[a]).replace(/^./,c=>c.toLowerCase()),tie=p.g!=null||d.path?null:(()=>{const s=wed(d.rel).map(x=>x[0]).concat([...mates].filter(x=>x[1].sp).map(x=>x[0])).find(b=>P[b].g!=null)
  if(s!=null)return {head:(p.w==='f'?'Wife':p.w==='m'?'Husband':'Spouse')+' of '+P[s].n,say:[`${p.w==='f'?'She':p.w==='m'?'He':firstName(i)} was married to `,h('a',{href:'#person-'+s},P[s].n),`, Scott’s ${kinOf(s)}.`]}
  const seen=new Set([i]);let q=[[i,0]];while(q.length){const [x,n]=q.shift();for(const [k,g] of down[x]){if(seen.has(k)||!named(g)||n>14)continue;seen.add(k);const a=P[k].u.find(([u,g2])=>u!==x&&named(g2)&&P[u].g!=null);if(a)return {say:[`${firstName(i)} is ${n?'a forebear':p.w==='f'?'the mother':p.w==='m'?'the father':'a parent'} of `,h('a',{href:'#person-'+k},P[k].n),', a child of ',h('a',{href:'#person-'+a[0]},P[a[0]].n),`, who is Scott’s ${kinOf(a[0])}.`]};q.push([k,n+1])}}return null})()
 const ev=[],add=(t,x,y,u)=>x&&ev.push({t,x,y:y??yearOf(typeof x==='string'?x:''),u})
 add('Born',d.born);add('Baptized',d.baptized);add('Married',d.marriageRecord)
 for(const e of d.events||[])ev.push({t:e.d?said(e.d):'No date',x:h('div',ext(e.t,e.u),h('dl',e.f.map(([k,v])=>h('div',h('dt',k+': '),h('dd',v))))),y:yearOf(e.d)||9998,fixed:1})
 for(const t of d.trips||[]){const q=pl.trips[t];if(q.stops.length<8)ev.push({t:q.d,x:h('div',h('a',{href:'#trip-'+t},q.t),h('br'),q.s),y:q.y,fixed:1})}
 add('Died',d.died,yearOf(d.died)||yearOf((p.d||'').split('–')[1])||9999);add('Buried',d.buried,(yearOf(d.died)||9999)+.5);ev.sort((a,b)=>(a.y||0)-(b.y||0))
 const way=p.g!=null&&i!==364?route(i):null,shown=new Set((d.show?.ch||[]).flatMap(c=>c.m||[])),imgs=(d.images||[]).filter(n=>!shown.has(n)).map(n=>M.find(m=>m.i===n)).filter(Boolean).sort((a,b)=>scan(a)-scan(b))
 const seen=new Set,here=(d.places||[]).filter(([j,b])=>{const k=j+b;if(seen.has(k))return false;seen.add(k);return true}),byPlace=new Map;for(const [j,b,l] of here){if(!byPlace.has(j))byPlace.set(j,[]);if(b)byPlace.get(j).push(b+(l?' (lead)':''))}
 const list=(t,a)=>a.length?[h('h3',t),plist(a)]:[],map=h('canvas.mini',{'aria-label':'Map of places for '+p.n})
 const jump=async e=>{const b=e.currentTarget;b.disabled=true;const J=await load('journal');b.replaceWith(h('ul.jr',d.log.map(s=>entry(J.find(x=>x.s===s)))))}
 // What to say in an empty box: some parents are unknown to every source read (unknown in the record).
 const missing=a=>{const k=P[a].nk;return k?.mother||k?.both||'Not found yet'}
 const mum=p.u.slice(0,2),kin2=h('div.ped',h('div.gp',mum.flatMap(([a])=>{const u=P[a].u.slice(0,2);return [0,1].map(n=>u[n]?mini2(u[n][0],u[n][1]):h('span.none',missing(a)))})),h('div.pa',(mum.length===1&&p.nk?.mother?[...mum,0]:mum.length?mum:[null]).map(m=>m?mini2(m[0],m[1]):h('span.none',p.nk?missing(i):p.u.some(x=>x[1]===2)?'Possible parents, not proven':p.u.length?'Parents listed, not checked yet':'Parents not found yet'))),h('div.me',{style:color(p)},face(p),h('b',p.n)))
 const facts=[['Born',d.born||d.baptized&&'Baptized '+d.baptized],['Married',d.marriageRecord],['Died',d.died],['Cause of death',d.cause&&[d.cause.e+(d.cause.t?' (tentative)':''),d.cause.w&&!d.cause.e.toLowerCase().includes(d.cause.w.toLowerCase())&&h('small.soft','Written “'+d.cause.w+'”'),d.cause.n&&h('small.soft',d.cause.n),d.cause.u&&h('small',ext('The record',d.cause.u))]],['Unusual dates',d.dated&&['The dates stand',h('small.soft',d.dated)]],['Twin of',d.twin&&[d.twin.ids.map((a,n)=>[n?' and ':'',h('a',{href:'#person-'+a},P[a].n)]),d.twin.b&&h('small.soft','From a published study')]],['Forest Finn clan',d.clan&&[d.clan[0],h('small.soft',d.clan[1]?'Written down by a priest in 1695. ':'The name comes from later histories. ',h('a',{href:'#learn-clans'},'What a clan was'))]],['Kin name',d.kin&&kinLine(d.kin,p)],['Coming to America',d.am!=null&&h('a',{href:'#learn-america'},'When this family left, and what is known about why')],['Work',d.work]].filter(x=>x[1])
 const own=j=>pl.places[j].who.find(x=>x[0]===i&&x[4])?.[4]||''
 const wide=innerWidth>1000,placeList=byPlace.size?plist([...byPlace].slice(0,6).map(([j,b])=>h('a.pl',{href:'#atlas-'+j},kpin({...pl.places[j],k:own(j)[0]},`var(--l${p.l>=0&&p.l<4?p.l:4})`),h('span',h('b',pl.places[j].n),own(j)&&h('small.ktags',[...own(j)].filter(k=>KIND[k][1]).map(k=>KIND[k][1]).join(', ')),b.length?h('small',b.slice(0,2).join('; ').replace(/ · (?:residence|birth|baptism|death|burial|marriage|tax|work|family)(?:, [a-z]+)*(?=;|$)/g,'')):'')))):'',placeBox=byPlace.size?h('div.placebox',map,wide?'':placeList):''
 const notes=plainNotes(d.note);const toSure=()=>{const e=document.getElementById('sure');e?.scrollIntoView({behavior:calm.matches?'auto':'smooth'})},[words,later]=openingOf(d.life||d.in)
 const kinBox=h('aside.kin',list('Parents',p.u.map(([a,g])=>plink(a,'',g,g))),steps.map(s=>list(stepWord(s[0]),[plink(s[0],stepNote(s))])),list(wedWord(mateList(m=>m.sp).map(x=>x[0])),wedTo),list(mateList(m=>!m.sp&&!m.else).flatMap(x=>x[1].kids).length===1?'Had a child with':'Had children with',partners),list('Other parent of a child',coParents),list('Children',kids.map(([k,g])=>plink(k,'',g))),list('Brothers and sisters',full.map(k=>plink(k))),list('Half-brothers and half-sisters',half.map(([k,a])=>plink(k,'through '+firstName(a)))))
 const ahead=phone()&&h('div.band.kinband',kinBox),since=bornAgo(d.born,d.sp)
 const view=[h('section.phead'+(d.show?.bg!=null?'.own':''),{style:FAMILY(p)},shade(bg),h('div',p.p?h('button.shot',{type:'button','aria-label':'Enlarge portrait',onclick:()=>photo(M.find(m=>m.n===p.p),[])},h('img',{src:'img/'+p.p+'.jpg',alt:'Portrait said to show '+p.n})):'',h('div',h('h1',p.n),h('p.big',[dates(p)||(p.x&&i!==364?'Living':''),tie?.head?[tie.head,p.l>=0&&LINE[p.l]].filter(Boolean).join(', '):about(p)].filter(Boolean).join(', ')),vmark(i,undefined,1)&&h('p.vline',vmark(i,undefined,1)),since?h('p.ago',since):'',p.f&&h('p.small','Recorded as '+p.f),h('div.row',p.t&&h('a.btn.sun',{href:'#story-'+i},'Read the life story'),p.g!=null&&i!==364&&!p.x&&h('a.btn.glass'+(p.t?'':'.first'),{href:'#walk-'+i},'Walk back'),p.g!=null&&h('a.btn.glass',{href:'#tree-'+i},'See in the tree'),d.stops?h('a.btn.glass.wide',{href:'#life-'+i},'Follow this life on the map'):byPlace.size?h('a.btn.glass.wide',{href:'#atlas-'+[...byPlace.keys()][0]},'See on the map'):'',VIEW.A.has(i)&&p.g>1&&!p.x?h('a.btn.glass.wide',{href:'#follow-'+i},'This line on the map'):'',p.u.length?h('a.btn.glass.wide',{href:'#fan-'+i},'Ancestor fan'):'')),p.u.length?kin2:''),bg.t&&h('p.wpic',bg.t))
 ,words||i===364||p.x?h('div.band.opening',h('div',words?h('p.life',rich(words)):h('p.lede',i===364?'The tree starts here.':'Details of living people are left out.'),d.show?.k&&h('p.kinline',rich(d.show.k)),!p.x&&h('p.sureline',rate(p.g==null?d.w??4:p.b,1),' ',h('button.linky',{type:'button',onclick:toSure},'Evidence'),' ',sendIt(()=>({title:p.n,hash:'person-'+i}),'linky.sendit','Send to family'))),wide?placeBox:''):''
 ,d.show?showcase(d.show,M):'',ahead||'',era(p,d,W,T?.hard||[]),h('div.band.snug',h('div.person',h('article',
  facts.length?h('dl.quick',facts.map(([k,v])=>h('div',h('dt',k),h('dd',typeof v==='string'&&v.length>130?v.slice(0,v.lastIndexOf(' ',126))+'…':v)))):'',
  ev.some(e=>e.fixed||/Bapt|Bur|Marr/.test(e.t))?h('section.sec',h('h2','Life'),h('ul.time',ev.map(e=>h('li',h('b',e.t),h('div',e.x))))):'',
  d.out?h('section.sec.cfbox',h('h2','Not an ancestor'),h('p',h('a',{href:'#person-'+d.out.p},P[d.out.p].n),' was once put forward as a parent of ',h('a',{href:'#person-'+d.out.c},P[d.out.c].n),', and the records ruled that out.',p.i!==d.out.p&&` ${p.n} is in the record only through that link.`),h('p',d.out.t),h('p.small.soft','The research on this page is kept, but nobody on this line counts as an ancestor.')):'',
  d.said?aboutBox(d.said,p):'',
  (d.pan||[]).map(x=>h('section.sec.pan',panel(x,M))),
  d.rec?h('section.sec',h('h2','In the records'),recList(d.rec.map(n=>R[n]),i)):'',
  imgs.length?h('section.sec',h('h2','Photos and records'),pics(imgs)):'',
  p.x?'':h('section.sec',{id:'sure'},h('h2','Evidence'),later&&h('p',rich(later)),p.g===0?'':sure(way,p,tie?.say),verOf(i)&&h('p.small.soft',vmark(i,undefined,1),['prob','lead'].includes(verOf(i))?'. '+VER[verOf(i)][2]+', so the paper trail still has to be checked.':verOf(i)==='dna'?'. Records name the link to the child on Scott’s line, and DNA matches agree.':'. A record names the link to the child on Scott’s line.'),
 d.cf?h('div.cfbox',h('h3','Where the records disagree'),d.cf.map(c=>h('div',h('p.small.soft','About ',h('a',{href:'#person-'+c.p},P[c.p].n),' as a parent. The link is rated ',rate(p.u.find(u=>u[0]===c.p)?.[1]??0,1),'.'),h('p',c.t)))):'',
 d.no?h('div.cfbox',h('h3','Ruled out as a parent'),d.no.map(c=>h('div',h('p',h('a',{href:'#person-'+c.p},P[c.p].n)),h('p',c.t)))):'',
 (d.ask||[]).length?h('div.asks',h('h3','Still open'),h('ul.jr',d.ask.map(a=>{const g=p.u.find(u=>u[0]===a.p)?.[1];return h('li',h('b','Is ',h('a',{href:'#person-'+a.p},P[a.p].n),' the parent? '),rate(g),a.why&&h('p',step(a.why)),a.next&&h('p',h('span.soft','Next step: '),step(a.next)))}))):'',
   notes.length?h('details',h('summary','Research notes'),h('div.note',notes.map(t=>h('p',rich(t))))):'',
   d.kids?h('details',h('summary','Children named in the records'),h('div',d.kids)):'',
   d.log?h('details',h('summary',`Decisions about this person’s parents (${d.log.length})`),h('div',h('button.btn',{type:'button',onclick:jump},'Show them'))):'',
   (d.src||[]).length?h('details',h('summary',`Sources (${d.src.length})`),h('div',h('ul.srcs',d.src.map(s=>h('li',ext(s[0]||s[1],s[1])))))):'')),
  ahead?'':kinBox,
  h('aside.side',wide?(placeList&&[h('h3','Places'),placeList]):placeBox,list('Other relatives',other.map(([b,k])=>plink(b,k))),sharedBirthday(i,d.born),
   waysBox(i),way?[h('h3','Line to Scott'),h('ol.way',way.slice(1).map(k=>h('li',{style:color(P[k])},h('a',{href:'#person-'+k},P[k].n),h('small',dates(P[k])))))]:d.path?[h('h3','How they connect to Scott'),h('ul',d.path.slice(1).map(([k,v,g])=>h('li',h('span.soft',({parent:'Parent',child:'Child',spouse:'Spouse',sibling:'Brother or sister'}[v]||v||'Relative')+': '),h('a',{href:'#person-'+k},P[k].n),' ',rate(g))))]:'')))]
 return {view,ready:()=>{if(byPlace.size)mini(map,[...byPlace.keys()])}}
}
routes.album=async()=>{
 const M=(await load('media')).filter(m=>anyV(m.ids)),kin=m=>/Munthe|Daae/.test(m.n),paper=M.filter(m=>scan(m)&&!kin(m)),
  group={'The family':m=>/^Tarum-(studio|outdoors|portrait|Annie)|olaf-photo|stone/i.test(m.n),'Farms and homes they knew':m=>/^(farm|home|church|place)$/.test(m.k)||/^(farm|fjord|bergen|oulu|viborg)$/.test(m.n),'Pictures by painters in the family':m=>m.k==='artwork','Towns, mines and fortresses':m=>/^(town|war|fortress|work)$/.test(m.k),'How people lived':m=>m.k==='background','Portraits, arms and signatures':m=>m.k,'Notable relatives':kin},used=new Set(paper.map(m=>m.i)),all=[]
 const parts=Object.entries(group).map(([t,f])=>{const a=M.filter(m=>!used.has(m.i)&&f(m)).sort((x,y)=>t[0]==='T'?y.w*y.h-x.w*x.h:0);a.forEach(m=>{used.add(m.i);all.push(m)});return [t,a]})
 const some=(a,all)=>{const n=phone()?8:16;if(a.length<n+3)return [pics(a,all)];const g=pics(a.slice(0,n),all);return [g,h('p',{style:'margin-top:16px'},h('button.btn',{type:'button',onclick:e=>{g.append(...pics(a.slice(n),all).children);e.currentTarget.parentNode.remove()}},`Show all ${a.length}`))]}
 return {view:h('section.band.gallery',h('h1','Family pictures'),h('p.lede','The people, and the farms, churches and towns they knew. Tap a picture to see it large, then swipe to the next one.'),parts.filter(x=>x[1].length).map(([t,a])=>h('section.sec',h('h2',t),...some(a,all))),paper.length?h('section.sec',h('details',h('summary',`Old papers behind the tree (${paper.length})`),h('div.papers',h('p.soft','Church books, census pages and newspaper notices. The records pages give what they say in plain English.'),h('p',h('a.btn',{href:'#records'},'Read the records')),pics(paper)))):'')}}
// Household names first; then the rest in the order of the data.
const FAME=[1945,1918,1931,1953,1936,1939,1946,1947,1948]
routes.notables=async()=>{const N=(await load('notables')).filter(n=>inV(n.i)||n.route&&inV(n.route[0])),rank=n=>(FAME.indexOf(n.i)+1)||99,far=N.filter(n=>n.route).sort((a,b)=>rank(a)-rank(b)),own=N.filter(n=>!n.route)
 const some=(n,a,b)=>n===1?a:`${n} ${b}`;if(!N.length)return {view:h('section.band',h('h1','Notable people'),h('p.lede',`Nobody well known has been found ${VIEW.one!=null?'in the '+VIEW.t:'on '+VIEW.t} yet.`),h('p.row',{style:'margin-top:22px'},h('button.btn.solid',{type:'button',onclick:()=>pickView('scott')},'See the notable people in the whole tree')))}
 if(!VIEW.all)return {view:h('section.band',h('h1','Notable people'),h('p.lede',`${PAIR([far.length&&some(far.length,'One well-known relative','well-known relatives'),own.length&&some(own.length,'one ancestor who left a mark','ancestors who left a mark')].filter(Boolean)).replace(/^o/,'O')}. What each person did is well documented. How the family connects to them is a separate question, so every line says how sure it is.`),h('div.nbs',[...far,...own].map(notable)))}
 return {view:[h('section.band',h('h1','Notable people'),h('p.lede',`${far.length} well-known ${far.length===1?'person':'people'} on side branches of the tree${VIEW.all?', from Henrik Ibsen to a general in China,':''} and ${own.length} ${own.length===1?'ancestor':'ancestors'} who left a mark. What each person did is well documented. How the family connects to them is a separate question, so every line says how sure it is.`),h('div.nbs',far.map(notable))),own.length>0&&h('section.band.wash',h('h2','Notable ancestors'),h('div.nbs',own.map(notable)))].filter(Boolean)}}
const notable=n=>{const p=P[n.i],a=n.route?P[n.route[0]]:p,line=n.route||[],steps=line.slice(1).map((c,k)=>(P[c].u.find(([x])=>x===line[k])||[0,4])[1]),w=Math.max(a.b??1,0,...steps),wed=n.route&&line.at(-1)!==n.i
 return h('article.nb',{style:FAMILY(p)},p.p?h('img',{src:'img/'+p.p+'.jpg',alt:'Portrait of '+p.n,loading:'lazy'}):h('div.nbyear',{'aria-hidden':'true'},(dates(p).match(/\d{4}/)||[''])[0]),
  h('header',h('h3',h('a',{href:'#person-'+n.i},p.n)),h('p.nbt',n.t||kin(p)),h('p.soft.small',dates(p))),h('p.nbb',n.b),
  n.route?h('details',h('summary',`Through ${a.n}, Scott’s ${kin(a).toLowerCase()}`),h('ol.nbline',line.map((c,k)=>h('li',h('a',{href:'#person-'+c},P[c].n),k===0?h('small',kin(a)+' of Scott'):'')),wed?h('li',h('a',{href:'#person-'+n.i},p.n),h('small',`${p.w==='f'?'Wife':'Husband'} of ${P[line.at(-1)].n}`)):'')):'',
  h('p.small.nbsure',w>3?h('span.soft','Part of this line has not been rated yet.'):[h('span.soft',n.route?'The weakest link in this line is ':'The line to Scott is '),rate(w,1)]),h('p.small.links',n.u.slice(0,3).map(u=>ext(u[0],u[1]))))}
const missing=(t,ids)=>h('details',h('summary',`${t} (${ids.length})`),h('div',h('p.names',ids.map((i,n)=>[n?' · ':'',h('a',{href:'#person-'+i},P[i].n)]))))
// The same list, worked out from the record when it is opened.
const missingNow=(t,find)=>{const s=h('summary',t),box=h('div',h('p.soft','Counting…')),d=h('details',{ontoggle:async()=>{if(!d.open||d.done)return;d.done=1;const ids=await find();s.textContent=`${t} (${ids.length})`;box.replaceChildren(ids.length?h('p.names',ids.map((i,n)=>[n?' · ':'',h('a',{href:'#person-'+i},P[i].n)])):h('p.soft','None.'))}},s,box);return d}
// One line per decision: the full note is in the journal.
// A journal entry is about a parent link (child-parent), about one person, or about the record as a whole.
const jwho=(e,b)=>{const [c,p]=String(e.k||'').split('-').map(Number),who=i=>{const a=h('a',{href:'#person-'+i},P[i].n);return b?h('b',a):a};const now=P[c]&&P[p]&&P[c].u.find(u=>u[0]===p);return P[c]&&P[p]?[who(c),h('span.soft',', child of '),who(p),' ',rate(e.g,1),!now?h('span.soft.small',' at the time. The link was later taken out of the tree.'):now[1]!==e.g?[h('span.soft.small',' at the time, now '),rate(now[1],1)]:'']:P[c]?[who(c)]:[b?h('b','The whole record'):'The whole record']}
const brief=e=>e.m==='decision'?jwho(e):[jwho(e),h('span.soft',' '+(e.n.length>120?e.n.slice(0,e.n.lastIndexOf(' ',118))+'…':e.n))]
// Some next steps are a markdown link to the page to read.
const step=t=>String(t||'').split(/(\[[^\]]+\]\(<?https?:\/\/[^)>]+>?\))/).map((x,i)=>{if(i%2===0)return x;const m=x.match(/\[([^\]]+)\]\(<?([^)>]+)/);return ext(m[1],m[2])})
const entry=e=>{return h('li',jwho(e,1),h('p.soft.small',`Entry ${e.s}${e.d?', '+new Date(e.d+'T12:00').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}):''}, ${e.m==='decision'?'decision':e.m}`),e.n&&h('p',e.n),e.c&&h('p.small.soft',e.c.split(/(https?:\/\/[^\s|]+)/).map((x,i)=>i%2?ext(x,x):x)))}

// A journal entry about a person or link of the chosen tree.
const inEntry=e=>String(e.k||'').split('-').some(i=>i!==''&&P[+i]&&inV(+i))
// Research is for whoever keeps the record: how sure each link is, what is open, and the pages behind it.
routes.research=async()=>{
 const [D,R0,J,S]=await Promise.all([load('tales'),load('records'),load('journal'),standing()]),R=R0.filter(r=>anyV(r.ids)),deck=D.deck.filter(([i])=>anyV(R0[i].ids)),events=VIEW.all?J.length:J.filter(inEntry).length,tot=S.links.length
 const num=x=>x.toLocaleString('en-US'),c=k=>S.gaps.filter(x=>x.why===k&&!x.half).length,top=S.open.filter(o=>o.w).sort((x,y)=>y.w-x.w||P[x.c].g-P[y.c].g).slice(0,6)
 return {view:[
  h('section.band',h('h1','Research'),h('p.lede',`Where the family record stands today. We hold ${num(S.held)} ancestors: ${num(S.found)} are found in records or probable, and ${num(S.poss)} are possible ancestors still waiting for proof. The deepest proven line reaches generation ${S.deepSure}${S.deep>S.deepSure?`, and a possible line reaches generation ${S.deep}`:''}. The goal is generation ${GOAL} for every line.`),
   h('h2.stand',{id:'stand'},'How far back each family goes'),ladder(S),h('p',{style:'margin-top:18px'},h('a.btn',{href:'#depth'},'The full chart, generation by generation'))),
  h('section.band.wash',h('h2','Where the lines stop'),h('p.soft',{style:'margin-top:8px;max-width:70ch'},'A line stops at an ancestor whose parents are not proven. It does not mean the old books run out there.'),
   h('div.whys',[[S.ends.length,'lines stop with both parents missing'],[c('poss'),'of them have a possible parent named, waiting for proof'],[c('none')+c('new'),'have no parent named yet'],[c('new'),'of those have no research note at all'],[S.half.length,'ancestors have one parent found and the other missing'],[S.gaps.filter(x=>x.why==='ok').length,'gaps are accepted as unknown for now']].map(([n,t])=>h('div',h('b',num(n)),h('span',t)))),gapList(S)),
  h('section.band',h('h2','Waiting for proof'),h('p.soft',{style:'margin-top:8px;max-width:70ch'},`${num(S.open.length)} parent links are not proven yet: ${[1,2,4].filter(g=>S.n[g]).map(g=>num(S.n[g])+' '+RATING[g]).join(', ')}. These are the six that the most ancestors depend on. If one of them turned out to be wrong, that many ancestors would drop out of the tree.`),
   h('table.tbl.stack',h('thead',h('tr',['Child','Proposed parent','Rating','Ancestors who depend on it','Next step'].map(t=>h('th',t)))),h('tbody',top.map(o=>h('tr',h('td',h('a',{href:'#person-'+o.c},P[o.c].n)),h('td',h('a',{href:'#person-'+o.p},P[o.p].n)),h('td',rate(o.g,1)),h('td',String(o.w),h('span.ph',' ancestors depend on it')),h('td',o.n?step(o.n):h('span.soft','No next step written yet')))))),
   h('p',{style:'margin-top:20px'},h('a.btn',{href:'#progress'},`All ${num(S.open.length)} links to settle`))),
  VIEW.all&&TRAIL.length?h('section.band.wash',h('h2','Day by day'),trailTable(S)):'',
  h('section.band',h('div.rnow',{style:'margin-top:0'},h('h2',`${num(S.n[0])} of ${num(tot)} parent links are found in records`),ratingBar(S),
   h('div.doors',[['progress','Links to settle','Every link not proven yet, and the next step for each'],['journal','Research journal',`${num(events)} decisions and notes, with the record behind each`],['records','Records',`${num(R.length)} old pages, searchable by year, kind and country`],['depth','Depth and work list','The chart of every line, one generation at a time, who to look for next, and what changed'],['stops','Where lines stop','The same line ends grouped by parish and by period'],['where','Who lived where','How many people by country, county, parish and farm, by birth, home or death, and the places that disagree'],['review','Research by ancestor','What the record holds for each ancestor, and what each one still lacks'],['thread','Test a link','Choose a link and see which ancestors depend on it'],['learn-kin','Repeated ancestors','Why the tree holds fewer separate people than it has places'],['learn-checks','Dates to check','Dates that fit together badly']].map(door)))),
  deck.length?h('section.band.wash',h('div.split2',h('h2','From the archive'),h('a.btn',{href:'#records'},`All ${num(R.length)} records`)),h('p.lede','Old pages, read out in plain English. Turn a card over for the words as they were written.'),recDeck(deck,R0)):''].filter(Boolean)}}
// More: everything that is not a family, the tree or the map, as one plain list.
routes.more=async()=>{
 const [a,T,D,N,M,FA,V]=await Promise.all([load('about'),load('told'),load('tales'),load('notables').then(a=>a.filter(n=>inV(n.i)||n.route&&inV(n.route[0]))),load('media').then(a=>a.filter(m=>anyV(m.ids))),load('facts').then(a=>a.filter(f=>!f.who?.length||anyV(f.who))),load('tour')]),row=([u,t,b])=>h('a.mrow',{href:'#'+u},h('span',h('b',t),h('small',b)),h('i',{'aria-hidden':'true'},'›')),part=(t,rows)=>h('div.mgroup',h('h2',t),h('div',rows.map(row)))
 return {view:h('section.band.morep',h('h1','More'),h('div.mgroups',
  part('Read',[['told','Life stories',`${T.length} ancestors, each life from birth to death`],['stories','Picture stories',`${D.tales.length} true stories to tap through`],N.length>0&&['notables','Notable people',N.length===1?'One well-known relative':`${N.length} well-known ancestors and cousins`]].filter(Boolean)),
  part('Look',[['album','Photos',(n=>`${n} ${n===1?'picture':'pictures'} of people, farms, churches and coats of arms`)(M.filter(m=>!scan(m)).length)],['timeline','Timeline','Every dated event in order'],['tour','Places they lived',`${V.stops.length} places, with their history`]]),
  part('On the map',MAPS),
  part('Learn',[['learn','Family facts','Work, long lives, hard years and why they came to America'],['names','Names','The most common names, their English versions and what they mean'],['learn-facts','Short facts',`${FA.length} short ${FA.length===1?'fact':'facts'}, fun and sad`],['age','At your age','What your ancestors were doing at any age'],['year','Any year','Who was alive in a year you choose, and where'],['today','On this day','What happened in the family and in the world on any date'],['birthdays','Birthdays','Who in the family was born on any day you pick'],['new','What’s new','Recent finds, newest first']]),
  part('How we know',[['research','Research','How sure each link is and what is still open'],['records','Old records','Church books, censuses and court pages in plain English']])))}}
{const st={g:-1,l:-1,s:0,n:40}
routes.progress=async()=>{
 if(st.v!==VIEW){st.v=VIEW;st.l=-1}
 // Counted from the links now, not from saved totals.
 const [J0,S]=await Promise.all([load('journal'),standing()]),O=S.open,J=VIEW.all?J0:J0.filter(inEntry),T2=tally(),a={links:S.n,ancestors:T2[0],full:T2[1],events:J.length},tot=S.links.length,fill=['var(--p0)','var(--p1)','var(--p2)','var(--p3)','var(--m4)'],on=[0,1,2,3,4].filter(g=>S.n[g]),list=h('div')
 const anc=()=>[...VIEW.A].filter(i=>counted(i)&&P[i].b<2&&!P[i].x),noPlace=async()=>{const on=new Set;for(const p of (await load('places')).places)for(const x of p.who||[])if(x[0]!=null)on.add(x[0]);return anc().filter(i=>!on.has(i))},noSource=async()=>{const D=new Map;for(const k of new Set(anc().map(i=>Math.floor(i/200))))for(const d of await load('d'+k))D.set(d.i,d);return anc().filter(i=>!D.get(i)?.src?.length&&!D.get(i)?.rec?.length)}
 const draw=()=>{const near=(x,y)=>(P[x.c].g??99)-(P[y.c].g??99)||x.g-y.g,f=O.filter(o=>(st.g<0||o.g===st.g)&&inL(o.c,st.l)).sort((x,y)=>(st.s?0:(y.w||0)-(x.w||0))||near(x,y));list.replaceChildren(h('p.soft',{role:'status',style:'margin-top:14px'},f.length.toLocaleString()+' links, '+(st.s?'closest to Scott first':'the ones most ancestors depend on first')),h('table.tbl.stack',h('thead',h('tr',['Child','Proposed parent','Rating','Ancestors at stake','Next step'].map(t=>h('th',t)))),h('tbody',f.slice(0,st.n).map(o=>h('tr',h('td',h('a',{href:'#person-'+o.c},P[o.c].n)),h('td',h('a',{href:'#person-'+o.p},P[o.p].n)),h('td',rate(o.g,1)),h('td',o.w?[String(o.w),h('span.ph',' ancestors at stake')]:''),h('td',step(o.n)))))),f.length>st.n?h('p',{style:'margin-top:20px'},h('button.btn',{type:'button',onclick:()=>{st.n+=80;draw()}},'Show more')):'')}
 const sel=(id,k,label,o)=>h('select',{id,'aria-label':label,onchange:e=>{st[k]=+e.target.value;st.n=40;draw()}},o.map(([v,t])=>h('option',{value:v,selected:st[k]===v},t)));draw()
 return {view:[h('section.band',h('h1',`${a.links[0].toLocaleString()} of ${tot.toLocaleString()} parent links are found in records`),h('div.bar',{role:'img','aria-label':on.map(g=>RATING[g]+' '+a.links[g]).join(', ')},on.map(g=>h('i',{style:`width:${a.links[g]/tot*100}%;min-width:4px;background:${fill[g]}`}))),
  h('div.barkey',on.map(g=>h('span',h('span.dot',{style:'--c:'+fill[g]}),h('b',a.links[g].toLocaleString()+' '+RATING[g]),h('span.soft','. '+MEANS[g]+'.'+(g?'':' The research files call this Reported.'))))),h('div.duo2',{style:'margin-top:40px'},h('div',h('h2',`${a.full.toLocaleString()} of ${a.ancestors.toLocaleString()} ancestors are found in records all the way down`),h('p.soft',{style:'margin:8px 0 18px'},'Every link between them and Scott is named in a record or in published research.'),byGeneration(),h('p',{style:'margin-top:20px'},h('a.btn',{href:'#depth'},'How far back each line goes'))),h('div',h('h2','Latest decisions'),h('ul.brief',J.filter(e=>/^(decision|parents|link)$/.test(e.m)).slice(-10).reverse().map(e=>h('li',brief(e)))),h('p',{style:'margin-top:24px'},h('a.btn',{href:'#journal'},`Read the journal (${a.events.toLocaleString()} entries)`))))),
  h('section.band.wash',h('h2','Links to settle'),h('div.row',{style:'margin-top:16px'},sel('og','g','Rating',[[-1,'Any rating'],...[1,2,3,4].filter(g=>S.n[g]).map(g=>[g,RATING[g]])]),VIEW.lines.length>1&&sel('ol','l','Family line',lineOpts('All families')),sel('os','s','Sort',[[0,'Most ancestors at stake'],[1,'Closest to Scott']])),h('p.soft.small',{style:'margin-top:12px;max-width:70ch'},'“At stake” counts the ancestors who would lose their line to Scott if that one link turned out to be wrong. The counts overlap, so they do not add up.'),list),
  h('section.band',h('h2','Still missing'),h('p.soft',{style:'margin:8px 0 6px;max-width:70ch'},'Open a list and it is counted from the record as it is now.'),missingNow('Ancestors with no source or record linked',noSource),missingNow('Ancestors with no place on the map',noPlace))]}
}
let q='',n=30
routes.journal=async()=>{const J=(await load('journal')).filter(e=>VIEW.all||inEntry(e)),list=h('div');n=30
 const draw=()=>{const w=norm(q).split(/\s+/).filter(Boolean),f=J.filter(e=>{if(!w.length)return true;const t=e.key??=norm([...String(e.k||'').split('-').map(i=>P[i]?.n||''),e.n,e.c,RATING[e.g]||'',e.s].join(' '));return w.every(x=>t.includes(x))}).slice().reverse();list.replaceChildren(h('p.soft',{role:'status'},f.length.toLocaleString()+(f.length===1?' entry':' entries')+', newest first'),h('ul.jr',{style:'margin-top:14px'},f.slice(0,n).map(entry)),f.length>n?h('p',h('button.btn',{type:'button',onclick:()=>{n+=40;draw()}},'Show more')):'')}
 draw();return {view:h('section.band',h('h1','Research journal'),h('p.lede','Every decision and note about a parent link or a person, with the record it rests on.'),h('p',{style:'margin:22px 0'},h('input',{type:'search',id:'jq',value:q,placeholder:'Search the journal','aria-label':'Search the journal',class:'box',oninput:e=>{q=e.target.value;n=30;draw()}})),list)}}
}
