const storage = require('../../utils/storage');
const wordbank = require('../../utils/wordbank');

Page({
  data: {
    currentBook: 'ielts',
    todayLearned: 0,
    todayReview: 0,
    dailyTarget: 30,
    progressPercent: 0
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const currentBook = storage.getCurrentBook();
    const dailyTarget = storage.getDailyTarget();
    const todayLearned = storage.getTodayLearned();
    const reviewWords = storage.getWordsForReview();

    const progressPercent = Math.min(100, Math.round((todayLearned.length / dailyTarget) * 100));

    this.setData({
      currentBook,
      dailyTarget,
      todayLearned: todayLearned.length,
      todayReview: reviewWords.length,
      progressPercent
    });
  },

  selectBook(e) {
    const book = e.currentTarget.dataset.book;
    storage.setCurrentBook(book);
    this.setData({ currentBook: book });
    wx.showToast({
      title: `已切换到${book === 'ielts' ? '雅思' : 'GRE'}词库`,
      icon: 'none'
    });
  },

  startLearn() {
    const { currentBook, dailyTarget, todayLearned } = this.data;

    if (todayLearned >= dailyTarget) {
      wx.showModal({
        title: '提示',
        content: '今日学习目标已完成，是否继续学习？',
        success: (res) => {
          if (res.confirm) {
            this.navigateToLearn();
          }
        }
      });
    } else {
      this.navigateToLearn();
    }
  },

  navigateToLearn() {
    const { currentBook } = this.data;
    if (currentBook === 'gre' && !getApp().globalData.greWords) {
      // GRE 首次需经过分包占位页加载数据
      wx.navigateTo({ url: '/subpkg-gre/pages/_placeholder/_placeholder?target=learn' });
    } else {
      wx.navigateTo({ url: '/pages/learn/learn' });
    }
  },

  startReview() {
    const { currentBook } = this.data;
    if (currentBook === 'gre' && !getApp().globalData.greWords) {
      wx.navigateTo({ url: '/subpkg-gre/pages/_placeholder/_placeholder?target=review' });
    } else {
      wx.navigateTo({ url: '/pages/review/review' });
    }
  }
});
