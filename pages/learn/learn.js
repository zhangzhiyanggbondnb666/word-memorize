const storage = require('../../utils/storage');
const wordbank = require('../../utils/wordbank');
const ebbinghaus = require('../../utils/ebbinghaus');

Page({
  data: {
    words: [],
    currentIndex: 0,
    totalWords: 0,
    currentWord: null,
    stage: 1,  // 1: 选择记忆状态, 2: 显示详情+拼写
    spellingInput: '',
    spellingStatus: '',  // '' | 'correct' | 'wrong'
    progressPercent: 0,
    isComplete: false,
    todayLearnedCount: 0  // 今日已学会（clear）的单词数
  },

  onLoad() {
    // 尝试恢复未完成的学习会话
    const session = storage.getLearnSession();
    if (session && session.words && session.words.length > 0 && !session.isComplete) {
      wx.showModal({
        title: '继续学习',
        content: `上次有未完成的学习（进度 ${session.currentIndex + 1}/${session.words.length}），是否继续？`,
        confirmText: '继续',
        cancelText: '重新开始',
        success: (res) => {
          if (res.confirm) {
            this.restoreSession(session);
          } else {
            storage.clearLearnSession();
            this.loadNewWords();
          }
        }
      });
    } else {
      storage.clearLearnSession();
      this.loadNewWords();
    }
  },

  /* -------- 恢复会话 -------- */
  restoreSession(session) {
    const currentWord = session.words[session.currentIndex];
    this.setData({
      words: session.words,
      currentIndex: session.currentIndex,
      totalWords: session.words.length,
      currentWord: currentWord,
      stage: session.stage || 1,
      spellingInput: '',
      spellingStatus: '',
      progressPercent: Math.round((session.currentIndex / session.words.length) * 100),
      isComplete: false,
      todayLearnedCount: storage.getTodayLearned().length
    });
  },

  /* -------- 保存会话 -------- */
  saveSession() {
    const { words, currentIndex, stage, isComplete } = this.data;
    if (isComplete) {
      storage.clearLearnSession();
      return;
    }
    storage.saveLearnSession({
      words,
      currentIndex,
      stage,
      isComplete,
      bookId: storage.getCurrentBook()
    });
  },

  /* -------- 加载新词 -------- */
  loadNewWords() {
    const currentBook = storage.getCurrentBook();
    const dailyTarget = storage.getDailyTarget();
    const learningData = storage.getLearningData();
    const learnedWords = Object.keys(learningData.learned);

    // 获取未学过的单词
    const newWords = wordbank.getNewWords(currentBook, learnedWords, dailyTarget);

    if (newWords.length === 0) {
      wx.showModal({
        title: '提示',
        content: '没有更多新单词了！',
        showCancel: false,
        success: () => {
          wx.navigateBack();
        }
      });
      return;
    }

    const todayLearnedCount = storage.getTodayLearned().length;

    this.setData({
      words: newWords,
      totalWords: newWords.length,
      currentIndex: 0,
      currentWord: newWords[0],
      stage: 1,
      spellingInput: '',
      spellingStatus: '',
      progressPercent: 0,
      isComplete: false,
      todayLearnedCount
    });

    this.saveSession();
  },

  /* -------- 选择记忆状态 -------- */
  makeChoice(e) {
    const status = e.currentTarget.dataset.status;
    const { currentWord, words } = this.data;

    // 记录学习状态
    storage.updateWordStatus(currentWord.word, status);

    if (status === 'clear') {
      // 记得 → 计入今日已学，设置复习时间
      storage.addTodayLearned(currentWord.word);
      const learningData = storage.getLearningData();
      if (learningData.learned[currentWord.word]) {
        learningData.learned[currentWord.word].nextReview = ebbinghaus.getNextReviewDate(0);
        storage.saveLearningData(learningData);
      }
    } else {
      // 模糊 / 不记得 → 回炉：把单词追加到队列末尾再练一次
      // 避免重复追加（同一个单词只回炉一次）
      const alreadyRequeued = words.some(
        (w, i) => i > this.data.currentIndex && w.word === currentWord.word
      );
      if (!alreadyRequeued) {
        words.push({ ...currentWord });
      }
    }

    this.setData({
      stage: 2,
      words: words,
      totalWords: words.length,
      todayLearnedCount: storage.getTodayLearned().length
    });

    this.saveSession();
  },

  /* -------- 拼写输入 -------- */
  onSpellingInput(e) {
    const input = e.detail.value;
    const { currentWord } = this.data;

    this.setData({ spellingInput: input });

    if (input.length === currentWord.word.length) {
      const isCorrect = wordbank.checkSpelling(currentWord.word, input);
      this.setData({
        spellingStatus: isCorrect ? 'correct' : 'wrong'
      });
    } else {
      this.setData({ spellingStatus: '' });
    }
  },

  /* -------- 下一个单词 -------- */
  nextWord() {
    const { currentIndex, words } = this.data;
    const nextIndex = currentIndex + 1;

    if (nextIndex >= words.length) {
      // 全部完成
      const todayLearnedCount = storage.getTodayLearned().length;
      storage.recordDailyHistory(todayLearnedCount, 0);
      storage.clearLearnSession();
      this.setData({
        isComplete: true,
        stage: 0,
        todayLearnedCount
      });
    } else {
      this.setData({
        currentIndex: nextIndex,
        currentWord: words[nextIndex],
        stage: 1,
        spellingInput: '',
        spellingStatus: '',
        progressPercent: Math.round((nextIndex / words.length) * 100),
        todayLearnedCount: storage.getTodayLearned().length
      });

      this.saveSession();
    }
  },

  goBack() {
    this.saveSession();
    wx.navigateBack();
  }
});
