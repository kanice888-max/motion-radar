'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icons={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
  search:'<circle cx="10.7" cy="10.7" r="7.7"/><path d="m16.6 16.6 4.6 4.6"/>',
  moon:'<path d="M20.8 14.3A9 9 0 0 1 9.7 3.2a9 9 0 1 0 11.1 11.1Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 14h.5m4 0h.5m4 0h.5M7 17h.5m4 0h.5"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  pause:'<path stroke-width="3.4" d="M8 5v14M16 5v14"/>',
  play:'<path fill="currentColor" d="m6 4 13 8-13 8Z"/>',
  bookmark:'<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 16.5 5.5 21Z"/>',
  external:'<path d="M6 18 18 6M6 6h12v12"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
  replay:'<path d="M3 4v6h6M3.5 10a8.5 8.5 0 1 1 .5 6"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/>',
  github:'<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.1.78-.25.78-.56v-2.18c-3.22.7-3.9-1.36-3.9-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.06-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.97.11-.75.4-1.26.74-1.55-2.57-.29-5.27-1.28-5.27-5.7 0-1.26.45-2.29 1.19-3.1-.12-.3-.52-1.48.12-3.06 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.18-1.18 3.18-1.18.64 1.58.24 2.76.12 3.06a4.45 4.45 0 0 1 1.19 3.1c0 4.43-2.7 5.4-5.28 5.69.42.36.79 1.07.79 2.15v3.2c0 .31.21.67.79.56A11.5 11.5 0 0 0 12 .8Z"/>'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
