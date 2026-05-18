// pages/study/study.js
const app = getApp()
Page({

    /**
     * 页面的初始数据
     */
    data: {
        curLevel: "全部",
        levelList: ["全部", "N5", "N4", "N3", "N2", "N1"],
        showStar: false,
        showWrong: false
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {

    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {
        // 每次显示页面，同步单词页的筛选条件
        this.setData({
            curLevel: app.globalData.filterLevel || "全部",
            showStar: app.globalData.filterStar || false,
            showWrong: app.globalData.filterWrong || false
        })
        this.doFilter()
    },
    // 等级切换
    onLevelChange(e) {
        let level = this.data.levelList[e.detail.value]
        this.setData({
            curLevel: level
        })
        this.saveAndFilter()
    },

    // 收藏
    toggleStar() {
        this.setData({
            showStar: !this.data.showStar
        })
        this.saveAndFilter()
    },

    // 错题
    toggleWrong() {
        this.setData({
            showWrong: !this.data.showWrong
        })
        this.saveAndFilter()
    },

    // 保存筛选条件并刷新
    saveAndFilter() {
        let {
            curLevel,
            showStar,
            showWrong
        } = this.data
        app.globalData.filterLevel = curLevel
        app.globalData.filterStar = showStar
        app.globalData.filterWrong = showWrong
        this.doFilter()
    },

    // 筛选（和单词页逻辑一致）
    doFilter() {
        let list = [...app.globalData.wordList || []]
        let {
            curLevel,
            showStar,
            showWrong
        } = this.data

        if (curLevel !== "全部") {
            list = list.filter(item => item.level === curLevel)
        }
        if (showStar) {
            list = list.filter(item => item.star)
        }
        if (showWrong) {
            list = list.filter(item => item.isWrong)
        }

        app.globalData.reviewWordList = list
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {

    },
    // 页面跳转
    goAdd() {
        wx.navigateTo({
            url: '/pages/add/add'
        })
    },
    goReview() {
        this.doFilter()
        const list = app.globalData.reviewWordList || []
        console.log("当前复习单词数量:", list.length) // 调试用
        if (list.length === 0) {
            wx.showToast({
                title: '当前筛选暂无单词',
                icon: 'none'
            })
            return
        }
        wx.navigateTo({
            url: '/pages/review/review',
        })
    },
    goTest() {
        this.doFilter()
        const list = app.globalData.reviewWordList || []
        if (list < 4) return wx.showToast({
            title: '至少4个单词才可自测',
            icon: 'none'
        })
        wx.navigateTo({
            url: '/pages/test/test'
        })
    },
    // 导出词库（格式和导入完全一致）
exportWords() {
    const { curLevel, showStar, showWrong } = this.data;
    const allWords = app.globalData.wordList || [];
  
    // 筛选逻辑（和词库页面保持一致）
    const exportList = allWords.filter(item => {
      let match = true;
      if (curLevel !== "全部" && item.level !== curLevel) match = false;
      if (showStar && !item.star) match = false;
      if (showWrong && !item.isWrong) match = false;
      return match;
    });
  
    if (exportList.length === 0) {
      wx.showToast({ title: "暂无单词可导出", icon: "none" });
      return;
    }
  
    // ✅ 导出格式：完全和导入一致
    let text = "";
    exportList.forEach(item => {
      const { japanese, kanji, pos, chinese, level } = item;
      let line = japanese;
  
      // 有汉字就加（）
      if (kanji) line += `（${kanji}）`;
  
      // 有词性就加[]
      if (pos) line += ` [${pos}]`;
  
      // 释义 + 等级
      line += ` ${chinese} ${level}\n`;
      text += line;
    });
  
    // 复制到剪贴板
    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({
          title: `已导出 ${exportList.length} 个`,
          icon: "success"
        });
      }
    });
  },
      // 批量删除：只删除当前筛选出来的单词（等级+收藏+错题）
batchDeleteByFilter() {
    const { curLevel, showStar, showWrong } = this.data;
    const allWords = app.globalData.wordList || [];
  
    // 统计将要删除的数量
    const toDelete = allWords.filter(item => {
      let match = true;
      if (curLevel !== "全部" && item.level !== curLevel) match = false;
      if (showStar && !item.star) match = false;
      if (showWrong && !item.isWrong) match = false;
      return match;
    });
  
    if (toDelete.length === 0) {
      wx.showToast({ title: "当前筛选无可删除的单词", icon: "none" });
      return;
    }
  
    wx.showModal({
      title: "确认批量删除",
      content: `将删除当前筛选的 ${toDelete.length} 个单词，无法恢复！\n筛选条件：${curLevel} ${showStar ? "⭐收藏" : ""} ${showWrong ? "❌错题" : ""}`,
      confirmText: "确认删除",
      confirmColor: "#ff4757",
      cancelText: "取消",
      success: (res) => {
        if (!res.confirm) return;
  
        // 保留 不匹配筛选条件 的单词（即删除匹配的）
        const newList = allWords.filter(item => {
          let match = true;
          if (curLevel !== "全部" && item.level !== curLevel) match = false;
          if (showStar && !item.star) match = false;
          if (showWrong && !item.isWrong) match = false;
          return !match;
        });
  
        app.globalData.wordList = newList;
        app.saveWords();
  
        wx.showToast({
          title: `已删除 ${toDelete.length} 个`,
          icon: "success",
        });
  
        // 刷新列表
        this.doFilter();
      },
    });
  },
    // 导入词库
importWords() {
    wx.navigateTo({
        url: '/pages/import-text/import-text'
      })
  },
    // 文本导入：直接底部选等级，无多余弹窗
    showLevelPicker() {
        const arr = ['N5', 'N4', 'N3', 'N2', 'N1', '自定义']
        wx.showActionSheet({
            itemList: arr,
            success: (res) => {
                this.setData({
                    importLevel: arr[res.tapIndex]
                })
                this.importWords()
            }
        })
    },
    // 切换收藏筛选
    toggleStarFilter() {
        this.setData({
            showStar: !this.data.showStar
        });
        this.doFilter();
    },
    // 切换错题筛选
    toggleWrongFilter() {
        this.setData({
            showWrong: !this.data.showWrong
        });
        this.doFilter();
    },
    // 拍照导入：直接底部选等级，去掉多余确认弹窗，选完直接打开相机
    photoImport() {
        const arr = ['N5', 'N4', 'N3', 'N2', 'N1', '自定义']
        wx.showActionSheet({
            itemList: arr,
            success: (res) => {
                this.setData({
                    importLevel: arr[res.tapIndex]
                })
                // 选完等级直接启动拍照，不再弹任何窗口
                this.startPhotoOCR()
            }
        })
    },
})