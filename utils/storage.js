/**
 * 本地存储管理工具
 */

const KEYS = {
  LEARNING_DATA: 'learning_data',
  CURRENT_BOOK: 'current_book',
  DAILY_TARGET: 'daily_target'
};

// 默认学习数据结构
const defaultData = {
  learned: {},           // 已学习单词 { word: { status, lastReview, nextReview, reviewCount, mastered } }
  todayLearned: [],      // 今日已学单词
  todayReview: [],       // 今日待复习单词
  history: {}            // 学习历史 { date: { learned, reviewed } }
};

/**
 * 初始化数据
 */
function initData() {
  const data = wx.getStorageSync(KEYS.LEARNING_DATA);
  if (!data) {
    wx.setStorageSync(KEYS.LEARNING_DATA, defaultData);
  }
}

/**
 * 获取学习数据
 */
function getLearningData() {
  return wx.getStorageSync(KEYS.LEARNING_DATA) || defaultData;
}

/**
 * 保存学习数据
 */
function saveLearningData(data) {
  wx.setStorageSync(KEYS.LEARNING_DATA, data);
}

/**
 * 获取当前词库
 */
function getCurrentBook() {
  return wx.getStorageSync(KEYS.CURRENT_BOOK) || 'ielts';
}

/**
 * 设置当前词库
 */
function setCurrentBook(book) {
  wx.setStorageSync(KEYS.CURRENT_BOOK, book);
}

/**
 * 获取每日目标词数
 */
function getDailyTarget() {
  return wx.getStorageSync(KEYS.DAILY_TARGET) || 30;
}

/**
 * 设置每日目标词数
 */
function setDailyTarget(target) {
  wx.setStorageSync(KEYS.DAILY_TARGET, target);
}

/**
 * 获取今日日期字符串 YYYY-MM-DD
 */
function getTodayStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/**
 * 记录今日学习的单词
 */
function addTodayLearned(word) {
  const data = getLearningData();
  const today = getTodayStr();

  // 确保今日列表存在
  if (!data.todayLearnedDate || data.todayLearnedDate !== today) {
    data.todayLearned = [];
    data.todayLearnedDate = today;
  }

  if (!data.todayLearned.includes(word)) {
    data.todayLearned.push(word);
  }

  saveLearningData(data);
}

/**
 * 获取今日已学单词列表
 */
function getTodayLearned() {
  const data = getLearningData();
  const today = getTodayStr();

  if (!data.todayLearnedDate || data.todayLearnedDate !== today) {
    return [];
  }

  return data.todayLearned || [];
}

/**
 * 更新单词学习状态
 */
function updateWordStatus(word, status) {
  const data = getLearningData();
  const today = getTodayStr();

  if (!data.learned[word]) {
    data.learned[word] = {
      status: status,
      firstLearn: today,
      lastReview: today,
      nextReview: '',
      reviewCount: 0,
      mastered: false
    };
  } else {
    data.learned[word].status = status;
    data.learned[word].lastReview = today;
  }

  saveLearningData(data);
}

/**
 * 获取所有需要复习的单词（基于艾宾浩斯曲线）
 */
function getWordsForReview() {
  const data = getLearningData();
  const today = getTodayStr();
  const reviewWords = [];

  for (const [word, info] of Object.entries(data.learned)) {
    if (!info.mastered && info.nextReview && info.nextReview <= today) {
      reviewWords.push(word);
    }
  }

  return reviewWords;
}

/**
 * 标记单词复习完成，计算下次复习时间
 */
function markWordReviewed(word) {
  const data = getLearningData();
  const ebbinghaus = require('./ebbinghaus');

  if (data.learned[word]) {
    const info = data.learned[word];
    info.reviewCount += 1;
    info.lastReview = getTodayStr();
    info.nextReview = ebbinghaus.getNextReviewDate(info.reviewCount);

    // 如果复习次数达到阈值，标记为已掌握
    if (info.reviewCount >= 6) {
      info.mastered = true;
    }

    saveLearningData(data);
  }
}

/**
 * 记录今日学习历史
 */
function recordDailyHistory(learnedCount, reviewedCount) {
  const data = getLearningData();
  const today = getTodayStr();

  if (!data.history[today]) {
    data.history[today] = { learned: 0, reviewed: 0 };
  }

  data.history[today].learned += learnedCount;
  data.history[today].reviewed += reviewedCount;

  saveLearningData(data);
}

/**
 * 保存学习会话（用于断点续学）
 */
function saveLearnSession(session) {
  wx.setStorageSync('learn_session', session);
}

/**
 * 获取学习会话
 */
function getLearnSession() {
  return wx.getStorageSync('learn_session') || null;
}

/**
 * 清除学习会话
 */
function clearLearnSession() {
  wx.removeStorageSync('learn_session');
}

module.exports = {
  initData,
  getLearningData,
  saveLearningData,
  getCurrentBook,
  setCurrentBook,
  getDailyTarget,
  setDailyTarget,
  getTodayStr,
  addTodayLearned,
  getTodayLearned,
  updateWordStatus,
  getWordsForReview,
  markWordReviewed,
  recordDailyHistory,
  saveLearnSession,
  getLearnSession,
  clearLearnSession
};
