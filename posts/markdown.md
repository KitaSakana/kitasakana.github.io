# 从零写一个轻量级 Markdown 解析器
2026-12-16 1 前端开发 JavaScript Markdown
给博客做文章渲染时，我试着把标题、段落和代码块拆开处理。只用一个状态变量，就能让代码里的井号保持原样。

先看一个容易出错的输入。在一篇介绍 Shell 的文章里，代码块里有一行 `# 重启服务`。如果先在整篇文章里查找以井号开头的行，就会把这条注释渲染成标题。

## 先决定哪些字符有意义

我们只处理二级标题、单行段落和围栏代码块。逐行读取时，用 `inCode` 记录当前位置。进入围栏之后，除结束围栏外的所有行都按原文保留，连空行也一样。

下面用三个波浪号当围栏，方便把样例直接放进文章。

```js
function parse(source) {
  const blocks = []
  let inCode = false
  let buffer = []
  for (const line of source.split(/\r?\n/)) {
    if (line.trim() === '~~~') {
      if (inCode) {
        blocks.push(['pre', buffer.join('\n')])
        buffer = []
      }
      inCode = !inCode
    } else if (inCode) {
      buffer.push(line)
    } else if (line.startsWith('## ')) {
      blocks.push(['h2', line.slice(3)])
    } else if (line.trim()) {
      blocks.push(['p', line])
    }
  }
  if (inCode) blocks.push(['pre', buffer.join('\n')])
  return blocks
}
```

## 把解析和渲染分开

每个块只有标签名和文字两项。标签名由上面的固定分支产生，用户输入只交给 `textContent`，这样文章里举例用的 HTML 标签也能原样显示。

```js
function render(source, target) {
  const nodes = parse(source).map(([tag, text]) => {
    const el = document.createElement(tag)
    el.textContent = text
    return el
  })
  target.replaceChildren(...nodes)
}
```

## 给边界条件留一个测试

```js
const result = parse('## 示例\n~~~\n## 注释\n~~~')
console.assert(result.length === 2)
console.assert(result[1][0] === 'pre')
console.assert(result[1][1] === '## 注释')
```

试着删掉最后一道围栏再跑一次。循环结束时的补偿逻辑会收下剩余代码，写到一半的文章也能正常预览。要继续支持嵌套列表、转义和引用，就值得引入完整的 Markdown 解析库了。
