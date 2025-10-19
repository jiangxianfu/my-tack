/**
 * 音频管理器 - MP3版本
 * 管理节拍器的音频播放功能
 */

class AudioManager {
  constructor() {
    this.audioContexts = {};
    this.voiceFiles = [];
    this.woodenFishFile = null;
    this.isLoaded = false;
    this.volume = 0.7;
    this.loadingPromises = [];
    
    console.log('🎵 音频管理器初始化 (MP3版本)');
  }

  /**
   * 预加载所有音频文件
   */
  async preloadAudio() {
    const startTime = Date.now();
    this.loadingPromises = [];

    try {
      console.log('🔄 开始预加载音频文件 (MP3格式)...');
      
      // 预加载中文语音文件 (1.mp3, 2.mp3, 3.mp3, 4.mp3, 5.mp3, 6.mp3)
      const voicePromises = [];
      for (let i = 1; i <= 6; i++) {
        const audioPath = `/assets/audio/voice/${i}.mp3`;
        console.log(`🎵 准备加载人声文件: ${audioPath}`);
        const promise = this._loadAudioFile(`voice_${i}`, audioPath);
        voicePromises.push(promise);
        this.loadingPromises.push(promise);
      }

      // 预加载木鱼声文件
      const woodenFishPath = '/assets/audio/wooden-fish/beat.mp3';
      console.log(`🥢 准备加载木鱼文件: ${woodenFishPath}`);
      const woodenFishPromise = this._loadAudioFile('wooden_fish', woodenFishPath);
      this.loadingPromises.push(woodenFishPromise);

      // 等待所有音频文件加载完成
      await Promise.all(this.loadingPromises);

      // 设置音频上下文数组
      this.voiceFiles = [
        this.audioContexts.voice_1,
        this.audioContexts.voice_2, 
        this.audioContexts.voice_3,
        this.audioContexts.voice_4,
        this.audioContexts.voice_5,
        this.audioContexts.voice_6
      ];
      
      this.woodenFishFile = this.audioContexts.wooden_fish;
      this.isLoaded = true;

      const loadTime = Date.now() - startTime;
      console.log(`✅ 音频预加载完成，耗时: ${loadTime}ms (MP3格式)`);

    } catch (error) {
      console.error('❌ 音频预加载失败:', error);
      this.isLoaded = false;
      throw error;
    }
  }

  /**
   * 加载单个音频文件
   */
  _loadAudioFile(key, src) {
    console.log(`🔄 开始加载音频文件: ${key} -> ${src}`);
    
    return new Promise((resolve, reject) => {
      try {
        const audioContext = wx.createInnerAudioContext();
        
        console.log(`📱 创建音频上下文成功: ${key}`);
        
        audioContext.src = src;
        audioContext.volume = this.volume;
        audioContext.autoplay = false;
        audioContext.loop = false;

        console.log(`⚙️  音频上下文配置完成: ${key}, src=${audioContext.src}`);

        // 音频加载成功
        audioContext.onCanplay(() => {
          console.log(`✅ 音频文件加载成功: ${key} -> ${src}`);
          this.audioContexts[key] = audioContext;
          resolve(audioContext);
        });

        // 音频加载失败
        audioContext.onError((error) => {
          console.error(`❌ 音频文件加载失败: ${key} -> ${src}`, error);
          console.warn(`📁 请检查文件是否存在: ${src}`);
          console.warn(`💡 错误详情:`, JSON.stringify(error, null, 2));
          
          // 创建静音替代
          const fallbackAudio = this._createSilentAudio();
          this.audioContexts[key] = fallbackAudio;
          resolve(fallbackAudio);
        });

      } catch (error) {
        console.error(`创建音频上下文失败: ${key}`, error);
        reject(error);
      }
    });
  }

  /**
   * 播放节拍声音
   */
  playBeat(soundType = 'voice', beatNumber = 1) {
    if (!this.isLoaded) {
      console.warn('⚠️  音频未加载完成，跳过播放');
      return false;
    }

    try {
      let audioContext;
      
      if (soundType === 'voice') {
        if (beatNumber < 1 || beatNumber > 6) {
          console.warn(`⚠️  超出范围的节拍数字: ${beatNumber}，将循环使用1-6`);
          // 对于超过6的拍子，循环使用1-6的声音文件
          const voiceIndex = ((beatNumber - 1) % 6) + 1;
          audioContext = this.voiceFiles[voiceIndex - 1];
        } else {
          // 直接使用对应的声音文件
          audioContext = this.voiceFiles[beatNumber - 1];
        }
      } else if (soundType === 'wooden-fish') {
        audioContext = this.woodenFishFile;
      } else {
        console.warn(`⚠️  未知的声音类型: ${soundType}`);
        return false;
      }

      if (!audioContext) {
        console.warn(`⚠️  音频上下文不存在: ${soundType}_${beatNumber}`);
        return false;
      }

      // 重置播放位置并播放
      audioContext.seek(0);
      audioContext.play();
      
      console.log(`🔊 播放音频: ${soundType}_${beatNumber}`);
      return true;

    } catch (error) {
      console.error('播放音频失败:', error);
      return false;
    }
  }

  /**
   * 创建静音音频上下文（占位用）
   */
  _createSilentAudio() {
    return {
      play: () => {},
      stop: () => {},
      pause: () => {},
      destroy: () => {},
      seek: () => {},
      volume: 0
    };
  }

  /**
   * 停止所有音频
   */
  stopAll() {
    Object.values(this.audioContexts).forEach(audioContext => {
      if (audioContext && typeof audioContext.stop === 'function') {
        audioContext.stop();
      }
    });
  }

  /**
   * 设置音量
   */
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    Object.values(this.audioContexts).forEach(audioContext => {
      if (audioContext && audioContext.volume !== undefined) {
        audioContext.volume = this.volume;
      }
    });
  }

  /**
   * 内存清理
   */
  cleanup() {
    try {
      this.stopAll();
      
      Object.keys(this.audioContexts).forEach(key => {
        const audioContext = this.audioContexts[key];
        if (audioContext && typeof audioContext.destroy === 'function') {
          audioContext.destroy();
        }
      });
      
      this.audioContexts = {};
      this.voiceFiles = [];
      this.woodenFishFile = null;
      this.isLoaded = false;
      
      console.log('🧹 音频资源清理完成');
    } catch (error) {
      console.error('❌ 音频资源清理失败:', error);
    }
  }
}

// 创建全局音频管理器实例
const audioManager = new AudioManager();

module.exports = audioManager;
