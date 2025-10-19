// utils/tempo-calculator.js - TimingEngine utility class with BPM calculation and drift correction

class TimingEngine {
  constructor() {
    this.intervalId = null;
    this.expectedTime = null;
    this.drift = 0;
    this.beatInterval = 500; // Default 120 BPM
    this.correctionThreshold = 2; // ±2ms accuracy requirement
    this.startTime = null;
    this.beatCount = 0;
    this.totalDrift = 0;
    this.onBeatCallback = null;
  }

  /**
   * 计算指定BPM的节拍间隔
   * @param {number} bpm - 节拍数每分钟 (40-200)
   * @returns {number} 节拍间隔（毫秒）
   */
  calculateInterval(bpm) {
    if (!this.validateTempo(bpm)) {
      throw new Error(`Invalid BPM: ${bpm}. Must be between 40 and 200.`);
    }
    
    this.beatInterval = Math.round(60000 / bpm);
    return this.beatInterval;
  }

  /**
   * 验证节拍速度是否在有效范围内
   * @param {number} bpm - 节拍数每分钟
   * @returns {boolean} 是否有效
   */
  validateTempo(bpm) {
    return typeof bpm === 'number' && 
           bpm >= 40 && 
           bpm <= 200 && 
           Number.isInteger(bpm);
  }

  /**
   * 开始精确计时循环
   * @param {function} callback - 每次节拍触发的回调函数
   * @param {number} bpm - 节拍速度
   * @returns {object} 计时信息
   */
  startTiming(callback, bpm) {
    if (this.intervalId) {
      this.stopTiming();
    }

    if (!callback || typeof callback !== 'function') {
      throw new Error('Callback function is required');
    }

    this.calculateInterval(bpm);
    this.onBeatCallback = callback;
    this.startTime = Date.now();
    this.expectedTime = this.startTime + this.beatInterval;
    this.beatCount = 0;
    this.drift = 0;
    this.totalDrift = 0;

    // 启动高精度计时器
    this.intervalId = setInterval(() => {
      this._executeBeat();
    }, this.beatInterval);

    return {
      success: true,
      intervalId: this.intervalId,
      startTime: this.startTime,
      beatInterval: this.beatInterval
    };
  }

  /**
   * 停止计时循环
   * @returns {object} 计时统计信息
   */
  stopTiming() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    const endTime = Date.now();
    const sessionDuration = this.startTime ? endTime - this.startTime : 0;
    const averageAccuracy = this.beatCount > 0 ? 
      Math.abs(this.totalDrift / this.beatCount) : 0;

    const stats = {
      success: true,
      totalDrift: this.totalDrift,
      averageAccuracy: Math.max(0, 100 - averageAccuracy), // 精度百分比
      beatCount: this.beatCount,
      sessionDuration: sessionDuration
    };

    // 重置状态
    this.expectedTime = null;
    this.startTime = null;
    this.beatCount = 0;
    this.drift = 0;
    this.totalDrift = 0;
    this.onBeatCallback = null;

    return stats;
  }

  /**
   * 执行单次节拍（内部方法）
   * @private
   */
  _executeBeat() {
    const currentTime = Date.now();
    
    // 计算时间偏差
    const timeDrift = currentTime - this.expectedTime;
    this.drift += timeDrift;
    this.totalDrift += Math.abs(timeDrift);
    this.beatCount++;

    // 执行回调
    if (this.onBeatCallback) {
      try {
        this.onBeatCallback({
          beatNumber: this.beatCount,
          actualTime: currentTime,
          expectedTime: this.expectedTime,
          drift: timeDrift,
          totalDrift: this.totalDrift
        });
      } catch (error) {
        console.error('Beat callback error:', error);
      }
    }

    // 设置下一次期望时间，应用偏差校正
    this.expectedTime += this.beatInterval;
    
    // 如果累积偏差超过阈值，进行校正
    if (Math.abs(this.drift) > this.correctionThreshold) {
      this.expectedTime -= this.drift;
      this.drift = 0;
    }
  }

  /**
   * 更新节拍速度（不中断播放）
   * @param {number} newBpm - 新的BPM值
   * @returns {boolean} 是否成功更新
   */
  updateTempo(newBpm) {
    if (!this.validateTempo(newBpm)) {
      return false;
    }

    const oldInterval = this.beatInterval;
    const newInterval = this.calculateInterval(newBpm);
    
    if (this.intervalId && this.expectedTime) {
      // 重新计算下一次期望时间
      const timePassed = Date.now() - (this.expectedTime - oldInterval);
      this.expectedTime = Date.now() + (newInterval - timePassed);
      
      // 重启计时器
      clearInterval(this.intervalId);
      this.intervalId = setInterval(() => {
        this._executeBeat();
      }, newInterval);
    }

    return true;
  }

  /**
   * 获取当前计时状态
   * @returns {object} 计时状态信息
   */
  getStatus() {
    return {
      isRunning: !!this.intervalId,
      beatInterval: this.beatInterval,
      currentBpm: Math.round(60000 / this.beatInterval),
      beatCount: this.beatCount,
      totalDrift: this.totalDrift,
      averageAccuracy: this.beatCount > 0 ? 
        Math.max(0, 100 - Math.abs(this.totalDrift / this.beatCount)) : 100
    };
  }
}

// 导出工具函数
const tempoCalculator = {
  TimingEngine,
  
  /**
   * 快速计算BPM对应的间隔
   * @param {number} bpm - 节拍数每分钟
   * @returns {number} 间隔毫秒数
   */
  calculateInterval(bpm) {
    if (bpm < 40 || bpm > 200 || !Number.isInteger(bpm)) {
      throw new Error(`Invalid BPM: ${bpm}`);
    }
    return Math.round(60000 / bpm);
  },

  /**
   * 验证节拍速度
   * @param {number} bpm - 节拍数每分钟
   * @returns {boolean} 是否有效
   */
  validateTempo(bpm) {
    return typeof bpm === 'number' && 
           bpm >= 40 && 
           bpm <= 200 && 
           Number.isInteger(bpm);
  },

  /**
   * BPM转换为文字描述
   * @param {number} bpm - 节拍数每分钟
   * @returns {string} 速度描述
   */
  getTempoDescription(bpm) {
    if (bpm < 60) return '极慢 (Largo)';
    if (bpm < 76) return '慢板 (Adagio)';
    if (bpm < 108) return '中板 (Andante)';
    if (bpm < 120) return '中快板 (Moderato)';
    if (bpm < 168) return '快板 (Allegro)';
    return '急板 (Presto)';
  }
};

module.exports = tempoCalculator;