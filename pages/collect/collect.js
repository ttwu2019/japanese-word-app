const app = getApp()
Page({
  data: {
    collectList: []
  },

  onShow() {
    this.getCollectList()
  },

  // 获取收藏列表
  getCollectList() {
    const list = app.globalData.wordList.filter(item => item.star)
    this.setData({ collectList: list })
  },

  // 取消收藏
  cancelStar(e) {
    const index = e.currentTarget.dataset.index
    let allList = app.globalData.wordList
    // 匹配原单词索引
    const target = this.data.collectList[index]
    const realIndex = allList.findIndex(item => item.japanese === target.japanese && item.chinese === target.chinese)
    if (realIndex !== -1) {
      allList[realIndex].star = false
      app.saveWords()
      this.getCollectList()
      wx.showToast({ title: '取消收藏成功' })
    }
  }
})