class DrumMachine {
    constructor() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.audioContext.createGain();
        this.masterGain.connect(this.audioContext.destination);
        this.masterGain.gain.value = 0.7;
        
        this.currentSoundElement = document.getElementById('current-sound');
        this.volumeSlider = document.getElementById('volume');
        this.volumeValue = document.getElementById('volume-value');
        this.bpmSlider = document.getElementById('bpm');
        this.bpmValue = document.getElementById('bpm-value');
        
        this.sequence = {
            steps: 16,
            currentStep: 0,
            isPlaying: false,
            interval: null,
            pattern: this.createEmptyPattern()
        };
        
        this.setupEventListeners();
        this.createSequenceGrid();
        this.updateVolume();
    }
    
    createEmptyPattern() {
        const pattern = {};
        const sounds = ['kick', 'snare', 'hihat', 'clap', 'tom1', 'tom2', 'cymbal', 'openhat'];
        sounds.forEach(sound => {
            pattern[sound] = Array(this.sequence.steps).fill(false);
        });
        return pattern;
    }
    
    // Web Audio API Sound Generators
    playKick() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);
        
        gainNode.gain.setValueAtTime(1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }
    
    playSnare() {
        const noise = this.createNoise();
        const oscillator = this.audioContext.createOscillator();
        const noiseGain = this.audioContext.createGain();
        const oscGain = this.audioContext.createGain();
        
        noise.connect(noiseGain);
        oscillator.connect(oscGain);
        noiseGain.connect(this.masterGain);
        oscGain.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(180, this.audioContext.currentTime);
        
        noiseGain.gain.setValueAtTime(1, this.audioContext.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
        
        oscGain.gain.setValueAtTime(0.7, this.audioContext.currentTime);
        oscGain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        noise.start();
        oscillator.start();
        noise.stop(this.audioContext.currentTime + 0.2);
        oscillator.stop(this.audioContext.currentTime + 0.2);
    }
    
    playHiHat() {
        const noise = this.createNoise();
        const gainNode = this.audioContext.createGain();
        
        noise.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        const bandpass = this.audioContext.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.value = 10000;
        noise.connect(bandpass);
        bandpass.connect(gainNode);
        
        gainNode.gain.setValueAtTime(1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        noise.start();
        noise.stop(this.audioContext.currentTime + 0.1);
    }
    
    playClap() {
        const noise = this.createNoise();
        const gainNode = this.audioContext.createGain();
        
        noise.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.setValueAtTime(1, this.audioContext.currentTime + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
        
        noise.start();
        noise.stop(this.audioContext.currentTime + 0.2);
    }
    
    playTom1() {
        this.playTom(200, 80);
    }
    
    playTom2() {
        this.playTom(120, 60);
    }
    
    playTom(startFreq, endFreq) {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        oscillator.frequency.setValueAtTime(startFreq, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(endFreq, this.audioContext.currentTime + 0.3);
        
        gainNode.gain.setValueAtTime(0.7, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }
    
    playCymbal() {
        const noise = this.createNoise();
        const gainNode = this.audioContext.createGain();
        
        noise.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        gainNode.gain.setValueAtTime(0.8, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);
        
        noise.start();
        noise.stop(this.audioContext.currentTime + 1);
    }
    
    playOpenHat() {
        const noise = this.createNoise();
        const gainNode = this.audioContext.createGain();
        
        noise.connect(gainNode);
        gainNode.connect(this.masterGain);
        
        const highpass = this.audioContext.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 5000;
        noise.connect(highpass);
        highpass.connect(gainNode);
        
        gainNode.gain.setValueAtTime(0.6, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
        
        noise.start();
        noise.stop(this.audioContext.currentTime + 0.3);
    }
    
    createNoise() {
        const bufferSize = this.audioContext.sampleRate * 2;
        const noiseBuffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }
        
        const noise = this.audioContext.createBufferSource();
        noise.buffer = noiseBuffer;
        return noise;
    }
    
    setupEventListeners() {
        // Drum pad clicks
        document.querySelectorAll('.drum-pad').forEach(pad => {
            pad.addEventListener('click', () => {
                const sound = pad.getAttribute('data-sound');
                this.playSound(sound);
            });
        });
        
        // Keyboard events
        document.addEventListener('keydown', (event) => {
            this.handleKeyPress(event);
        });
        
        // Volume control
        this.volumeSlider.addEventListener('input', () => {
            this.updateVolume();
        });
        
        // BPM control
        this.bpmSlider.addEventListener('input', () => {
            this.updateBPM();
        });
        
        // Sequence controls
        document.getElementById('play-sequence').addEventListener('click', () => {
            this.toggleSequence();
        });
        
        document.getElementById('stop-sequence').addEventListener('click', () => {
            this.stopSequence();
        });
        
        document.getElementById('clear-sequence').addEventListener('click', () => {
            this.clearSequence();
        });
        
        document.getElementById('random-sequence').addEventListener('click', () => {
            this.generateRandomSequence();
        });
    }
    
    createSequenceGrid() {
        const grid = document.getElementById('sequence-grid');
        grid.innerHTML = '';
        
        for (let i = 0; i < this.sequence.steps; i++) {
            const step = document.createElement('div');
            step.className = 'step';
            step.setAttribute('data-step', i);
            
            step.addEventListener('click', () => {
                this.toggleStep(step, i);
            });
            
            grid.appendChild(step);
        }
    }
    
    toggleStep(stepElement, stepIndex) {
        const sound = this.getSelectedSound();
        if (sound) {
            this.sequence.pattern[sound][stepIndex] = !this.sequence.pattern[sound][stepIndex];
            stepElement.classList.toggle('active', this.sequence.pattern[sound][stepIndex]);
        }
    }
    
    getSelectedSound() {
        // For simplicity, use kick as the default sound for sequencer
        return 'kick';
    }
    
    playSound(soundName) {
        // Resume audio context if it's suspended (required for Chrome autoplay policy)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        switch(soundName) {
            case 'kick':
                this.playKick();
                break;
            case 'snare':
                this.playSnare();
                break;
            case 'hihat':
                this.playHiHat();
                break;
            case 'clap':
                this.playClap();
                break;
            case 'tom1':
                this.playTom1();
                break;
            case 'tom2':
                this.playTom2();
                break;
            case 'cymbal':
                this.playCymbal();
                break;
            case 'openhat':
                this.playOpenHat();
                break;
        }
        
        // Visual feedback
        this.showCurrentSound(soundName);
        this.animatePad(soundName);
    }
    
    showCurrentSound(soundName) {
        const displayName = soundName.charAt(0).toUpperCase() + soundName.slice(1);
        this.currentSoundElement.textContent = displayName;
        this.currentSoundElement.classList.add('playing');
        
        setTimeout(() => {
            this.currentSoundElement.classList.remove('playing');
        }, 300);
    }
    
    animatePad(soundName) {
        const pad = document.querySelector(`[data-sound="${soundName}"]`);
        if (pad) {
            pad.classList.add('playing');
            setTimeout(() => {
                pad.classList.remove('playing');
            }, 150);
        }
    }
    
    handleKeyPress(event) {
        const keyMap = {
            '81': 'kick',    // Q
            '87': 'snare',   // W
            '69': 'hihat',   // E
            '82': 'clap',    // R
            '65': 'tom1',    // A
            '83': 'tom2',    // S
            '68': 'cymbal',  // D
            '70': 'openhat'  // F
        };
        
        const sound = keyMap[event.keyCode];
        if (sound && !event.repeat) {
            this.playSound(sound);
        }
    }
    
    updateVolume() {
        const volume = this.volumeSlider.value / 100;
        this.masterGain.gain.value = volume;
        this.volumeValue.textContent = `${this.volumeSlider.value}%`;
    }
    
    updateBPM() {
        this.bpmValue.textContent = this.bpmSlider.value;
        if (this.sequence.isPlaying) {
            this.stopSequence();
            this.startSequence();
        }
    }
    
    toggleSequence() {
        if (this.sequence.isPlaying) {
            this.stopSequence();
        } else {
            this.startSequence();
        }
    }
    
    startSequence() {
        this.sequence.isPlaying = true;
        this.sequence.currentStep = 0;
        
        const bpm = parseInt(this.bpmSlider.value);
        const stepDuration = (60 / bpm) * 1000 / 4; // 16th notes
        
        this.sequence.interval = setInterval(() => {
            this.playStep();
            this.sequence.currentStep = (this.sequence.currentStep + 1) % this.sequence.steps;
        }, stepDuration);
        
        document.getElementById('play-sequence').textContent = '⏸ Pause';
    }
    
    stopSequence() {
        this.sequence.isPlaying = false;
        clearInterval(this.sequence.interval);
        document.getElementById('play-sequence').textContent = '▶ Play';
        
        // Reset step highlighting
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('current');
        });
    }
    
    playStep() {
        // Resume audio context if needed
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        // Highlight current step
        document.querySelectorAll('.step').forEach((step, index) => {
            step.classList.toggle('current', index === this.sequence.currentStep);
        });
        
        // Play sounds for current step
        Object.keys(this.sequence.pattern).forEach(sound => {
            if (this.sequence.pattern[sound][this.sequence.currentStep]) {
                this.playSound(sound);
            }
        });
    }
    
    clearSequence() {
        this.sequence.pattern = this.createEmptyPattern();
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('active');
        });
    }
    
    generateRandomSequence() {
        this.clearSequence();
        
        Object.keys(this.sequence.pattern).forEach(sound => {
            for (let i = 0; i < this.sequence.steps; i++) {
                // 25% chance for each step to be active
                if (Math.random() < 0.25) {
                    this.sequence.pattern[sound][i] = true;
                    const stepElement = document.querySelector(`[data-step="${i}"]`);
                    if (stepElement) {
                        stepElement.classList.add('active');
                    }
                }
            }
        });
    }
}

// Theme switching functionality
function changeTheme(theme) {
    document.body.className = '';
    document.getElementById('drum-machine').className = 'drum-machine';
    
    if (theme === 'palette1') {
        document.body.classList.add('theme-palette1');
    } else if (theme === 'palette2') {
        document.body.classList.add('theme-palette2');
    } else if (theme === 'palette3') {
        document.body.classList.add('theme-palette3');
    }
}

// Initialize drum machine when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const drumMachine = new DrumMachine();
    
    // Set default theme
    changeTheme('palette1');
    
    // Add click handler to resume audio context on first user interaction
    document.body.addEventListener('click', function initAudio() {
        if (drumMachine.audioContext.state === 'suspended') {
            drumMachine.audioContext.resume();
        }
        document.body.removeEventListener('click', initAudio);
    });
});