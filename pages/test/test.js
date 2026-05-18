const app = getApp();

Page({
  data: {
    list: [],
    nowIdx: 0,
    totalNum: 0,
    question: "",
    options: [],
    rightIdx: 0,
    selectedIdx: -1,
    isShowAnswer: false
  },

  onLoad() {
    let wordList = app.globalData.reviewWordList || [];
    if (wordList.length < 4) {
      wx.showToast({ title: '至少4个单词才可自测', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }
    this.setData({
      list: wordList,
      totalNum: wordList.length
    });
    this.genQuestion();
  },

  genQuestion() {
    let { list, nowIdx } = this.data;
    let currWord = list[nowIdx];

    let rightAns = currWord.chinese;
    let tempList = list.filter(item => item.chinese !== rightAns);
    let rands = this.getRandomArr(tempList, 3);
    let optArr = [rightAns, ...rands.map(x => x.chinese)];

    optArr = this.shuffleArr(optArr);
    let rightIdx = optArr.findIndex(item => item === rightAns);

    this.setData({
      question: currWord.japanese,
      options: optArr,
      rightIdx: rightIdx,
      selectedIdx: -1,
      isShowAnswer: false
    });
  },

  chooseOpt(e) {
    if (this.data.isShowAnswer) return;
    let idx = Number(e.currentTarget.dataset.index);
    this.setData({
      selectedIdx: idx
    });
  },

  submitAns() {
    let { selectedIdx, rightIdx, nowIdx, totalNum, list } = this.data;
    if (selectedIdx === -1) {
      wx.showToast({ title: '请先选择一个选项', icon: 'none' });
      return;
    }

    this.setData({ isShowAnswer: true });

    if (selectedIdx === rightIdx) {
      wx.showToast({ title: '答对了', icon: 'success' });
    } else {
      wx.showToast({ title: '答错了', icon: 'none' });

      // ✅ 自动标记错题 + 错误次数 +1
      let wrongWord = list[nowIdx];
      let allWords = app.globalData.wordList;
      let idx = allWords.findIndex(item => item.japanese === wrongWord.japanese);

      if (idx !== -1) {
        // 标记错题
        allWords[idx].isWrong = true;
        // 错误次数 +1
        allWords[idx].wrongCount = (allWords[idx].wrongCount || 0) + 1;
        // 保存到本地
        app.saveWords();
      }
    }

    setTimeout(() => {
      if (nowIdx >= totalNum - 1) {
        wx.showToast({ title: '已完成所有题目', icon: 'none' });
        return;
      }
      this.setData({ nowIdx: nowIdx + 1 });
      this.genQuestion();
    }, 1800);
  },

  getRandomArr(arr, n) {
    let res = [];
    let copy = [...arr];
    for (let i = 0; i < n; i++) {
      if (copy.length === 0) break;
      let r = Math.floor(Math.random() * copy.length);
      res.push(copy.splice(r, 1)[0]);
    }
    return res;
  },

  shuffleArr(arr) {
    let a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
});