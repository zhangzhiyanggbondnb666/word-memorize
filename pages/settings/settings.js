const storage = require('../../utils/storage');

Page({
  data: {
    dailyTarget: 30,
    totalLearned: 0,
    mastered: 0,
    pendingReview: 0,
    streakDays: 0,
    historyList: []
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const dailyTarget = storage.getDailyTarget();
    const learningData = storage.getLearningData();
    const reviewWords = storage.getWordsForReview();

    // 统计已学单词数
    const totalLearned = Object.keys(learningData.learned).length;

    // 统计已掌握单词数
    let mastered = 0;
    for (const word of Object.values(learningData.learned)) {
      if (word.mastered) {
        mastered++;
      }
    }

    // 计算连续学习天数
    const streakDays = this.calculateStreak(learningData.history);

    // 获取最近7天的学习记录
    const historyList = this.getRecentHistory(learningData.history, 7);

    this.setData({
      dailyTarget,
      totalLearned,
      mastered,
      pendingReview: reviewWords.length,
      streakDays,
      historyList
    });
  },

  calculateStreak(history) {
    if (!history || Object.keys(history).length === 0) {
      return 0;
    }

    const dates = Object.keys(history).sort().reverse();
    let streak = 0;
    const today = new Date();

    for (let i = 0; i < dates.length; i++) {
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);
      const expectedStr = this.formatDate(expectedDate);

      if (dates[i] === expectedStr) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  },

  getRecentHistory(history, days) {
    if (!history) {
      return [];
    }

    const result = [];
    const today = new Date();

    for (let i = 0; i < days; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = this.formatDate(date);

      if (history[dateStr]) {
        result.push({
          date: dateStr,
          learned: history[dateStr].learned || 0,
          reviewed: history[dateStr].reviewed || 0
        });
      }
    }

    return result;
  },

  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  increaseTarget() {
    let { dailyTarget } = this.data;
    if (dailyTarget < 100) {
      dailyTarget += 5;
      storage.setDailyTarget(dailyTarget);
      this.setData({ dailyTarget });
    }
  },

  decreaseTarget() {
    let { dailyTarget } = this.data;
    if (dailyTarget > 10) {
      dailyTarget -= 5;
      storage.setDailyTarget(dailyTarget);
      this.setData({ dailyTarget });
    }
  },

  resetData() {
    wx.showModal({
      title: '警告',
      content: '确定要重置所有学习数据吗？此操作不可恢复！',
      confirmColor: '#F44336',
      success: (res) => {
        if (res.confirm) {
          storage.saveLearningData({
            learned: {},
            todayLearned: [],
            todayReview: [],
            history: {}
          });
          this.loadData();
          wx.showToast({
            title: '数据已重置',
            icon: 'success'
          });
        }
      }
    });
  }
});
