# 给博客加一个不会闪白的夜间模式
2026-10-24 5 前端开发 CSS JavaScript
把主题选择提前到第一次绘制之前，同时处理系统偏好、手动切换和浏览器存储不可用的情况。

打开深色页面时，最刺眼的一瞬间常常发生在脚本还没加载完的时候。解决办法是把初始颜色的决定权交给一小段尽早运行的代码。

## 先准备两组颜色

```css
:root {
  color-scheme: light;
  --paper: #faf9ff;
  --ink: #25213b;
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --paper: #101022;
  --ink: #f6f3ff;
}
body { background: var(--paper); color: var(--ink); }
```

## 在样式表之前选好主题

把下面几行放入文档头部的普通脚本。它只读取一个键，在浏览器禁止访问本地存储时仍然可以根据系统颜色初始化。

```js
const dark = matchMedia('(prefers-color-scheme: dark)')
let mode = dark.matches ? 'dark' : 'light'
try {
  const saved = localStorage.getItem('theme')
  if (saved === 'light' || saved === 'dark') mode = saved
} catch {}
document.documentElement.dataset.theme = mode
```

## 手动切换优先

按钮可以先更新页面，再尝试保存选择。这样即使保存失败，当前页面的切换也会生效。

```js
function choose(mode) {
  document.documentElement.dataset.theme = mode
  try { localStorage.setItem('theme', mode) } catch {}
}
```

最后把网络速度调慢，分别用浅色和深色刷新。留意第一帧的底色，也看看表单控件和滚动条有没有一起变化。
