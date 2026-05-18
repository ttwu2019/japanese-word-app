const app = getApp()

Page({
  data: {
    content: "",
    importLevel: "N5" // 可以和你原来的导入等级保持一致
  },

  onInput(e) {
    this.setData({
      content: e.detail.value
    })
  },

  goBack() {
    wx.navigateBack()
  },
  doImport() {
    const text = this.data.content.trim()
    if (!text) {
      wx.showToast({ title: "请输入内容", icon: "none" })
      return
    }
  
    let lines = text.split('\n')
    let list = app.globalData.wordList || []
    let count = 0
  
    // ✅ 正确匹配格式：单词（汉字）[词性] 释义 等级
    const reg = /^(.+?)(?:\s*\[(.*?)\])?\s+(.+?)\s+([A-Z0-9]+)$/
  
    lines.forEach(line => {
      line = line.trim()
      if (!line) return
  
      const m = line.match(reg)
      if (!m) return
  
      let word = m[1].trim()       // 单词 + 汉字
      let pos = m[2] || ""        // 词性
      let meaning = m[3].trim()   // 中文
      let level = m[4].trim()     // ✅ N1 / N2 / N3...
  
      // 拆分日文 & 汉字
      let japanese = word.replace(/（.*）/g, "").trim()
      let kanji = ""
      const kanjiMatch = word.match(/（([^）]+)）/)
      if (kanjiMatch) kanji = kanjiMatch[1].trim()
  
      list.push({
        japanese,
        kanji,
        pos,
        chinese: meaning,
        level: level,  // ✅ 自动识别等级
        star: false,
        isWrong: false,
        wrongCount: 0,
        nextReview: Date.now()
      })
      count++
    })
  
    app.globalData.wordList = list
    app.saveWords()
  
    wx.showToast({
      title: `导入成功 ${count} 个`,
      icon: 'success'
    })
  
    setTimeout(() => {
      wx.switchTab({
        url: '/pages/index/index'
      })
    }, 1000)
  },
})