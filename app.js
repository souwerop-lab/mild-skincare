(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const R=document.documentElement.dataset.root||'';
const D=JSON.parse($('#data').textContent),P=Object.fromEntries(D.products.map(p=>[p.id,p]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const NB='\u00a0',fmt=n=>n.toLocaleString('ru-RU').replace(/\s|\u00a0/g,NB)+NB+'₽';
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const isM=()=>innerWidth<=820;
const root=document.documentElement,HERO=$('#hero');
let TH=0,FR=0,MM=1;
function setU(reset){if(reset||!root.style.getPropertyValue('--hh'))root.style.setProperty('--hh',innerHeight+'px');const h=HERO?HERO.clientHeight:innerHeight;root.style.setProperty('--u',Math.min(innerWidth/1440,h/900)+'px');const mm=Math.max(.3,Math.min(innerWidth/390,(h-TH)/478));root.style.setProperty('--m',mm+'px');const fr=isM()?Math.max(0,h-TH-478*mm):0;FR=fr;MM=mm;}
setU();let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;setU(true);window.__fit&&window.__fit()}});
/* шапка, меню */
const top=$('#top'),menu=$('#menu'),burger=$('#burger');
const onScroll=()=>{if(HERO)top.classList.toggle('sc',scrollY>innerHeight*.5);if(menu.classList.contains('on'))closeMenu();const m=$('.mark');if(m&&m.getBoundingClientRect().top<innerHeight)m.classList.add('in')};
addEventListener('scroll',onScroll,{passive:true});onScroll();
function closeMenu(){menu.classList.remove('on');burger.setAttribute('aria-expanded','false');top.classList.remove('menuopen');burger.textContent='Меню'}
burger.onclick=e=>{e.stopPropagation();const o=menu.classList.toggle('on');burger.setAttribute('aria-expanded',o);top.classList.toggle('menuopen',o);burger.textContent=o?'Закрыть':'Меню'};
document.addEventListener('click',e=>{if(menu.classList.contains('on')&&!menu.contains(e.target))closeMenu()});
$$('#menu a').forEach(a=>a.addEventListener('click',closeMenu));
if(HERO)$('#logo').addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:RM?'auto':'smooth'})});
/* корзина */
let cart={};try{cart=JSON.parse(store.get('mild-cart')||'{}')}catch(e){}
Object.keys(cart).forEach(k=>{if(!P[k])delete cart[k]});
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0),sum=()=>Object.entries(cart).reduce((a,[k,q])=>a+P[k].price*q,0);
const cc=$('#cartCount'),drawer=$('#drawer'),scrim=$('#scrim');
const img4=id=>`${R}assets/img/${id}-400.webp`;
function saveCart(){store.set('mild-cart',JSON.stringify(cart))}
function renderCart(){
 cc.textContent=count();const ids=Object.keys(cart);$('#empty').hidden=ids.length>0;
 $('#lines').innerHTML=ids.map(id=>{const p=P[id],q=cart[id];return `<li><img src="${img4(id)}" alt="" width="72" height="72"><div><b>${p.name}</b><small>${p.vol}</small><div class="qty"><button type="button" data-q="-1" data-id="${id}" aria-label="Убавить: ${p.name}">−</button><span>${q}</span><button type="button" data-q="1" data-id="${id}" aria-label="Добавить ещё: ${p.name}">+</button></div></div><span class="lp">${fmt(p.price*q)}</span></li>`}).join('');
 const t=sum();$('#total').textContent=fmt(t);
 const left=3000-t;$('#free').innerHTML=(t===0?'Бесплатная доставка от 3'+NB+'000'+NB+'₽':left>0?'До бесплатной доставки '+fmt(left):'Доставка бесплатная')+`<i><b style="width:${Math.min(100,t/30)}%"></b></i>`;
 const sug=['barrier','niacin','gel','hyaluron','toner','night'].find(k=>!cart[k]);
 $('#upsell').innerHTML=ids.length&&sug?`<b>С этим покупают</b><div class="up"><img src="${img4(sug)}" alt="" width="56" height="56"><span>${P[sug].name}<small>${fmt(P[sug].price)}</small></span><button type="button" class="add" data-add="${sug}">Добавить</button></div>`:'';
 $('#checkout').disabled=!ids.length;$('#checkout').style.opacity=ids.length?1:.5;
}
$('#lines').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const id=b.dataset.id;cart[id]=(cart[id]||0)+ +b.dataset.q;if(cart[id]<=0)delete cart[id];saveCart();renderCart()});
function bump(){const b=$('#cartOpen');b.classList.add('bump');clearTimeout(bump.t);bump.t=setTimeout(()=>b.classList.remove('bump'),600)}
function add(id,n=1){cart[id]=(cart[id]||0)+n;saveCart();renderCart();bump()}
function fly(src,rect,done){done()}
/* окна */
let lastFocus=null;
function trap(box,e){if(e.key!=='Tab')return;const f=$$('button,a[href],input,select,summary,[tabindex]:not([tabindex="-1"])',box).filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
function openDrawer(){lastFocus=document.activeElement;scrim.hidden=false;requestAnimationFrame(()=>scrim.classList.add('on'));drawer.classList.add('on');drawer.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';setTimeout(()=>$('#cartClose').focus(),50)}
function closeDrawer(){drawer.classList.remove('on');drawer.setAttribute('aria-hidden','true');scrim.classList.remove('on');setTimeout(()=>{scrim.hidden=true},300);document.body.style.overflow='';lastFocus&&lastFocus.focus&&lastFocus.focus()}
$('#cartOpen').onclick=openDrawer;$('#cartClose').onclick=closeDrawer;scrim.onclick=closeDrawer;
drawer.addEventListener('keydown',e=>trap(drawer,e));
const om=$('#orderModal'),sm=$('#searchModal');
function openModal(m,focusSel){lastFocus=document.activeElement;m.hidden=false;document.body.style.overflow='hidden';const f=$(focusSel||'button,input',m);f&&f.focus()}
function closeModal(m){m.hidden=true;document.body.style.overflow=drawer.classList.contains('on')?'hidden':'';lastFocus&&lastFocus.focus&&lastFocus.focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!sm.hidden)closeModal(sm);else if(!om.hidden)closeModal(om);else if(drawer.classList.contains('on'))closeDrawer();else closeMenu()}});
[om,sm].forEach(m=>{m.addEventListener('keydown',e=>trap(m,e));m.addEventListener('click',e=>{if(e.target===m)closeModal(m)})});
/* оформление */
$('#checkout').onclick=()=>{if(!count())return;closeDrawer();$('#orderOk').hidden=true;openModal(om)};
$('#orderCancel').onclick=()=>closeModal(om);
const form=$('#orderForm');
form.addEventListener('submit',e=>{e.preventDefault();const v=n=>form.elements[n].value.trim(),errs=$$('.err',form);errs.forEach(x=>x.textContent='');
 const bad=[!/^[A-Za-zА-Яа-яЁё\s.-]{2,}$/.test(v('name'))&&'Введите имя',v('phone').replace(/\D/g,'').length<10&&'Введите телефон полностью',v('city').length<2&&'Введите город',!form.elements.agree.checked&&'Нужно согласие на обработку данных'];
 bad.forEach((m,i)=>{if(m)errs[i].textContent=m});if(bad.some(Boolean))return;
 $('#orderOk').hidden=false;cart={};saveCart();renderCart();form.reset()});
