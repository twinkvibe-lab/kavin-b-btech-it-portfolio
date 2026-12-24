// 1. Scroll-triggered Auto-Typing Effect
const typeElements = document.querySelectorAll('[data-typewriter]');

const typeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !entry.target.dataset.typed) {
        entry.target.dataset.typed = 'true';
        const fullText = entry.target.getAttribute('data-typewriter');
        let idx = 0;
        entry.target.textContent = '';

        const speed = fullText.length > 25 ? 24 : 42;
        const timer = setInterval(() => {
          entry.target.textContent += fullText.charAt(idx);
          idx++;
          if (idx >= fullText.length) {
            clearInterval(timer);
          }
        }, speed);
      }
    });
  },
  { threshold: 0.25 }
);

typeElements.forEach((el) => typeObserver.observe(el));

// 1b. Scroll-reveal for Figma bounding boxes & cards
const revealBoxes = document.querySelectorAll('.figma-box');
const boxObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.12 }
);
revealBoxes.forEach((box) => boxObserver.observe(box));

// 2. 3D Tilt on Hero Portrait
const portraitFrame = document.querySelector('.portrait-frame');
if (portraitFrame) {
  document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 14;
    const y = (e.clientY / window.innerHeight - 0.5) * -14;
    portraitFrame.style.transform = `perspective(1000px) rotateY(${x}deg) rotateX(${y}deg)`;
  });
}

// 3. Cinematic Three.js 3D Background (100% Free Open-Source)
const canvas = document.getElementById('bg-3d-canvas');
if (canvas && typeof THREE !== 'undefined') {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.z = 5.5;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Subtle 3D wireframe icosahedron + particles
  const wireGeo = new THREE.IcosahedronGeometry(2.2, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xff4500,
    wireframe: true,
    transparent: true,
    opacity: 0.14,
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  wireMesh.position.set(-2.2, 0.3, -2);
  scene.add(wireMesh);

  const particleCount = 140;
  const pGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 16;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xff4500,
    size: 0.04,
    transparent: true,
    opacity: 0.55,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let scrollY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentMouseX = 0;
  let currentMouseY = 0;

  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
  });

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function animate() {
    requestAnimationFrame(animate);
    const scrollFactor = scrollY * 0.0012;

    currentMouseX += (targetMouseX - currentMouseX) * 0.05;
    currentMouseY += (targetMouseY - currentMouseY) * 0.05;

    camera.position.x = currentMouseX * 0.6;
    camera.position.y = -currentMouseY * 0.4 - scrollFactor * 0.35;
    camera.lookAt(0, -scrollFactor * 0.35, 0);

    wireMesh.rotation.x += 0.002 + currentMouseY * 0.004;
    wireMesh.rotation.y += 0.003 + currentMouseX * 0.004;
    wireMesh.position.x = -2.2 + currentMouseX * 0.4;

    particles.rotation.y = scrollFactor * 0.35 + currentMouseX * 0.25;
    particles.rotation.x = currentMouseY * 0.18;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

// 4. Scroll-Scrubbed Background Video (Forward on scroll down, Backward on scroll up)
const bgVideo = document.getElementById('bg-scroll-video');
if (bgVideo) {
  let targetTime = 0;
  let currentTime = 0;
  let initialized = false;

  function initScrollScrub() {
    if (initialized) return;
    initialized = true;
    bgVideo.play().then(() => bgVideo.pause()).catch(() => {});

    const updateTarget = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
      targetTime = progress * (bgVideo.duration || 5);
    };

    window.addEventListener('scroll', updateTarget, { passive: true });
    updateTarget();

    function scrubLoop() {
      requestAnimationFrame(scrubLoop);
      if (bgVideo.duration > 0) {
        currentTime += (targetTime - currentTime) * 0.2;
        if (Math.abs(bgVideo.currentTime - currentTime) > 0.015) {
          bgVideo.currentTime = currentTime;
        }
      }
    }
    scrubLoop();
  }

  if (bgVideo.readyState >= 1) {
    initScrollScrub();
  } else {
    bgVideo.addEventListener('loadedmetadata', initScrollScrub);
  }
}

