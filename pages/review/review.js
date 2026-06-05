const storage = require('../../utils/storage');
const wordbank = require('../../utils/wordbank');

Page({
  data: {
    words: [],
    currentIndex: 0,
    totalWords: 0,
    currentWord: null,
    stage: 1,
    spellingInput: '',
    spellingStatus: '',
    progressPercent: 0,
    isComplete: false
  },

  onLoad() {
    // 尝试恢复未完成的复习会话
    const session = storage.getLearnSession();
    if (session && session.words && session.words.length > 0 && session.type === 'review' && !session.isComplete) {
      wx.showModal({
        title: '继续复习',
        content: `上次有未完成的复习（进度 ${session.currentIndex + 1}/${session.words.length}），是否继续？`,
        confirmText: '继续',
        cancelText: '重新开始',
        success: (res) => {
          if (res.confirm) {
            this.restoreSession(session);
          } else {
            storage.clearLearnSession();
            this.loadReviewWords();
          }
        }
      });
    } else {
      storage.clearLearnSession();
      this.loadReviewWords();
    }
  },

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
      isComplete: false
    });
  },

  saveSession() {
    const { words, currentIndex, stage, isComplete } = this.data;
    if (isComplete) {
      storage.clearLearnSession();
      return;
    }
    storage.saveLearnSession({
      type: 'review',
      words,
      currentIndex,
      stage,
      isComplete,
      bookId: storage.getCurrentBook()
    });
  },

  loadReviewWords() {
    const currentBook = storage.getCurrentBook();
    const reviewWordList = storage.getWordsForReview();

    if (reviewWordList.length === 0) {
      this.setData({
        totalWords: 0,
        isComplete: false
      });
      return;
    }

    // 获取单词详情
    const wordDetails = wordbank.getWordDetails(currentBook, reviewWordList);

    this.setData({
      words: wordDetails,
      totalWords: wordDetails.length,
      currentIndex: 0,
      currentWord: wordDetails[0],
      stage: 1,
      spellingInput: '',
      spellingStatus: '',
      progressPercent: 0,
      isComplete: false
    });

    this.saveSession();
  },

  makeChoice(e) {
    const status = e.currentTarget.dataset.status;
    const { currentWord, words } = this.data;

    // 更新单词状态
    storage.updateWordStatus(currentWord.word, status);

    // 只有"记得"才推进复习进度
    if (status === 'clear') {
      storage.markWordReviewed(currentWord.word);
    } else {
      // 模糊 / 不记得 → 回炉再练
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
      totalWords: words.length
    });

    this.saveSession();
  },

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

  nextWord() {
    const { currentIndex, words } = this.data;
    const nextIndex = currentIndex + 1;

    if (nextIndex >= words.length) {
      storage.recordDailyHistory(0, words.length);
      storage.clearLearnSession();
      this.setData({
        isComplete: true,
        stage: 0
      });
    } else {
      this.setData({
        currentIndex: nextIndex,
        currentWord: words[nextIndex],
        stage: 1,
        spellingInput: '',
        spellingStatus: '',
        progressPercent: Math.round((nextIndex / words.length) * 100)
      });

      this.saveSession();
    }
  },

  goBack() {
    this.saveSession();
    wx.navigateBack();
  }
});