/* поиск */
const si=$('#searchInput'),sr=$('#searchRes');
function doSearch(){const q=si.value.trim().toLowerCase();if(!q){sr.innerHTML='';$('#searchHint').hidden=false;return}$('#searchHint').hidden=true;
 const w=q.split(/\s+/),hit=D.products.map(p=>{const hay=(p.name+' '+p.kind+' '+p.kw+' '+p.inci).toLowerCase();const name=p.name.toLowerCase();return {p,s:w.every(x=>hay.includes(x))?(w.every(x=>name.includes(x))?2:1):0}}).filter(x=>x.s).sort((a,b)=>b.s-a.s).slice(0,6);
 sr.innerHTML=hit.length?hit.map(({p})=>`<li><a href="${p.extra?R+'gift.html':R+'products/'+p.id+'.html'}"><img src="${img4(p.id)}" alt="" width="56" height="56"><span>${p.name}<small>${p.kind} · ${p.vol}</small></span><b>${fmt(p.price)}</b></a></li>`).join(''):'<li class="none">Ничего не найдено. Попробуйте: ниацинамид, крем, покраснения.</li>'}
si.addEventListener('input',doSearch);
$('#searchOpen').onclick=()=>{si.value='';doSearch();openModal(sm,'#searchInput')};$('#searchClose').onclick=()=>closeModal(sm);
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&sm.hidden){e.preventDefault();$('#searchOpen').click()}});
/* первый экран: варианты, падение, полёт */
const V=[
 {bg:'#214d3b',w:'СЫВОРОТКА',ws:{d:178,m:64},img:'niacin',pid:'niacin',ing:['drop','drop'],pill:'Ниацинамид 5'+NB+'%',title:'Сыворотка с ниацинамидом 5'+NB+'%',titleM:'Сыворотка с ниацинамидом 5'+NB+'%',text:'Выравнивает тон и уменьшает покраснения. 30'+NB+'мл, без отдушек и спирта.',vol:'30'+NB+'мл',spec:'хватает на 2 месяца',d:{w:215,t:120},m:{w:112,t:95},ar:2.9973,alt:'Сыворотка Mild с ниацинамидом'},
 {bg:'#23386b',w:'КРЕМ',ws:{d:300,m:122},img:'night',pid:'night',ing:['drop','drop'],pill:'Бакучиол 0,5'+NB+'%',title:'Ночной крем с бакучиолом',titleM:'Ночной крем с бакучиолом 0,5'+NB+'%',text:'Плотная текстура, работает ночью. Утром кожа мягкая и ровная. 50'+NB+'мл.',vol:'50'+NB+'мл',spec:'хватает на 2 месяца',d:{w:440,t:225},m:{w:220,t:210},ar:0.8365,alt:'Ночной крем Mild'},
 {bg:'#4d2a46',w:'ТОНИК',ws:{d:285,m:112},img:'toner',pid:'toner',ing:['tea','drop'],pill:'Глюконолактон 2'+NB+'%',title:'Тоник без спирта',titleM:'Тоник с глюконолактоном 2'+NB+'%',text:'Мягко отшелушивает и выравнивает рельеф. 150'+NB+'мл, без отдушек.',vol:'150'+NB+'мл',spec:'хватает на 3 месяца',d:{w:205,t:105},m:{w:108,t:92},ar:3.1161,alt:'Тоник Mild'}];
