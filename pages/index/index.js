// pages/index/index.js - Main metronome page logic and state management
const audioManager = require('../../utils/audio-manager.js');
const tempoCalculator = require('../../utils/tempo-calculator.js');
const storage = require('../../utils/storage-helper.js');

Page({
  data: {
    // 节拍器状态
    isPlaying: false,
    currentTempo: 120,
    soundType: 'voice', // 'voice' | 'wooden-fish'
    currentBeat: 1,  // 即将播放的拍子
    displayBeat: 1,  // 指示器显示的拍子（当前正在播放的）
    beatCount: 0,
    beatsPerMeasure: 4, // 每小节节拍数，默认4拍
    
    // UI状态
    isLoading: true,
    tempoDescription: '中快板 (Moderato)',
    
    // 会话统计
    sessionStartTime: null,
    sessionDuration: 0,
    timingAccuracy: 100,
    
    // 错误状态
    errorMessage: ''
  },

  timingEngine: null,
  updateTimer: null,

  onLoad(options) {
    console.log('节拍器页面加载', options);
    
    this.timingEngine = new tempoCalculator.TimingEngine();
    
    // 初始化页面
    this.initializePage();
  },

  onShow() {
    console.log('节拍器页面显示');
    
    // 页面显示时检查音频状态
    this.checkAudioStatus();
  },

  onHide() {
    console.log('节拍器页面隐藏');
    
    // 页面隐藏时暂停播放以节省电池
    if (this.data.isPlaying) {
      this.stopMetronome();
    }
  },

  onUnload() {
    console.log('节拍器页面卸载');
    
    // 清理资源
    this.cleanup();
  },

  /**
   * 应用隐藏时的处理（电池优化）
   */
  onAppHide() {
    console.log('应用隐藏，停止节拍器以节省电池');
    
    if (this.data.isPlaying) {
      this.stopMetronome();
    }
  },

  /**
   * 初始化页面
   */
  async initializePage() {
    try {
      wx.showLoading({ title: '加载中...' });
      
      // 加载用户偏好设置
      const prefs = storage.loadPreferences();
      if (prefs.success) {
        this.setData({
          currentTempo: prefs.data.tempo,
          soundType: prefs.data.soundType,
          beatsPerMeasure: prefs.data.beatsPerMeasure || 4, // 默认4拍
          tempoDescription: tempoCalculator.getTempoDescription(prefs.data.tempo)
        });
      }

      // 预加载音频
      await audioManager.preloadAudio();

      this.setData({ 
        isLoading: false,
        errorMessage: ''
      });

      wx.hideLoading();
      console.log('页面初始化完成');

    } catch (error) {
      console.error('页面初始化失败:', error);
      this.showError('初始化失败: ' + error.message);
      wx.hideLoading();
    }
  },

  /**
   * 检查音频状态
   */
  checkAudioStatus() {
    if (!audioManager.isLoaded) {
      console.warn('音频未加载，重新初始化');
      this.initializePage();
    }
  },

  /**
   * 显示错误信息
   */
  showError(message) {
    this.setData({ 
      errorMessage: message,
      isLoading: false 
    });
    
    wx.showToast({
      title: message,
      icon: 'error',
      duration: 3000
    });
  },

  /**
   * 清理资源
   */
  cleanup() {
    if (this.timingEngine) {
      this.timingEngine.stopTiming();
    }
    
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }
  },

  // 页面方法 - 核心节拍器功能

  /**
   * 播放/停止按钮点击事件
   */
  onTapPlay() {
    if (this.data.isPlaying) {
      this.stopMetronome();
    } else {
      this.startMetronome();
    }
  },

  /**
   * 开始节拍器
   */
  startMetronome() {
    try {
      if (!audioManager.isLoaded) {
        this.showError('音频尚未加载完成');
        return;
      }

      // 记录会话开始时间
      const sessionStartTime = Date.now();
      
      // 先重置节拍状态，确保从第一拍开始
      console.log('重置节拍指示器到第一拍');
      this.setData({
        isPlaying: true,
        sessionStartTime: sessionStartTime,
        beatCount: 0,
        currentBeat: 1,
        displayBeat: 1
      });
      
      // 启动计时引擎
      const result = this.timingEngine.startTiming((beatInfo) => {
        this.onBeatTrigger(beatInfo);
      }, this.data.currentTempo);

      if (result.success) {

        // 启动会话计时器
        this.startSessionTimer();

        console.log('节拍器已启动, BPM:', this.data.currentTempo);
        
        wx.showToast({
          title: '节拍器已启动',
          icon: 'success',
          duration: 1500
        });
      } else {
        this.showError('启动节拍器失败');
      }
    } catch (error) {
      console.error('启动节拍器异常:', error);
      this.showError('启动节拍器异常: ' + error.message);
    }
  },

  /**
   * 停止节拍器
   */
  stopMetronome() {
    try {
      // 停止计时引擎
      const stats = this.timingEngine.stopTiming();
      
      // 停止会话计时器
      this.stopSessionTimer();

      // 保存会话统计
      this.saveSessionStats(stats);

      this.setData({
        isPlaying: false,
        currentBeat: 1,
        displayBeat: 1
      });

      console.log('节拍器已停止, 统计:', stats);
      
      wx.showToast({
        title: '节拍器已停止',
        icon: 'success',
        duration: 1500
      });
    } catch (error) {
      console.error('停止节拍器异常:', error);
      this.showError('停止节拍器异常: ' + error.message);
    }
  },

  /**
   * 节拍触发回调
   */
  onBeatTrigger(beatInfo) {
    try {
      // 获取当前要播放的拍子
      const beatToPlay = this.data.currentBeat;
      
      // 计算实际使用的声音文件（1-6直接对应，超过6则循环）
      const audioNumber = beatToPlay <= 6 ? beatToPlay : ((beatToPlay - 1) % 6) + 1;
      console.log(`播放节拍: ${beatToPlay}/${this.data.beatsPerMeasure} (使用声音${audioNumber})`);
      
      // 同时播放音频和更新指示器 - 保证同步
      const audioResult = audioManager.playBeat(this.data.soundType, beatToPlay);
      
      if (!audioResult) {
        console.warn('音频播放失败');
      }

      // 更新统计信息
      const newBeatCount = this.data.beatCount + 1;
      const timingStatus = this.timingEngine.getStatus();
      const newAccuracy = Math.round(timingStatus.averageAccuracy * 100) / 100;

      // 计算下一拍
      const nextBeat = (beatToPlay % this.data.beatsPerMeasure) + 1;

      // 同步更新：指示器显示当前播放的拍子，currentBeat准备下一拍
      this.setData({
        displayBeat: beatToPlay,    // 指示器显示正在播放的拍子
        currentBeat: nextBeat,      // 准备下一拍
        beatCount: newBeatCount,
        timingAccuracy: newAccuracy
      });

      // 监控计时精度
      if (newAccuracy < 95 && newBeatCount > 10) {
        console.warn('计时精度较低:', newAccuracy + '%');
      }

    } catch (error) {
      console.error('节拍触发异常:', error);
    }
  },

  /**
   * 节拍速度变化
   */
  onTempoChange(e) {
    const newTempo = parseInt(e.detail.value);
    this.updateTempo(newTempo);
  },

  /**
   * 递增节拍速度
   */
  incrementTempo(e) {
    const change = parseInt(e.currentTarget.dataset.change) || 1;
    const newTempo = Math.min(200, this.data.currentTempo + change);
    this.updateTempo(newTempo);
  },

  /**
   * 递减节拍速度
   */
  decrementTempo(e) {
    const change = parseInt(e.currentTarget.dataset.change) || -1;
    const newTempo = Math.max(40, this.data.currentTempo + change);
    this.updateTempo(newTempo);
  },

  /**
   * 设置预设节拍速度
   */
  setPresetTempo(e) {
    const tempo = parseInt(e.currentTarget.dataset.tempo);
    this.updateTempo(tempo);
  },

  /**
   * 更新节拍速度
   */
  updateTempo(newTempo) {
    if (!tempoCalculator.validateTempo(newTempo)) {
      this.showError(`无效的节拍速度: ${newTempo}. 必须在40-200之间`);
      return;
    }

    try {
      // 验证极端值处理
      if (newTempo === 40) {
        console.log('设置为最慢节拍速度: 40 BPM');
      } else if (newTempo === 200) {
        console.log('设置为最快节拍速度: 200 BPM');
      }

      // 更新显示
      this.setData({
        currentTempo: newTempo,
        tempoDescription: tempoCalculator.getTempoDescription(newTempo)
      });

      // 如果正在播放，实时更新节拍速度
      if (this.data.isPlaying) {
        const updateResult = this.timingEngine.updateTempo(newTempo);
        if (!updateResult) {
          console.warn('实时更新节拍速度失败');
        } else {
          console.log('实时更新节拍速度成功:', newTempo, 'BPM');
        }
      }

      // 保存用户偏好
      this.saveUserPreferences();

      console.log('节拍速度已更新:', newTempo);
    } catch (error) {
      console.error('更新节拍速度异常:', error);
      this.showError('更新节拍速度失败');
    }
  },

  /**
   * 精确调整节拍速度（1 BPM增量）
   */
  fineTuneTempo(direction) {
    const change = direction > 0 ? 1 : -1;
    const newTempo = this.data.currentTempo + change;
    
    if (newTempo >= 40 && newTempo <= 200) {
      this.updateTempo(newTempo);
      
      // 提供触觉反馈
      wx.vibrateShort({
        type: 'light'
      });
    }
  },

  /**
   * 启动会话计时器
   */
  startSessionTimer() {
    this.updateTimer = setInterval(() => {
      if (this.data.sessionStartTime) {
        const duration = Date.now() - this.data.sessionStartTime;
        this.setData({ sessionDuration: duration });
      }
    }, 1000);
  },

  /**
   * 停止会话计时器
   */
  stopSessionTimer() {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }
  },

  /**
   * 保存用户偏好设置
   */
  saveUserPreferences() {
    const prefs = {
      tempo: this.data.currentTempo,
      soundType: this.data.soundType,
      beatsPerMeasure: this.data.beatsPerMeasure
    };
    
    storage.savePreferences(prefs);
  },

  /**
   * 保存会话统计
   */
  saveSessionStats(timingStats) {
    if (this.data.sessionStartTime && this.data.beatCount > 0) {
      const sessionData = {
        duration: this.data.sessionDuration,
        beatCount: this.data.beatCount,
        tempo: this.data.currentTempo,
        soundType: this.data.soundType,
        accuracy: timingStats.averageAccuracy || 0
      };
      
      storage.updateSessionStats(sessionData);
    }
  },

  /**
   * 声音类型变化
   */
  onSoundTypeChange(e) {
    const newSoundType = e.currentTarget.dataset.type;
    
    if (!newSoundType || !['voice', 'wooden-fish'].includes(newSoundType)) {
      this.showError('无效的声音类型');
      return;
    }

    try {
      // 更新声音类型
      this.setData({ 
        soundType: newSoundType,
        currentBeat: 1, // 重置节拍计数
        displayBeat: 1
      });

      // 保存用户偏好
      this.saveUserPreferences();

      // 测试新声音类型
      this.testNewSoundType(newSoundType);

      console.log('声音类型已切换至:', newSoundType);
      
      wx.showToast({
        title: newSoundType === 'voice' ? '已切换至人声' : '已切换至木鱼声',
        icon: 'success',
        duration: 1500
      });
    } catch (error) {
      console.error('切换声音类型异常:', error);
      this.showError('切换声音类型失败');
    }
  },

  /**
   * 测试新声音类型
   */
  async testNewSoundType(soundType) {
    try {
      // 如果正在播放，不需要测试音频（会在下一个节拍自动使用新声音）
      if (this.data.isPlaying) {
        return;
      }

      // 播放测试音频
      const testResult = await audioManager.testAudio(soundType);
      if (!testResult.success) {
        console.warn('声音测试失败:', testResult.error);
      }
    } catch (error) {
      console.warn('声音测试异常:', error);
    }
  },

  /**
   * 设置每小节节拍数
   */
  setBeatsPerMeasure(e) {
    const newBeats = parseInt(e.currentTarget.dataset.beats);
    
    if (!newBeats || newBeats < 2 || newBeats > 6) {
      this.showError('无效的节拍数');
      return;
    }

    try {
      // 如果正在播放，先停止
      if (this.data.isPlaying) {
        this.stopMetronome();
      }

      // 更新节拍数
      this.setData({ 
        beatsPerMeasure: newBeats,
        currentBeat: 1, // 重置当前节拍
        displayBeat: 1
      });

      // 保存用户偏好
      this.saveUserPreferences();

      console.log('节拍数已设置为:', newBeats);
      
      // 为超过6拍的设置添加特殊提示
      if (newBeats > 6) {
        wx.showToast({
          title: `已设置为${newBeats}拍 (第7+拍复用1-6声音)`,
          icon: 'success',
          duration: 2500
        });
      } else {
        wx.showToast({
          title: `已设置为${newBeats}拍`,
          icon: 'success',
          duration: 1500
        });
      }
    } catch (error) {
      console.error('设置节拍数异常:', error);
      this.showError('设置节拍数失败: ' + error.message);
    }
  }
});