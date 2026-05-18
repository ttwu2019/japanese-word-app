const app = getApp()

Page({
  data: {
    wordList: [],
    currentWord: {},
    index: 0,
    total: 0,
    showMean: false
  },

  onLoad() {
    let list = app.globalData.reviewWordList || []
    if (list.length === 0) {
      wx.showToast({ title: '暂无单词', icon: 'none' })
      wx.navigateBack()
      return
    }

    this.setData({
      wordList: list,
      currentWord: list[0],
      total: list.length,
      index: 0,
      showMean: false
    })
  },

  showMean() {
    this.setData({ showMean: true })
  },

  prevWord() {
    if (this.data.index <= 0) return
    let i = this.data.index - 1
    this.setData({
      index: i,
      currentWord: this.data.wordList[i],
      showMean: false
    })
  },

  nextWord() {
    if (this.data.index >= this.data.total - 1) return
    let i = this.data.index + 1
    this.setData({
      index: i,
      currentWord: this.data.wordList[i],
      showMean: false
    })
  },

  // 收藏（实时同步首页）
  toggleStar() {
    let word = this.data.currentWord
    let allWords = app.globalData.wordList
    let idx = allWords.findIndex(i => i.japanese === word.japanese)
    if (idx === -1) return

    allWords[idx].star = !allWords[idx].star
    app.saveWords()

    this.setData({
      currentWord: allWords[idx]
    })
  },

  // 错题（实时同步首页）
  toggleWrong() {
    let word = this.data.currentWord
    let allWords = app.globalData.wordList
    let idx = allWords.findIndex(i => i.japanese === word.japanese)
    if (idx === -1) return

    allWords[idx].isWrong = !allWords[idx].isWrong
    app.saveWords()

    this.setData({
      currentWord: allWords[idx]
    })
  }
})