let vi=0;if(HERO){const prod=$('#prod'),pimg=$('#prodImg'),hero=$('#hero');
const PI=V.map((v,i)=>{const im=i?document.createElement('img'):pimg;im.addEventListener('error',()=>{if(im.dataset.fb)return;im.dataset.fb='1';im.dataset.dec='';im.src=`assets/img/${v.img}-hero-sm.webp`});im.addEventListener('load',()=>{im.dataset.dec='';if(im.decode)im.decode().then(()=>{if(im.complete&&im.naturalWidth>0)im.dataset.dec='1'},()=>{})});im.alt=v.alt;im.loading='eager';im.decoding='async';if(i)prod.appendChild(im);im.src=`assets/img/${v.img}.webp`;return im});
const buyBtn=$('#heroBuy');
PI.forEach(im=>{if(im.complete&&im.naturalWidth>0&&im.decode)im.decode().then(()=>{im.dataset.dec='1'},()=>{})});
const easeOut=t=>1-Math.pow(1-t,3),easeIn=t=>t*t*t;
function size(v){const s=isM()?v.m:v.d;const pk=isM()?1+Math.max(0,Math.min(.08,FR*.7/(s.w*v.ar*MM),.58*innerWidth/(s.w*MM)-1)):1,ex=isM()?.9*Math.max(0,95+336*(1+Math.min(.08,FR*.7/(336*MM)))-(s.t+s.w*v.ar*pk)):0;root.style.setProperty('--pk',pk);root.style.setProperty('--off',(isM()?Math.max(0,(FR-336*MM*Math.min(.08,FR*.7/(336*MM)))*.5):0)+'px');const lf=isM()?Math.max(0,FR-336*MM*Math.min(.08,FR*.7/(336*MM))):0;root.style.setProperty('--im',Math.min(60,14+Math.max(0,44+lf*.5-64))+'px');const u=isM()?'var(--m)':'var(--u)';prod.style.aspectRatio=`1/${v.ar}`;prod.style.width=`calc(${s.w}*${u}*var(--pk,1))`;prod.style.marginLeft=`calc(${-s.w/2}*${u}*var(--pk,1))`;prod.style.top=`calc(${s.t+ex}*${u})`;V.forEach((x,k)=>{const q=isM()?x.m:x.d;PI[k].width=Math.round(q.w*2);PI[k].height=Math.round(q.w*2*x.ar)});const bs=$('#base');bs.style.top=`calc(${s.t+ex}*${u} + ${s.w*v.ar-14}*${u}*var(--pk,1))`}
function setY(y,blur){prod.style.transform=`translateY(${y}px)`;pimg.style.filter=blur>.4?`drop-shadow(0 18px 22px rgba(0,20,10,.35)) blur(${(blur*.5).toFixed(1)}px)`:''}
function anim(ms,fn){return new Promise(res=>{if(RM){fn(1);res();return}const t0=performance.now();(function f(n){const p=Math.min(1,(n-t0)/ms);fn(p);p<1?requestAnimationFrame(f):res()})(t0)})}
const H=()=>innerHeight*1.15;
const dropIn=()=>{const y0=parseFloat((prod.style.transform.match(/translateY\(([-\d.]+)px/)||[0,0])[1]);const nat=pimg.getBoundingClientRect().top-y0;const room=Math.max(12,Math.min(210,nat-(top.offsetHeight+8)));return anim(180,p=>{setY(-(1-easeOut(p))*room,(1-p)*8);prod.style.opacity=Math.min(1,.45+p*1.4)})};
const fallOut=()=>anim(120,p=>{setY(easeIn(p)*70,p*4);prod.style.opacity=1-p*.55});
function paint(v){hero.style.background=v.bg;const w1=$('#w1');w1.textContent=v.w;const fs=isM()?v.ws.m:v.ws.d,un=isM()?'var(--m)':'var(--u)';w1.style.fontSize=`calc(${fs}*${un})`;w1.style.top=isM()?`calc(${195-0.4*fs}*var(--m))`:`calc(${300-0.4*fs}*var(--u))`;$('#hPill').textContent=v.pill;$('#hTitle').textContent=isM()?v.titleM:v.title;$('#hText').textContent=v.text;$('#hVol').textContent=v.vol;$('#hSpec').textContent=v.spec;$('#hPrice').textContent=fmt(P[v.pid].price);$('#heroBuy').dataset.add=v.pid;
 $('#i1').firstElementChild.src=`assets/cut/i-${v.ing[0]}.webp`;$('#i2').firstElementChild.src=`assets/cut/i-${v.ing[1]}.webp`;
 $$('.variants button').forEach((b,i)=>b.classList.toggle('on',V[i]===v))}
function setVariant(i,first){if(i===vi&&!first)return;const v=V[i];vi=i;paint(v);size(v);
 PI.forEach(x=>x.classList.remove('on'));
 const im=PI[i],ok=()=>im.complete&&im.naturalWidth>0,dec=()=>ok()&&im.dataset.dec==='1';
 const show=()=>{if(vi!==i)return;im.classList.add('on');hero.classList.remove('imgload');buyBtn.disabled=false;buyBtn.removeAttribute('aria-busy')};
 if(dec()){show();return}
 hero.classList.add('imgload');buyBtn.disabled=true;buyBtn.setAttribute('aria-busy','true');
 const go=()=>{if(!ok()||vi!==i)return;(im.decode?im.decode():Promise.resolve()).then(()=>{im.dataset.dec='1';requestAnimationFrame(()=>requestAnimationFrame(()=>{if(vi===i&&ok())show()}))},()=>{})};
 if(ok())go();else im.addEventListener('load',go,{once:true})}
$$('.variants button').forEach((b,i)=>b.onclick=()=>setVariant(i));
function fit(){let t=0;if(isM()){const inf=$('.info'),bar=$('.herobar');V.forEach(v=>{$('#hTitle').textContent=v.titleM;$('#hText').textContent=v.text;t=Math.max(t,inf.offsetHeight+bar.offsetHeight)});t+=14;paint(V[vi])}TH=t;setU();size(V[vi])}
window.__fit=fit;fit();document.fonts&&document.fonts.ready.then(fit);
addEventListener('resize',()=>{paint(V[vi]);size(V[vi])});
window.__hero={buy:id=>add(id)};
setVariant(0,true);}
/* добавление в корзину */
const addSet=(id,srcEl)=>{const s=D.skin.find(x=>x.id===id);const im=srcEl&&$('img',srcEl);fly(im?im.currentSrc||im.src:'',im&&im.getBoundingClientRect(),()=>s.set.forEach(k=>add(k)))};
document.addEventListener('click',async e=>{
 const bs=e.target.closest('[data-addset]');if(bs){addSet(bs.dataset.addset,bs.closest('.setc'));return}
 const b=e.target.closest('[data-add]');if(!b)return;const id=b.dataset.add;if(!P[id])return;
 if(b.id==='heroBuy'&&window.__hero){window.__hero.buy(id);return}
 const host=b.closest('.card,.setc,.ppinfo,.up'),im=host&&($('.ppimg img',b.closest('.pp')||document)&&b.closest('.ppinfo')?$('.ppimg img'):$('img',host));
 const src=im?im.currentSrc||im.src:img4(id);fly(src,im&&im.getBoundingClientRect(),()=>add(id))});
/* каталог: фильтры */
if($('#grid')){
 const st={f:'all',s:'',p:'',a:''};
 const apply=()=>{let n=0;$$('#grid .card').forEach(c=>{const ok=(st.f==='all'||c.dataset.cat===st.f)&&(!st.s||c.dataset.skins.split(' ').includes(st.s))&&(!st.p||c.dataset.problems.split(' ').includes(st.p))&&(!st.a||c.dataset.actives.split(' ').includes(st.a));c.hidden=!ok;if(ok)n++});$('#gridEmpty').hidden=n>0};
 $('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;st.f=b.dataset.f;$$('#filters button').forEach(x=>x.classList.toggle('on',x===b));apply()});
 [['fSkin','s'],['fProb','p'],['fAct','a']].forEach(([id,k])=>$('#'+id).addEventListener('change',e=>{st[k]=e.target.value;apply()}));
 $('#fReset').onclick=()=>{st.f='all';st.s=st.p=st.a='';$$('#fbar select').forEach(s=>s.value='');$$('#filters button').forEach(x=>x.classList.toggle('on',x.dataset.f==='all'));apply()};
 if(!isM())$('#fbar').open=true;
}
/* доставка: на телефоне блоки свёрнуты */
if(isM())$$('#delivery details').forEach(d=>d.open=false);
/* тип кожи */
function skin(id){const s=D.skin.find(x=>x.id===id),items=s.set.map(k=>P[k]),tot=items.reduce((a,p)=>a+p.price,0),disc=Math.round(tot*.9/10)*10;
 $$('#skinTabs button').forEach(b=>{const on=b.dataset.s===id;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
 $('#skinRes').innerHTML=`<div class="setc inl" data-set="${s.id}"><h3>${s.title}</h3><p>${s.text}</p><div class="sum"><b>${fmt(disc)}</b><s>${fmt(tot)}</s></div><button type="button" class="buy wide" data-addset="${s.id}" style="max-width:340px">Добавить набор в корзину</button></div><div class="sres">${items.map(p=>`<a href="${R}products/${p.id}.html"><span class="pic" style="background:${p.tile};display:block;aspect-ratio:1"><img src="${img4(p.id)}" width="400" height="400" alt="${p.name}" loading="lazy"></span><span>${p.name}<small>${fmt(p.price)}</small></span></a>`).join('')}</div>`}
if($('#skinTabs')){$('#skinTabs').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)skin(b.dataset.s)});skin('sens')}
/* квиз */
if($('#quiz')){
 const Q=[['Какая у вас кожа?','skin',[['dry','Сухая'],['oily','Жирная'],['combo','Комбинированная'],['sens','Чувствительная']]],
  ['Что беспокоит больше всего?','prob',[['redness','Покраснения'],['shine','Жирный блеск'],['dryness','Сухость и шелушение'],['dull','Тусклый тон']]],
  ['Как кожа реагирует на новые средства?','react',[['calm','Спокойно'],['some','Иногда краснеет'],['often','Часто реагирует']]],
  ['Сколько шагов в уходе вы готовы делать?','steps',[['3','Три шага'],['4','Четыре шага']]],
  ['Когда вы ухаживаете за кожей?','when',[['both','Утром и вечером'],['eve','Только вечером']]]];
 const ans={};let qi=0;const qz=$('#quiz');
 function showQ(){const [t,k,o]=Q[qi];qz.innerHTML=`<p class="qn">Вопрос ${qi+1} из ${Q.length}<i><b style="width:${qi/Q.length*100}%"></b></i></p><h2>${t}</h2><div class="qopts">${o.map(([v,l])=>`<button type="button" data-v="${v}">${l}</button>`).join('')}</div>${qi?'<button type="button" class="ghost" id="qback">Назад</button>':''}`;
  $$('.qopts button',qz).forEach(b=>b.onclick=()=>{ans[k]=b.dataset.v;qi++;qi<Q.length?showQ():result()});if(qi)$('#qback').onclick=()=>{qi--;showQ()};$('.qopts button',qz).focus()}
 function result(){let ids=[...D.skin.find(x=>x.id===ans.skin).set];
  if(ans.react==='often'&&!ids.includes('barrier'))ids=ids.filter(i=>i!=='toner').concat('barrier');
  if(ans.prob==='dull'&&!ids.includes('niacin')&&ans.react!=='often')ids[1]='niacin';
  if(ans.steps==='4'){const extra=['toner','hyaluron','night','barrier'].find(k=>!ids.includes(k)&&!(ans.react==='often'&&k==='toner'));if(extra)ids.push(extra)}
  ids=[...new Set(ids)];const items=ids.map(k=>P[k]),tot=items.reduce((a,p)=>a+p.price,0),disc=Math.round(tot*.9/10)*10;
  const eve=items.map(p=>p.name),mor=items.filter(p=>p.id!=='toner'&&p.id!=='night').map(p=>p.name);
  qz.innerHTML=`<h2>Ваша рутина</h2><div class="sres rq">${items.map(p=>`<a href="${R}products/${p.id}.html"><span class="pic" style="background:${p.tile};display:block;aspect-ratio:1"><img src="${img4(p.id)}" width="400" height="400" alt="${p.name}"></span><span>${p.name}<small>${fmt(p.price)}</small></span></a>`).join('')}</div><div class="routine">${ans.when==='eve'?'':`<div><b>Утро</b><span>${mor.join(' → ')}</span></div>`}<div><b>Вечер</b><span>${eve.join(' → ')}</span></div></div><div class="sum"><b>${fmt(disc)}</b><s>${fmt(tot)}</s><span class="save">−10 %</span></div><div class="row"><button type="button" class="buy wide" id="qadd" style="max-width:340px">Добавить рутину в корзину</button><button type="button" class="ghost" id="qagain">Пройти заново</button></div><p class="note">Рекомендация демо-квиза, не медицинская консультация. При проблемах с кожей обратитесь к врачу.</p>`;
  $('#qadd').onclick=()=>{const im=$('.sres img',qz);fly(im.currentSrc||im.src,im.getBoundingClientRect(),()=>ids.forEach(k=>add(k)))};$('#qagain').onclick=()=>{qi=0;showQ()}}
 showQ()}
/* карта: сообщение остаётся, пока виджет реально не доступен; при блокировке — запасной вариант со списком адресов */
if($('#mapframe')){const mb=$('#mapbox'),fr=$('#mapframe');let net=null,loaded=document.readyState==='complete',grace=false,dead=false;
 const show=()=>{if(dead)return;if(loaded&&(net===true||(net===null&&grace))){mb.classList.remove('mapfail');mb.classList.add('mapok')}};
 const fail=()=>{dead=true;mb.classList.remove('mapok');mb.classList.add('mapfail');$('.mapwait b',mb).textContent='Карта не загрузилась'};
 fr.addEventListener('load',()=>{loaded=true;setTimeout(()=>{grace=true;show()},2500);show()});
 fetch('https://yandex.ru/map-widget/v1/',{mode:'no-cors'}).then(()=>{net=true;show()}).catch(()=>{net=false;fail()});
 setTimeout(()=>{if(!mb.classList.contains('mapok'))fail()},12000)}
/* cookies (страница с картой) */
if($('#cookies')){const ck=$('#cookies');if(isM()){ck.classList.add('inflow');$('#main').prepend(ck)}if(!store.get('mild-cookies'))ck.hidden=false;$('#cookiesOk').onclick=()=>{store.set('mild-cookies','1');$('#cookies').hidden=true}}
cc.parentElement.setAttribute('aria-label','Корзина');renderCart();
if(HERO&&location.hash.startsWith('#product-'))location.replace(R+'products/'+location.hash.slice(9)+'.html');
})();
