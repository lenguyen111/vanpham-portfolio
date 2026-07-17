(() => {
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const cursorDot = document.querySelector('.cursor-dot');

  document.getElementById('currentYear').textContent = new Date().getFullYear();

  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 20);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  menuToggle?.addEventListener('click', () => {
    const open = !navMenu.classList.contains('open');
    navMenu.classList.toggle('open', open);
    menuToggle.classList.toggle('active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  });

  navLinks.forEach(link => link.addEventListener('click', () => {
    navMenu?.classList.remove('open');
    menuToggle?.classList.remove('active');
    menuToggle?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }));

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  const sections = [...document.querySelectorAll('main section[id]')];
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));

  window.addEventListener('pointermove', event => {
    document.documentElement.style.setProperty('--mouse-x', `${event.clientX}px`);
    document.documentElement.style.setProperty('--mouse-y', `${event.clientY}px`);
    if (cursorDot) {
      cursorDot.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;
      cursorDot.classList.add('is-visible');
    }
  }, { passive: true });

  document.querySelectorAll('a, button').forEach(el => {
    el.addEventListener('mouseenter', () => cursorDot?.classList.add('is-hovering'));
    el.addEventListener('mouseleave', () => cursorDot?.classList.remove('is-hovering'));
  });

  // PDF Preview Modal Logic
  const pdfModal = document.getElementById('pdfModal');
  const pdfIframe = document.getElementById('pdfIframe');
  const pdfModalTitle = document.getElementById('pdfModalTitle');
  const pdfDownloadBtn = document.getElementById('pdfDownloadBtn');
  const pdfCloseButtons = document.querySelectorAll('[data-close-modal]');

  document.querySelectorAll('a[href$=".pdf"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const pdfUrl = link.getAttribute('href');
      const fileName = link.getAttribute('data-file-name') || 'Xem Sản Phẩm';
      
      if (pdfIframe) pdfIframe.src = pdfUrl;
      if (pdfModalTitle) pdfModalTitle.textContent = fileName;
      if (pdfDownloadBtn) {
        pdfDownloadBtn.href = pdfUrl;
        const urlParts = pdfUrl.split('/');
        pdfDownloadBtn.download = urlParts[urlParts.length - 1] || 'tai-lieu.pdf';
      }
      
      if (pdfModal) {
        pdfModal.classList.add('is-open');
        pdfModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('menu-open');
      }
    });
  });

  pdfCloseButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (pdfModal) {
        pdfModal.classList.remove('is-open');
        pdfModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('menu-open');
        if (pdfIframe) setTimeout(() => { pdfIframe.src = ''; }, 300);
      }
    });
  });

  // Background Particles System
  const particleCanvas = document.getElementById('particleCanvas');
  if (particleCanvas) {
    const ctx = particleCanvas.getContext('2d');
    let particlesArray = [];
    let canvasWidth, canvasHeight;

    const initParticleCanvas = () => {
      canvasWidth = window.innerWidth;
      canvasHeight = window.innerHeight;
      particleCanvas.width = canvasWidth;
      particleCanvas.height = canvasHeight;
    };

    window.addEventListener('resize', () => {
      initParticleCanvas();
      createParticles();
    });

    class Particle {
      constructor() {
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight;
        this.size = Math.random() * 2.5 + 1.0; // Kích thước to hơn chút xíu
        this.speedX = Math.random() * 0.4 - 0.2; // Bay ngang rất nhẹ
        this.speedY = Math.random() * 1.0 + 0.3; // Rơi xuống giống tuyết
        this.angle = Math.random() * Math.PI * 2; // Góc ban đầu cho hiệu ứng lắc lư
        this.spin = Math.random() * 0.03 - 0.015; // Tốc độ lắc lư
        
        // Tăng độ đậm màu lên một chút để dễ nhìn hơn
        const colors = ['rgba(255, 255, 255, 0.7)', 'rgba(170, 212, 128, 0.5)', 'rgba(238, 229, 159, 0.5)'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.angle += this.spin;
        // Thêm chuyển động lắc lư sang hai bên bằng sin(angle)
        this.x += Math.sin(this.angle) * 0.8 + this.speedX;
        this.y += this.speedY;

        // Rơi qua mép dưới thì lặp lại từ trên cao
        if (this.y > canvasHeight + this.size) {
          this.y = 0 - this.size;
          this.x = Math.random() * canvasWidth;
        }
        // Giữ hạt không bay mất ngang
        if (this.x > canvasWidth + this.size) this.x = 0 - this.size;
        if (this.x < 0 - this.size) this.x = canvasWidth + this.size;
      }

      draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const createParticles = () => {
      particlesArray = [];
      // Tăng mật độ hạt (tăng gấp đôi so với trước)
      const numberOfParticles = Math.floor(canvasWidth / 8); 
      for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
      }
    };

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
      }
      requestAnimationFrame(animateParticles);
    };

    initParticleCanvas();
    createParticles();
    animateParticles();
  }
})();
