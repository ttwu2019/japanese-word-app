wx.cloud.init({
    env: "cloudbase-d0gwgckdtde3ee6bb" // 从云开发控制台复制
  })
App({
    globalData: 
    // {
        {
            japanese: "せいきゅう",   // 假名（必须）
            kanji: "性急",            // 汉字写法（可选）
            pos: "名・形2",           // 词性（可选）
            chinese: "性急",          // 释义（必须）
            level: "N3",
            star: false,
            isWrong: false,
            wrongCount: 0,
            nextReview: Date.now()
          },
    //   wordList: [] // 单词数据结构：japanese,chinese,level,star(收藏),isWrong(错题),nextReview,
    //   {
  
    // 小程序启动加载本地数据
    onLaunch() {
      this.loadWords()
    },
  
    // 从本地缓存加载单词
    loadWords() {
      try {
        const words = wx.getStorageSync('japaneseWords')
        if (words) {
          this.globalData.wordList = JSON.parse(words)
        }
      } catch (e) {
        console.log('单词数据加载失败', e)
      }
    },
  
    // 保存单词到本地缓存
    saveWords() {
      try {
        wx.setStorageSync('japaneseWords', JSON.stringify(this.globalData.wordList))
      } catch (e) {
        console.log('单词数据保存失败', e)
      }
    },
  })