# QuickStart: Music Metronome WeChat Mini Program

## Development Setup

### Prerequisites
- WeChat Developer Tools (latest version)
- WeChat Mini Program development account
- Audio files for voice counting and wooden fish sounds

### Initial Setup

1. **Create new WeChat Mini Program project**:
   ```bash
   # In WeChat Developer Tools
   # Create new project with empty template
   # Set AppID and project name
   ```

2. **Install development dependencies**:
   ```bash
   # No external dependencies required
   # All functionality uses WeChat Mini Program APIs
   ```

3. **Project structure setup**:
   ```bash
   # Create directory structure as defined in plan.md
   mkdir -p pages/index pages/settings utils assets/audio/voice assets/audio/wooden-fish assets/images
   ```

### Audio Assets

1. **Voice counting audio files** (required):
   - `assets/audio/voice/1.mp3` - Chinese "一" pronunciation
   - `assets/audio/voice/2.mp3` - Chinese "二" pronunciation  
   - `assets/audio/voice/3.mp3` - Chinese "三" pronunciation
   - `assets/audio/voice/4.mp3` - Chinese "四" pronunciation

2. **Wooden fish audio file** (required):
   - `assets/audio/wooden-fish/beat.mp3` - Traditional wooden fish percussion sound

3. **Audio requirements**:
   - Format: MP3, 44.1kHz, 16-bit
   - Duration: 0.5-1.0 seconds maximum
   - File size: <50KB each for optimal loading
   - No silence padding (precise start/end timing)

### Core Implementation Files

#### 1. App Configuration (`app.json`)
```json
{
  "pages": [
    "pages/index/index"
  ],
  "window": {
    "navigationBarTitleText": "音乐节拍器",
    "navigationBarBackgroundColor": "#000000",
    "navigationBarTextStyle": "white",
    "backgroundColor": "#ffffff"
  },
  "sitemapLocation": "sitemap.json"
}
```

#### 2. Main Page Logic (`pages/index/index.js`)
```javascript
const audioManager = require('../../utils/audio-manager.js');
const tempoCalculator = require('../../utils/tempo-calculator.js');
const storage = require('../../utils/storage-helper.js');

Page({
  data: {
    isPlaying: false,
    currentTempo: 120,
    soundType: 'voice', // 'voice' | 'wooden-fish'
    currentBeat: 1,
    beatCount: 0
  },

  onLoad() {
    // Initialize audio manager
    audioManager.preloadAudio();
    
    // Load user preferences
    const prefs = storage.loadPreferences();
    this.setData({
      currentTempo: prefs.tempo || 120,
      soundType: prefs.soundType || 'voice'
    });
  },

  onTapPlay() {
    if (this.data.isPlaying) {
      this.stopMetronome();
    } else {
      this.startMetronome();
    }
  },

  startMetronome() {
    const interval = tempoCalculator.calculateInterval(this.data.currentTempo);
    
    this.setData({ isPlaying: true });
    
    // Start timing engine
    this.timingInterval = setInterval(() => {
      this.playBeat();
    }, interval);
  },

  stopMetronome() {
    clearInterval(this.timingInterval);
    this.setData({ 
      isPlaying: false,
      currentBeat: 1,
      beatCount: 0
    });
  },

  playBeat() {
    const { soundType, currentBeat } = this.data;
    
    // Play audio
    audioManager.playBeat(soundType, currentBeat);
    
    // Update beat counter
    const nextBeat = soundType === 'voice' ? (currentBeat % 4) + 1 : 1;
    this.setData({
      currentBeat: nextBeat,
      beatCount: this.data.beatCount + 1
    });
  },

  onTempoChange(e) {
    const newTempo = parseInt(e.detail.value);
    this.setData({ currentTempo: newTempo });
    
    // Save preference
    storage.savePreferences({
      tempo: newTempo,
      soundType: this.data.soundType
    });
    
    // Restart if playing
    if (this.data.isPlaying) {
      this.stopMetronome();
      this.startMetronome();
    }
  },

  onSoundTypeChange(e) {
    const newType = e.detail.value;
    this.setData({ soundType: newType });
    
    storage.savePreferences({
      tempo: this.data.currentTempo,
      soundType: newType
    });
  }
});
```

### Essential Utilities

#### Audio Manager (`utils/audio-manager.js`)
```javascript
// Audio context management
let audioContexts = {};

function preloadAudio() {
  // Voice files
  for (let i = 1; i <= 4; i++) {
    audioContexts[`voice_${i}`] = wx.createInnerAudioContext();
    audioContexts[`voice_${i}`].src = `/assets/audio/voice/${i}.mp3`;
  }
  
  // Wooden fish
  audioContexts.woodenFish = wx.createInnerAudioContext();
  audioContexts.woodenFish.src = '/assets/audio/wooden-fish/beat.mp3';
}

function playBeat(soundType, beatNumber) {
  let audioContext;
  
  if (soundType === 'voice') {
    audioContext = audioContexts[`voice_${beatNumber}`];
  } else {
    audioContext = audioContexts.woodenFish;
  }
  
  if (audioContext) {
    audioContext.stop();
    audioContext.play();
  }
}

module.exports = {
  preloadAudio,
  playBeat
};
```

#### Tempo Calculator (`utils/tempo-calculator.js`)
```javascript
function calculateInterval(bpm) {
  // Convert BPM to milliseconds between beats
  return Math.round(60000 / bpm);
}

function validateTempo(bpm) {
  return bpm >= 40 && bpm <= 200 && Number.isInteger(bpm);
}

module.exports = {
  calculateInterval,
  validateTempo
};
```

### Testing

#### Manual Testing Checklist
1. **Audio Loading**: Verify all audio files load without errors
2. **Tempo Accuracy**: Use external metronome to verify timing
3. **Sound Switching**: Test seamless switching between voice/wooden fish
4. **Persistence**: Close/reopen app to verify settings persistence
5. **Edge Cases**: Test minimum (40 BPM) and maximum (200 BPM) tempos

#### WeChat Developer Tools Testing
1. Use Console for timing measurements
2. Test on different simulated devices
3. Verify audio playback in simulator
4. Check package size limits

### Deployment

1. **Upload for review**:
   - Ensure all audio files are included
   - Test on real devices before submission
   - Verify package size < 2MB

2. **WeChat Mini Program requirements**:
   - Valid business license (if commercial)
   - Content compliance review
   - Privacy policy if storing user data

### Performance Tips

- Preload all audio files at app startup
- Use `wx.createInnerAudioContext()` for precise timing
- Implement timing drift correction for long sessions
- Optimize audio file sizes for faster loading
- Test battery usage during extended practice sessions

### Troubleshooting

**Audio not playing**: Check file paths and format compatibility  
**Timing drift**: Implement compensation using `performance.now()`  
**App crashes**: Verify audio context management and memory cleanup  
**Poor performance**: Optimize audio file sizes and preloading strategy