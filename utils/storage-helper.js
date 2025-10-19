// utils/storage-helper.js - StorageHelper utility class for user preferences persistence

const STORAGE_KEYS = {
  PREFERENCES: 'metronome_preferences',
  SESSION_HISTORY: 'metronome_sessions',
  USER_STATS: 'metronome_stats'
};

const DEFAULT_PREFERENCES = {
  tempo: 120,
  soundType: 'voice',
  volume: 0.8,
  sessionCount: 0,
  totalBeats: 0,
  lastUsed: null
};

const storageHelper = {
  /**
   * 保存用户偏好设置
   * @param {object} prefs - 偏好设置对象
   * @returns {object} 保存结果
   */
  savePreferences(prefs) {
    try {
      // 验证输入数据
      const validatedPrefs = this._validatePreferences(prefs);
      
      // 获取现有偏好设置
      const existingPrefs = this.loadPreferences();
      
      // 合并新设置
      const mergedPrefs = {
        ...existingPrefs.data,
        ...validatedPrefs,
        lastUsed: new Date().toISOString()
      };

      // 保存到本地存储
      wx.setStorageSync(STORAGE_KEYS.PREFERENCES, mergedPrefs);
      
      console.log('用户偏好设置已保存:', mergedPrefs);
      
      return {
        success: true,
        saved: mergedPrefs
      };
    } catch (error) {
      console.error('保存用户偏好设置失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * 加载用户偏好设置
   * @returns {object} 加载结果
   */
  loadPreferences() {
    try {
      const savedPrefs = wx.getStorageSync(STORAGE_KEYS.PREFERENCES);
      
      if (!savedPrefs) {
        // 首次使用，返回默认设置
        console.log('首次使用，加载默认偏好设置');
        return {
          success: true,
          data: { ...DEFAULT_PREFERENCES },
          isFirstTime: true
        };
      }

      // 验证并填充缺失的字段
      const validatedPrefs = this._validatePreferences(savedPrefs, true);
      
      return {
        success: true,
        data: validatedPrefs,
        isFirstTime: false
      };
    } catch (error) {
      console.error('加载用户偏好设置失败:', error);
      
      // 返回默认设置作为后备
      return {
        success: false,
        data: { ...DEFAULT_PREFERENCES },
        error: error.message,
        fallbackUsed: true
      };
    }
  },

  /**
   * 更新会话统计信息
   * @param {object} sessionData - 会话数据
   * @returns {object} 更新结果
   */
  updateSessionStats(sessionData) {
    try {
      const {
        duration,
        beatCount,
        tempo,
        soundType,
        accuracy
      } = sessionData;

      // 获取当前偏好设置
      const prefs = this.loadPreferences();
      const currentPrefs = prefs.data;

      // 更新统计信息
      const updatedPrefs = {
        ...currentPrefs,
        sessionCount: (currentPrefs.sessionCount || 0) + 1,
        totalBeats: (currentPrefs.totalBeats || 0) + beatCount,
        lastUsed: new Date().toISOString()
      };

      // 保存更新后的偏好设置
      wx.setStorageSync(STORAGE_KEYS.PREFERENCES, updatedPrefs);

      // 保存会话历史记录
      this._saveSessionHistory({
        timestamp: new Date().toISOString(),
        duration,
        beatCount,
        tempo,
        soundType,
        accuracy
      });

      console.log('会话统计已更新:', updatedPrefs);

      return {
        success: true,
        updatedStats: {
          sessionCount: updatedPrefs.sessionCount,
          totalBeats: updatedPrefs.totalBeats
        }
      };
    } catch (error) {
      console.error('更新会话统计失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * 获取用户统计信息
   * @returns {object} 统计信息
   */
  getUserStats() {
    try {
      const prefs = this.loadPreferences();
      const sessions = this._loadSessionHistory();

      const stats = {
        totalSessions: prefs.data.sessionCount || 0,
        totalBeats: prefs.data.totalBeats || 0,
        averageSessionDuration: 0,
        favoriteTempos: {},
        favoriteSoundType: 'voice',
        lastUsed: prefs.data.lastUsed
      };

      // 计算会话历史统计
      if (sessions.length > 0) {
        const totalDuration = sessions.reduce((sum, session) => sum + (session.duration || 0), 0);
        stats.averageSessionDuration = totalDuration / sessions.length;

        // 统计最常用的tempo
        const tempoCount = {};
        sessions.forEach(session => {
          const tempo = session.tempo;
          tempoCount[tempo] = (tempoCount[tempo] || 0) + 1;
        });
        
        stats.favoriteTempos = tempoCount;

        // 统计最常用的声音类型
        const soundTypeCount = { voice: 0, 'wooden-fish': 0 };
        sessions.forEach(session => {
          if (soundTypeCount[session.soundType] !== undefined) {
            soundTypeCount[session.soundType]++;
          }
        });
        
        stats.favoriteSoundType = soundTypeCount.voice >= soundTypeCount['wooden-fish'] ? 'voice' : 'wooden-fish';
      }

      return {
        success: true,
        data: stats
      };
    } catch (error) {
      console.error('获取用户统计信息失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * 清除所有存储数据
   * @returns {object} 清除结果
   */
  clearAllData() {
    try {
      wx.removeStorageSync(STORAGE_KEYS.PREFERENCES);
      wx.removeStorageSync(STORAGE_KEYS.SESSION_HISTORY);
      wx.removeStorageSync(STORAGE_KEYS.USER_STATS);
      
      console.log('所有存储数据已清除');
      
      return {
        success: true,
        message: '所有数据已清除'
      };
    } catch (error) {
      console.error('清除存储数据失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * 验证偏好设置数据
   * @param {object} prefs - 偏好设置对象
   * @param {boolean} fillMissing - 是否填充缺失字段
   * @returns {object} 验证后的偏好设置
   * @private
   */
  _validatePreferences(prefs, fillMissing = false) {
    const validated = fillMissing ? { ...DEFAULT_PREFERENCES } : {};

    // 验证tempo
    if (prefs.tempo !== undefined) {
      const tempo = parseInt(prefs.tempo);
      if (tempo >= 40 && tempo <= 200) {
        validated.tempo = tempo;
      } else if (!fillMissing) {
        throw new Error(`Invalid tempo: ${prefs.tempo}. Must be between 40 and 200.`);
      }
    }

    // 验证soundType
    if (prefs.soundType !== undefined) {
      if (['voice', 'wooden-fish'].includes(prefs.soundType)) {
        validated.soundType = prefs.soundType;
      } else if (!fillMissing) {
        throw new Error(`Invalid soundType: ${prefs.soundType}. Must be 'voice' or 'wooden-fish'.`);
      }
    }

    // 验证volume
    if (prefs.volume !== undefined) {
      const volume = parseFloat(prefs.volume);
      if (volume >= 0 && volume <= 1) {
        validated.volume = volume;
      } else if (!fillMissing) {
        throw new Error(`Invalid volume: ${prefs.volume}. Must be between 0 and 1.`);
      }
    }

    // 验证统计数据
    if (prefs.sessionCount !== undefined) {
      validated.sessionCount = Math.max(0, parseInt(prefs.sessionCount) || 0);
    }

    if (prefs.totalBeats !== undefined) {
      validated.totalBeats = Math.max(0, parseInt(prefs.totalBeats) || 0);
    }

    if (prefs.lastUsed !== undefined) {
      validated.lastUsed = prefs.lastUsed;
    }

    return validated;
  },

  /**
   * 保存会话历史记录
   * @param {object} session - 会话数据
   * @private
   */
  _saveSessionHistory(session) {
    try {
      let sessions = this._loadSessionHistory();
      
      sessions.push(session);
      
      // 只保留最近50个会话
      if (sessions.length > 50) {
        sessions = sessions.slice(-50);
      }

      wx.setStorageSync(STORAGE_KEYS.SESSION_HISTORY, sessions);
    } catch (error) {
      console.error('保存会话历史失败:', error);
    }
  },

  /**
   * 加载会话历史记录
   * @returns {Array} 会话历史数组
   * @private
   */
  _loadSessionHistory() {
    try {
      const sessions = wx.getStorageSync(STORAGE_KEYS.SESSION_HISTORY);
      return Array.isArray(sessions) ? sessions : [];
    } catch (error) {
      console.error('加载会话历史失败:', error);
      return [];
    }
  },

  /**
   * 导出所有数据（用于备份）
   * @returns {object} 导出结果
   */
  exportData() {
    try {
      const preferences = this.loadPreferences();
      const sessions = this._loadSessionHistory();
      const stats = this.getUserStats();

      const exportData = {
        version: '1.0.0',
        exportTime: new Date().toISOString(),
        preferences: preferences.data,
        sessions: sessions,
        stats: stats.data
      };

      return {
        success: true,
        data: exportData
      };
    } catch (error) {
      console.error('导出数据失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
};

module.exports = storageHelper;