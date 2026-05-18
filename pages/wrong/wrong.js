const app = getApp()
Page({
  data: {
    wrongList: []
  },

  onShow() {
    this.getWrongList()
  },

  // 获取错题列表
  getWrongList() {
    const list = app.globalData.wordList.filter(item => item.isWrong)
    this.setData({ wrongList: list })
  },

  // 复习错题
  goReviewWrong() {
    if (this.data.wrongList.length === 0) return wx.showToast({ title: '暂无错题可复习', icon: 'none' })
    wx.navigateTo({ url: `/pages/review/review?type=wrong` })
  },

  // 清除单条错题
  clearWrong(e) {
    const index = e.currentTarget.dataset.index
    let allList = app.globalData.wordList
    const target = this.data.wrongList[index]
    const realIndex = allList.findIndex(item => item.japanese === target.japanese && item.chinese === target.chinese)
    if (realIndex !== -1) {
      allList[realIndex].isWrong = false
      app.saveWords()
      this.getWrongList()
      wx.showToast({ title: '清除错题成功' })
    }
  }
})