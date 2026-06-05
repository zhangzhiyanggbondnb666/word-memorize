const app = getApp();

Page({
  onLoad(options) {
    // 分包内 require GRE 数据，存入全局 globalData 供主包 wordbank 使用
    try {
      const greData = require('../../gre.json');
      app.globalData.greWords = greData;
      console.log('GRE 词库加载成功:', greData.length, '词');
    } catch (e) {
      console.error('GRE 词库加载失败:', e);
      app.globalData.greWords = [];
    }

    // 重定向到目标页（默认学习页）
    const target = options.target || 'learn';
    const targetUrl = target === 'review'
      ? '/pages/review/review'
      : '/pages/learn/learn';

    wx.redirectTo({ url: targetUrl });
  }
});
