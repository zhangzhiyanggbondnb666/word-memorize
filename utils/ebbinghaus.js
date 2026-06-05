/**
 * 艾宾浩斯记忆曲线算法
 * 复习间隔：1天、2天、4天、7天、15天、30天
 */

// 复习间隔（天数）
const REVIEW_INTERVALS = [1, 2, 4, 7, 15, 30];

/**
 * 根据复习次数计算下次复习日期
 * @param {number} reviewCount - 已复习次数（0表示首次学习）
 * @returns {string} 下次复习日期 YYYY-MM-DD
 */
function getNextReviewDate(reviewCount) {
  const intervalIndex = Math.min(reviewCount, REVIEW_INTERVALS.length - 1);
  const interval = REVIEW_INTERVALS[intervalIndex];

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);

  const year = nextDate.getFullYear();
  const month = String(nextDate.getMonth() + 1).padStart(2, '0');
  const day = String(nextDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * 计算首次学习后的复习计划
 * @returns {Array} 复习日期列表
 */
function getReviewSchedule() {
  const schedule = [];
  const today = new Date();

  for (const interval of REVIEW_INTERVALS) {
    const reviewDate = new Date(today);
    reviewDate.setDate(reviewDate.getDate() + interval);

    const year = reviewDate.getFullYear();
    const month = String(reviewDate.getMonth() + 1).padStart(2, '0');
    const day = String(reviewDate.getDate()).padStart(2, '0');

    schedule.push({
      day: interval,
      date: `${year}-${month}-${day}`
    });
  }

  return schedule;
}

/**
 * 判断单词是否需要今天复习
 * @param {string} nextReviewDate - 下次复习日期 YYYY-MM-DD
 * @returns {boolean}
 */
function isDueForReview(nextReviewDate) {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return nextReviewDate <= todayStr;
}

/**
 * 获取记忆保持率（基于艾宾浩斯曲线）
 * @param {number} daysSinceLearn - 距离学习的天数
 * @returns {number} 预期保持率 0-1
 */
function getRetentionRate(daysSinceLearn) {
  // 艾宾浩斯遗忘曲线公式：R = e^(-t/S)
  // S 为稳定性因子，这里简化处理
  const stabilityFactor = 5; // 可调整
  return Math.exp(-daysSinceLearn / stabilityFactor);
}

module.exports = {
  REVIEW_INTERVALS,
  getNextReviewDate,
  getReviewSchedule,
  isDueForReview,
  getRetentionRate
};