const label=(el,str)=>{el.title=str;el.setAttribute('aria-label',str)};
$$('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon);if(el.ariaLabel)el.title=el.ariaLabel});
const colors={'创意交互':'#ff5930','视觉特效':'#8867ed','微动效':'#16ae81','动态排版':'#3479ee','新技术':'#e2a100'};
const special='创刊特辑';
const studies=[
 ['metal','液态金属扭结','视觉特效','镜面上的亮带沿曲面滑过，前后穿插的边界随反射逐渐清晰。','当外轮廓变化很小时，能否仅用高光的流向表现空间里的扭转？','标记的状态变化，或载入时短暂出现的空间线索。'],
 ['echo','字形回声','动态排版','重复的字行沿同一条波形起伏，压缩与展开交替出现。','同一段文字可以留下几层回声，仍让人一眼认出最重要的那一行？','音乐节标题的律动，或滚动目录里当前章节的强调。'],
 ['knob','旋钮的阻尼感','微动效','指针追赶输入位置，细密刻度让微小角度差变得容易察觉。','怎样让快速调整和最后一点微调拥有不同的手感，同时保持读数清楚？','声音强弱调节，或画面明暗的精细控制。'],
 ['wave','相位与波面','创意交互','相邻曲线之间只有一点时间差，密集排列后却像一整片起伏的织物。','如果一个动作要传到远处，沿途的延迟怎样表达距离？','横跨多个区域的焦点转移，或拖动时表达范围变化。'],
 ['fan','折叠的节奏','视觉特效','薄片绕中心依次展开。边缘之间的留白有时像一条线，有时像一扇窗。','能否只改变间隙的疏密，让静止的中心产生呼吸感？','演出海报的留白处理，或等待状态中的周期变化。'],
 ['bloom','光谱交汇','新技术','多层颜色靠近时叠出亮部，分离后重新露出各自的色相。','如果两股信号同时到达，怎样让相遇的位置自己发光，又保留各自的来向？','两段声音的混合预览，或多方输入的汇合提示。']
].map(([art,title,category,phenomenon,question,contexts])=>({art,id:'studio-'+art,title,category,phenomenon,question,contexts,date:special}));
const read=(key,init)=>{try{return JSON.parse(localStorage.getItem('mr.'+key))??init}catch{return init}};
const store=(key,value)=>{try{localStorage.setItem('mr.'+key,JSON.stringify(value))}catch{$('#result').textContent='浏览器禁止存储，更改只在本次访问生效'}};
const saved=new Set(read('saved',[])), gallery=$('#gallery'), picker=$('select'), query=$('input'), dialog=$('dialog');
let items=studies,category='全部',list=read('list',false),visible=[],selected,active='all';
function el(tag,cls='',text=''){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
function theme(dark){
  document.documentElement.classList.toggle('dark',dark);
  $('#theme').innerHTML=icon(dark?'sun':'moon');label($('#theme'),dark?'切换浅色模式':'切换深色模式');
}
theme(read('dark',false));
$('#theme').onclick=()=>{const dark=!document.documentElement.classList.contains('dark');theme(dark);store('dark',dark)};
function playLabel(){$('#play').innerHTML=icon(Studio.paused?'play':'pause');label($('#play'),Studio.paused?'播放动效':'暂停动效')}
playLabel();$('#play').onclick=()=>{Studio.toggle();playLabel()};
const meta=(e,c)=>{
  e.style.setProperty('--dot',colors[c.category]);
  e.replaceChildren(el('b','',c.category),el('time','',c.date));
};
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
function card(c){
  const box=el('div','card'),btn=el('button','open'),art=el('span','art'),cap=el('span','caption'),info=el('span','meta');
  const expand=el('span','expand');expand.innerHTML=icon('external');art.append(expand);
  cap.append(el('span','title',c.title));meta(info,c);
  const b=el('button','icon bookmark');b.innerHTML=icon('bookmark');state(b,c);
  b.onclick=()=>toggle(c);
  btn.append(art,cap,info);btn.onclick=()=>detail(c);
  box.append(btn,b);gallery.append(box);Studio.attach(art,c.art);
}
function render(){
  Studio.clear();gallery.replaceChildren();
  const q=query.value.trim().toLowerCase();
  visible=items.filter(c=>(active!=='saved'||saved.has(c.id))&&(!picker.value||picker.value===c.date)&&(category==='全部'||category===c.category)&&[c.title,c.category,c.phenomenon,c.question,c.contexts].join(' ').toLowerCase().includes(q));
  $$('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category));
  $('.dates span').textContent=picker.value||'全部日期';
  $('#empty').hidden=!!visible.length;
  $('#empty h2').textContent=active==='saved'&&!saved.size?'点击卡片旁的书签，收藏喜欢的灵感':'没有找到匹配的灵感';
  $('#result').textContent='共 '+visible.length+' 张灵感卡';
  let prevDate;
  for(const c of visible){
    if(active==='archive'&&prevDate!==c.date){
      const title=el('h2','group',c.date);title.append(el('small','',visible.filter(x=>x.date===c.date).length+' 张'));gallery.append(title);prevDate=c.date;
    }
    card(c);
  }
}
function switchView(v){list=v;store('list',v);gallery.classList.toggle('list',v);$('#list').setAttribute('aria-pressed',v);$('#grid').setAttribute('aria-pressed',!v);if(visible.length)render()}
switchView(list);$('#list').onclick=()=>switchView(true);$('#grid').onclick=()=>switchView(false);
for(const name of ['全部',...Object.keys(colors)]){
  const b=el('button','',name);b.onclick=()=>{category=name;render()};$('#filters').append(b);
}
function route(){
  if(dialog.open)dialog.close();
  active=['saved','archive'].includes(location.hash.slice(1))?location.hash.slice(1):'all';
  $$('nav a').forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('h1').textContent={all:'动效灵感库',saved:'我的收藏',archive:'时间归档'}[active];
  category='全部';query.value='';picker.value='';render();
}
window.onhashchange=route;
$$('header a[href^="#"]').forEach(a=>a.onclick=()=>{if(a.hash==='#'+active)route()});
$('#empty button').onclick=()=>{location.hash='all';route()};
picker.onchange=render;query.oninput=render;
const sections=['现象','探索问题','可能的情境'];
function detail(c){
  selected=c;Studio.clear(true);$('#notice').textContent='';
  meta($('article .meta'),c);$('#card-title').textContent=c.title;
  $('.body').replaceChildren();
  [c.phenomenon,c.question,c.contexts].forEach((p,i)=>$('.body').append(el('h3','',sections[i]),el('p','',p)));
  $('#save').innerHTML=icon('bookmark');state($('#save'),c);
  $('#prev').disabled=visible[0]===c;$('#next').disabled=visible.at(-1)===c;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;Studio.attach($('#demo'),c.art,true);
}
$('#prev').onclick=()=>detail(visible[visible.indexOf(selected)-1]);
$('#next').onclick=()=>detail(visible[visible.indexOf(selected)+1]);
$('#save').onclick=()=>toggle(selected);
$('#replay').onclick=$('#demo').onclick=Studio.restart;
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{Studio.clear(true);if(active==='saved')render()};
$('#copy').onclick=async()=>{
  const c=selected;
  try{await navigator.clipboard.writeText([c.title,c.phenomenon,c.question,c.contexts].join('\n'));$('#notice').textContent='已复制'}
  catch{$('#notice').textContent='请手动选择文字复制'}
};
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(dialog.open){
    if(e.key==='ArrowLeft')$('#prev').click();
    if(e.key==='ArrowRight')$('#next').click();
  }else if(e.key==='/'&&document.activeElement!==query){e.preventDefault();query.focus()}
});
$('#warning button').onclick=()=>location.reload();
function options(){
  picker.replaceChildren(new Option('全部日期',''));
  for(const d of new Set(items.map(c=>c.date)))picker.add(new Option(d,d));
}
options();route();
const SUPABASE_URL='https://muwxnfuaqhkthjtotaqf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_c-ZFqS2Ax_fgwKpCXCsLiA_mlIKpQL9';
if(location.protocol!=='file:')fetch(SUPABASE_URL+'/rest/v1/cards?select=id,date,category,art,title,phenomenon,question,contexts&order=date.desc,id.asc',{headers:{apikey:SUPABASE_PUBLISHABLE_KEY}}).then(r=>{
  if(!r.ok)throw Error();return r.json();
}).then(data=>{
  if(!Array.isArray(data))throw Error();
  if(!data.length)return;
  const valid=data.filter(c=>c&&Object.hasOwn(colors,c.category)&&Studio.keys.includes(c.art)&&/^\d{4}-\d\d-\d\d$/.test(c.date)&&['title','id','phenomenon','question','contexts'].every(k=>typeof c[k]==='string'&&c[k].trim()));
  $('#warning').hidden=valid.length===data.length;
  items=[...valid.sort((a,b)=>b.date.localeCompare(a.date)),...studies];
  const date=picker.value;options();picker.value=date;
  if(dialog.open)dialog.addEventListener('close',render,{once:true});else render();
}).catch(()=>{$('#warning').hidden=false});
