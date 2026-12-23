'use strict';
const SUPABASE_URL='https://muwxnfuaqhkthjtotaqf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_c-ZFqS2Ax_fgwKpCXCsLiA_mlIKpQL9';

const ideaMode=new URLSearchParams(location.search).get('mode')==='ideas';
const kinds={'创意交互':'#ff5930','视觉特效':'#8867ed','微动效':'#16ae81','动态排版':'#3479ee','新技术':'#e2a100'};
const groups={style:'视觉风格',material:'材质表现',motion:'动效规律',input:'交互方式',tech:'技术方案',use:'应用场景'};
const axes={visual:'视觉特征',motion:'运动规律',interaction:'交互逻辑',tech:'技术线索',extension:'创意延伸'};
const clean=x=>typeof x==='string'?x.trim():'';
function safeLink(value,media=false){
  if(typeof value!=='string'||!value)return '';
  if(media&&/^media\/[\w.-]+\.(png|jpe?g|webp|webm|mp4|gif)$/i.test(value))return value;
  try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}
  return '';
}
const validItem=c=>c&&clean(c.id)&&Object.hasOwn(kinds,c.category)&&/^\d{4}-\d{2}-\d{2}$/.test(c.date)&&clean(c.title)&&clean(c.visual)&&clean(c.extension);
const compare=(a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id);
function topicTags(tags){
  return Object.fromEntries(Object.keys(groups).map(k=>[k,[...new Set((Array.isArray(tags?.[k])?tags[k]:[]).map(clean).filter(Boolean))]]));
}
function withSource(idea,r){
  const source_url=safeLink(r.source_url),tags=topicTags(r.tags);
  return {...idea,abstract:idea.title,title:clean(r.title)||idea.title,
    source:clean(r.source)||(source_url?new URL(source_url).hostname.replace(/^www\./,''):''),
    author:clean(r.author),published:clean(r.published),source_url,
    code_url:safeLink(r.code_url),demo_url:safeLink(r.demo_url),
    image_url:safeLink(r.image_url,true),video_url:safeLink(r.video_url,true),tags};
}
function parseRow(r){
  if(!r)return null;
  const part={};
  const raw=clean(r.phenomenon);
  for(const line of raw.split(/\r?\n/)){
    const match=line.match(/^(视觉特征|运动规律|交互逻辑|技术线索)[：:](.+)$/);
    if(match)part[match[1]]=match[2].trim();
  }
  const c={id:r.id,date:r.date,category:r.category,title:clean(r.question),
    visual:part['视觉特征']||raw,motion:part['运动规律']||'',interaction:part['交互逻辑']||'',
    tech:part['技术线索']||'',extension:clean(r.contexts)};
  if(!validItem(c))return null;
  if(ideaMode)return c;
  const card=withSource(c,{title:r.title,source_url:r.source_url,image_url:r.image_url});
  if(/\.json($|[?#])/i.test(card.image_url)){
    card.manifest=card.image_url;
    card.image_url='';
  }
  return card;
}
// Legacy rows point straight at a poster. Rich entries point at a public JSON
// file with a matching id. Never send database headers to a media host.
async function expandMaterials(cards,changed){
  const queue=cards.filter(c=>c.manifest);
  async function worker(){
    while(queue.length){
      const c=queue.shift();
      try{
        const response=await fetch(c.manifest,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});
        if(!response.ok)throw Error();
        const data=await response.json();
        if(data.id!==c.id)throw Error();
        const source=withSource({...c,title:c.abstract},{...data,title:c.title,source_url:c.source_url});
        Object.assign(c,source);
        changed(c);
      }catch{warn('部分素材信息暂时无法读取，仍可打开原作。')}
    }
  }
  await Promise.all(Array.from({length:Math.min(queue.length,5)},worker));
}
async function getJSON(path){
  const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error('读取精选失败');
  return r.json();
}
async function curated(){
  const ideas=await getJSON('./ideas.json');
  if(ideaMode)return ideas.filter(validItem);
  const sources=new Map((await getJSON('./sources.json')).map(c=>[c.id,c]));
  return ideas.filter(validItem).map(c=>withSource(c,sources.get(c.id)||{}));
}
async function daily(){
  const fields='id,date,category,phenomenon,question,contexts'+(ideaMode?'':',title,source_url,image_url');
  let offset=0;
  const all=[];
  while(true){
    const url=new URL('/rest/v1/cards',SUPABASE_URL);
    url.search=new URLSearchParams({select:fields,order:'date.desc,id.asc',offset,limit:250});
    const res=await fetch(url,{headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Prefer:'count=exact'},cache:'no-store',signal:AbortSignal.timeout(14000)});
    if(!res.ok)throw Error('读取每日卡片失败');
    const rows=await res.json();
    if(!Array.isArray(rows))throw Error('格式异常');
    all.push(...rows);offset+=rows.length;
    const count=res.headers.get('Content-Range')?.split('/')[1];
    if(!rows.length||(count&&count!=='*'?offset>=Number(count):rows.length<250))break;
  }
  const cards=all.map(parseRow).filter(Boolean);
  if(cards.length!==all.length)warn('部分每日卡片格式异常，已跳过。');
  return [...new Map(cards.map(c=>[c.id,c])).values()].sort(compare);
}