// 5. Secure Contact Form (100% Free via FormSubmit.co, Honeypot + Cooldown)
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
if (contactForm && formStatus) {
  let lastSent = 0;
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const honey = contactForm.querySelector('input[name="_honey"]').value;
    if (honey) return; // Bot trapped

    const now = Date.now();
    if (now - lastSent < 15000) {
      formStatus.style.color = '#fbbf24';
      formStatus.textContent = 'Please wait a few seconds before sending another message.';
      return;
    }

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    formStatus.style.color = '#9a9a9a';
    formStatus.textContent = 'Transmitting securely...';

    try {
      const formData = new FormData(contactForm);
      const res = await fetch('https://formsubmit.co/ajax/twinkvibe@gmail.com', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });
      if (res.ok) {
        lastSent = Date.now();
        formStatus.style.color = '#4ade80';
        formStatus.textContent = 'Message transmitted! Check your email to activate on first use.';
        contactForm.reset();
      } else {
        throw new Error('Failed');
      }
    } catch {
      formStatus.style.color = '#ff4500';
      formStatus.textContent = 'Could not send right now. Please try again.';
    } finally {
      submitBtn.disabled = false;
    }
  });
}

// 6. 3D Rolling Spiral Gallery for Certificates (Drag, Hover Focus & Fullscreen Modal)
const spiralGallery = document.querySelector('.spiral-gallery');
const certModal = document.getElementById('cert-modal');
const certModalBody = document.getElementById('cert-modal-body');
const certModalClose = document.getElementById('cert-modal-close');

if (spiralGallery) {
  const cards = Array.from(spiralGallery.querySelectorAll('.cert-card'));
  let angleDeg = 0;
  let paused = false;
  let focusedIndex = -1;
  let isDragging = false;
  let startX = 0;

  // Horizontal drag rotation (mouse + touch)
  spiralGallery.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    startX = e.clientX;
    angleDeg += dx * 0.35;
  });
  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  spiralGallery.addEventListener('touchstart', (e) => {
    isDragging = true;
    startX = e.touches[0].clientX;
  }, { passive: true });
  spiralGallery.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - startX;
    startX = e.touches[0].clientX;
    angleDeg += dx * 0.45;
  }, { passive: true });
  spiralGallery.addEventListener('touchend', () => {
    isDragging = false;
  });

  // Hover orange glow & click for full-screen preview (spiral keeps rotating)
  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => card.classList.add('is-focused'));
    card.addEventListener('mouseleave', () => card.classList.remove('is-focused'));
    card.addEventListener('click', () => {
      if (certModal && certModalBody) {
        certModalBody.innerHTML = card.innerHTML;
        certModal.classList.add('open');
        certModal.setAttribute('aria-hidden', 'false');
      }
    });
  });

  if (certModalClose && certModal) {
    certModalClose.addEventListener('click', () => {
      certModal.classList.remove('open');
      certModal.setAttribute('aria-hidden', 'true');
    });
    certModal.addEventListener('click', (e) => {
      if (e.target === certModal) {
        certModal.classList.remove('open');
        certModal.setAttribute('aria-hidden', 'true');
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && certModal.classList.contains('open')) {
        certModal.classList.remove('open');
        certModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  function animateSpiral() {
    requestAnimationFrame(animateSpiral);
    if (window.innerWidth <= 960) {
      cards.forEach((card) => {
        card.style.position = 'relative';
        card.style.top = 'auto';
        card.style.left = 'auto';
        card.style.transform = '';
        card.style.opacity = '1';
      });
      spiralGallery.style.minHeight = 'auto';
      spiralGallery.style.display = 'grid';
      return;
    }

    spiralGallery.style.display = 'block';
    spiralGallery.style.minHeight = '580px';

    if (!paused && !isDragging) {
      angleDeg += 0.55;
    }

    const total = cards.length;
    const radiusZ = 280;

    cards.forEach((card, i) => {
      card.style.position = 'absolute';
      card.style.top = '50%';
      card.style.left = '50%';

      if (i === focusedIndex) {
        card.style.transform = 'translate(-50%, -50%) translateZ(340px) scale(1.08)';
        card.style.opacity = '1';
        return;
      }

      const itemAngle = angleDeg + (i * 360) / total;
      const rad = (itemAngle * Math.PI) / 180;
      const depth = Math.cos(rad);
      const yOffset = Math.sin(rad * 2) * 28;
      const opacity = focusedIndex !== -1 ? 0.35 : 0.45 + ((depth + 1) / 2) * 0.55;

      card.style.zIndex = String(Math.round((depth + 1) * 15));
      card.style.opacity = opacity.toFixed(2);
      card.style.pointerEvents = depth > 0.25 ? 'auto' : 'none';
      card.style.transform = `translate(-50%, -50%) translateY(${yOffset.toFixed(1)}px) rotateY(${itemAngle.toFixed(2)}deg) translateZ(${radiusZ}px)`;
    });
  }
  animateSpiral();
}
