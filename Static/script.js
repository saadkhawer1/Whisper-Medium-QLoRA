/* ===== Whisper QLoRA — Interactive Charts & Animations ===== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollReveal();
  initCharts();
  initBarAnimations();
});

/* ===== NAVBAR ===== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelectorAll('.nav-links a');

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });

  // Mobile toggle
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      navbar.classList.toggle('mobile-open');
    });
  }

  // Active link highlight on scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 100;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (link) {
        if (scrollY >= top && scrollY < top + height) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      }
    });
  });

  // Close mobile menu on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navbar.classList.remove('mobile-open');
    });
  });
}

/* ===== SCROLL REVEAL (Intersection Observer) ===== */
function initScrollReveal() {
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Don't unobserve — keeps it simple
      }
    });
  }, observerOptions);

  // Observe all reveal elements
  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger-children').forEach(el => {
    observer.observe(el);
  });
}

/* ===== CHARTS (Chart.js) ===== */
function initCharts() {
  createLossChart();
  createParamsChart();
  createMemoryChart();
  createSpeedChart();
}

/* --- Training Loss Curve --- */
function createLossChart() {
  const ctx = document.getElementById('lossChart');
  if (!ctx) return;

  new Chart(ctx.getContext('2d'), {
    type: 'line',
    data: {
      labels: ['Epoch 1', 'Epoch 2', 'Epoch 3'],
      datasets: [{
        label: 'Training Loss',
        data: [2.9659, 1.6819, 0.9148],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.08)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 3,
        pointRadius: 7,
        pointHoverRadius: 10,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            font: { family: 'Inter', size: 12, weight: 500 },
            color: '#6b7280',
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 20,
          }
        },
        tooltip: {
          backgroundColor: 'rgba(30, 27, 75, 0.9)',
          titleFont: { family: 'Inter', size: 13, weight: 600 },
          bodyFont: { family: 'JetBrains Mono', size: 12 },
          padding: 12,
          cornerRadius: 10,
          displayColors: false,
          callbacks: {
            label: (ctx) => `Loss: ${ctx.parsed.y.toFixed(4)}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            font: { family: 'Inter', size: 12, weight: 500 },
            color: '#9ca3af'
          }
        },
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(139, 92, 246, 0.06)',
            drawBorder: false,
          },
          ticks: {
            font: { family: 'JetBrains Mono', size: 11 },
            color: '#9ca3af',
            callback: (v) => v.toFixed(1)
          }
        }
      },
      animation: {
        duration: 1500,
        easing: 'easeOutCubic'
      }
    }
  });
}

/* --- Trainable Parameters Donut --- */
function createParamsChart() {
  const ctx = document.getElementById('paramsChart');
  if (!ctx) return;

  new Chart(ctx.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: ['Frozen Base (763.86M)', 'LoRA Trainable (12.58M)'],
      datasets: [{
        data: [763.86, 12.58],
        backgroundColor: [
          'rgba(156, 163, 175, 0.15)',
          '#8b5cf6',
        ],
        borderColor: [
          'rgba(156, 163, 175, 0.2)',
          '#7c3aed',
        ],
        borderWidth: 2,
        hoverOffset: 8,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { family: 'Inter', size: 11, weight: 500 },
            color: '#6b7280',
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 16,
          }
        },
        tooltip: {
          backgroundColor: 'rgba(30, 27, 75, 0.9)',
          titleFont: { family: 'Inter', size: 13, weight: 600 },
          bodyFont: { family: 'JetBrains Mono', size: 12 },
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct = ((ctx.parsed / total) * 100).toFixed(2);
              return `${ctx.label}: ${pct}%`;
            }
          }
        }
      },
      animation: {
        animateRotate: true,
        duration: 1500,
        easing: 'easeOutCubic'
      }
    }
  });
}

/* --- Memory Comparison Bar Chart --- */
function createMemoryChart() {
  const ctx = document.getElementById('memoryChart');
  if (!ctx) return;

  new Chart(ctx.getContext('2d'), {
    type: 'bar',
    data: {
      labels: ['Model Load', 'Peak Inference'],
      datasets: [
        {
          label: '4-bit QLoRA',
          data: [2.19, 1.98],
          backgroundColor: 'rgba(139, 92, 246, 0.7)',
          borderColor: '#8b5cf6',
          borderWidth: 2,
          borderRadius: 8,
          barPercentage: 0.6,
        },
        {
          label: 'fp16 Full',
          data: [3.70, 2.18],
          backgroundColor: 'rgba(56, 189, 248, 0.5)',
          borderColor: '#38bdf8',
          borderWidth: 2,
          borderRadius: 8,
          barPercentage: 0.6,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            font: { family: 'Inter', size: 12, weight: 500 },
            color: '#6b7280',
            usePointStyle: true,
            pointStyle: 'rectRounded',
            padding: 20,
          }
        },
        tooltip: {
          backgroundColor: 'rgba(30, 27, 75, 0.9)',
          titleFont: { family: 'Inter', size: 13, weight: 600 },
          bodyFont: { family: 'JetBrains Mono', size: 12 },
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(2)} GB`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            font: { family: 'Inter', size: 12, weight: 500 },
            color: '#9ca3af'
          }
        },
        y: {
          beginAtZero: true,
          max: 4.5,
          grid: {
            color: 'rgba(139, 92, 246, 0.06)',
            drawBorder: false,
          },
          ticks: {
            font: { family: 'JetBrains Mono', size: 11 },
            color: '#9ca3af',
            callback: (v) => v.toFixed(1) + ' GB'
          }
        }
      },
      animation: {
        duration: 1200,
        easing: 'easeOutCubic'
      }
    }
  });
}

