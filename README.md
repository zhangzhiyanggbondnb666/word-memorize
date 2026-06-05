# 背单词微信小程序

一个基于艾宾浩斯记忆曲线的背单词应用，支持雅思和GRE词库。

## 功能特性

- 📚 **双词库支持**：雅思词汇、GRE词汇
- 🧠 **艾宾浩斯记忆曲线**：科学安排复习时间（1-2-4-7-15-30天间隔）
- ✍️ **拼写验证**：学习后需要手动拼写单词加深记忆
- 📊 **学习统计**：每日学习进度、连续学习天数
- 🎯 **目标管理**：可设置每日学习词数

## 项目结构

```
word-memorize/
├── app.js                 # 应用入口
├── app.json               # 应用配置
├── app.wxss               # 全局样式
├── pages/
│   ├── index/             # 首页（词库选择）
│   ├── learn/             # 学习新单词
│   ├── review/            # 复习单词
│   └── settings/          # 设置页面
├── utils/
│   ├── storage.js         # 本地存储管理
│   ├── ebbinghaus.js      # 艾宾浩斯算法
│   └── wordbank.js        # 词库管理
└── data/
    ├── ielts.json         # 雅思词库
    └── gre.json           # GRE词库
```

## 使用方法

### 1. 导入项目

1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开微信开发者工具，选择"导入项目"
3. 选择 `word-memorize` 文件夹
4. 使用测试号或自己的AppID

### 2. 完整词库下载

当前项目包含示例词库（各15个单词）。如需完整词库，请从以下开源项目下载：

#### 雅思词库
- GitHub: [kajweb/dict](https://github.com/kajweb/dict)
- 或: [mahavivo/english-wordlists](https://github.com/mahavivo/english-wordlists)

下载后，将JSON格式数据整理为以下结构，替换 `data/ielts.json`：

```json
[
  {
    "word": "abandon",
    "phonetic": "/əˈbændən/",
    "pos": "v.",
    "meaning": "放弃；抛弃",
    "example": "He abandoned his plan to travel abroad.",
    "example_cn": "他放弃了出国旅行的计划。"
  }
]
```

#### GRE词库
- GitHub: [sahildua2305/gre-vocab-dataset](https://github.com/sahildua2305/gre-vocab-dataset)
- 或: [rspivak/gre-words](https://github.com/rspivak/gre-words)

下载后同样整理为上述JSON格式，替换 `data/gre.json`。

## 学习流程

1. **选择词库**：在首页选择雅思或GRE词库
2. **学习新词**：
   - 看到英文单词，选择"记得/模糊/不记得"
   - 查看词性、释义、例句
   - 手动拼写单词一次
3. **复习旧词**：
   - 根据艾宾浩斯曲线自动安排复习
   - 复习流程与学习相同
4. **查看统计**：在设置页面查看学习进度

## 艾宾浩斯记忆曲线

系统会根据你的选择自动安排复习时间：

| 复习次数 | 间隔天数 |
|---------|---------|
| 第1次   | 1天后   |
| 第2次   | 2天后   |
| 第3次   | 4天后   |
| 第4次   | 7天后   |
| 第5次   | 15天后  |
| 第6次   | 30天后  |

当一个单词复习6次后，会被标记为"已掌握"。

## 开发说明

- 本项目使用微信小程序原生开发
- 数据存储使用微信本地存储（wx.setStorageSync）
- 无需后端服务器，所有数据保存在本地

## 许可证

MIT License
