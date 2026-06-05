App({
  onLaunch() {
    // 初始化学习数据
    const storage = require('./utils/storage');
    storage.initData();
  },
  globalData: {
    currentBook: 'ielts'
  }
});