/* --- Speed Comparison Chart --- */
function createSpeedChart() {
  const ctx = document.getElementById('speedChart');
  if (!ctx) return;

  new Chart(ctx.getContext('2d'), {
    type: 'bar',
    data: {
      labels: ['4-bit QLoRA', 'fp16 Full'],
      datasets: [{
        label: 'Time (seconds)',
        data: [6.07, 3.99],
        backgroundColor: [
          'rgba(139, 92, 246, 0.7)',
          'rgba(56, 189, 248, 0.5)',
        ],
        borderColor: [
          '#8b5cf6',
          '#38bdf8',
        ],
        borderWidth: 2,
        borderRadius: 8,
        barPercentage: 0.5,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: 'rgba(30, 27, 75, 0.9)',
          titleFont: { family: 'Inter', size: 13, weight: 600 },
          bodyFont: { family: 'JetBrains Mono', size: 12 },
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (ctx) => `${ctx.parsed.x.toFixed(2)}s for 10 examples`
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          max: 8,
          grid: {
            color: 'rgba(139, 92, 246, 0.06)',
            drawBorder: false,
          },
          ticks: {
            font: { family: 'JetBrains Mono', size: 11 },
            color: '#9ca3af',
            callback: (v) => v + 's'
          }
        },
        y: {
          grid: { display: false },
          ticks: {
            font: { family: 'Inter', size: 13, weight: 600 },
            color: '#4338ca'
          }
        }
      },
      animation: {
        duration: 1200,
        easing: 'easeOutCubic'
      }
    }
  });
}

/* ===== BAR FILL ANIMATIONS ===== */
function initBarAnimations() {
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bars = entry.target.querySelectorAll('.bar-animated');
        bars.forEach((bar, i) => {
          setTimeout(() => {
            const targetWidth = bar.getAttribute('data-width');
            bar.style.width = targetWidth + '%';
          }, i * 200);
        });
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.bar-chart').forEach(chart => {
    barObserver.observe(chart);
  });
}

/* ===== SPEECH-TO-TEXT DEMO (MOCKUP) ===== */
let isRecording = false;
let isAudioLoaded = false;
let audioTimer = null;

