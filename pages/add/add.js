const app = getApp()
Page({
  data: {
    japanese: '',
    chinese: '',
    levelList: ['N5', 'N4', 'N3', 'N2','N1','自定义'],
    levelIdx: 0,
    levelName: 'N5'
  },

  inputJapanese(e) {
    this.setData({ japanese: e.detail.value })
  },
  inputChinese(e) {
    this.setData({ chinese: e.detail.value })
  },
  selectLevel(e) {
    const idx = e.detail.value
    this.setData({
      levelIdx: idx,
      levelName: this.data.levelList[idx]
    })
  },

  saveWord() {
    const { japanese, chinese, levelName } = this.data
    if (!japanese.trim() || !chinese.trim()) {
      wx.showToast({ title: '请填写完整', icon: 'none' })
      return
    }
    // 新增：记忆状态、添加时间
    let list = app.globalData.wordList
    list.push({
      japanese,
      chinese,
      level: levelName,
      star: false,   // 是否标星熟记
      nextReview: Date.now() // 下次复习时间
    })
    app.saveWords()
    wx.showToast({
        title: '导入成功',
        icon: 'success'
      })
      
      // 延迟 500ms 跳转到单词 Tab 并刷新
      setTimeout(() => {
        // 切换到底部 tabBar 的「单词」页面
        wx.switchTab({
          url: '/pages/index/index',
        })
      }, 500)
    this.setData({ japanese: '', chinese: '' })
  }
})