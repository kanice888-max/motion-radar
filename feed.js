import {parseIdea} from './idea.mjs';
const SUPABASE_URL='https://muwxnfuaqhkthjtotaqf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_c-ZFqS2Ax_fgwKpCXCsLiA_mlIKpQL9';

const ideaMode=new URLSearchParams(location.search).get('mode')==='ideas';
const kinds={'创意交互':'#ff5930','视觉特效':'#8867ed','微动效':'#16ae81','动态排版':'#3479ee','新技术':'#e2a100'};
const groups={style:'视觉风格',material:'材质表现',motion:'动效规律',input:'交互方式',tech:'技术方案',use:'应用场景'};
const axes={value:'设计价值',principle:'核心规律',interaction:'交互逻辑',variables:'可变因素',tradeoff:'设计权衡',extension:'创意延伸'};
const materialAxes={visual:'画面观察',motion:'动作过程',interaction:'操作与反馈',tech:'实现依据'};
const clean=x=>typeof x==='string'?x.trim():'';
function safeLink(value){
  if(typeof value!=='string'||!value)return '';
  try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}
  return '';
}
const validItem=c=>c&&clean(c.id)&&Object.hasOwn(kinds,c.category)&&/^\d{4}-\d{2}-\d{2}$/.test(c.date)&&clean(c.title)&&clean(c.principle);
const compare=(a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id);
function topicTags(tags){
  return Object.fromEntries(Object.keys(groups).map(k=>[k,[...new Set((Array.isArray(tags?.[k])?tags[k]:[]).map(clean).filter(Boolean))]]));
}
function withSource(idea,r){
  const source_url=safeLink(r.source_url),tags=topicTags(r.tags);
  const analysis={...idea.analysis};
  for(const key of Object.keys(materialAxes)){
    const text=clean(r.analysis?.[key]);
    if(text)analysis[key]=text;
  }
  return {...idea,abstract:idea.title,title:clean(r.title)||idea.title,
    analysis,
    source:clean(r.source)||(source_url?new URL(source_url).hostname.replace(/^www\./,''):''),
    author:clean(r.author),published:clean(r.published),source_url,
    code_url:safeLink(r.code_url),demo_url:safeLink(r.demo_url),
    image_url:safeLink(r.image_url),video_url:safeLink(r.video_url),tags};
}
function parseRow(r){
  if(!r||typeof r.date!=='string'||typeof r.id!=='string'||!r.id.startsWith(r.date+'-')||!/^\d{4}-\d{2}-\d{2}-\d{2}$/.test(r.id))return null;
  const prompt=parseIdea(r);
  if(!prompt)return null;
  const {question,...content}=prompt;
  const c={id:r.id,date:r.date,category:r.category,title:question,...content};
  if(!validItem(c))return null;
  if(ideaMode)return c;
  if(!c.value){
    const labels={'视觉特征':'visual','运动规律':'motion','交互逻辑':'interaction','技术线索':'tech'};
    c.analysis={};
    for(const line of r.phenomenon.split(/\r?\n/)){
      const match=line.trim().match(/^(视觉特征|运动规律|交互逻辑|技术线索)[：:](.+)$/);
      if(match)c.analysis[labels[match[1]]]=match[2].trim();
    }
  }
  const card=withSource(c,{title:r.title,source_url:r.source_url,image_url:r.image_url});
  if(/\.json($|[?#])/i.test(card.image_url)){
    card.manifest=card.image_url;
    card.image_url='';
  }
  return card;
}
// Legacy rows point straight at a poster. Rich entries point at a public JSON
// file with a matching id. Never send database headers to a media host.
async function expandMaterials(cards,changed,warn){
  if(ideaMode)return;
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
async function daily(warn){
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
export {ideaMode,kinds,groups,axes,materialAxes,daily,expandMaterials};
