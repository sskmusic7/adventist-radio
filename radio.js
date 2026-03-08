// Wait for DOM to load
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, initializing custom radio player...');
  
const audio = document.getElementById('audio');
const playBtn = document.getElementById('playBtn');
const volumeSlider = document.getElementById('volume');
const led = document.getElementById('led');
const statusText = document.getElementById('statusText');
const canvas = document.getElementById('visualizer');
  const progressBar = document.getElementById('progressBar');
  const progressContainer = document.getElementById('progressContainer');
  const progressHandle = document.getElementById('progressHandle');
  const timeDisplay = document.getElementById('timeDisplay');
  const rewindBtn = document.getElementById('rewindBtn');
  const forwardBtn = document.getElementById('forwardBtn');
  const liveBtn = document.getElementById('liveBtn');
  
  console.log('Elements found:', {
    audio: audio,
    playBtn: playBtn,
    volumeSlider: volumeSlider,
    led: led,
    statusText: statusText,
    canvas: canvas,
    progressBar: progressBar,
    rewindBtn: rewindBtn,
    forwardBtn: forwardBtn,
    liveBtn: liveBtn
  });

  if (!audio) {
    console.error('Audio element not found!');
    return;
  }

  // Set proxy stream URL
  const streamUrl = '/radio/;stream.mp3';
  console.log('Setting audio source to:', streamUrl);
  audio.src = streamUrl;

  // Add event listeners for debugging
  audio.addEventListener('loadstart', () => {
    console.log('Audio loading started');
    statusText.textContent = 'Loading...';
    led.className = 'led loading';
  });

  audio.addEventListener('canplay', () => {
    console.log('Audio can play');
    statusText.textContent = 'Ready to play';
    led.className = 'led';
  });

  audio.addEventListener('error', (e) => {
    console.error('Audio error:', e);
    console.error('Audio error details:', audio.error);
    statusText.textContent = 'Error loading stream';
    led.className = 'led';
  });

  audio.addEventListener('playing', () => {
    console.log('Audio playing');
    statusText.textContent = 'Playing';
    led.className = 'led playing';
    playBtn.classList.add('playing');
    playBtn.innerHTML = '⏸';
  });

  audio.addEventListener('pause', () => {
    console.log('Audio paused');
    statusText.textContent = 'Paused';
    led.className = 'led';
    playBtn.classList.remove('playing');
    playBtn.innerHTML = '▶';
  });

  audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
      const progress = (audio.currentTime / audio.duration) * 100;
      progressBar.style.width = progress + '%';
      progressHandle.style.left = progress + '%';
      
      // Update time display
      const currentTime = formatTime(audio.currentTime);
      const duration = formatTime(audio.duration);
      timeDisplay.textContent = `${currentTime} / ${duration}`;
    }
  });

  // Format time in MM:SS
  function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // Play/Pause button handler
  playBtn.addEventListener('click', () => {
    console.log('Play/Pause button clicked');
    console.log('Audio element state:', {
      paused: audio.paused,
      readyState: audio.readyState,
      networkState: audio.networkState,
      src: audio.src
    });
    
    if (audio.paused) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          console.log('Play successful');
          statusText.textContent = 'Playing';
          led.className = 'led playing';
          playBtn.classList.add('playing');
          playBtn.innerHTML = '⏸';
        }).catch(err => {
          console.error('Play error:', err);
          statusText.textContent = 'Play failed: ' + err.message;
          led.className = 'led';
        });
      }
    } else {
  audio.pause();
  statusText.textContent = 'Paused';
      led.className = 'led';
      playBtn.classList.remove('playing');
      playBtn.innerHTML = '▶';
    }
  });

  // Progress bar click handler
  progressContainer.addEventListener('click', (e) => {
    if (audio.duration) {
      const rect = progressContainer.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const clickTime = (clickX / width) * audio.duration;
      audio.currentTime = clickTime;
    }
  });

  // Rewind button handler
  rewindBtn.addEventListener('click', () => {
    if (audio.currentTime) {
      audio.currentTime = Math.max(0, audio.currentTime - 10);
      console.log('Rewound 10 seconds');
    }
  });

  // Forward button handler
  forwardBtn.addEventListener('click', () => {
    if (audio.duration && audio.currentTime) {
      audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
      console.log('Forwarded 10 seconds');
    }
  });

  // Live sync button handler
  liveBtn.addEventListener('click', () => {
    // For live streams, we can't actually seek to "live" but we can reset to current position
    // This is more of a visual indicator that you're listening to live content
    liveBtn.classList.toggle('active');
    if (liveBtn.classList.contains('active')) {
      statusText.textContent = 'Live mode active';
      console.log('Live mode activated');
    } else {
      statusText.textContent = 'Playing';
      console.log('Live mode deactivated');
    }
  });

  // Enhanced progress bar with handle
  let isDragging = false;

  progressContainer.addEventListener('mousedown', (e) => {
    isDragging = true;
    updateProgressFromMouse(e);
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      updateProgressFromMouse(e);
    }
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
  });

  function updateProgressFromMouse(e) {
    if (audio.duration) {
      const rect = progressContainer.getBoundingClientRect();
      const clickX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      const progress = (clickX / rect.width) * 100;
      const newTime = (clickX / rect.width) * audio.duration;
      
      progressBar.style.width = progress + '%';
      progressHandle.style.left = progress + '%';
      audio.currentTime = newTime;
    }
  }

  // Volume handler
  volumeSlider.addEventListener('input', () => {
  audio.volume = volumeSlider.value;
  });

  // Test if we can access the audio element
  console.log('Audio element properties:', {
    src: audio.src,
    paused: audio.paused,
    readyState: audio.readyState,
    networkState: audio.networkState
  });

  // Enhanced visualization
  if (canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    // Create animated bars for visualizer
    const bars = 50;
    const barWidth = canvas.width / bars;
    const barData = new Array(bars).fill(0);

    function drawVisualizer() {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Generate random bar heights for demo (replace with actual audio data later)
      for (let i = 0; i < bars; i++) {
        if (audio.paused) {
          barData[i] *= 0.9; // Fade out when paused
        } else {
          barData[i] = Math.random() * 100; // Random heights when playing
        }
        
        const barHeight = (barData[i] / 100) * canvas.height;
        const x = i * barWidth;
        const y = canvas.height - barHeight;
        
        // Create gradient for bars
        const gradient = ctx.createLinearGradient(x, y, x, canvas.height);
        gradient.addColorStop(0, '#e74c3c');
        gradient.addColorStop(0.5, '#f39c12');
        gradient.addColorStop(1, '#3498db');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth - 2, barHeight);
      }
      
      requestAnimationFrame(drawVisualizer);
}
    
    drawVisualizer();
  }
});
