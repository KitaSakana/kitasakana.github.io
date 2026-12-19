# 用 CSS 画一颗会跳动的像素心
2026-11-27 3 像素创作 CSS 像素画
一张 7 × 6 的点阵图、一组阴影和两帧动画，就能在网页上放一颗有节奏的小红心。

先在纸上画出轮廓。每一列对应横坐标，每一行对应纵坐标，左上角从零开始计数。

```text
.##.##.
#######
#######
.#####.
..###..
...#...
```

## 把点阵投影到页面

给一个空的 span 加上 `heart` 类。外层预留整颗心的宽高，伪元素充当一个透明像素。每个阴影都复制这一格的形状。

```css
.heart {
  display: inline-block;
  width: 7em;
  height: 6em;
  color: #ff779f;
  font-size: 4px;
}
.heart::before {
  content: "";
  display: block;
  width: 1em;
  height: 1em;
  box-shadow:
    1em 0, 2em 0, 4em 0, 5em 0,
    0 1em, 1em 1em, 2em 1em, 3em 1em, 4em 1em, 5em 1em, 6em 1em,
    0 2em, 1em 2em, 2em 2em, 3em 2em, 4em 2em, 5em 2em, 6em 2em,
    1em 3em, 2em 3em, 3em 3em, 4em 3em, 5em 3em,
    2em 4em, 3em 4em, 4em 4em, 3em 5em;
}
```

## 让节拍有一点停顿

把动画加在外层，缩放原点自然落在整颗心的中心。使用阶跃函数跳过中间帧，再留出一段静止时间。

```css
@keyframes beat {
  0%, 35%, 100% { transform: scale(1) }
  15% { transform: scale(1.25) }
}
@media (prefers-reduced-motion: no-preference) {
  .heart { animation: beat 1.2s steps(1) infinite }
}
```

把字号从 4px 改成 8px，整颗心就会放大一倍。想做高光，可以在第二行的某一个阴影后面单独附上浅粉色。
