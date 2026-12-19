# 宝箱里的随机数，怎样洗匀一副牌
2026-10-08 6 编程笔记 JavaScript 算法
从三个道具的六种排列开始，拆开 Fisher–Yates 洗牌算法，看看每轮随机选择的范围为什么要缩小。

宝箱里放着钥匙、药水和地图。希望每次打开宝箱，都能以相同的概率看到这三个道具的任意一种排列。

## 从最后一个格子开始

先从三个道具里等概率选一个，交换到最后一格。接着只在前两格中选，把它交换到第二格。第一格自然就确定了。

```js
function shuffle(items, random = Math.random) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const temp = result[i]
    result[i] = result[j]
    result[j] = temp
  }
  return result
}
```

## 为什么要加一

随机数落在零到一之间，不包含一。乘以 `i + 1` 并向下取整，才有机会选到当前位置本身。如果每轮都强制和别人交换，原来的排列就不可能出现。

在每次选择都独立均匀的前提下，指定一个最后位置的概率是三分之一，接着指定第二格的概率是二分之一。相乘得到六分之一，正好对应六种排列。

## 让测试可以重复

```js
const bag = ['钥匙', '药水', '地图']
console.log(shuffle(bag, () => 0))
// 药水、地图、钥匙
console.log(shuffle(bag, () => 0.99))
// 钥匙、药水、地图
```

注入固定的随机函数，可以稳定地测到两个边界。复制数组这一步也很有用，界面上原来的物品顺序不会被预览操作改掉。
