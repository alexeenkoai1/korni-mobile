'use strict';
const $=s=>document.querySelector(s), main=$('main'),nav=$('nav'),head=$('header'),modal=$('dialog'),sheet=$('#sheet');
let rawKey=new URLSearchParams(location.hash.slice(1)).get('k');
if(location.hash||history.state?.sheet)history.replaceState(null,'',location.pathname);
let data=null,secret=null,installEvent=null,tab='home',stored=false,offline=false,stack=[],filter='all',mode='mother',returnTo=null,toastID,viewerZoom=1;
const lines={
 home:'M3 9.5 12 3l9 6.5V19a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2Z',
 tree:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
 archive:'M3 7h18v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM5 4h14M9 11h6',
 discoveries:'M12 21c-3-2-6-3-10-2V4c4-1 7 0 10 2 3-2 6-3 10-2v15c-4-1-7 0-10 2Zm0-15v15',
 leaf:'M4 20 17 7M7 17C0 7 10 4 21 3c0 12-4 19-14 14ZM12 12v-2m0 2h4',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 more:'M12 4v.5M12 12v.5M12 20v.5',
 install:'M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5M9 18h4m7-9-4 4-4-4m4 4V3',
 back:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',arrow:'M3 12h17M13 5l7 7-7 7',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 close:'m6 6 12 12M6 18 18 6',pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
 ext:'M7 17 18 6M7 6h11v11',photo:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM3 17l6-6 4 4 3-3 5 5M15 8h.1',
 doc:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h4',
 download:'M4 16v4h16v-4M7 10l5 5 5-5m-5 5V3',check:'m4 12 5 5L20 6',
 note:'M15 5 5 15l-1 5 5-1L19 9 15 5ZM15 5l2-2q1-1 2 0l2 2q1 1 0 2l-2 2',
 key:'M13 9a5.5 5.5 0 1 0-4 4L17 21h4v-4l-2-2h-3v-3ZM7 7h.1',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2c0-6 16-6 16 0v2Z',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',book:'M5 18V5q0-2 2-2h12v14H7q-2 0-2 2t2 2h12M9 7h6m-6 4h4',
 copy:'M9 9h12v12H9zM5 16H3V3h13v2',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.3'
};
const I=(k,n=23)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.3:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+lines[k]+'"/></svg>';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(act,content,cl='',label='')=>'<button type="button" class="'+cl+'" data-act="'+act+'"'+(label?' aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+content+'</button>';
const icon=(act,g,label,cl='')=>button(act,I(g),'icon '+cl,label);
const link=(url,content,cl='source')=>'<a class="'+cl+'" rel="noreferrer noopener" target="_blank" href="'+esc(url)+'">'+content+I('ext',19)+'</a>';
const sprig='<svg class="brand" viewBox="0 0 128 128" aria-hidden="true" fill="currentColor"><path d="M64 69C44 55 42 36 64 16c22 20 20 39 0 53ZM59 83C28 90 18 67 18 48c27 0 42 13 41 35ZM69 83q0-34 41-35c0 26-18 40-41 35ZM59 77h10v13c0 10 14 8 14 17H45c0-9 14-7 14-17Z"/></svg>';
function botanical(i){
 const paths=[
 '<path d="M27 48C12 50 6 38 6 25c15-1 22 7 21 23Zm5-15c-2-15 6-23 21-24C54 24 46 32 32 33Z"/><path d="M30 54Q26 25 43 19M30 48 15 33" stroke="currentColor" fill="none" stroke-width="3.7" stroke-linecap="round"/>',
 '<path d="M27 54V38C10 38 8 22 13 10l10 9 7-12 8 12 10-9c5 13 2 25-16 28v9q4-9 19-9-4 15-24 16ZM24 53Q10 51 9 41q15 0 15 12Z"/>',
 '<path d="M31 53Q16 49 17 34q-10 2-9-6 1-9 13-7-6-10 1-14 7-4 11 8 8-11 13-3t-8 14q15-1 14 8t-16 4l-5 15Z"/><path d="M31 31v21" stroke="currentColor" stroke-width="3"/><circle cx="30" cy="27" r="6" fill="var(--pastel)"/>'
 ];
 return '<span class="botanical c'+i+'"><svg viewBox="0 0 60 60" width="38" height="38" aria-hidden="true" fill="currentColor">'+paths[i]+'</svg></span>';
}
function notify(text){const el=$('#status');el.textContent=text;el.classList.add('show');clearTimeout(toastID);toastID=setTimeout(()=>el.classList.remove('show'),3200)}
const pages=[['home','Главная'],['tree','Древо'],['archive','Архив'],['discoveries','Находки']];
const selected=(cmd,v,t,on)=>'<button data-act="'+cmd+':'+v+'" aria-pressed="'+(v===on)+'">'+(v===on?I('check',17):'')+esc(t)+'</button>';
const row=(act,badge,title,sub,cls='')=>button(act,badge+'<span class="rlabel"><strong>'+esc(title)+'</strong>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+I('right',19),'row '+cls);
const dot=g=>'<span class="dot">'+I(g)+'</span>';
const sample=()=>data&&data.example;
function header(){
 head.innerHTML=(data?button('go:home',sprig+'Корни','wordmark','Корни, главная'):'<span class="wordmark">'+sprig+'Корни</span>')+(sample()?button('access',I('lock',15)+'Пример','example-label'):'')+'<span class="spacer"></span>'+(data?icon('search','search','Найти в архиве'):'')+icon('install','install','Установить приложение','installer')+(data?icon('options','more','Настройки и доступ'):'');
 nav.hidden=!data;
 nav.innerHTML=data?'<div>'+pages.map(([s,t])=>'<button data-act="go:'+s+'" '+(s===tab?'aria-current="page"':'')+'><span>'+I(s,24)+'</span>'+t+'</button>').join('')+'</div>':'';
}
function draw(){
 header();document.title=(data?pages.find(p=>p[0]===tab)[1]:'Семейный архив')+' · Корни';
 main.className=tab+(data?'':' locked');
 main.innerHTML=data?({home:home,tree:tree,archive:archive,discoveries:discoveries}[tab]()) : cover();
}
function cover(){
 return '<section class="entrance"><div class="scene"></div><div class="welcome"><span class="eyebrow">'+I('lock',17)+' Личный доступ</span><h1>Семейный<br>архив</h1><p>Древо семьи, воспоминания и документы. Откройте личную ссылку или введите ключ.</p><div class="buttons">'+button('access',I('key',21)+'Открыть архив','primary')+button('example','Посмотреть пример'+I('arrow',19),'plain')+'</div></div></section><div class="coverlinks">'+button('install',I('install')+'Как установить','plain')+button('privacy',I('info',21)+'О доступе','plain')+'</div>';
}
function home(){
 return '<div class="dashboard"><div class="left"><section class="hero"><div class="scene"></div><div class="herotext"><span>'+I('pin',17)+esc(data.place)+'</span><h1>4 поколения</h1><p>'+esc(data.count)+'</p>'+button('go:tree','Открыть древо'+I('arrow',19),'primary dark')+'</div></section>'+
 '<div class="section-title"><h2>Ветви семьи</h2>'+button('people','Все люди'+I('right',17),'text-link')+'</div><div class="group">'+data.branches.map((b,i)=>row('branch:'+i,botanical(i),b[0],b[1])).join('')+'</div></div>'+
 '<div class="rightcol"><div class="section-title"><h2>Семейная история</h2></div>'+button('story','<span class="storypic">'+(sample()?'<span class="example-art">'+sprig+'</span>':'<img src="'+data.media[0].src+'" alt="Снимок из семейной публикации">')+'</span><span class="storytext"><small>'+esc(data.story.when)+'</small><strong>'+esc(data.story.title)+'</strong><span>'+esc(data.story.lead)+'</span><b>Читать историю '+I('arrow',18)+'</b></span>','story-card')+'</div></div>';
}
const person=id=>data.people[id];
function avatar(id,cls=''){
 const p=person(id);return '<span class="avatar c'+p.c+' '+cls+'">'+(p.img!=null?'<img src="'+data.media[p.img].src+'" alt="">':esc(p.initials))+'</span>'
}
function personRow(id,rel=''){let p=person(id); return row('person:'+id,avatar(id),p.name,rel||p.role)}
function personNode(id){
 const p=person(id);return button('person:'+id,avatar(id)+'<strong>'+esc(p.first)+'</strong><small>'+esc(p.role)+'</small>','node '+(id==='me'?'root':''),p.name+', '+p.role)
}
function tree(){
 const m=mode==='mother', p=m?['p04','p05']:['p08','p09'],p2=m?'p02':'father';
 return '<div class="section-title big"><h1>Древо семьи</h1>'+button('people',I('person',19)+'Все люди','text-link')+'</div><div class="seg">'+selected('side','mother','По маме',mode)+selected('side','father','По папе',mode)+'</div><div class="treeboard">'+
 (m?'<div class="pair">'+personNode('p06')+personNode('p07')+'</div><div class="fork offset"></div>':'')+
 '<div class="pair">'+personNode(p[0])+personNode(p[1])+'</div><div class="fork"></div><div class="single">'+personNode(p2)+'</div><div class="trunk"></div><div class="single">'+personNode('me')+'</div></div>'+
 (m?'<div class="group related">'+personRow('sister','Боковая ветвь · дочь прадеда')+'</div>':'<div class="tip">'+I('info',22)+'<p>'+esc(data.fatherNote)+'</p></div>')+
 '<p class="helper">Коснитесь имени, чтобы увидеть связи и источники.</p>';
}
function archive(){
 let shown=data.media.map((p,i)=>({...p,i})).filter(q=>filter==='all'||q.type===filter);
 return '<h1>Архив</h1><div class="chips">'+[['all','Всё'],['photo','Фото'],['doc','Документы']].map(([k,t])=>selected('filter',k,t,filter)).join('')+'</div>'+
 '<div class="gallery">'+shown.map(a=>button('media:'+a.i,'<span class="thumb '+a.type+'">'+(a.src?'<img src="'+a.src+'" alt="">':I(a.type,66))+'</span><small>'+esc(a.label)+'</small><strong>'+esc(a.title)+'</strong>','gallery-card')).join('')+'</div>'+
 '<div class="section-title"><h2>Публикации</h2></div><div class="group">'+row('story',dot('book'),data.story.title,data.story.when)+(sample()?'':row('references',dot('doc'),'Указатель источников','Статьи, каталоги и именные записи'))+'</div>';
}
function discoveries(){
 return '<h1>Находки</h1><p class="intro">Что удалось узнать о семье и какие связи ещё предстоит проверить.</p>'+
 data.sections.map(sec=>'<section><div class="section-title"><h2>'+esc(sec.title)+'</h2></div><div class="group">'+sec.items.map(id=>{let f=data.finds[id];return row('find:'+id,botanical(f.c),f.title,f.sub)}).join('')+'</div></section>').join('');
}
function sources(ids=[]){
 return ids.length?'<h3>Источники</h3><div class="sources">'+ids.map(k=>link(data.refs[k][1],esc(data.refs[k][0]))).join('')+'</div>':''
}
const paras=t=>t.split('\n').map(s=>'<p>'+esc(s)+'</p>').join('');
const personList=ids=>'<div class="group">'+ids.map(s=>personRow(s)).join('')+'</div>';
function detail(act,key){
 let title='',body='',kind='',pre='',tail='';
 if(act==='access'){
  title='Открыть архив';
  body='<p>Вставьте личную ссылку целиком или ключ из файла доступа. Ключ остаётся в этом браузере.</p><form id="unlock"><label for="key">Личная ссылка или ключ</label><input id="key" type="password" maxlength="800" placeholder="Вставьте сюда" autocomplete="off" spellcheck="false" autocapitalize="off" required><label class="choice"><input id="save" type="checkbox" checked>Запомнить на этом устройстве</label><div id="error" role="alert"></div><button class="primary wide" type="submit">Открыть архив '+I('arrow',21)+'</button></form>';
 }else if(act==='install'){
  title='Установить «Корни»';
  const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  body=(installed?'<p class="success">Приложение уже открыто в отдельном окне.</p>':(installEvent?button('prompt',I('install')+'Установить на устройство','primary wide'):'')+
  '<h3>Android · Chrome</h3><p>Откройте меню ⋮ и выберите «Добавить на главный экран», затем «Установить». В некоторых версиях сразу доступно «Установить приложение».</p><h3>iPhone · Safari</h3><p>Нажмите «Поделиться» → «На экран Домой». Если появится переключатель «Открывать как веб‑приложение», включите его и нажмите «Добавить».</p>')+
  '<div class="tip">'+I('info')+'<p>Сохраните файл доступа. Если после установки видна обложка, вставьте в приложение личную ссылку или ключ.</p></div><p class="helper" id="offline">'+cacheStatus()+'</p>';
 }else if(act==='privacy'){
  title='Доступ к архиву';
  body='<p>На сайте размещена зашифрованная копия. Личная ссылка содержит ключ после знака #. При открытии приложение убирает его из адресной строки.</p><p>Каждый, у кого есть эта ссылка, сможет читать архив. Храните её отдельно от общедоступных материалов.</p><p>Если устройство общее, завершите просмотр кнопкой «Закрыть архив». Сохранённый ключ удалится из этого браузера.</p><p>Заметки шифруются и хранятся на устройстве. После очистки данных сайта они исчезнут. Приложение не отправляет их на сервер.</p>';
 }else if(act==='options'){
  title='Мой архив';body='<div class="group">'+row('install',dot('install'),'Установка',cacheStatus())+row('privacy',dot('lock'),'Доступ к архиву',sample()?'Открыт пример':stored?'Ключ сохранён в этом браузере':'Ключ действует в этой вкладке')+
  (sample()?row('access',dot('key'),'Открыть личный архив','Ввести ключ'):row('notes',dot('note'),'Мои заметки','Только на этом устройстве'))+
  row(sample()?'exit':'confirm',dot('close'),sample()?'Выйти из примера':'Закрыть архив','Вернуться к обложке')+'</div>';
 }else if(act==='confirm'){
  title='Закрыть архив?';body='<p>Ключ будет удалён из этого браузера. Для следующего входа понадобится личная ссылка. Ваши заметки сохранятся.</p>'+button('exit','Закрыть архив','primary wide');
 }else if(act==='search'){
  title='Поиск';body='<label class="searchbox">'+I('search')+'<input autocomplete="off" id="q" type="search" aria-label="Поиск по архиву" placeholder="Имя, место, год или событие"></label><div id="results">'+results('')+'</div>';
 }else if(act==='notes'){
  title='Мои заметки';body='<p>Заметки к людям и находкам. Только на этом устройстве.</p><div id="notes-list"></div>';
 }else if(act==='people'){
  title='Все люди';body=personList(Object.keys(data.people));
 }else if(act==='branch'){
  let b=data.branches[key];title=b[0];body=paras(b[2])+personList(b[3])+button('goto:'+b[4],I('tree')+'Показать в древе','primary wide');
 }else if(act==='person'){
  let p=person(key);pre=avatar(key,'large');title=p.name;
  body='<div class="subtitle">'+esc(p.role)+(p.dates?' · '+esc(p.dates):'')+'</div>'+paras(p.about)+
  (key==='p06'?button('story',I('book')+'Читать историю','primary'):'')+
  '<h3>Семейные связи</h3><div class="group">'+Object.entries(p.rels).map(([k,r])=>personRow(k,r)).join('')+'</div>'+sources(p.refs)+(sample()?'':noteArea());
 }else if(act==='story'){
  title=data.story.title;body='<div class="subtitle">'+esc(data.story.when)+'</div>'+paras(data.story.intro)+'<div class="timeline">'+data.story.items.map(([when,what,txt,src])=>'<div><small>'+esc(when)+'</small><strong>'+esc(what)+'</strong><p>'+esc(txt)+'</p>'+(src?link(data.refs[src][1],esc(data.refs[src][0]),'inline-link'):'')+'</div>').join('')+'</div><h3>Материалы</h3><div class="group">'+data.media.map((p,i)=>row('media:'+i,dot(p.type),p.title,p.label)).join('')+'</div>';
 }else if(act==='references'){
  title='Указатель источников';body='<p>Источники для древа и проверки версий. Часть архивных порталов может запросить авторизацию или проверку.</p><div class="sources">'+Object.values(data.refs).map(([n,url])=>link(url,esc(n))).join('')+'</div>';
 }else if(act==='find'){
  const f=data.finds[key];title=f.title;pre='<span class="eyebrow">'+esc(f.tag)+'</span>';body=paras(f.text)+(f.next?'<div class="tip">'+I('search')+'<p>'+esc(f.next)+'</p></div>':'')+(f.request?button('request:'+key,I('doc',20)+'Текст запроса','primary'):'')+sources(f.refs)+(sample()?'':noteArea());
 }else if(act==='request'){
  title='Черновик запроса';body='<p>Перед отправкой проверьте адресата и подпись. Черновик хранится в архиве.</p><textarea id="draft" rows="11" aria-label="Текст запроса">'+esc(data.finds[key].request)+'</textarea>'+button('copy',I('copy',21)+'Скопировать','primary wide');
 }else if(act==='media'){
  let a=data.media[key],len=data.media.length; title=a.title;
  if(sample()){body=paras(a.note)}
  else{kind='viewer';body='<div class="photo-frame"><img src="'+a.src+'" alt="'+esc(a.title)+'" id="photo"></div><div class="bar">'+icon('prev','back','Предыдущий материал')+'<span>'+(Number(key)+1)+' / '+len+'</span>'+icon('next','right','Следующий материал')+'<span class="spacer"></span>'+icon('minus','minus','Уменьшить')+icon('plus','plus','Увеличить')+'<a class="icon" aria-label="Скачать оригинал" title="Скачать оригинал" href="'+a.src+'" download="'+esc(a.file)+'">'+I('download')+'</a></div>'+(a.type==='doc'?button('locate',I('search',19)+'Показать нужную строку','locate'):'')+paras(a.note)+sources([a.ref]);}
 }
 return {title,body,pre,tail,kind}
}
function results(query){
 const norm=s=>s.toLocaleLowerCase('ru').replaceAll('ё','е'), terms=norm(query).trim().split(/\s+/).filter(Boolean);
 const yes=(...a)=>terms.every(t=>norm(a.join(' ')).includes(t));
 const people=Object.entries(data.people).filter(([id,p])=>yes(p.name,p.role,p.about,p.dates)).map(([id])=>personRow(id));
 const research=Object.entries(data.finds).filter(([id,p])=>yes(p.title,p.text,p.sub)).map(([id,p])=>row('find:'+id,botanical(p.c),p.title,p.sub));
 const photos=data.media.map((p,i)=>yes(p.title,p.note,p.label)?row('media:'+i,dot(p.type),p.title,p.label):'').filter(Boolean);
 const story=yes(data.story.title,JSON.stringify(data.story.items))?[row('story',dot('book'),data.story.title,data.story.when)]:[];
 return [['Люди',people],['Материалы',[...story,...photos]],['Находки',research]].map(([h,x])=>x.length?'<h3>'+h+'</h3><div class="group">'+x.join('')+'</div>':'').join('')||'<p class="helper">Совпадений нет. Попробуйте часть фамилии или год.</p>';
}
function show(path,replace=false){
 if(!modal.open){returnTo=document.activeElement;stack=[];history.pushState({sheet:true},'',location.pathname)}
 if(!replace&&stack.length)stack.at(-1).scroll=modal.scrollTop;
 if(replace)stack.pop();
 stack.push({path,scroll:0});paint();
}
function paint(){
 const state=stack.at(-1);let [act,key]=state.path.split(':');
 let d=detail(act,key);modal.className=d.kind;
 sheet.innerHTML='<div class="grip"></div><div class="sheetbar">'+(stack.length>1?icon('back','back','Назад'):'')+'<span class="spacer"></span>'+icon('close','close','Закрыть')+'</div><div class="inside">'+d.pre+'<h2 id="modalHeading">'+esc(d.title)+'</h2>'+d.body+'</div>';
 if(!modal.open)modal.showModal();
 document.body.classList.add('modal-open');
 const focus=$('#q')||$('#key')||$('#sheet [data-act="close"]');focus.focus({preventScroll:true});modal.scrollTop=state.scroll;
 if(act==='notes')renderNotes();
 if($('#notebox'))readNote(state.path);
 if(act==='media'){viewerZoom=1;const im=$('#photo');if(im)im.addEventListener('dblclick',()=>zoom(viewerZoom>1?1-viewerZoom:1))}
}
function closeSheet(fromHistory=false){
 if(!modal.open)return;
 modal.close();stack=[];sheet.replaceChildren();document.body.classList.remove('modal-open');
 if(!fromHistory&&history.state?.sheet)history.back();
 if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
}
function back(){if(stack.length>1){stack.pop();paint()}else closeSheet()}
window.addEventListener('popstate',()=>{if(modal.open)closeSheet(true)});
modal.addEventListener('cancel',e=>{e.preventDefault();back()});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)closeSheet()}});
document.addEventListener('input',e=>{if(e.target.id==='q')$('#results').innerHTML=results(e.target.value)});
function go(t){
 closeSheet();tab=t;if(t==='archive')filter='all';draw();window.scrollTo(0,0);
}
function cacheStatus(){return offline?'Офлайн-копия готова':'Для первой загрузки нужен интернет'}
const dbName='korni-mobile-archive-v1';
function db(action,k,v){
 return new Promise((ok,fail)=>{
 const op=indexedDB.open(dbName,1);
 op.onupgradeneeded=()=>op.result.createObjectStore('records');
 op.onerror=()=>fail(op.error);op.onsuccess=()=>{
  const base=op.result;const tx=base.transaction('records',action==='get'?'readonly':'readwrite');const rec=tx.objectStore('records');
  const req=action==='put'?rec.put(v,k):rec[action](k);
  tx.oncomplete=()=>{base.close();ok(req.result)};tx.onabort=()=>{base.close();fail(tx.error)};
 }});
}
async function keyFrom(input){
 const v=input.trim().split('#k=').pop().trim();
 if(!/^[A-Za-z0-9_-]{43}$/.test(v))throw new Error('invalid');
 return crypto.subtle.importKey('raw',Uint8Array.from(atob(v.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0)),{name:'AES-GCM'},false,['decrypt','encrypt']);
}
const decode=async (k,b)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))));
async function openArchive(k,save,local=false){
 const r=await fetch('archive.bin');if(!r.ok)throw new TypeError('network');
 const family=await decode(k,new Uint8Array(await r.arrayBuffer()));
 if(!family.people||!family.refs)throw new Error('invalid');
 stored=local;
 if(!local){
  try{if(save)await db('put','access',k);else await db('delete','access');stored=save}
  catch{notify('Ключ действует только до закрытия вкладки')}
 }
 data=family;secret=k;mode='mother';go('home');
}
const noteArea=()=>'<h3>Моя заметка</h3><textarea aria-label="Моя заметка" id="notebox" rows="3" placeholder="Воспоминание, имя или дата…" maxlength="12000"></textarea><div class="notebar"><small id="noteinfo" aria-live="polite">Только на этом устройстве</small>'+button('save','Сохранить','primary')+'</div>';
async function noteValue(id){const b=await db('get','note-'+id);return b?await decode(secret,b):''}
async function readNote(id){const box=$('#notebox');try{let v=await noteValue(id);if(box&&!box.value)box.value=v}catch{if($('#noteinfo'))$('#noteinfo').textContent='Заметки недоступны'}}
async function writeNote(){
 let id=stack.at(-1).path,txt=$('#notebox').value.trim(),info=$('#noteinfo');
 try{
 if(txt){let iv=crypto.getRandomValues(new Uint8Array(12));let msg=await crypto.subtle.encrypt({name:'AES-GCM',iv},secret,new TextEncoder().encode(JSON.stringify(txt)));
 await db('put','note-'+id,new Uint8Array([...iv,...new Uint8Array(msg)]))}
 else await db('delete','note-'+id);
 info.textContent=txt?'Заметка сохранена':'Заметка удалена';
 }catch{info.textContent='Не удалось сохранить заметку'}
}
async function renderNotes(){
 const container=$('#notes-list');
 try{
 let notes=[];for(let [prefix,values] of [['person',data.people],['find',data.finds]]){
  for(let [k,item]of Object.entries(values)){
   let id=prefix+':'+k,txt=await noteValue(id);if(txt)notes.push(row(id,dot('note'),item.name||item.title,txt));
  }
 }
 container.innerHTML=notes.length?'<div class="group">'+notes.join('')+'</div>':'<p class="helper">Заметок пока нет. Их можно добавить в карточке человека или находки.</p>';
 }catch{container.textContent='Не удалось прочитать заметки'}
}
function example(){
 const ps={
 me:['Я','Моё поколение','p02 father'],p02:['Мама','Мама','p05 p04 me'],father:['Папа','Папа','p08 p09 me'],p04:['Дедушка','По маме','p02'],p05:['Бабушка','По маме','p06 p07 p02 sister'],p08:['Дедушка','По папе','father'],p09:['Бабушка','По папе','father'],p06:['Прадед','Прадедушка','p05 sister'],p07:['Прабабушка','Прабабушка','p05'],sister:['Сестра бабушки','Двоюродная бабушка','p05 p06']
 };
 const people={};
 for(let [k,[name,role,rel]] of Object.entries(ps)){
  people[k]={name,first:name,role,initials:name[0],about:'В личном архиве здесь собраны биография, заметки и родственные связи.',c:['p08','p09','father','me'].includes(k)?0:['p05','p06','p07','sister'].includes(k)?2:1,rels:Object.fromEntries(rel.split(' ').map(s=>[s,ps[s][1]]))};
 }
 data={example:true,place:'Пример древа',count:'10 человек · 3 ветви',people,
 branches:[['По отцу','Родители папы','Бабушка и дедушка по папе.',['father','p08','p09'],'father'],['По матери','Родители мамы','Бабушка и дедушка по маме.',['p02','p04','p05'],'mother'],['По бабушке','Её родители и сестра','Линия бабушки по маме.',['p05','sister','p06','p07'],'mother']],
 story:{title:'История прадеда',when:'Образец',lead:'В семейном архиве можно проследить жизнь человека по годам.',intro:'Каждое событие в личном архиве связано с воспоминанием или документом.',items:[['Детство','Родные места','Где жила семья и чем занималась.'],['Зрелые годы','Работа и дом','Что запомнили дети и внуки.']]},
 fatherNote:'В личном архиве здесь появятся подсказки для поиска.',
 media:[{title:'Портрет',type:'photo',label:'Пример',note:'В архиве можно рассмотреть фотографию и открыть её источник.'},{title:'Архивный лист',type:'doc',label:'Пример',note:'На подлинном листе можно увеличить отдельную строку и скачать копию документа.'}],
 finds:{one:{title:'Семейные рассказы',sub:'Воспоминания близких',tag:'Пример',text:'Здесь можно сверить воспоминания близких с архивными документами.',c:0},two:{title:'Совпадение фамилий',sub:'Как проверить родство',tag:'Пример',text:'Сопоставьте полное имя, населённый пункт и имена родителей. Совпадение одной фамилии ещё не доказывает родство.',c:1}},
 sections:[{title:'Пример исследования',items:['one','two']}]};go('home')
}
function step(n){
 if(!$('#photo'))return;
 const ix=Number(stack.at(-1).path.split(':')[1]);
 show('media:'+((ix+n+data.media.length)%data.media.length),true);
}
function zoom(by){
 const ph=$('#photo'),frame=$('.photo-frame');
 if(!ph||!frame)return;
 const x=(frame.scrollLeft+frame.clientWidth/2)/ph.clientWidth,y=(frame.scrollTop+frame.clientHeight/2)/ph.clientHeight;
 viewerZoom=Math.max(1,Math.min(5,viewerZoom+by));
 ph.style.width=viewerZoom*100+'%';ph.style.height=viewerZoom*100+'%';
 frame.scrollLeft=x*ph.clientWidth-frame.clientWidth/2;frame.scrollTop=y*ph.clientHeight-frame.clientHeight/2;
}
async function run(path){
 const [act,k]=path.split(':');
 switch(act){
 case 'go': if(!data){show('privacy');return}go(k);break;
 case 'side':mode=k;draw();break;
 case 'filter':filter=k;draw();break;
 case 'goto':mode=k;go('tree');break;
 case 'exit':
   if(!sample()){try{await db('delete','access')}catch{if(stored){notify('Не удалось удалить ключ. Очистите данные сайта в браузере.');return}}}
   secret=null;data=null;stored=false;mode='mother';go('home');break;
 case 'example':example();break;
 case 'prompt':
   if(installEvent){const event=installEvent;installEvent=null;await event.prompt();await event.userChoice;closeSheet()}break;
 case 'locate':{
   const i=Number(stack.at(-1).path.split(':')[1]);
   const ph=$('#photo'),fr=$('.photo-frame');
   zoom((fr.clientWidth<540?3:2)-viewerZoom);
   const ratio=Math.min(ph.clientWidth/ph.naturalWidth,ph.clientHeight/ph.naturalHeight);
   fr.scrollLeft=(ph.clientWidth-ph.naturalWidth*ratio)/2+ph.naturalWidth*ratio*(i===2 ? .37 : .23)-fr.clientWidth/2;
   fr.scrollTop=(ph.clientHeight-ph.naturalHeight*ratio)/2+ph.naturalHeight*ratio*(i===2 ? .557 : .311)-fr.clientHeight/2;
   break;
 }
 case 'prev':step(-1);break;
 case 'next':step(1);break;
 case 'plus':zoom(1);break;
 case 'minus':zoom(-1);break;
 case 'back':back();break;
 case 'close':closeSheet();break;
 case 'save':await writeNote();break;
 case 'copy':{const text=$('#draft');try{await navigator.clipboard.writeText(text.value);$('[data-act="copy"]').textContent='Скопировано'}catch{text.select();text.focus()}break}
 default:show(path);
 }
}
document.addEventListener('keydown',e=>{if($('#photo')&&['ArrowLeft','ArrowRight'].includes(e.key)&&viewerZoom===1)step(e.key==='ArrowLeft'?-1:1)});
document.addEventListener('click',e=>{const target=e.target.closest('[data-act]');if(target)run(target.dataset.act)});
let swipe=null;
sheet.addEventListener('touchstart',e=>{const p=e.touches[0];swipe=e.touches.length===1?[p.clientX,p.clientY,!!e.target.closest('.grip,.sheetbar'),!!e.target.closest('.photo-frame')]:null},{passive:true});
sheet.addEventListener('touchend',e=>{if(!swipe)return;const p=e.changedTouches[0];let dx=p.clientX-swipe[0],dy=p.clientY-swipe[1];if(swipe[2]&&dy>78&&Math.abs(dx)<55)closeSheet();else if(swipe[3]&&viewerZoom===1&&Math.abs(dx)>64&&Math.abs(dy)<56)step(dx>0?-1:1);swipe=null},{passive:true});
sheet.addEventListener('submit',async e=>{
 e.preventDefault();const submit=$('#unlock button'),err=$('#error');
 submit.disabled=true;err.textContent='';
 try{const save=$('#save').checked;await openArchive(await keyFrom($('#key').value),save)}
 catch(x){err.textContent=x instanceof TypeError?'Проверьте соединение и попробуйте ещё раз.':'Ключ не подошёл. Скопируйте личную ссылку полностью.';submit.disabled=false}
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;if(stack.at(-1)?.path==='install')paint()});
window.addEventListener('appinstalled',()=>{installEvent=null;notify('Приложение установлено')});
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offline=true;const el=$('#offline');if(el)el.textContent=cacheStatus()}).catch(()=>{offline=false});
}
(async()=>{
 try{
 if(rawKey){const k=await keyFrom(rawKey);await openArchive(k,true);rawKey=null;return}
 const k=await db('get','access');if(k){await openArchive(k,true,true);return}
 }catch(e){if(rawKey||e.name==='OperationError')notify('Не удалось открыть архив. Проверьте личную ссылку.');else if(e instanceof TypeError)notify('Для загрузки архива нужен интернет')}
 rawKey=null;draw();
})();