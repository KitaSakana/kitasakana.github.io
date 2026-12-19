# Yui’s Space

KitaSakana 的像素风技术博客。文章保存在 [posts](posts/) 里，插画、样式和浏览器脚本在 [dist](dist/) 里。由 GitHub Pages 托管，部署成功后的默认地址为 [kitasakana.github.io](https://kitasakana.github.io/)。

## 换头像

打开 [插画目录](https://github.com/KitaSakana/kitasakana.github.io/tree/main/dist/art)，选择 **Add file → Upload files**，上传一张命名为 `avatar.png` 的正方形 PNG，提交到 `main`。等待 Pages 重新发布，首页、关于和友链会一起更新。左上角的小猫是独立的站点标志。

## 在 GitHub 上写一篇文章

1. 打开 [posts 目录](https://github.com/KitaSakana/kitasakana.github.io/tree/main/posts)，点 **Add file → Create new file**，文件名例如 `first-note.md`。文件名只用小写英文字母、数字和连字符，发布后尽量不要改名，以免旧链接失效。
2. 按下面的格式填写。前三行依次写标题、文章信息和一句话摘要。第二行用空格分隔日期、封面编号（1 到 7）、一个分类和至少一个标签。正文写在摘要下方，支持二级标题、段落、行内代码和围栏代码块。
3. 点 **Commit changes** 提交到 `main`。如果使用分支，合并到 `main` 后才会发布。在 [Actions](https://github.com/KitaSakana/kitasakana.github.io/actions/workflows/pages.yml) 查看 **Publish blog** 的结果。

````md
# 写下第一个像素
2026-12-20 3 创作笔记 CSS 像素画
用四行 CSS 放大像素画，保留清晰的边缘。

## 让边缘保持清晰

给像素画加上 `pixelated`，再按整数倍放大。

```css
.sprite {
  width: 128px;
  image-rendering: pixelated;
}
```
````

改文章时直接编辑对应的 Markdown 文件。想撤下文章就从 `posts/` 移除该文件并提交。文章索引 `dist/content.js` 由 [build.mjs](build.mjs) 在发布时重新生成，手改会被覆盖。仓库和提交历史公开，草稿、密码、访问令牌和私人材料都应保存在仓库之外。未来日期的文章也会立即显示。

## 审核互换友链

读者在友链页填写信息，跳转到 GitHub 后自行提交公开的 [Issue](https://github.com/KitaSakana/kitasakana.github.io/issues)。请保持仓库的 **Settings → General → Features → Issues** 开启。

审核站点内容、HTTPS 地址和回链后，编辑 [dist/friends.js](dist/friends.js) 顶部的 `approved` 数组，在方括号内加入一项。头像可省略。

```js
{ name: '站名', url: 'https://example.org/', description: '一句话介绍', avatar: 'https://example.org/avatar.png' },
```

提交后检查友链页，再关闭相应的 Issue。未通过审核的申请不会自动展示。撤下失效友链时，删除对应数组项并提交。

## 部署和恢复

- 首次启用时，在公开仓库 `KitaSakana/kitasakana.github.io` 的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。确认 [发布工作流](.github/workflows/pages.yml) 在仓库根目录下的 `.github/workflows/` 中。
- 每次向 `main` 推送都会用 Node.js 24 构建文章、尝试刷新 GitHub 公开数据快照、检查脚本，最后只发布 `dist/`。快照更新失败时仍可发布文章。要重试，可在 **Actions → Publish blog → Run workflow** 选择 `main` 手动运行。
- 若构建失败，在 **Actions** 打开红色步骤，检查文件名、前三行和代码围栏是否成对。修正后再提交。已发布内容有误时，可从文件的 **History** 找回上个版本，恢复内容并重新提交。
- 定期使用仓库的 **Code → Download ZIP**，在另一个位置保存一份完整源文件。ZIP 只包含当前版本。需要保存全部历史时，另做 Git 镜像备份。迁移到其他静态主机时，解压源码，在项目根目录运行 `node build.mjs`，将 `dist/` 的内容作为网站根目录，并更新友链申请仓库和站点地址。

## 费用和长期访问

[GitHub Free 支持公开仓库使用 Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)，使用默认的 `github.io` 地址无需购买域名。按 [Pages 官方限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)，发布内容上限为 1 GB，每月带宽软限制为 100 GB，单次部署超过 10 分钟会超时。

本站不依赖定时任务或持续运行的个人电脑。GitHub 的[公开仓库闲置 60 天规则](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)涉及定时工作流，本站仅使用推送和手动触发。请保留账号、公开仓库和 Pages 设置。平台政策、账号状态和服务可用性可能变化，免费托管不承诺永久在线。
