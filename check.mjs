import {readFileSync, existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=file=>JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const text=x=>typeof x==='string'&&x.trim().length>0;
const categories=['创意交互','视觉特效','微动效','动态排版','新技术'];
const keys=(x,allowed)=>assert(Object.keys(x).every(k=>allowed.includes(k)),'存在未声明字段');
function abstract(...parts){
  for(const value of parts)if(value!=null){
    assert(text(value),'抽象字段为空');
    assert(!/https?:|www\.|github\.com|[a-z]:[\\/]|<[^>]+>|每日发现|历史记录|sb_secret_|Bearer /i.test(value),'灵感内容包含链接、路径或敏感字段');
  }
}
function link(v,local=false){
  if(local&&/^media\/[\w.-]+$/.test(v))return assert(existsSync(v),'找不到 '+v);
  const u=new URL(v);
  assert(u.protocol==='https:'&&!u.username&&!u.password&&!/[?&](token|access_token|api_key|signature)=/i.test(v),'需要公开 HTTPS 地址');
}
function source(s,local=false){
  keys(s,['id','author','published','source','demo_url','code_url','image_url','video_url','tags',...(local?['source_url','title']:[])]);
  assert(text(s.id)&&text(s.source),'素材缺少编号或来源');
  if(local){assert(text(s.title));link(s.source_url)}
  for(const k of ['demo_url','code_url','video_url','image_url'])if(s[k])link(s[k],local);
  if(s.published)assert(new Date(s.published).toISOString().slice(0,10)===s.published);
  keys(s.tags||{},['style','material','motion','input','tech','use']);
  for(const values of Object.values(s.tags||{}))assert(Array.isArray(values)&&values.every(t=>text(t)&&!t.includes('|')));
}
const [rowsFile,...manifestFiles]=process.argv.slice(2);
if(rowsFile){
  const rows=read(rowsFile),ids=new Set(),posters=new Set();
  assert(Array.isArray(rows));
  for(const c of rows){
    keys(c,['id','date','category','title','source_url','image_url','phenomenon','question','contexts']);
    assert(/^\d{4}-\d\d-\d\d$/.test(c.date)&&new Date(c.date).toISOString().slice(0,10)===c.date);
    assert(c.id.startsWith(c.date+'-')&&/-0[1-5]$/.test(c.id)&&c.id.length===13&&!ids.has(c.id),'编号越界或重复');
    ids.add(c.id);
    assert(categories.includes(c.category)&&text(c.title)&&text(c.phenomenon)&&text(c.question)&&text(c.contexts));
    abstract(c.phenomenon,c.question,c.contexts);link(c.source_url);
    if(c.image_url){link(c.image_url);if(/\.json($|[?#])/i.test(c.image_url))posters.add(c.id)}
  }
  for(const f of manifestFiles){
    const m=read(f);source(m);assert(posters.delete(m.id),'素材清单与卡片未对应');
  }
  assert(!posters.size,'缺少对应素材清单');
  console.log('通过检查的候选卡片',ids.size);
}else{
  const ideas=read('ideas.json'),sources=read('sources.json');
  const ids=new Set();
  for(const c of ideas){
    keys(c,['id','category','title','date','visual','motion','interaction','tech','extension']);
    assert(/^pick-[a-z-]+$/.test(c.id)&&!ids.has(c.id)&&categories.includes(c.category));
    assert(text(c.title)&&text(c.visual)&&text(c.extension));
    abstract(c.title,c.visual,c.motion,c.interaction,c.tech,c.extension);ids.add(c.id);
  }
  for(const s of sources){source(s,true);assert(ids.delete(s.id),'重复或无对应灵感的素材')}
  assert(!ids.size);console.log('通过检查的编辑精选',ideas.length);
}