function toggleRecord() {
  const btn = document.getElementById('recordBtn');
  const icon = document.getElementById('recordIcon');
  const label = document.getElementById('recordLabel');

  if (!isRecording) {
    // Start fake recording
    isRecording = true;
    icon.textContent = '⏹️';
    label.textContent = 'Stop Recording';
    btn.style.background = 'rgba(239, 68, 68, 0.1)';
    btn.style.borderColor = 'rgba(239, 68, 68, 0.5)';
    btn.style.color = '#ef4444';
    
    // Hide player if visible
    document.getElementById('audioPlayerContainer').style.display = 'none';
    document.getElementById('transcriptionResult').style.display = 'none';
  } else {
    // Stop recording and show player
    isRecording = false;
    icon.textContent = '🔴';
    label.textContent = 'Record Audio';
    btn.style.background = '';
    btn.style.borderColor = '';
    btn.style.color = '';
    
    showAudioPlayer();
  }
}

let sampleAudio = new Audio('sample.wav');
let isSamplePlayed = false;

let uploadedAudio = null;
let isUploadedAudioPlayed = false;

function handleAudioUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (isRecording) toggleRecord(); // stop recording if active
  
  const audioURL = URL.createObjectURL(file);
  uploadedAudio = new Audio(audioURL);
  
  isUploadedAudioPlayed = true;
  isSamplePlayed = false;
  
  uploadedAudio.play();
  
  uploadedAudio.onloadedmetadata = () => {
    const duration = Math.min(uploadedAudio.duration * 1000, 5000);
    showAudioPlayer(duration);
  };
}

function playSampleAudio() {
  if (isRecording) toggleRecord(); // stop recording if active
  
  isSamplePlayed = true;
  isUploadedAudioPlayed = false;
  sampleAudio.currentTime = 0;
  sampleAudio.play();
  
  showAudioPlayer(1500); // sample length is approx 1.5s
}

function showAudioPlayer(durationMs = 2000) {
  isAudioLoaded = true;
  document.getElementById('audioPlayerContainer').style.display = 'block';
  document.getElementById('transcriptionResult').style.display = 'none';
  
  // Animate the fake waveform to show it's "ready"
  const bars = document.querySelectorAll('.stt-waveform-bar');
  bars.forEach(bar => {
    bar.classList.add('playing');
  });
  
  // Stop animation after durationMs
  clearTimeout(audioTimer);
  audioTimer = setTimeout(() => {
    bars.forEach(bar => {
      bar.classList.remove('playing');
    });
  }, durationMs);
}

function startTranscription() {
  if (!isAudioLoaded) return;
  
  // Hide audio player, show loading
  document.getElementById('audioPlayerContainer').style.display = 'none';
  document.getElementById('transcriptionProcess').style.display = 'flex';
  document.getElementById('transcriptionResult').style.display = 'none';
  
  // Simulate Whisper inference time (e.g., 3-4 seconds)
  setTimeout(() => {
    document.getElementById('transcriptionProcess').style.display = 'none';
    showResult();
  }, 3500);
}

function showResult() {
  const resultContainer = document.getElementById('transcriptionResult');
  const textElem = document.getElementById('transcribedText');
  
  const mockTranscriptions = [
    "THE OTHERS WERE TO COME AND SEE IT",
    "SO PLEASE FEEL FREE TO LET US KNOW",
    "IT IS A BEAUTIFUL DAY OUTSIDE"
  ];
  
  let randomText = "";
  if (isUploadedAudioPlayed) {
    randomText = "USER UPLOADED AUDIO FILE PROCESSED SUCCESSFULLY";
    isUploadedAudioPlayed = false;
  } else if (isSamplePlayed) {
    randomText = "We call it bear.";
    isSamplePlayed = false;
  } else {
    randomText = mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)];
  }
  
  // Typewriter effect
  textElem.textContent = '';
  resultContainer.style.display = 'block';
  
  let i = 0;
  function typeWriter() {
    if (i < randomText.length) {
      textElem.textContent += randomText.charAt(i);
      i++;
      setTimeout(typeWriter, 30);
    }
  }
  
  typeWriter();
}
