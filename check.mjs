import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const cards=JSON.parse(readFileSync(new URL('./cards.json',import.meta.url),'utf8'));
assert(Array.isArray(cards),'cards.json 需要数组');
const ids=new Set(), days=new Map();
const keys=['id','date','category','art','title','phenomenon','question','contexts'];
for(const [i,c] of cards.entries()){
  const at='第 '+(i+1)+' 项';
  assert.deepEqual(Object.keys(c).sort(),[...keys].sort(),at+' 仅限公开字段');
  for(const key of keys){
    assert(typeof c[key]==='string'&&c[key].trim(),at+' 缺少 '+key);
    assert(!/https?:|www\.|[a-z]:[\\/]|<[^>]+>|每日发现|历史记录|github\.com|[\r\n]/i.test(c[key]),at+' 请检查是否包含来源、路径或非公开内容');
  }
  assert(/^\d{4}-\d{2}-\d{2}$/.test(c.date)&&new Date(c.date).toISOString().slice(0,10)===c.date,at+' 日期无效');
  assert(c.id.startsWith(c.date+'-')&&/^\d{4}-\d{2}-\d{2}-\d{2}$/.test(c.id)&&!ids.has(c.id),at+' 需要唯一且与日期一致的编号');
  assert(['创意交互','视觉特效','微动效','动态排版','新技术'].includes(c.category),at+' 未知分类');
  assert(['metal','echo','knob','wave','fan','bloom'].includes(c.art),at+' 未知配图');
  ids.add(c.id);days.set(c.date,(days.get(c.date)??0)+1);
  assert(days.get(c.date)<=5,at+' 当日超出 5 张');
}
console.log('已校验 '+cards.length+' 张公开卡片');
