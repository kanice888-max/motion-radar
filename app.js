import {ideaMode,kinds,groups,axes,materialAxes,daily,expandMaterials} from './feed.js?v=4';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icons={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
  search:'<circle cx="10.7" cy="10.7" r="7.7"/><path d="m16.6 16.6 4.6 4.6"/>',
  moon:'<path d="M20.8 14.3A9 9 0 0 1 9.7 3.2a9 9 0 1 0 11.1 11.1Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 14h.5m4 0h.5m4 0h.5M7 17h.5m4 0h.5"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  bookmark:'<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 16.5 5.5 21Z"/>',
  external:'<path d="M6 18 18 6M6 6h12v12"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
  github:'<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.1.78-.25.78-.56v-2.18c-3.22.7-3.9-1.36-3.9-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.06-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.97.11-.75.4-1.26.74-1.55-2.57-.29-5.27-1.28-5.27-5.7 0-1.26.45-2.29 1.19-3.1-.12-.3-.52-1.48.12-3.06 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.18-1.18 3.18-1.18.64 1.58.24 2.76.12 3.06a4.45 4.45 0 0 1 1.19 3.1c0 4.43-2.7 5.4-5.28 5.69.42.36.79 1.07.79 2.15v3.2c0 .31.21.67.79.56A11.5 11.5 0 0 0 12 .8Z"/>'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
const label=(el,str)=>{el.title=str;el.setAttribute('aria-label',str)};
$$('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);if(el.ariaLabel)el.title=el.ariaLabel});
const read=(key,init)=>{try{return JSON.parse(localStorage.getItem('mr.'+key))??init}catch{return init}};
const store=(key,value)=>{try{localStorage.setItem('mr.'+key,JSON.stringify(value))}catch{$('#result').textContent='浏览器禁止存储，更改只在本次访问生效'}};
const saved=new Set(read('saved',[])), gallery=$('#gallery'), picker=$('select'), query=$('input'), dialog=$('dialog');
let items=[],category='全部',list=read('list',false),visible=[],selected,active='all';
function el(tag,cls='',text=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
function theme(dark){
  document.documentElement.classList.toggle('dark',dark);
  $('#theme').innerHTML=icon(dark?'sun':'moon');label($('#theme'),dark?'切换浅色模式':'切换深色模式');
}
theme(read('dark',false));
$('#theme').onclick=()=>{const dark=!document.documentElement.classList.contains('dark');theme(dark);store('dark',dark)};
const picked=new Set();
const available=new Map();
const noMotion=matchMedia('(prefers-reduced-motion: reduce)');
const titleOf=c=>c.abstract||c.title;
const allTags=c=>Object.values(c.tags||{}).flat();
const prefix=ideaMode?'灵感':'素材';
const filters=$('#filters');
const notice=$('#notice');
const lines='<path d="M3 7h9m5 0h4M3 17h4m5 0h9"/><circle cx="14.5" cy="7" r="2.5"/><circle cx="9.5" cy="17" r="2.5"/>';
icons.filter=lines;icons.download='<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>';
document.body.classList.toggle('ideas',ideaMode);
$('#refine').hidden=ideaMode;
$('#download').hidden=!ideaMode;
$('#download').innerHTML=icon('download');
label($('#download'),'导出当前灵感 JSON');
$('#download').onclick=()=>{
  const a=el('a');a.download='motion-radar-'+(picker.value||'ideas')+'.json';
  if(!ideaMode)return;
  const data=visible.map(c=>({id:c.id,date:c.date,category:c.category,title:c.title,
    ...Object.fromEntries(Object.keys(axes).filter(k=>c[k]).map(k=>[k,c[k]]))}));
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
if(ideaMode){query.placeholder='搜索灵感';query.setAttribute('aria-label','搜索灵感');document.title='Motion Radar · 动效灵感库'}
function warn(message){$('#warning span').textContent=message;$('#warning').hidden=false}
function meta(e,c){
  e.style.setProperty('--dot',kinds[c.category]);
  e.replaceChildren(el('b','',c.category));
  if(c.source)e.append(el('span','by',c.source));
  e.append(el('time','',c.date));
}
function state(button,c){
  const yes=saved.has(c.id);button.setAttribute('aria-pressed',yes);
  label(button,(yes?'取消收藏':'收藏')+' · '+c.title);
}
function toggle(c){
  if(saved.has(c.id))saved.delete(c.id);else saved.add(c.id);
  store('saved',[...saved]);
  if(dialog.open)state($('#save'),c);
  if(active==='saved'&&!dialog.open)render();
  else $$('.bookmark').forEach((b,i)=>{if(visible[i]===c)state(b,c)});
}

function poster(c,large=false){
  const art=el('span','art');
  const fallback=el('span','missing',c.source||c.category);
  fallback.append(el('small','',c.source_url?'请打开原作查看':'暂无预览'));
  art.append(fallback);
  if(c.image_url){
    const img=new Image();img.alt=c.title+' 演示截图';img.loading=large?'eager':'lazy';
    img.referrerPolicy='no-referrer';img.onload=()=>fallback.hidden=true;
    img.onerror=()=>{img.remove();fallback.hidden=false};
    img.src=c.image_url;art.append(img);
  }
  return art;
}
function cover(c,btn){
  const art=poster(c);
  if(c.video_url){
    const badge=el('span','clip','▶  预览');art.append(badge);
    let movie;
    function end(){if(movie){movie.pause();movie.remove();movie=null}badge.hidden=false}
    function start(){
      if(movie||noMotion.matches||dialog.open)return;
      const gif=/\.gif($|[?#])/i.test(c.video_url);
      movie=el(gif?'img':'video','hover');
      movie.onerror=end;
      if(!gif){movie.loop=true;movie.muted=true;movie.playsInline=true}
      movie.src=c.video_url;art.append(movie);badge.hidden=true;
      if(!gif){const v=movie;v.play().catch(()=>{if(movie===v)end()})}
    }
    btn.onpointerenter=e=>{if(e.pointerType==='mouse')start()};btn.onpointerleave=end;
    btn.onfocus=()=>{if(btn.matches(':focus-visible'))start()};btn.onblur=end;
  }
  return art;
}
function card(c,replace){
  const box=el('div','card'),btn=el('button','open'),cap=el('span','caption'),info=el('span','meta');
  cap.append(el('span','title',c.title));meta(info,c);
  const b=el('button','icon bookmark');b.innerHTML=icon('bookmark');state(b,c);b.onclick=()=>toggle(c);
  if(ideaMode){
    btn.append(info,cap,el('span','abstract',c.value||c.principle));
    const next=c.value?c.principle:c.extension;
    if(next)btn.append(el('span','prompt',next));
  }else{
    btn.append(cover(c,btn),cap,info);
  }
  btn.onclick=()=>detail(c);
  box.append(btn,b);
  if(replace)replace.replaceWith(box);else gallery.append(box);
}
function pick(v){
  if(picked.has(v))picked.delete(v);else picked.add(v);
  render();
}
function facetMenu(){
  if(ideaMode)return;
  available.clear();
  const panel=$('#facets');panel.replaceChildren();
  for(const [key,name] of Object.entries(groups)){
    const values=new Set(items.flatMap(c=>c.tags[key]));
    if(!values.size)continue;
    const row=el('div','facet-row');row.append(el('strong','',name));
    for(const tag of values){
      const v=key+'|'+tag, b=el('button','tag',tag);
      b.onclick=()=>pick(v);available.set(v,b);row.append(b);
    }
    panel.append(row);
  }
  if(!available.size)panel.append(el('span','','当前没有可用标签'));
}
$('#refine').onclick=()=>{
  const p=$('#facets');p.hidden=!p.hidden;$('#refine').setAttribute('aria-expanded',!p.hidden);
};
function syncFacets(){
  $('#refine').innerHTML=icon('filter')+'筛选'+(picked.size?' · '+picked.size:'');
  const chips=$('#chips');chips.replaceChildren();chips.hidden=!picked.size;
  for(const [v,b] of available)b.setAttribute('aria-pressed',picked.has(v));
  for(const v of picked){
    const b=el('button','tag',v.split('|')[1]+' ×');b.onclick=()=>pick(v);chips.append(b);
  }
  if(picked.size){const reset=el('button','reset','清空标签');reset.onclick=()=>{picked.clear();render()};chips.append(reset)}
}
function render(){
  gallery.replaceChildren();syncFacets();
  const terms=query.value.trim().toLowerCase().split(/\s+/);
  visible=items.filter(c=>{
    if(active==='saved'&&!saved.has(c.id)||picker.value&&picker.value!==c.date||category!=='全部'&&category!==c.category)return false;
    for(const v of picked){const [k,t]=v.split('|');if(!c.tags?.[k]?.includes(t))return false}
    const content=[c.title,c.abstract,c.category,c.source,c.author,...Object.keys(axes).map(k=>c[k]),
      ...Object.values(c.analysis||{}),...allTags(c)].join(' ').toLowerCase();
    return terms.every(word=>content.includes(word));
  });
  $$('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category));
  $('.dates span').textContent=picker.value||'全部日期';
  $('#empty').hidden=!!visible.length||!$('#loading').hidden;
  const emptySaved=active==='saved'&&!saved.size;
  $('#empty h2').textContent=emptySaved?'点击书签，收藏喜欢的'+prefix:'没有找到匹配的'+prefix;
  $('#empty button').textContent=emptySaved?'浏览全部'+prefix:'清除筛选';
  $('#result').textContent='共 '+visible.length+' 张'+prefix+'卡';
  $('#count').textContent=visible.length;
  $('#download').disabled=!visible.length;
  let prevDate;
  const totals=new Map();
  for(const c of visible){const d=c.date;totals.set(d,(totals.get(d)||0)+1)}
  for(const c of visible){
    const d=c.date;
    if(active==='archive'&&prevDate!==d){
      const row=el('h2','group',d);row.append(el('small','',totals.get(d)+' 张'));gallery.append(row);
    }
    card(c);prevDate=d;
  }
}
function switchView(v){
  list=v;store('list',v);gallery.classList.toggle('list',v);
  $('#list').setAttribute('aria-pressed',v);$('#grid').setAttribute('aria-pressed',!v);
}
switchView(list);$('#list').onclick=()=>switchView(true);$('#grid').onclick=()=>switchView(false);
for(const name of ['全部',...Object.keys(kinds)]){
  const b=el('button','',name);b.onclick=()=>{category=name;render()};filters.append(b);
}
function route(){
  if(dialog.open)dialog.close();
  active=['saved','archive'].includes(location.hash.slice(1))?location.hash.slice(1):'all';
  $$('nav a').forEach(a=>{
    const current=active==='all'?a.id===(ideaMode?'ideas':'materials'):a.hash==='#'+active;
    if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  $('h1').textContent={all:'动效'+prefix+'库',saved:'我的收藏',archive:'时间归档'}[active];
  category='全部';picked.clear();query.value='';picker.value='';render();
}
window.onhashchange=route;
$('#empty button').onclick=()=>{location.hash='all';route()};
picker.onchange=render;query.oninput=render;
function external(container,title,url){
  if(!url)return;
  const a=el('a','source-link',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.insertAdjacentHTML('beforeend',icon('external'));container.append(a);
}
function related(c){
  const div=$('.related');div.replaceChildren();
  const tags=allTags(c);
  const matches=items.filter(x=>x!==c).map(x=>({x,score:2*Number(x.category===c.category)+allTags(x).filter(k=>tags.includes(k)).length})).filter(m=>m.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
  if(!matches.length)return;
  div.append(el('h3','','相似素材'));
  for(const {x} of matches){
    const b=el('button','suggest',x.title);b.prepend(poster(x));b.onclick=()=>detail(x);div.append(b);
  }
}
function mediaDetail(c){
  const frame=$('#demo');frame.replaceChildren();
  const gif=/\.gif($|[?#])/i.test(c.video_url);
  if(c.video_url&&!gif){
    const v=el('video');v.controls=true;v.playsInline=true;v.muted=true;v.loop=true;v.preload='metadata';
    if(c.image_url)v.poster=c.image_url;
    v.onerror=()=>frame.replaceChildren(poster(c,true));v.src=c.video_url;frame.append(v);
    if(!noMotion.matches)v.play().catch(()=>{});
  }else{
    frame.append(poster(c,true));
    if(gif){
      const button=el('button','gif','播放 GIF');let play=false;
      button.onclick=()=>{play=!play;button.textContent=play?'停止 GIF':'播放 GIF';frame.replaceChildren(poster(play?{...c,image_url:c.video_url}:c,true),button)};
      frame.append(button);
    }
  }
  $('.credits').textContent=[c.author||'作者未标注',c.source,c.published?'发布于 '+c.published:'原作日期未标注'].filter(Boolean).join(' · ');
  const links=$('.links');links.replaceChildren();
  external(links,c.demo_url?'体验 Demo':'打开原作',c.demo_url||c.source_url);
  if(c.demo_url&&c.demo_url!==c.source_url)external(links,'原始页面',c.source_url);
  external(links,'源码',c.code_url);
  $('.tags').replaceChildren();
  for(const t of [...new Set(allTags(c))])$('.tags').append(el('span','tag',t));
  related(c);
}
function detailBody(c){
  const body=$('.body');
  body.replaceChildren();
  const sections=(labels,data)=>{
    for(const [key,label] of Object.entries(labels)){
      if(data[key])body.append(el('h3','',label),el('p','',data[key]));
    }
  };
  if(ideaMode)return sections(axes,c);
  mediaDetail(c);
  sections(materialAxes,c.analysis);
  if(!Object.keys(c.analysis).length)sections({principle:'核心规律'},c);
  sections({value:'设计价值',tradeoff:'设计权衡'},c);
  body.append(el('p','question',c.abstract));
}
function detail(c){
  selected=c;notice.textContent='';
  meta($('article .meta'),c);$('#card-title').textContent=c.title;
  detailBody(c);
  $('#save').innerHTML=icon('bookmark');state($('#save'),c);
  $('#prev').disabled=visible.indexOf(c)<=0;$('#next').disabled=visible.indexOf(c)<0||visible.at(-1)===c;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;$('article').scrollTop=0;$('.stage').scrollTop=0;
}
$('#prev').onclick=()=>detail(visible[visible.indexOf(selected)-1]);
$('#next').onclick=()=>detail(visible[visible.indexOf(selected)+1]);
$('#save').onclick=()=>toggle(selected);
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{$('#demo').replaceChildren();if(active==='saved')render()};
label($('#copy'),'复制抽象灵感');
$('#copy').onclick=async()=>{
  const c=selected;
  const data=[titleOf(c),...Object.entries(axes).filter(([k])=>c[k]).map(([k,h])=>h+' · '+c[k])];
  try{await navigator.clipboard.writeText(data.join('\n'));notice.textContent='已复制灵感'}
  catch{notice.textContent='请手动选择文字复制'}
};
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(dialog.open&&e.target.tagName!=='VIDEO'){
    if(e.key==='ArrowLeft')$('#prev').click();
    if(e.key==='ArrowRight')$('#next').click();
  }else if(!dialog.open&&e.key==='/'&&document.activeElement!==query){e.preventDefault();query.focus()}
});
$('#warning button').onclick=()=>location.reload();
function refresh(){
  const date=picker.value;
  picker.replaceChildren(new Option('全部日期',''));
  const dates=new Set(items.map(c=>c.date));
  for(const d of dates)picker.add(new Option(d,d));
  if(dates.has(date))picker.value=date;
  $('#loading').hidden=true;facetMenu();render();
}
route();
async function start(){
  if(location.protocol==='file:'){warn('请通过网站或本地 HTTP 服务打开此页面。');refresh();return}
  const rows=await daily(warn).catch(()=>{warn('每日卡片暂时无法读取。');return []});
  items=rows;
  function display(){
    refresh();
    if(ideaMode)return;
    let timer;
    expandMaterials(rows,c=>{
      if(dialog.open&&selected===c)detailBody(c);
      const old=gallery.querySelectorAll('.card')[visible.indexOf(c)];
      if(old&&!old.contains(document.activeElement))card(c,old);
      clearTimeout(timer);
      timer=setTimeout(()=>{
        facetMenu();syncFacets();
        if(query.value||picked.size)render();
      },150);
    },warn);
  }
  if(dialog.open)dialog.addEventListener('close',display,{once:true});else display();
}
start();
