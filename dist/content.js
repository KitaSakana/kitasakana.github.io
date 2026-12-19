// 由 build.mjs 从 posts 生成
const posts = [
  {
    "slug": "markdown",
    "title": "从零写一个轻量级 Markdown 解析器",
    "date": "2026-12-16",
    "cover": "1",
    "category": "前端开发",
    "tags": [
      "JavaScript",
      "Markdown"
    ],
    "summary": "给博客做文章渲染时，我试着把标题、段落和代码块拆开处理。只用一个状态变量，就能让代码里的井号保持原样。",
    "minutes": 5,
    "body": "先看一个容易出错的输入。在一篇介绍 Shell 的文章里，代码块里有一行 `# 重启服务`。如果先在整篇文章里查找以井号开头的行，就会把这条注释渲染成标题。\n\n## 先决定哪些字符有意义\n\n我们只处理二级标题、单行段落和围栏代码块。逐行读取时，用 `inCode` 记录当前位置。进入围栏之后，除结束围栏外的所有行都按原文保留，连空行也一样。\n\n下面用三个波浪号当围栏，方便把样例直接放进文章。\n\n```js\nfunction parse(source) {\n  const blocks = []\n  let inCode = false\n  let buffer = []\n  for (const line of source.split(/\\r?\\n/)) {\n    if (line.trim() === '~~~') {\n      if (inCode) {\n        blocks.push(['pre', buffer.join('\\n')])\n        buffer = []\n      }\n      inCode = !inCode\n    } else if (inCode) {\n      buffer.push(line)\n    } else if (line.startsWith('## ')) {\n      blocks.push(['h2', line.slice(3)])\n    } else if (line.trim()) {\n      blocks.push(['p', line])\n    }\n  }\n  if (inCode) blocks.push(['pre', buffer.join('\\n')])\n  return blocks\n}\n```\n\n## 把解析和渲染分开\n\n每个块只有标签名和文字两项。标签名由上面的固定分支产生，用户输入只交给 `textContent`，这样文章里举例用的 HTML 标签也能原样显示。\n\n```js\nfunction render(source, target) {\n  const nodes = parse(source).map(([tag, text]) => {\n    const el = document.createElement(tag)\n    el.textContent = text\n    return el\n  })\n  target.replaceChildren(...nodes)\n}\n```\n\n## 给边界条件留一个测试\n\n```js\nconst result = parse('## 示例\\n~~~\\n## 注释\\n~~~')\nconsole.assert(result.length === 2)\nconsole.assert(result[1][0] === 'pre')\nconsole.assert(result[1][1] === '## 注释')\n```\n\n试着删掉最后一道围栏再跑一次。循环结束时的补偿逻辑会收下剩余代码，写到一半的文章也能正常预览。要继续支持嵌套列表、转义和引用，就值得引入完整的 Markdown 解析库了。"
  },
  {
    "slug": "cache",
    "title": "浏览器缓存里的 200 和 304",
    "date": "2026-12-09",
    "cover": "2",
    "category": "前端开发",
    "tags": [
      "HTTP",
      "性能优化"
    ],
    "summary": "为什么刷新两次，封面图只传输了一次？从一次图片请求出发，看看浏览器什么时候复用缓存，什么时候找服务器确认。",
    "minutes": 3,
    "body": "想象首页有一张 800 KB 的海边列车图。第一次请求成功后，浏览器拿到图片，同时也收到两条响应头。\n\n```http\nCache-Control: public, max-age=600\nETag: \"train-v1\"\n```\n\n## 十分钟内再次打开\n\n在缓存条目依然存在、请求条件匹配并且没有强制刷新的情况下，浏览器可以直接使用这份图片。网络面板里可能仍然显示 200，传输列却写着来自内存或磁盘缓存。所以只看状态码，无法判断图片是否又走了一遍网络。\n\n## 过期时问一句\n\n过了十分钟，旧图片还有用。浏览器可以发起一次带条件的请求，把之前记住的版本标识交给服务器。\n\n```http\nGET /train.png HTTP/1.1\nHost: example.com\nIf-None-Match: \"train-v1\"\n```\n\n文件没变，服务器可以返回 304，省去图片正文的传输。如果文件已经换了，服务器就返回 200、新图和新的版本标识。一次 304 仍然需要网络往返。\n\n## 给入口和资源不同的策略\n\n入口 HTML 可以使用 `no-cache`，允许存储但要求复用前验证。文件名带内容哈希的图片则可以设置较长的新鲜期。每次图片更新都生成新名字，入口也要同步指向它。\n\n验证时先打开网络面板，取消禁用缓存的选项。正常跳转回来观察一次，再刷新观察一次，对照请求头和传输大小，就能看清这两种路径。"
  },
  {
    "slug": "pixel-heart",
    "title": "用 CSS 画一颗会跳动的像素心",
    "date": "2026-11-27",
    "cover": "3",
    "category": "像素创作",
    "tags": [
      "CSS",
      "像素画"
    ],
    "summary": "一张 7 × 6 的点阵图、一组阴影和两帧动画，就能在网页上放一颗有节奏的小红心。",
    "minutes": 4,
    "body": "先在纸上画出轮廓。每一列对应横坐标，每一行对应纵坐标，左上角从零开始计数。\n\n```text\n.##.##.\n#######\n#######\n.#####.\n..###..\n...#...\n```\n\n## 把点阵投影到页面\n\n给一个空的 span 加上 `heart` 类。外层预留整颗心的宽高，伪元素充当一个透明像素。每个阴影都复制这一格的形状。\n\n```css\n.heart {\n  display: inline-block;\n  width: 7em;\n  height: 6em;\n  color: #ff779f;\n  font-size: 4px;\n}\n.heart::before {\n  content: \"\";\n  display: block;\n  width: 1em;\n  height: 1em;\n  box-shadow:\n    1em 0, 2em 0, 4em 0, 5em 0,\n    0 1em, 1em 1em, 2em 1em, 3em 1em, 4em 1em, 5em 1em, 6em 1em,\n    0 2em, 1em 2em, 2em 2em, 3em 2em, 4em 2em, 5em 2em, 6em 2em,\n    1em 3em, 2em 3em, 3em 3em, 4em 3em, 5em 3em,\n    2em 4em, 3em 4em, 4em 4em, 3em 5em;\n}\n```\n\n## 让节拍有一点停顿\n\n把动画加在外层，缩放原点自然落在整颗心的中心。使用阶跃函数跳过中间帧，再留出一段静止时间。\n\n```css\n@keyframes beat {\n  0%, 35%, 100% { transform: scale(1) }\n  15% { transform: scale(1.25) }\n}\n@media (prefers-reduced-motion: no-preference) {\n  .heart { animation: beat 1.2s steps(1) infinite }\n}\n```\n\n把字号从 4px 改成 8px，整颗心就会放大一倍。想做高光，可以在第二行的某一个阴影后面单独附上浅粉色。"
  },
  {
    "slug": "git-log",
    "title": "用 git log 找回一行代码的来历",
    "date": "2026-11-11",
    "cover": "4",
    "category": "开发工具",
    "tags": [
      "Git",
      "命令行"
    ],
    "summary": "准备清理旧逻辑时，先看它为什么被加进来。三个只读命令，顺着文件名和关键字找回当时的上下文。",
    "minutes": 2,
    "body": "假设搜索框里有一个 300 毫秒的延迟。改掉这个数字之前，我想知道它是为了减少请求，还是为了避开一次输入法事件。\n\n## 从文件历史开始\n\n```sh\ngit log --follow --oneline -- src/search.js\n```\n\n这里的双横线隔开参数和文件路径。`--follow` 会尝试沿着单个文件的重命名继续往前找。如果文件被拆成好几份，线索可能会断掉。\n\n## 换一个稳定的关键词\n\n```sh\ngit log -S 'debounce(' -p -- src\n```\n\n这会筛出补丁前后该字符串出现次数发生变化的提交。单纯把 300 改成 500，调用次数没有变化，这条查询就可能漏掉它。\n\n## 直接匹配改动的行\n\n```sh\ngit log -G 'debounce.*[0-9]+' -p -- src\n```\n\n当调用和数字在同一行时，这条命令可以把参数变更也找出来。得到提交后，我通常会同时读一下对应的测试改动。测试名称有时比提交标题更具体，尤其是涉及中文输入和连续删除时。\n\n这三个命令都只查看历史，不会动工作区里的文件。"
  },
  {
    "slug": "theme",
    "title": "给博客加一个不会闪白的夜间模式",
    "date": "2026-10-24",
    "cover": "5",
    "category": "前端开发",
    "tags": [
      "CSS",
      "JavaScript"
    ],
    "summary": "把主题选择提前到第一次绘制之前，同时处理系统偏好、手动切换和浏览器存储不可用的情况。",
    "minutes": 3,
    "body": "打开深色页面时，最刺眼的一瞬间常常发生在脚本还没加载完的时候。解决办法是把初始颜色的决定权交给一小段尽早运行的代码。\n\n## 先准备两组颜色\n\n```css\n:root {\n  color-scheme: light;\n  --paper: #faf9ff;\n  --ink: #25213b;\n}\n:root[data-theme=\"dark\"] {\n  color-scheme: dark;\n  --paper: #101022;\n  --ink: #f6f3ff;\n}\nbody { background: var(--paper); color: var(--ink); }\n```\n\n## 在样式表之前选好主题\n\n把下面几行放入文档头部的普通脚本。它只读取一个键，在浏览器禁止访问本地存储时仍然可以根据系统颜色初始化。\n\n```js\nconst dark = matchMedia('(prefers-color-scheme: dark)')\nlet mode = dark.matches ? 'dark' : 'light'\ntry {\n  const saved = localStorage.getItem('theme')\n  if (saved === 'light' || saved === 'dark') mode = saved\n} catch {}\ndocument.documentElement.dataset.theme = mode\n```\n\n## 手动切换优先\n\n按钮可以先更新页面，再尝试保存选择。这样即使保存失败，当前页面的切换也会生效。\n\n```js\nfunction choose(mode) {\n  document.documentElement.dataset.theme = mode\n  try { localStorage.setItem('theme', mode) } catch {}\n}\n```\n\n最后把网络速度调慢，分别用浅色和深色刷新。留意第一帧的底色，也看看表单控件和滚动条有没有一起变化。"
  },
  {
    "slug": "shuffle",
    "title": "宝箱里的随机数，怎样洗匀一副牌",
    "date": "2026-10-08",
    "cover": "6",
    "category": "编程笔记",
    "tags": [
      "JavaScript",
      "算法"
    ],
    "summary": "从三个道具的六种排列开始，拆开 Fisher–Yates 洗牌算法，看看每轮随机选择的范围为什么要缩小。",
    "minutes": 3,
    "body": "宝箱里放着钥匙、药水和地图。希望每次打开宝箱，都能以相同的概率看到这三个道具的任意一种排列。\n\n## 从最后一个格子开始\n\n先从三个道具里等概率选一个，交换到最后一格。接着只在前两格中选，把它交换到第二格。第一格自然就确定了。\n\n```js\nfunction shuffle(items, random = Math.random) {\n  const result = [...items]\n  for (let i = result.length - 1; i > 0; i--) {\n    const j = Math.floor(random() * (i + 1))\n    const temp = result[i]\n    result[i] = result[j]\n    result[j] = temp\n  }\n  return result\n}\n```\n\n## 为什么要加一\n\n随机数落在零到一之间，不包含一。乘以 `i + 1` 并向下取整，才有机会选到当前位置本身。如果每轮都强制和别人交换，原来的排列就不可能出现。\n\n在每次选择都独立均匀的前提下，指定一个最后位置的概率是三分之一，接着指定第二格的概率是二分之一。相乘得到六分之一，正好对应六种排列。\n\n## 让测试可以重复\n\n```js\nconst bag = ['钥匙', '药水', '地图']\nconsole.log(shuffle(bag, () => 0))\n// 药水、地图、钥匙\nconsole.log(shuffle(bag, () => 0.99))\n// 钥匙、药水、地图\n```\n\n注入固定的随机函数，可以稳定地测到两个边界。复制数组这一步也很有用，界面上原来的物品顺序不会被预览操作改掉。"
  }
];
