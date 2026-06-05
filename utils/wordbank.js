/**
 * 词库管理工具
 */

// 词库配置
const BOOKS = {
  ielts: { name: '雅思词汇' },
  gre:   { name: 'GRE词汇' }
};

// IELTS（默认词库）: 主包 data/ 目录，静态 require
// GRE: 分包内 placeholder 页加载后存入 getApp().globalData.greWords
const wordBanks = {
  ielts: require('../data/ielts.json'),
  gre: null  // 从 globalData 读取
};

/**
 * 获取词库列表
 */
function getBookList() {
  return Object.keys(BOOKS).map(key => ({
    id: key,
    name: BOOKS[key].name
  }));
}

/**
 * 加载词库数据
 * @param {string} bookId - 词库ID
 * @returns {Array} 单词列表
 */
function loadWordBook(bookId) {
  if (bookId === 'gre') {
    // GRE 数据由 subpkg-gre 占位页加载后存入 globalData
    const app = getApp();
    return (app && app.globalData.greWords) || [];
  }
  if (wordBanks[bookId]) {
    return wordBanks[bookId];
  }
  console.error(`词库 ${bookId} 不存在`);
  return [];
}

/**
 * 获取未学习的单词列表
 * @param {string} bookId - 词库ID
 * @param {Array} learnedWords - 已学习的单词列表
 * @param {number} count - 需要获取的数量
 * @returns {Array} 单词列表
 */
function getNewWords(bookId, learnedWords, count) {
  const allWords = loadWordBook(bookId);
  const learnedSet = new Set(learnedWords);

  const newWords = allWords.filter(w => !learnedSet.has(w.word));

  // 随机打乱顺序
  for (let i = newWords.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newWords[i], newWords[j]] = [newWords[j], newWords[i]];
  }

  return newWords.slice(0, count);
}

/**
 * 根据单词查找详细信息
 * @param {string} bookId - 词库ID
 * @param {string} word - 单词
 * @returns {Object|null} 单词详情
 */
function getWordDetail(bookId, word) {
  const allWords = loadWordBook(bookId);
  return allWords.find(w => w.word === word) || null;
}

/**
 * 获取多个单词的详情
 * @param {string} bookId - 词库ID
 * @param {Array} words - 单词列表
 * @returns {Array} 单词详情列表
 */
function getWordDetails(bookId, words) {
  const allWords = loadWordBook(bookId);
  const wordMap = {};

  allWords.forEach(w => {
    wordMap[w.word] = w;
  });

  return words.map(w => wordMap[w]).filter(Boolean);
}

/**
 * 检查拼写是否正确
 * @param {string} correct - 正确拼写
 * @param {string} input - 用户输入
 * @returns {boolean}
 */
function checkSpelling(correct, input) {
  return correct.toLowerCase().trim() === input.toLowerCase().trim();
}

module.exports = {
  getBookList,
  loadWordBook,
  getNewWords,
  getWordDetail,
  getWordDetails,
  checkSpelling
};
