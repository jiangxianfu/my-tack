// app.js - Global app lifecycle and initialization
App({
  onLaunch(options) {
    console.log('音乐节拍器启动', options);
    
    // 检查基础库版本
    const systemInfo = wx.getSystemInfoSync();
    console.log('系统信息:', systemInfo);
    
    // 预加载音频资源
    this.globalData.audioManager = null;
    
    // 初始化用户首选项
    this.initUserPreferences();
  },

  onShow(options) {
    console.log('应用显示', options);
    
    // 应用恢复时重新初始化音频
    if (this.globalData.audioManager) {
      // 检查音频状态并重新加载（如需要）
      const audioStatus = this.globalData.audioManager.getStatus();
      if (!audioStatus.isLoaded) {
        console.log('应用恢复时重新加载音频');
        this.globalData.audioManager.preloadAudio();
      }
    }
  },

  onHide() {
    console.log('应用隐藏');
    
    // 暂停音频播放以节省电池
    if (this.globalData.audioManager) {
      this.globalData.audioManager.pauseAll();
    }
    
    // 通知当前页面应用已隐藏
    const pages = getCurrentPages();
    if (pages.length > 0) {
      const currentPage = pages[pages.length - 1];
      if (currentPage.onAppHide && typeof currentPage.onAppHide === 'function') {
        currentPage.onAppHide();
      }
    }
  },

  onError(msg) {
    console.error('应用错误:', msg);
  },

  initUserPreferences() {
    try {
      const savedPrefs = wx.getStorageSync('metronome_preferences');
      if (!savedPrefs) {
        // 设置默认首选项
        const defaultPrefs = {
          tempo: 120,
          soundType: 'voice',
          volume: 0.8,
          sessionCount: 0,
          totalBeats: 0
        };
        wx.setStorageSync('metronome_preferences', defaultPrefs);
        this.globalData.userPreferences = defaultPrefs;
      } else {
        this.globalData.userPreferences = savedPrefs;
      }
    } catch (error) {
      console.error('初始化用户首选项失败:', error);
      // 使用默认值
      this.globalData.userPreferences = {
        tempo: 120,
        soundType: 'voice',
        volume: 0.8,
        sessionCount: 0,
        totalBeats: 0
      };
    }
  },

  globalData: {
    userPreferences: null,
    audioManager: null,
    version: '1.0.0'
  }
});