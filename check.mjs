import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {parseIdea} from './idea.mjs';
const read=file=>JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const text=x=>typeof x==='string'&&x.trim().length>0;
const categories=['创意交互','视觉特效','微动效','动态排版','新技术'];
const keys=(x,allowed)=>assert(Object.keys(x).every(k=>allowed.includes(k)),'存在未声明字段');
function link(v){
  const u=new URL(v);
  assert(u.protocol==='https:'&&!u.username&&!u.password&&!/[?&](token|access_token|api_key|signature)=/i.test(v),'需要公开 HTTPS 地址');
}
function source(s){
  keys(s,['id','author','published','source','demo_url','code_url','image_url','video_url','tags','analysis']);
  if(s.analysis!==undefined){
    keys(s.analysis,['visual','motion','interaction','tech']);
    assert(text(s.analysis.visual)&&Object.values(s.analysis).every(text),'素材分析须有画面观察，缺少依据的条目请省略');
  }
  assert(text(s.id)&&text(s.source),'素材缺少编号或来源');
  for(const k of ['demo_url','code_url','video_url','image_url'])if(s[k])link(s[k]);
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
    assert(categories.includes(c.category)&&text(c.title)&&(c.image_url==null||typeof c.image_url==='string'));
    assert(parseIdea(c,{allowLegacy:false}),c.id+' 缺少设计价值、核心规律或开放命题，或含不允许的内容');
    link(c.source_url);
    if(c.image_url){link(c.image_url);if(/\.json($|[?#])/i.test(c.image_url))posters.add(c.id)}
  }
  for(const f of manifestFiles){
    const m=read(f);source(m);assert(posters.delete(m.id),'素材清单与卡片未对应');
  }
  assert(!posters.size,'缺少对应素材清单');
  console.log('通过检查的候选卡片',ids.size);
}else{
  console.log('用法  node check.mjs rows.json [manifest1.json ...]')
}
