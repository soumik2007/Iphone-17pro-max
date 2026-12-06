// High-performance scroll-bound canvas sequence player and UI interactions

document.addEventListener('DOMContentLoaded', () => {
  // ===================================================
  // FIREBASE DATABASE BACKEND REGISTRATION
  // ===================================================
  const firebaseConfig = {
    apiKey: "AIzaSyCWUIcPR_DINm5QzvTIDgpKW9TamwEzHmA",
    authDomain: "iphone-17-pro-max-show-casing.firebaseapp.com",
    projectId: "iphone-17-pro-max-show-casing",
    storageBucket: "iphone-17-pro-max-show-casing.firebasestorage.app",
    messagingSenderId: "566282783431",
    appId: "1:566282783431:web:bcf7c38c720e894cf4cce2",
    measurementId: "G-MB3D4PS738"
  };

  let db = null;
  if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    console.log("Firebase Backend initialized successfully: iphone-17-pro-max-show-casing");
  } else {
    console.warn("Firebase SDK is not loaded. Operating in Offline/Fallback Simulation Mode.");
  }
  // Preloading & Canvas Setup
  const animation1Config = {
    file: 'Animation 1.webp',
    totalFrames: 136,
    canvasId: 'canvas-1',
    containerId: 'sequence-container-1',
    images: [],
    loadedCount: 0,
    currentFrame: 1,
    targetFrame: 1
  };

  const animation2Config = {
    file: 'Animation 2.webp',
    totalFrames: 112,
    canvasId: 'canvas-2',
    containerId: 'sequence-container-2',
    images: [],
    loadedCount: 0,
    currentFrame: 1,
    targetFrame: 1
  };

  // Simple Apple "hello" preloader elements
  const preloader = document.getElementById('preloader');
  const helloSvg = document.querySelector('.hello-svg');
  const helloPath = document.getElementById('hello-path');
  const totalCriticalImages = animation1Config.totalFrames + animation2Config.totalFrames;

  const HELLO_PATH_LENGTH = 1000; // Matches pathLength="1000" on #hello-path
  if (helloPath) {
    helloPath.style.strokeDasharray = HELLO_PATH_LENGTH;
    helloPath.style.strokeDashoffset = HELLO_PATH_LENGTH;
  }

  let overallLoaded = 0;

  // Track scroll positions for animation interpolation
  let isNavigating = false;



  // Preload animated WebP using modern WebCodecs ImageDecoder API
  async function preloadWebP(config) {
    try {
      if (typeof ImageDecoder === 'undefined') {
        throw new Error('ImageDecoder API is not supported in this browser.');
      }
      
      const response = await fetch(config.file);
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
      
      const buffer = await response.arrayBuffer();
      const decoder = new ImageDecoder({ data: buffer, type: 'image/webp' });
      await decoder.tracks.ready;
      
      const track = decoder.tracks.selectedTrack;
      config.totalFrames = track.frameCount;
      
      // Decode all frames sequentially
      for (let i = 0; i < config.totalFrames; i++) {
        const result = await decoder.decode({ frameIndex: i });
        
        // Convert VideoFrame to a persistent ImageBitmap
        const bitmap = await createImageBitmap(result.image);
        config.images[i + 1] = bitmap; // Store persistent ImageBitmap (1-indexed)
        
        // Release the temporary VideoFrame resource immediately
        result.image.close();
        
        config.loadedCount++;
        overallLoaded++;
      }
      
      // Close the decoder engine once completed to free memory
      decoder.close();
    } catch (err) {
      console.warn('WebP animation decoder failed or unsupported, using fallback:', err);
      fallbackWebPPreloader(config);
    }
  }

  // Fallback preloader: load the animated webp once as a standard image
  function fallbackWebPPreloader(config) {
    const img = new Image();
    img.src = config.file;
    img.onload = () => {
      // Fill the array with the single loaded image
      for (let i = 1; i <= config.totalFrames; i++) {
        config.images[i] = img;
      }
      // Update loaded count to finish loading screen
      config.loadedCount = config.totalFrames;
      overallLoaded += config.totalFrames;
    };
    img.onerror = () => {
      console.error('Failed to load fallback WebP image.');
      config.loadedCount = config.totalFrames;
      overallLoaded += config.totalFrames;
    };
  }

  // Smooth Apple "hello" calligraphic draw loop (continuous ease-in-out, decoupled from network chunk jitter)
  const HELLO_DRAW_MS = 1800;
  const HELLO_HOLD_MS = 400;
  const HELLO_FADE_MS = 350;
  const HELLO_CYCLE_MS = HELLO_DRAW_MS + HELLO_HOLD_MS + HELLO_FADE_MS;
  let helloStartTime = null;
  let preloaderDismissed = false;

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function runPreloaderLoop(now) {
    if (preloaderDismissed) return;
    if (helloStartTime === null) helloStartTime = now;

    const assetsReady = overallLoaded >= totalCriticalImages;
    const cycleElapsed = (now - helloStartTime) % HELLO_CYCLE_MS;

    if (cycleElapsed <= HELLO_DRAW_MS) {
      // Smoothly draw "hello" from start to end
      const progress = easeInOutCubic(cycleElapsed / HELLO_DRAW_MS);
      if (helloSvg) helloSvg.style.opacity = '1';
      if (helloPath) {
        helloPath.style.strokeDashoffset = HELLO_PATH_LENGTH * (1 - progress);
      }
      requestAnimationFrame(runPreloaderLoop);
      return;
    }

    if (cycleElapsed <= HELLO_DRAW_MS + HELLO_HOLD_MS) {
      // Hold full "hello" cleanly
      if (helloSvg) helloSvg.style.opacity = '1';
      if (helloPath) helloPath.style.strokeDashoffset = 0;

      if (assetsReady) {
        // Complete: initialize scroll canvases underneath, then fade preloader out
        preloaderDismissed = true;
        initScrollAnimations();

        setTimeout(() => {
          if (preloader) {
            preloader.style.pointerEvents = 'none';
            preloader.style.opacity = '0';
            setTimeout(() => {
              preloader.style.display = 'none';
            }, 600);
          }
        }, 250);
        return;
      }

      requestAnimationFrame(runPreloaderLoop);
      return;
    }

    // Still loading after hold: softly fade "hello" out before writing again
    const fadeProgress = (cycleElapsed - HELLO_DRAW_MS - HELLO_HOLD_MS) / HELLO_FADE_MS;
    if (helloSvg) helloSvg.style.opacity = String(Math.max(1 - fadeProgress, 0));
    if (helloPath) helloPath.style.strokeDashoffset = 0;
    requestAnimationFrame(runPreloaderLoop);
  }

  // Trigger smooth Apple "hello" loop
  requestAnimationFrame(runPreloaderLoop);

  // Track visibility of scroll sequences to save rendering overhead
  let isContainer1Visible = false;
  let isContainer2Visible = true;

  const containerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.target.id === 'sequence-container-1') {
        isContainer1Visible = entry.isIntersecting;
      } else if (entry.target.id === 'sequence-container-2') {
        isContainer2Visible = entry.isIntersecting;
      }
    });
  }, { threshold: 0.02 });

  const container1El = document.getElementById('sequence-container-1');
  const container2El = document.getElementById('sequence-container-2');
  if (container1El) containerObserver.observe(container1El);
  if (container2El) containerObserver.observe(container2El);

  // Draw an image onto the canvas maintaining contain/cover aspect ratios dynamically
  function drawImageScaled(img, canvas, ctx) {
    if (!img) return;
    
    const isBitmap = typeof ImageBitmap !== 'undefined' && img instanceof ImageBitmap;
    if (!isBitmap && (!img.complete || img.naturalWidth === 0)) return; // Prevent drawing empty frames to block micro-flashes
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const imgWidth = isBitmap ? img.width : img.naturalWidth;
    const imgHeight = isBitmap ? img.height : img.naturalHeight;
    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvas.width / canvas.height;
    
    let drawWidth, drawHeight, drawX, drawY;
    
    // On portrait viewports (phone and tablet), use a COVER fit to keep the phone massive, tall, and centered
    const isPortrait = canvasRatio < 1.0;
    
    if (isPortrait) {
      drawHeight = canvas.height;
      drawWidth = canvas.height * imgRatio;
      drawX = (canvas.width - drawWidth) / 2;
      drawY = 0;
    } else {
      // Standard contain fit for widescreen desktop/laptop displays
      if (imgRatio > canvasRatio) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        drawX = 0;
        drawY = (canvas.height - drawHeight) / 2;
      } else {
        drawHeight = canvas.height;
        drawWidth = canvas.height * imgRatio;
        drawX = (canvas.width - drawWidth) / 2;
        drawY = 0;
      }
    }
    
    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
  }

  // Setup Resize Handling
  function resizeCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    // Set internal dimensions capped at 2.0 DPR to prevent performance drops on Retina/Super-AMOLED screens
    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }

  // Linear Interpolation loop for smooth scrolling animations (On-Demand & Throttled)
  function setupLerpLoop(config) {
    const canvas = document.getElementById(config.canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let isLooping = false;
    
    function tick() {
      // Check if container is currently visible in viewport
      const isVisible = config.containerId === 'sequence-container-1' ? isContainer1Visible : isContainer2Visible;
      const diff = config.targetFrame - config.currentFrame;
      
      if (isVisible && Math.abs(diff) > 0.02) {
        // High-fidelity adaptive velocity lerp with snappy initial response
        const factor = 0.14 + Math.min(Math.abs(diff) * 0.015, 0.22);
        config.currentFrame += diff * factor;
        
        // Clamp current frame inside range
        const frameIndex = Math.min(
          Math.max(Math.round(config.currentFrame), 1),
          config.totalFrames
        );
        
        const img = config.images[frameIndex];
        if (img) {
          drawImageScaled(img, canvas, ctx);
        }
        
        isLooping = true;
        requestAnimationFrame(tick);
      } else {
        // Draw exact target frame when close enough
        const frameIndex = Math.min(
          Math.max(Math.round(config.targetFrame), 1),
          config.totalFrames
        );
        const img = config.images[frameIndex];
        if (img) {
          drawImageScaled(img, canvas, ctx);
        }
        isLooping = false; // Stop requestAnimationFrame loop when caught up to save battery
      }
    }
    
    config.triggerUpdate = function() {
      if (!isLooping) {
        tick();
      }
    };
    
    // Initial render
    tick();
  }

  // Update target frames based on scroll position
  function handleScrollAnimations() {
    // Canvas 1 scroll progression calculation
    const container1 = document.getElementById(animation1Config.containerId);
    if (container1) {
      const rect = container1.getBoundingClientRect();
      const totalHeight = rect.height - window.innerHeight;
      
      // Calculate scroll progress percentage through sticky area (0.0 to 1.0)
      const scrolled = -rect.top;
      let progress = scrolled / totalHeight;
      progress = Math.min(Math.max(progress, 0), 1);
      
      // Map progress to target frames
      animation1Config.targetFrame = 1 + progress * (animation1Config.totalFrames - 1);
      if (animation1Config.triggerUpdate) animation1Config.triggerUpdate();
      
      // Handle floating cards visible states on specific ranges
      updateOverlayCards(1, progress);
    }

    // Canvas 2 scroll progression calculation
    const container2 = document.getElementById(animation2Config.containerId);
    if (container2) {
      const rect = container2.getBoundingClientRect();
      const totalHeight = rect.height - window.innerHeight;
      
      const scrolled = -rect.top;
      let progress = scrolled / totalHeight;
      progress = Math.min(Math.max(progress, 0), 1);
      
      animation2Config.targetFrame = 1 + progress * (animation2Config.totalFrames - 1);
      if (animation2Config.triggerUpdate) animation2Config.triggerUpdate();
      
      // Handle hero overlay visibility (now on container 2 at the top!)
      const heroText = document.getElementById('hero-text-overlay');
      if (heroText) {
        if (progress < 0.2) {
          heroText.classList.add('visible');
        } else {
          heroText.classList.remove('visible');
        }
      }
      
      updateOverlayCards(2, progress);
    }
    
    // Sticky navbar shadow class toggle
    const nav = document.querySelector('nav');
    if (nav) {
      if (window.scrollY > 50) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }
  }

  // Toggle card displays on scroll
  function updateOverlayCards(sequenceIndex, progress) {
    if (sequenceIndex === 1) {
      const card1 = document.getElementById('card-1-1');
      const card2 = document.getElementById('card-1-2');
      const card3 = document.getElementById('card-1-3');
      
      toggleCard(card1, progress >= 0.2 && progress < 0.48);
      toggleCard(card2, progress >= 0.48 && progress < 0.75);
      toggleCard(card3, progress >= 0.75 && progress <= 1.0);
    } else if (sequenceIndex === 2) {
      const card2 = document.getElementById('card-2-2');
      const card3 = document.getElementById('card-2-3');
      
      toggleCard(card2, progress >= 0.2 && progress < 0.6);
      toggleCard(card3, progress >= 0.6 && progress <= 1.0);
    }
  }

  function toggleCard(card, show) {
    if (!card) return;
    if (show) {
      card.classList.add('visible');
    } else {
      card.classList.remove('visible');
    }
  }

  // Start preloads (Hero sequence first)
  preloadWebP(animation2Config);
  preloadWebP(animation1Config);

  // Initialize Canvas Loops once images are loaded
  function initScrollAnimations() {
    // Setup and size canvases
    resizeCanvas(animation1Config.canvasId);
    resizeCanvas(animation2Config.canvasId);
    
    // Lerp Loops
    setupLerpLoop(animation1Config);
    setupLerpLoop(animation2Config);
    
    // Initial draw
    window.addEventListener('resize', () => {
      resizeCanvas(animation1Config.canvasId);
      resizeCanvas(animation2Config.canvasId);
      handleScrollAnimations();
    });
    
    window.addEventListener('scroll', handleScrollAnimations, { passive: true });
    
    // Trigger initial render calculations
    handleScrollAnimations();
  }

  // Standard Scroll Reveals using Intersection Observer
  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target); // Trigger only once
      }
    });
  }, observerOptions);

  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });

  // Smooth Scroll on navbar clicks
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      const targetElement = document.querySelector(targetId);
      
      if (targetElement) {
        // Set active tab class immediately
        document.querySelectorAll('a[href^="#"]').forEach(lnk => lnk.classList.remove('active'));
        this.classList.add('active');
        
        targetElement.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });

  // Pre-order form interaction (Integrated with Live Firebase Database Backend)
  const orderForm = document.getElementById('newsletter-form');
  if (orderForm) {
    orderForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = orderForm.querySelector('input[type="email"]');
      const submitBtn = orderForm.querySelector('button');
      
      if (emailInput && emailInput.value) {
        const emailAddress = emailInput.value.trim();
        
        // UI visual pending state
        submitBtn.textContent = 'Verifying...';
        submitBtn.style.opacity = '0.7';
        submitBtn.disabled = true;
        
        // Safe database write with offline simulation fallback
        if (db) {
          try {
            await db.collection("subscriptions").add({
              email: emailAddress,
              registeredAt: firebase.firestore.FieldValue.serverTimestamp(),
              deviceInterest: "iPhone 17 Pro Max Matte Orange"
            });
            
            // Success State
            submitBtn.textContent = 'Reserved!';
            submitBtn.style.backgroundColor = '#00ff66'; // Glowing success green indicator
            submitBtn.style.color = '#000000';
            submitBtn.style.opacity = '1';
            emailInput.value = '';
            
            alert('Pre-order reservation logged successfully! Your subscription has been secured in Firebase Firestore.');
            
            // Restore standard state after 4 seconds
            setTimeout(() => {
              submitBtn.textContent = 'Pre-order Matte Orange';
              submitBtn.style.backgroundColor = 'var(--primary)';
              submitBtn.style.color = '#000000';
              submitBtn.disabled = false;
            }, 4000);
            
          } catch (error) {
            console.error("Firebase write error: ", error);
            submitBtn.textContent = 'Database Error!';
            submitBtn.style.backgroundColor = '#ff3b30'; // Alert Red
            submitBtn.style.opacity = '1';
            submitBtn.disabled = false;
            alert('Database write failed. Check your Firebase security rules or console logs.');
          }
        } else {
          // Fallback Offline Simulation Mode
          setTimeout(() => {
            submitBtn.textContent = 'Subscribed (Mock)!';
            submitBtn.style.backgroundColor = '#ff5625';
            submitBtn.style.color = '#000000';
            submitBtn.style.opacity = '1';
            emailInput.value = '';
            
            alert('Offline Fallback Mode: Pre-order notification simulated successfully!');
            submitBtn.disabled = false;
          }, 1200);
        }
      }
    });
  }

  // Initialize Three.js 3D WebGL backdrops inside Bento Cards
  function initBento3DEffects() {
    if (typeof THREE === 'undefined') {
      console.warn('Three.js library is not loaded. Skipping WebGL effects.');
      return;
    }

    const cards = [
      { id: 'bento-3d-card-1', type: 'lattice' },
      { id: 'bento-3d-card-2', type: 'thermal' },
      { id: 'bento-3d-card-3', type: 'shield' }
    ];

    cards.forEach((cardConfig) => {
      const container = document.getElementById(cardConfig.id);
      if (!container) return;

      const parentCard = container.closest('.bento-card');
      if (!parentCard) return;

      // Intersection Observer to track card visibility and pause the WebGL render loop when off-screen
      let isVisible = false;
      const bentoObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isVisible = entry.isIntersecting;
        });
      }, { threshold: 0.01 });
      
      bentoObserver.observe(parentCard);

      // 1. Scene setup
      const scene = new THREE.Scene();
      
      // Camera Setup
      const width = container.clientWidth || 300;
      const height = container.clientHeight || 320;
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
      camera.position.z = 8;

      // WebGL Renderer
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);

      // Light sources
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
      scene.add(ambientLight);

      const pointLight = new THREE.PointLight(0xff5625, 2.5, 30);
      pointLight.position.set(5, 5, 5);
      scene.add(pointLight);

      const secondaryLight = new THREE.PointLight(0xff825c, 1.5, 30);
      secondaryLight.position.set(-5, -5, 5);
      scene.add(secondaryLight);

      // Mouse tracking state
      let mouseX = 0;
      let mouseY = 0;
      let targetX = 0;
      let targetY = 0;
      let hoverActive = false;

      // Listeners
      parentCard.addEventListener('mousemove', (e) => {
        hoverActive = true;
        const rect = parentCard.getBoundingClientRect();
        // Normalize coordinates to -1 to 1 range
        mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      });

      parentCard.addEventListener('mouseleave', () => {
        hoverActive = false;
        mouseX = 0;
        mouseY = 0;
      });

      // 2. Custom Object Creation based on spec card type
      let meshObject = null;
      let coreMesh = null;
      let extraObjects = [];

      if (cardConfig.type === 'lattice') {
        // Grade 5 Titanium structural lattice wireframe
        const geometry = new THREE.IcosahedronGeometry(2.3, 1);
        
        // Double rendering: lines and points on vertices
        const lineMaterial = new THREE.LineBasicMaterial({
          color: 0xff5625,
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending
        });
        
        const wireframe = new THREE.LineSegments(
          new THREE.WireframeGeometry(geometry),
          lineMaterial
        );
        scene.add(wireframe);
        meshObject = wireframe;

        // Orange particles on vertices
        const pointsMat = new THREE.PointsMaterial({
          color: 0xffa080,
          size: 0.08,
          transparent: true,
          opacity: 0.8
        });
        const pointCloud = new THREE.Points(geometry, pointsMat);
        wireframe.add(pointCloud);

      } else if (cardConfig.type === 'thermal') {
        // Heat dissipation ripples
        const planeWidth = 6;
        const planeHeight = 6;
        const widthSegments = 24;
        const heightSegments = 24;
        
        const geometry = new THREE.PlaneGeometry(planeWidth, planeHeight, widthSegments, heightSegments);
        
        // Render as wireframe
        const material = new THREE.MeshBasicMaterial({
          color: 0xff5625,
          wireframe: true,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending
        });
        
        const thermalGrid = new THREE.Mesh(geometry, material);
        thermalGrid.rotation.x = -Math.PI / 3;
        scene.add(thermalGrid);
        meshObject = thermalGrid;

      } else if (cardConfig.type === 'shield') {
        // Geodesic molecular shield
        const coreGeo = new THREE.OctahedronGeometry(1.2, 1);
        const coreMat = new THREE.MeshPhongMaterial({
          color: 0xff5625,
          transparent: true,
          opacity: 0.1,
          shininess: 100,
          wireframe: false
        });
        coreMesh = new THREE.Mesh(coreGeo, coreMat);
        scene.add(coreMesh);
        
        // Outer shield layers
        const outerGeo = new THREE.IcosahedronGeometry(2.0, 1);
        const outerMat = new THREE.LineBasicMaterial({
          color: 0xff825c,
          transparent: true,
          opacity: 0.4,
          blending: THREE.AdditiveBlending
        });
        const outerShield = new THREE.LineSegments(
          new THREE.WireframeGeometry(outerGeo),
          outerMat
        );
        scene.add(outerShield);
        meshObject = outerShield;

        // Inner counter-rotating grid
        const innerGeo = new THREE.IcosahedronGeometry(1.6, 1);
        const innerMat = new THREE.LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.18,
          blending: THREE.AdditiveBlending
        });
        const innerShield = new THREE.LineSegments(
          new THREE.WireframeGeometry(innerGeo),
          innerMat
        );
        scene.add(innerShield);
        extraObjects.push(innerShield);
      }

      // 3. Resize support
      const onResize = () => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      // 4. Render loop
      let clock = new THREE.Clock();

      function animate() {
        requestAnimationFrame(animate);

        // Pause WebGL rendering operations when card is off-screen to save massive GPU/CPU overhead
        if (!isVisible) return;

        const elapsedTime = clock.getElapsedTime();

        // Smoothly lerp mouse target coordinate offsets for rotation tilt response
        targetX += (mouseX - targetX) * 0.08;
        targetY += (mouseY - targetY) * 0.08;

        if (meshObject) {
          if (cardConfig.type === 'lattice') {
            // Constant background spinning + cursor tilt
            meshObject.rotation.y = elapsedTime * 0.12 + targetX * 1.5;
            meshObject.rotation.x = elapsedTime * 0.08 + targetY * 1.5;
          } else if (cardConfig.type === 'thermal') {
            // Ripple wave deform loop
            const position = meshObject.geometry.attributes.position;
            const timeFactor = elapsedTime * 2.2;
            const waveIntensity = hoverActive ? 0.35 : 0.22;
            const frequency = hoverActive ? 1.4 : 1.0;

            for (let i = 0; i < position.count; i++) {
              const u = position.getX(i);
              const v = position.getY(i);
              // Deform Z dimension based on sine wave propagation
              const z = Math.sin(u * frequency + timeFactor) * Math.cos(v * frequency + timeFactor) * waveIntensity;
              position.setZ(i, z);
            }
            position.needsUpdate = true;

            // Soft constant rotation + cursor tilt
            meshObject.rotation.z = elapsedTime * 0.05 + targetX * 0.8;
          } else if (cardConfig.type === 'shield') {
            // Outer shield spin
            meshObject.rotation.y = elapsedTime * 0.18 + targetX * 1.8;
            meshObject.rotation.x = elapsedTime * 0.1 + targetY * 1.8;

            // Inner layer counter-spin
            if (extraObjects[0]) {
              extraObjects[0].rotation.y = -elapsedTime * 0.24 + targetX * 0.9;
              extraObjects[0].rotation.x = -elapsedTime * 0.15 + targetY * 0.9;
            }

            // Core mesh breathing scale
            if (coreMesh) {
              coreMesh.rotation.y = -elapsedTime * 0.08;
              const scale = 1.0 + Math.sin(elapsedTime * 3) * 0.06;
              coreMesh.scale.set(scale, scale, scale);
            }
          }
        }

        renderer.render(scene, camera);
      }

      // Start WebGL render sequence
      animate();
    });
  }



  // Trigger Three.js visual assets mapping
  initBento3DEffects();


});
