# Motion Radar · 动效素材库

[素材库](https://kanice888-max.github.io/motion-radar/) · [灵感库](https://kanice888-max.github.io/motion-radar/?mode=ideas)

素材库提供截图、原作演示、可用的源码链接和五维分析。点击筛选，组合风格、材质、动效、交互、技术与场景。带有预览标识的卡片可在桌面悬停播放，手机可在详情播放。方向键翻页，Esc 关闭，按 / 搜索。收藏按稳定 ID 存在当前浏览器。

灵感库独立请求抽象字段，支持按日期筛选并下载当前结果的 JSON。两种视图都是公开的。视图分离帮助创作者专注于规律，不能代替访问控制。私档、凭据、未经允许的素材和内部记录不得写入公开数据。

## 每日数据

网站通过 Supabase 公开只读接口读取 `cards` 表。更新数据后刷新网站即可，无需重新部署 GitHub Pages。旧版的 `cards.json` 和 `motion.js` 不参与线上渲染。页面不含数据库写入端。

| 字段 | 写法 |
| --- | --- |
| id、date | 北京日期 YYYY-MM-DD，同日追加两位编号 01–05 构成唯一 id，重试保留编号 |
| category | 创意交互、视觉特效、微动效、动态排版、新技术之一 |
| title、source_url | 素材名和可验证的原作 HTTPS 链接 |
| image_url | 静态封面 HTTPS 地址，或下述以 .json 结尾的公开素材清单地址。无授权封面时，在原有约束允许下留空 |
| phenomenon | 四行纯文本，分别以“视觉特征：”“运动规律：”“交互逻辑：”“技术线索：”开头。无依据的可选行省略。兼容历史单段现象 |
| question、contexts | 抽象问题标题与创意延伸。和 phenomenon 一样，不得含原作标识、来源、网址或还原步骤 |

### 公开素材清单

每张卡可单独托管一份 JSON。需支持跨域匿名 GET，使用 HTTPS 且路径以 .json 结尾。id 必须和行记录相同。素材链接用完整 URL，image_url 指向真实静态图，video_url 可用 WebM、MP4 或 GIF。未知项省略。旧截图地址照常读取。请先确认媒体允许公开展示。

```json
{
  "id": "2026-01-01-01",
  "source": "示例来源",
  "author": "作者名",
  "published": "2025-12-01",
  "demo_url": "https://example.org/demo",
  "code_url": "https://example.org/code",
  "image_url": "https://example.org/poster.webp",
  "video_url": "https://example.org/clip.webm",
  "tags": {
    "style": ["极简"], "material": ["金属"], "motion": ["惯性"],
    "input": ["拖拽"], "tech": ["WebGL"], "use": ["滑杆"]
  }
}
```

## 检查与维护

- `node check.mjs` 校验编辑精选的两份文件和本地素材引用。
- `node check.mjs rows.json manifest1.json manifest2.json` 校验准备写入的候选行数组及对应清单。仅传有清单的文件。不会写入数据库，也不会代替人工检查原作和公开范围。
- 预览时在根目录运行 `python -m http.server 8080 --bind 127.0.0.1`，打开 [本地网站](http://127.0.0.1:8080/)。直接打开 HTML 文件不能读取数据。
- 编辑精选使用单独的 [ideas.json](./ideas.json) 与 [sources.json](./sources.json)，不占每日名额。封面来自 [three.js 官方示例](https://github.com/mrdoob/three.js/tree/dev/examples/screenshots)（[许可声明](./media/three-license.txt)）及 [Motion Daily](https://kanice888-max.github.io/motion-daily/) 的真实组件演示。每项原作、作者与源码见素材详情。
