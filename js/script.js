$(document).ready(function () {
  // ==========================================
  // 1. Dynamic Web Audio API Sound Effects
  // ==========================================
  let audioCtx = null;
  let isMuted = true;
  let humOsc = null;
  let humGain = null;

  function initAudio() {
    if (audioCtx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }

  // Brief tech beep synthesizer
  function playBeep(freq, duration, type = 'sine') {
    if (isMuted) return;
    initAudio();
    if (!audioCtx) return;

    try {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

      gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Audio play failed:", e);
    }
  }

  // Cyber Sweep click synth
  function playClick() {
    if (isMuted) return;
    initAudio();
    if (!audioCtx) return;

    try {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.15);

      gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.15);

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      console.warn("Click audio play failed:", e);
    }
  }

  // Low frequency background server hum toggle
  function toggleHum() {
    if (isMuted) {
      // Stop hum
      if (humOsc) {
        try { humOsc.stop(); } catch(e){}
        humOsc = null;
      }
    } else {
      // Start hum
      initAudio();
      if (!audioCtx) return;
      try {
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        humOsc = audioCtx.createOscillator();
        humGain = audioCtx.createGain();

        humOsc.type = 'triangle';
        humOsc.frequency.setValueAtTime(55, audioCtx.currentTime); // Low A hum
        humGain.gain.setValueAtTime(0.015, audioCtx.currentTime); // very quiet

        // Add filter to remove high frequencies from hum
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(100, audioCtx.currentTime);

        humOsc.connect(filter);
        filter.connect(humGain);
        humGain.connect(audioCtx.destination);

        humOsc.start();
      } catch(e) {
        console.warn("Hum audio play failed:", e);
      }
    }
  }

  // Bind audio button toggle
  $('#sound-toggle').on('click', function () {
    isMuted = !isMuted;
    if (isMuted) {
      $(this).html('<i class="fas fa-volume-mute"></i> AUDIO: OFF');
      $(this).removeClass('active');
    } else {
      $(this).html('<i class="fas fa-volume-up"></i> AUDIO: ON');
      $(this).addClass('active');
      playBeep(600, 0.1);
    }
    toggleHum();
  });

  // Sound triggers on UI hovers and clicks
  $('a, button, .cyber-btn, .project-btn, .contact-social-btn').on('mouseenter', function() {
    playBeep(880, 0.04, 'sine');
  });

  $('a, button, .cyber-btn, .project-btn, .contact-social-btn').on('click', function() {
    playClick();
  });


  // ==========================================
  // 2. Terminal Loading Screen Simulator
  // ==========================================
  const bootLines = [
    { text: "CRITICAL BOOT CODE 0x7F-SULAIMAN...", delay: 100, style: "system" },
    { text: "ESTABLISHING CONNECTIVITY OVER PROTOCOL SSLv3...", delay: 200, style: "system" },
    { text: "RESOLVING TARGET SYSTEM ID: BCA - TBML COLLEGE...", delay: 150, style: "system" },
    { text: "FETCHING EDUCATION REGISTRY: BCA DEGREE GRANTED... OK", delay: 250, style: "success" },
    { text: "INITIALIZING LIVEWIRE CYBERSECURITY TRAINING MODULE...", delay: 150, style: "system" },
    { text: "LOADING CURRICULUM: [ETHICAL HACKING, PENTESTING, NETWORK SECURITY]...", delay: 300, style: "success" },
    { text: "MOUNTING MERN STACK FRAMEWORK MODULES...", delay: 200, style: "system" },
    { text: "VERIFYING NODE.JS, EXPRESS, MONGODB INSTANCES... OPERATIONAL", delay: 250, style: "success" },
    { text: "COMPILING FIREWALL BYPASS & DEFENSE SCRIPTS...", delay: 150, style: "system" },
    { text: "BYPASSING SANDBOX ISOLATION LAYERS... [SUCCESS]", delay: 300, style: "success" },
    { text: "CRITICAL ALERT: TRACE ROUTE DETECTED. ACTIVATING SOC SHIELD...", delay: 350, style: "error" },
    { text: "DECRYPTING SECURITY CERTIFICATES... 100%", delay: 400, style: "success" },
    { text: "SYSTEM STATUS: SECURE. LOADING INTERFACE...", delay: 150, style: "success" },
  ];

  const $loaderBody = $('#loader-terminal-body');
  let currentLineIdx = 0;

  function printLoaderLines() {
    if (currentLineIdx < bootLines.length) {
      const line = bootLines[currentLineIdx];
      const cssClass = line.style === 'success' ? 'system-success' : line.style === 'error' ? 'system-error' : '';
      const $el = $(`<div class="terminal-output-line ${cssClass}">${line.text}</div>`);
      
      $loaderBody.append($el);
      $el.fadeIn(50);
      $loaderBody.scrollTop($loaderBody[0].scrollHeight);
      
      // Play brief terminal write tick sound
      playBeep(440, 0.015, 'triangle');

      currentLineIdx++;
      setTimeout(printLoaderLines, line.delay);
    } else {
      // Complete loading
      setTimeout(function() {
        $('#bootloader').fadeOut(800, function() {
          $(this).remove();
          // Initialize skills progress bar widths after loader disappears
          triggerSkillBars();
        });
      }, 500);
    }
  }

  // Trigger loader printing on launch
  setTimeout(printLoaderLines, 500);


  // ==========================================
  // 3. Matrix Rain Animation Canvas
  // ==========================================
  const canvas = document.getElementById("matrix-canvas");
  const ctx = canvas.getContext("2d");

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  // Characters from binary and hex (cyberpunk style)
  const alphabet = "01010101ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&*+-/\\";
  const fontSize = 16;
  let columns = canvas.width / fontSize;
  let rainDrops = [];

  function initRain() {
    columns = canvas.width / fontSize;
    rainDrops = [];
    for (let x = 0; x < columns; x++) {
      rainDrops[x] = Math.random() * -100; // randomize start offset
    }
  }

  initRain();
  window.addEventListener("resize", initRain);

  function drawMatrix() {
    // Semi-transparent black block to create fade effect
    ctx.fillStyle = "rgba(5, 5, 5, 0.08)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Green matrix fonts
    ctx.fillStyle = "#00ff88";
    ctx.font = fontSize + "px 'Share Tech Mono'";

    for (let i = 0; i < rainDrops.length; i++) {
      const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
      const x = i * fontSize;
      const y = rainDrops[i] * fontSize;

      // Randomly make some characters cyan for the extra aesthetic touch
      if (Math.random() > 0.95) {
        ctx.fillStyle = "#00d9ff";
      } else {
        ctx.fillStyle = "#00ff88";
      }

      ctx.fillText(text, x, y);

      if (y > canvas.height && Math.random() > 0.975) {
        rainDrops[i] = 0;
      }
      rainDrops[i]++;
    }
  }

  setInterval(drawMatrix, 35);


  // ==========================================
  // 4. Custom Hover Cursor Glow Positioner
  // ==========================================
  const $glow = $('#cursor-glow');
  $(document).on('mousemove', function (e) {
    $glow.css({
      top: e.clientY + 'px',
      left: e.clientX + 'px'
    });
  });


  // ==========================================
  // 5. Typewriter Animation (Hero Section)
  // ==========================================
  const $typedTarget = $('#typed-text');
  const words = [
    "Cybersecurity Trainer at Livewire",
    "Certified Ethical Hacker",
    "Blue Team SOC Analyst",
    "Full Stack MERN Developer",
    "AI Integration Specialist"
  ];
  let wordIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  function typeEffect() {
    const currentWord = words[wordIdx];
    
    if (isDeleting) {
      $typedTarget.text(currentWord.substring(0, charIdx - 1));
      charIdx--;
      typingSpeed = 50; // faster deletes
    } else {
      $typedTarget.text(currentWord.substring(0, charIdx + 1));
      charIdx++;
      typingSpeed = 100; // typing speed
    }

    if (!isDeleting && charIdx === currentWord.length) {
      // Pause at full word
      typingSpeed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      wordIdx = (wordIdx + 1) % words.length;
      typingSpeed = 500; // pause before next word
    }

    setTimeout(typeEffect, typingSpeed);
  }

  // Run typewriter
  setTimeout(typeEffect, 3000); // Start after loading sequence


  // ==========================================
  // 6. Intersection Observer stats counters & progress bars
  // ==========================================
  let animatedStats = false;
  
  function countUp(element, target) {
    let current = 0;
    const duration = 2000;
    const steps = 50;
    const increment = target / steps;
    const stepTime = duration / steps;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.text(target + (element.data('append') || ''));
        clearInterval(timer);
      } else {
        // format decimals if needed
        if (target % 1 !== 0) {
          element.text(current.toFixed(1) + (element.data('append') || ''));
        } else {
          element.text(Math.floor(current) + (element.data('append') || ''));
        }
      }
    }, stepTime);
  }

  function triggerStatsCounters() {
    if (animatedStats) return;
    animatedStats = true;
    
    $('.stat-number').each(function () {
      const $el = $(this);
      const target = parseFloat($el.attr('data-target'));
      countUp($el, target);
    });
  }

  function triggerSkillBars() {
    $('.cyber-progress-bar').each(function () {
      const targetWidth = $(this).attr('data-width') + '%';
      $(this).css('width', targetWidth);
    });
  }

  // Setup observer
  const statsSection = document.querySelector('#about');
  if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          triggerStatsCounters();
        }
      });
    }, { threshold: 0.2 });
    
    observer.observe(statsSection);
  }


  // ==========================================
  // 7. Project Terminals Logs Simulator
  // ==========================================
  const logPool = [
    "[OK] System integrity verified.",
    "[SCAN] Scanning ports 80, 443, 8080...",
    "[INFO] Establishing secure encrypted tunnel...",
    "[WARN] SSH brute-force attempt detected from IP 185.220.101.5",
    "[BLOCKED] Malicious packet dropped on rule #24.",
    "[ALERT] Subdomain fuzzing attempt identified.",
    "[DECRYPT] Resolving hash md5($pass)... Match found.",
    "[SUCCESS] MERN connection pool created successfully.",
    "[SOC] Log ingestion speed: 1.2 GB/sec.",
    "[AI] Analyzing pattern anomalies... Score: 0.12 (Safe)",
    "[AI_THREAT] Critical anomaly flagged! Triggering sandbox..."
  ];

  $('.project-terminal-container').each(function() {
    const $term = $(this);
    
    // Periodically append logging simulations to project cards
    setInterval(() => {
      // Only run if card is hovered/focused for immersive aesthetics
      if ($term.closest('.project-card').is(':hover')) {
        const randomLog = logPool[Math.floor(Math.random() * logPool.length)];
        let logClass = "";
        
        if (randomLog.includes("[OK]") || randomLog.includes("[SUCCESS]")) {
          logClass = "success";
        } else if (randomLog.includes("[WARN]")) {
          logClass = "warning";
        } else if (randomLog.includes("[ALERT]") || randomLog.includes("[BLOCKED]") || randomLog.includes("[AI_THREAT]")) {
          logClass = "danger";
        } else if (randomLog.includes("[INFO]") || randomLog.includes("[SOC]")) {
          logClass = "system";
        }
        
        const $line = $(`<span class="terminal-log ${logClass}">${randomLog}</span>`);
        $term.append($line);
        
        // Keep logs scrolled to bottom
        $term.scrollTop($term[0].scrollHeight);
        
        // Trim logs if they overflow
        const maxLogs = 20;
        if ($term.children('.terminal-log').length > maxLogs) {
          $term.children('.terminal-log').first().remove();
        }
        
        // Play very quiet subtle tick sound
        playBeep(1200, 0.005, 'triangle');
      }
    }, 1200);
  });


  // ==========================================
  // 8. Interactive Contact Terminal Form Logic
  // ==========================================
  const formStatusLog = $('#form-terminal-status');

  $('.form-terminal-input').on('focus', function () {
    const fieldName = $(this).attr('name').toUpperCase();
    formStatusLog.text(`USER INPUT ACTIVE: ENTERING DATA FOR [${fieldName}]...`);
    playBeep(980, 0.05, 'sine');
  });

  $('.form-terminal-input').on('blur', function () {
    if ($(this).val().trim() !== "") {
      const fieldName = $(this).attr('name').toUpperCase();
      formStatusLog.text(`BUFFER BUFFERED: DATA [${fieldName}] REGISTERED.`);
    } else {
      formStatusLog.text("TERMINAL ACTIVE. STANDING BY...");
    }
  });

  $('#contact-form').on('submit', function (e) {
    e.preventDefault();
    
    const name = $('#input-name').val().trim();
    const email = $('#input-email').val().trim();
    const message = $('#input-message').val().trim();

    if (!name || !email || !message) {
      formStatusLog.html('<span class="text-danger">[ERROR] INSUFFICIENT DATA IN INPUT PARAMS. PACKET DISCARDED.</span>');
      playBeep(220, 0.3, 'sawtooth');
      return;
    }

    formStatusLog.html('<span class="text-warning">[ENCRYPTING] Packing request elements...</span>');
    playBeep(700, 0.1, 'sine');

    setTimeout(() => {
      formStatusLog.html('<span class="text-warning">[SENDING] Establishing TLS Tunnel to sulaiman@livewire...</span>');
      playBeep(800, 0.15, 'sine');

      setTimeout(() => {
        formStatusLog.html('<span class="text-info">[SUCCESS] Payload transmitted. Server status 200 OK.</span>');
        playBeep(1000, 0.25, 'sine');
        
        // Show success alert in terminal look
        alert(`MESSAGE TRANSMITTED SECURELY!\n\nSubject: Sulaiman portfolio contact payload\nStatus: Secure delivery in progress.\n\nThank you, ${name}!`);
        
        // Reset form
        $('#contact-form')[0].reset();
        formStatusLog.text("TERMINAL READY. STANDING BY...");
      }, 1500);
    }, 1000);
  });


  // ==========================================
  // 9. Digital Live Clock HUD
  // ==========================================
  function updateLiveClock() {
    const now = new Date();
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const secs = String(now.getSeconds()).padStart(2, '0');
    const timeStr = `${hrs}:${mins}:${secs}`;
    
    $('#hud-digital-clock').text(timeStr);
    
    // Also randomize network load indicator slightly for SOC feel
    const loadVal = (Math.random() * 20 + 5).toFixed(1);
    $('#hud-network-load').text(loadVal + ' Mbps');
    
    const cpuVal = (Math.random() * 15 + 2).toFixed(1);
    $('#hud-cpu-load').text(cpuVal + '%');
  }

  setInterval(updateLiveClock, 1000);
  updateLiveClock();


  // ==========================================
  // 10. Smooth Scroll spy active navigation link
  // ==========================================
  $(window).on('scroll', function () {
    const scrollPos = $(document).scrollTop();
    
    // Navbar height shrinkage
    if (scrollPos > 50) {
      $('.cyber-navbar').addClass('scrolled');
    } else {
      $('.cyber-navbar').removeClass('scrolled');
    }

    // Scrollspy active tab
    $('section').each(function () {
      const top = $(this).offset().top - 150;
      const bottom = top + $(this).outerHeight();
      const id = $(this).attr('id');

      if (scrollPos >= top && scrollPos < bottom) {
        $('.cyber-nav-link').removeClass('active');
        $(`.cyber-nav-link[href="#${id}"]`).addClass('active');
      }
    });
  });

  // Smooth click scroll links
  $('.cyber-nav-link, .cyber-btn').on('click', function (e) {
    const targetHref = $(this).attr('href');
    
    if (targetHref && targetHref.startsWith('#')) {
      e.preventDefault();
      const $targetEl = $(targetHref);
      
      if ($targetEl.length) {
        $('html, body').animate({
          scrollTop: $targetEl.offset().top - 80
        }, 600);
      }
    }
  });

});
