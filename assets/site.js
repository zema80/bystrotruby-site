let $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],esc=s=>(''+s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let bag={},ix,offline=!!window.pack,base=document.body.dataset.base||'',idxLink=k=>offline?'#'+k:base+ix[k][1],single,shots=[],requestKey='';
try{bag=JSON.parse(localStorage.getItem('truby-rf-order-v3')||'{}')}catch{}
function stash(){try{localStorage.setItem('truby-rf-order-v3',JSON.stringify(bag))}catch{}$('#cnt').textContent=Object.keys(bag).length}
function norm(s){return s.toLowerCase().replaceAll('ё','е').replace(/([a-zа-я])(\d)/g,'$1 $2').replace(/[^a-zа-я0-9]+/g,' ').trim()}
function query(){
 let w=norm($('#query').value).split(/\s+/),best=[],n=norm($('#query').value)
 for(const [k,[t,_,s]] of Object.entries(ix)){
  if(!n&&!['s-p','dn50','rf-msrt','x1181','fast','cam','rf-bline','oil','brands'].includes(k))continue
  let a=norm(t+' '+s)
  if(w.every(x=>a.includes(x)))best.push([k,n?((norm(t)==n?500:0)+(a.startsWith(n)?90:0)+(a.includes(n)?50:0)+(norm(s)==n?200:0)-t.length/4):0])
 }
 $('#found').innerHTML=best.length?best.sort((a,b)=>b[1]-a[1]).slice(0,40).map(([k])=>'<a href="'+esc(idxLink(k))+'">'+esc(ix[k][0])+(ix[k][2]?'<small>'+esc(ix[k][2])+'</small>':'')+'</a>').join(''):'<p>Совпадений нет. Попробуйте указать артикул или диаметр.</p>'
}
function basket(){
 $('#bag').innerHTML=Object.entries(bag).map(([k,o])=>'<div><span>'+esc(o.t)+'</span><input '+(o.general?'style="visibility:hidden" disabled':'')+' aria-label="Количество" type="number" min="1" max="9999999" value="'+o.n+'" data-qty="'+k+'"><button data-del="'+k+'" aria-label="Удалить">×</button></div>').join('')||'<p>Добавьте товары из каталога или опишите задачу ниже.</p>'
 $('#result').textContent='';stash()
}
function message(){return 'Добрый день!\nПрошу рассчитать стоимость и указать срок поставки.\n\n'+Object.values(bag).map((o,i)=>(i+1)+'. '+o.t+(o.general?'':' — '+o.n+' шт.')).join('\n')+'\n\n'+$('#msg').value.trim()+'\n'+$('#reply').value.trim()}
async function getIndex(){
 if(ix)return;if(window.ix){ix=window.ix;return}
 if(!single)single=new Promise((ok,fail)=>{let a=document.createElement('script');a.src=base+'assets/search.js';a.onload=()=>{ix=window.ix;ok()};a.onerror=fail;document.head.appendChild(a)})
 await single
}
async function clicks(ev){
 let b=ev.target.closest('button,a');if(!b)return
 if(b.tagName=='A'&&b.getAttribute('href')?.startsWith('#')&&offline){
  let key=b.getAttribute('href').slice(1)
  if(!(key in pack)&&document.getElementById(key)){ev.preventDefault();document.getElementById(key).scrollIntoView();return}
  if(key in pack){ev.preventDefault();$('dialog[open]')?.close();$('nav').classList.remove('open');if(location.hash=='#'+key)render();else location.hash=key;return}
 }
 let {add,open,del}=b.dataset
 if(b.classList.contains('burger'))$('nav').classList.toggle('open')
 if(b.classList.contains('close'))b.closest('dialog').close()
 if(open=='finder'){await getIndex();$('#finder').showModal();$('#query').focus();query()}
 if(add){
  let k=add
  let nm=b.dataset.name||ix?.[k]?.[0]||document.querySelector('h1').textContent
  let art=b.dataset.sku||ix?.[k]?.[2]
  if(art&&!nm.includes(art))nm+=' (арт. '+art+')'
  if(bag[k]){if(!bag[k].general)bag[k].n++}else bag[k]={n:1,t:nm,general:+(b.dataset.kind??ix?.[k]?.[3])===0}
  open='basket'
 }
 if(del){delete bag[del];basket()}
 if(open=='basket'){basket();$('#basket').showModal()}
 if(b.id=='copy'){try{await navigator.clipboard.writeText(message());$('#result').textContent='Текст заявки скопирован.'}catch{let t=document.createElement('textarea');t.value=message();$('#result').replaceChildren(t);t.select()}}
 if(b.id=='save'){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',message()],{type:'text/plain;charset=utf-8'}));a.download='Заявка-ПО-Алмаш.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)}
 if(b.id=='mail'){let link='mailto:po-almash@mail.ru?subject='+encodeURIComponent('Расчёт стоимости трубопровода и БРС')+'&body='+encodeURIComponent(message());if(link.length>2000){$('#result').textContent='Заявка длинная. Скачайте TXT и приложите его к письму на po-almash@mail.ru.'}else location.href=link}
}
document.addEventListener('click',clicks)
document.addEventListener('input',ev=>{let k=ev.target.dataset.qty;if(k&&bag[k]){bag[k].n=Math.min(9999999,Math.max(1,parseInt(ev.target.value)||1));stash()}})
$('#query').oninput=query;stash()
function init(){
 for(let form of all('.listing')){
  let f=form.querySelector('input'),more=form.querySelector('.moreRows');if(!f)continue
  let lim=12,rs=[...form.querySelectorAll('.lr')],texts=rs.map(r=>norm(r.textContent))
  function upd(){let n=0,w=norm(f.value).split(/\s+/);rs.forEach((r,i)=>r.hidden=!w.every(a=>texts[i].includes(a))||++n>lim);more.hidden=n<=lim;form.querySelector('.local span').textContent=n+' поз.'}
  f.oninput=()=>{lim=12;upd()};more.onclick=()=>{lim+=40;upd()};upd()
 }
 for(let el of all('.calc')){
  function calc(){let [l,s]=[...el.querySelectorAll('input')].map(i=>+i.value),n=Math.ceil(l/s-1e-10);el.querySelector('output').textContent=l>0&&s>0&&Number.isFinite(n)&&n>=1?'Труб — '+n+' шт. · Стыков — '+(n-1)+(n*s-l>.001?' · Остаток '+(n*s-l).toLocaleString('ru')+' м':''):'Введите длину больше нуля'}
  el.oninput=calc;calc()
 }
}
async function render(){
 let k=location.hash.slice(1)||'home';if(!pack[k]){if(document.getElementById(k)){document.getElementById(k).scrollIntoView();return}k='home'}
 requestKey=k;let [block,no]=pack[k]
 try{
 let raw=Uint8Array.from(atob(chunks[block]),c=>c.charCodeAt(0)),a=JSON.parse(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).text())[no]
 if(requestKey!==k)return
 let shaped=a.replace(/(src|poster)="~([^"]+)"/g,(m,att,fn)=>{if(!media[fn])return '';return att+'="'+media[fn]+'"'})
 $('main').innerHTML=shaped;document.title=ix[k][0]+' | БыстроТрубы';window.scrollTo({top:0,behavior:'instant'});init()
 }catch(err){console.error(err);$('main').innerHTML='<p>Откройте скачанный файл в современной версии Chrome, Edge или Firefox. В архиве доступна версия без распаковки страниц в браузере.</p>'}
}
if(offline){ix=window.ix;window.addEventListener('hashchange',render);render()}else init()
