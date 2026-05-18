const app = getApp()
Page({
    data: {
        wordList: [],
        showList: [],
        levelList: ['全部', 'N5', 'N4', 'N3', 'N2', 'N1', '自定义'],
        curLevel: '全部',
        collectNum: 0,
        wrongNum: 0,
        importLevel: 'N5', // 导入时选择的等级
        isPhotoImport: false, // 区分文本/拍照导入,
        showStar: false, // 收藏筛选
        showWrong: false, // 错题筛选
        curLevelIndex: 0,
        // 新增分页
        pageSize: 10, // 每页10条
        currentPage: 1, // 当前第几页
        totalPage: 1, // 总页数
        totalFilterCount: 0,
    },

    onShow() {
        this.setData({
            currentPage: 1 // 回到第一页
        })
        this.doFilter() // 刷新单词列表
    },
    // 页面加载
    onLoad: function () {
        this.setData({
            wordList: app.globalData.wordList || []
        })
        this.doFilter()
    },

    // 加载全部数据+统计收藏错题数
    loadAllData() {
        const list = app.globalData.wordList
        const collectNum = list.filter(item => item.star).length
        const wrongNum = list.filter(item => item.isWrong).length
        this.setData({
            wordList: list,
            collectNum,
            wrongNum
        })
        this.filterLevelList('全部')
    },
    goCollect() {
        wx.navigateTo({
            url: '/pages/collect/collect'
        })
    },
    goWrong() {
        wx.navigateTo({
            url: '/pages/wrong/wrong'
        })
    },

    // 日语发音
    playAudio(e) {
        const word = e.currentTarget.dataset.word
        const audio = wx.createInnerAudioContext()
        audio.src = `https://fanyi.baidu.com/gettts?text=${encodeURIComponent(word)}&lan=jp&spd=3`
        audio.play()
    },

    toggleStar(e) {
        const id = e.currentTarget.dataset.id;
        const list = app.globalData.wordList;

        // 找到真实位置
        const realIndex = list.findIndex(item => item.japanese === id);
        if (realIndex === -1) return;

        list[realIndex].star = !list[realIndex].star;
        app.saveWords();
        this.doFilter();
    },

    // 等级筛选
    filterLevel(e) {
        const idx = e.detail.value
        const lev = this.data.levelList[idx]
        this.setData({
            curLevel: lev
        })
        this.filterLevelList(lev)
    },
    filterLevelList(lev) {
        let all = app.globalData.wordList
        let res = lev === '全部' ? all : all.filter(item => item.level === lev)
        this.setData({
            showList: res
        })
    },
    // 美化筛选框 选择等级回调
    filterFilterLevel(e) {
        const idx = e.detail.value
        const lev = this.data.levelList[idx]
        this.setData({
            curLevel: lev
        })
        this.filterLevelList(lev)
    },
    // 切换等级
    setLevel(e) {
        let level = e.currentTarget.dataset.level;
        this.setData({
            curLevel: level
        });
        this.doFilter();
    },
    // 等级下拉切换
    onLevelChange(e) {
        let index = e.detail.value
        let level = this.data.levelList[index]
        this.setData({
            curLevel: level,
            curLevelIndex: index
        })
        this.doFilter()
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

    // 【联动筛选核心】
    doFilter() {
        let list = [...app.globalData.wordList || []]
        let {
            curLevel,
            showStar,
            showWrong,
            pageSize,
            currentPage
        } = this.data

        // 筛选
        if (curLevel !== "全部") {
            list = list.filter(item => item.level === curLevel)
        }
        if (showStar) {
            list = list.filter(item => item.star)
        }
        if (showWrong) {
            list = list.filter(item => item.isWrong)
        }

        // 计算总分页数
        let totalPage = Math.ceil(list.length / pageSize)
        if (currentPage > totalPage) currentPage = 1

        // 截取当前页数据
        let start = (currentPage - 1) * pageSize
        let end = start + pageSize
        let pageList = list.slice(start, end)

        this.setData({
            showList: pageList,
            totalPage: totalPage,
            currentPage: currentPage,
            totalFilterCount: list.length, // 👈 新增：筛选后总数量
        })

        app.globalData.reviewWordList = list
        app.globalData.filterLevel = curLevel
        app.globalData.filterStar = showStar
        app.globalData.filterWrong = showWrong
    },
    // 上一页
    prevPage() {
        let {
            currentPage
        } = this.data
        if (currentPage <= 1) return
        this.setData({
            currentPage: currentPage - 1
        })
        this.doFilter()
    },

    // 下一页
    nextPage() {
        let {
            currentPage,
            totalPage
        } = this.data
        if (currentPage >= totalPage) return
        this.setData({
            currentPage: currentPage + 1
        })
        this.doFilter()
    },
    // 手指起始X坐标
    touchStartX: 0,

    // 触摸开始
    touchStart(e) {
        this.touchStartX = e.touches[0].pageX
    },

    // 触摸结束，判断左右滑动
    touchEnd(e) {
        let endX = e.changedTouches[0].pageX
        let diff = this.touchStartX - endX

        // 向右滑 → 上一页
        if (diff < -50) {
            this.prevPage()
        }
        // 向左滑 → 下一页
        if (diff > 50) {
            this.nextPage()
        }
    },

    // 删除单词
    deleteWord(e) {
        const id = e.currentTarget.dataset.id;
        const list = app.globalData.wordList;

        const realIndex = list.findIndex(item => item.japanese === id);
        if (realIndex === -1) return;

        wx.showModal({
            title: '确定删除？',
            success: res => {
                if (res.confirm) {
                    list.splice(realIndex, 1);
                    app.saveWords();
                    this.doFilter();
                }
            }
        })
    },

    // 确认等级（区分文本/拍照导入）
    confirmPhotoLevel(e) {
        const idx = e.detail.value
        const level = this.data.levelList[idx] || 'N5'
        this.setData({
            importLevel: level
        })

        if (this.data.isPhotoImport) {
            this.startPhotoOCR()
        } else {
            this.importWords()
        }
    },

    // 调用相机/相册，选择图片
    startPhotoOCR() {
        wx.chooseImage({
            count: 1,
            sizeType: ['compressed'],
            sourceType: ['camera', 'album'],
            success: res => {
                const tempPath = res.tempFilePaths[0]
                wx.showLoading({
                    title: '正在识别中...'
                })
                this.ocrImage(tempPath)
            },
            fail: () => {
                wx.showToast({
                    title: '取消选择',
                    icon: 'none'
                })
            }
        })
    },

    // 【修复版】拍照OCR识别图片（正确写法，无依赖）
    ocrImage(imgPath) {
        wx.showLoading({
            title: '正在识别中...'
        })

        wx.cloud.uploadFile({
            cloudPath: 'ocr/' + Date.now() + '.jpg',
            filePath: imgPath,
            success: res => {
                let fileID = res.fileID

                // 调用云函数 ocr
                wx.cloud.callFunction({
                    name: 'ocr',
                    data: {
                        fileID: fileID
                    },
                    success: _res => {
                        wx.hideLoading()
                        console.log('识别结果', _res)

                        if (_res.result && _res.result.words_result) {
                            let text = _res.result.words_result.map(t => t.words).join('\n')
                            this.parseOCRText(text)
                        } else {
                            wx.showToast({
                                title: '识别失败',
                                icon: 'none'
                            })
                        }
                    },
                    fail: err => {
                        wx.hideLoading()
                        console.error('云函数调用失败', err)
                        wx.showToast({
                            title: '识别失败',
                            icon: 'none'
                        })
                    }
                })
            },
            fail: err => {
                wx.hideLoading()
                console.error('上传失败', err)
                wx.showToast({
                    title: '上传失败',
                    icon: 'none'
                })
            }
        })
    },
    // 解析OCR识别的文本，适配课本格式，生成单词库
    // 识别成功后 自动刷新词库
    parseOCRText(text) {
        console.log('OCR原始文本:', text)
        const lines = text.split('\n').filter(line => {
            line = line.trim()
            return line && line.length > 3 && !line.includes('---')
        })

        let list = app.globalData.wordList
        let count = 0

        lines.forEach(line => {
            line = line.trim()
            const pattern = /^([^\s【]+)(?:（([^）]+)）)?(?:\s*\[([^\]]+)\])?\s*(.*)$/;
            const match = line.match(pattern);

            if (match && match[1] && match[4]) {
                list.push({
                    japanese: match[1].trim(),
                    kanji: match[2] ? match[2].trim() : "",
                    pos: match[3] ? match[3].trim() : "",
                    chinese: match[4].trim(),
                    level: this.data.importLevel,
                    star: false,
                    isWrong: false,
                    wrongCount: 0,
                    nextReview: Date.now()
                })
                count++
            }
        })

        app.saveWords()
        this.onLoad()

        wx.showToast({
            title: `导入成功 ${count} 个`,
            icon: 'success'
        })
    }
})
