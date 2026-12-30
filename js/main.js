/* ============================================================
   Smart Green Hydrogen – main.js
   Navigation, Dark Mode, Particles, Scroll Animations,
   Hydrogen Assistant, Back-to-Top, Loading Screen
   ============================================================ */

'use strict';

// ── Theme Management ─────────────────────────────────────────
const ThemeManager = {
  current: localStorage.getItem('sgh-theme') || 'dark',

  init() {
    this.apply(this.current);
    document.querySelectorAll('[data-theme-toggle], .theme-btn, #theme-toggle').forEach(btn => {
      btn.addEventListener('click', () => this.toggle());
    });
  },

  apply(theme) {
    this.current = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sgh-theme', theme);

    // Update icon
    document.querySelectorAll('.theme-icon').forEach(icon => {
      icon.className = 'theme-icon fas ' + (theme === 'dark' ? 'fa-sun' : 'fa-moon');
    });

    // Update logos for dark/light mode
    const logoSrc = theme === 'dark' ? 'LOGO/main-logo2.png' : 'LOGO/main-logo.png';
    document.querySelectorAll('img[src*="LOGO/main-logo"]').forEach(img => {
      if (img.getAttribute('src') !== logoSrc) {
        img.setAttribute('src', logoSrc);
      }
    });

    document.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
  },

  toggle() {
    this.apply(this.current === 'dark' ? 'light' : 'dark');
  }
};

// ── Navigation ───────────────────────────────────────────────
const NavManager = {
  nav: null,
  hamburger: null,
  mobileMenu: null,

  init() {
    this.nav       = document.querySelector('nav');
    this.hamburger = document.querySelector('.hamburger');
    this.mobileMenu = document.getElementById('mobile-nav-menu');

    if (!this.nav) return;

    // Scroll shadow effect & progress bar
    window.addEventListener('scroll', () => this.onScroll(), { passive: true });

    // Hamburger toggle
    if (this.hamburger && this.mobileMenu) {
      this.hamburger.addEventListener('click', () => this.toggleMobile());
    }

    // Close mobile menu when clicking outside
    document.addEventListener('click', e => {
      if (this.mobileMenu && this.mobileMenu.classList.contains('open')) {
        if (!this.nav.contains(e.target) && !this.mobileMenu.contains(e.target)) {
          this.closeMobile();
        }
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        this.closeMobile();
        if (ChatBot.open) ChatBot.toggle(false);
      }
    });

    // Active nav link
    this.setActiveLink();
  },

  onScroll() {
    if (!this.nav) return;
    this.nav.classList.toggle('scrolled', window.scrollY > 20);

    // Update scroll progress bar
    const bar = document.getElementById('scroll-progress');
    if (bar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
      bar.style.width = pct + '%';
    }

    // Back to top button
    BackToTop.check();
  },

  toggleMobile() {
    if (!this.mobileMenu) return;
    const open = this.mobileMenu.classList.toggle('open');
    this.hamburger.setAttribute('aria-expanded', open);
    // Animate hamburger bars
    const bars = this.hamburger.querySelectorAll('span');
    if (open) {
      bars[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      bars[1].style.opacity   = '0';
      bars[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      bars.forEach(b => { b.style.transform = ''; b.style.opacity = ''; });
    }
  },

  closeMobile() {
    if (!this.mobileMenu) return;
    this.mobileMenu.classList.remove('open');
    const bars = this.hamburger?.querySelectorAll('span');
    if (bars) bars.forEach(b => { b.style.transform = ''; b.style.opacity = ''; });
  },

  setActiveLink() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a, #mobile-nav-menu a').forEach(link => {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('active', href === path || (path === '' && href === 'index.html'));
    });
  }
};

// ── Back To Top ──────────────────────────────────────────────
const BackToTop = {
  btn: null,

  init() {
    this.btn = document.getElementById('back-top');
    if (!this.btn) return;
    this.btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  },

  check() {
    if (!this.btn) return;
    this.btn.classList.toggle('visible', window.scrollY > 400);
  }
};

// ── Scroll Animations ─────────────────────────────────────────
const ScrollAnimator = {
  observer: null,

  init() {
    this.observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          this.observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      this.observer.observe(el);
    });
  }
};

// ── Number Counter Animation ──────────────────────────────────
function animateCounter(el, target, duration = 1800, suffix = '') {
  const start = performance.now();
  const startVal = 0;
  const isFloat  = String(target).includes('.');

  const step = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = startVal + (target - startVal) * eased;

    el.textContent = isFloat
      ? current.toFixed(1) + suffix
      : Math.round(current) + suffix;

    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

// ── Particle Canvas (Hero) ────────────────────────────────────
const ParticleSystem = {
  canvas: null,
  ctx: null,
  particles: [],
  animFrame: null,
  running: false,

  init(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx    = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });
    this.createParticles(60);
    this.start();
  },

  resize() {
    if (!this.canvas) return;
    this.canvas.width  = this.canvas.offsetWidth;
    this.canvas.height = this.canvas.offsetHeight;
  },

  createParticles(count) {
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x:  Math.random() * (this.canvas?.width  || 800),
        y:  Math.random() * (this.canvas?.height || 600),
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r:  Math.random() * 3 + 1,
        alpha: Math.random() * 0.5 + 0.2,
        color: Math.random() > 0.5 ? '#00c853' : '#00e5ff',
        pulse: Math.random() * Math.PI * 2,
      });
    }
  },

  draw() {
    if (!this.ctx || !this.canvas) return;
    const { width, height } = this.canvas;
    this.ctx.clearRect(0, 0, width, height);

    this.particles.forEach(p => {
      // Update position
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += 0.02;

      // Wrap around
      if (p.x < 0) p.x = width;
      if (p.x > width)  p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      // Draw particle
      const alpha  = p.alpha * (0.7 + 0.3 * Math.sin(p.pulse));
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color + Math.round(alpha * 255).toString(16).padStart(2,'0');
      this.ctx.fill();
    });

    // Draw connections
    this.ctx.strokeStyle = 'rgba(0,200,83,0.06)';
    this.ctx.lineWidth = 0.5;
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 100) {
          this.ctx.globalAlpha = 1 - dist/100;
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.stroke();
        }
      }
    }
    this.ctx.globalAlpha = 1;
  },

  start() {
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.draw();
      this.animFrame = requestAnimationFrame(loop);
    };
    loop();
  },

  stop() {
    this.running = false;
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
  }
};

// ── Hydrogen Assistant ───────────────────────────────────────
const ChatBot = {
  open: false,
  fab: null,
  window: null,
  messages: null,
  input: null,
  sendBtn: null,

  // Bilingual rule-based Q&A
  responses: {
    en: {
      'hello':        'Hi! I\'m your Smart Hydrogen Assistant 🤖. Ask me anything about the project!',
      'hi':           'Hello! How can I help you today?',
      'hydrogen':     'Green hydrogen is produced by splitting water (H₂O) into hydrogen (H₂) and oxygen (O₂) using electricity from renewable sources — a clean, zero-emission process!',
      'esp32':        'The ESP32 is a microcontroller that reads sensor data and sends it to Firebase via WiFi. It supports both WiFi and Bluetooth.',
      'mq-8':         'The MQ-8 sensor detects hydrogen gas concentration. It changes resistance when hydrogen is present, which the ESP32 reads as an analog signal.',
      'mq8':          'The MQ-8 sensor detects hydrogen gas concentration. It changes resistance when hydrogen is present, which the ESP32 reads as an analog signal.',
      'mq-5':         'The MQ-5 sensor detects various combustible gases like LPG, methane, and hydrogen. We use it as a secondary safety sensor.',
      'mq5':          'The MQ-5 sensor detects various combustible gases like LPG, methane, and hydrogen. We use it as a secondary safety sensor.',
      'temperature':  'The active build does not include a temperature sensor. It monitors hydrogen with MQ-8, combustible gas with MQ-5, motion with PIR, and flame with the flame sensor.',
      'flame':        'The flame sensor detects infrared radiation emitted by fire. If flame is detected, the system immediately triggers an alarm!',
      'firebase':     'Firebase Realtime Database stores all sensor readings in the cloud. This lets us monitor the system from anywhere in the world.',
      'electrolysis': 'Electrolysis passes electricity through water to split it into hydrogen and oxygen gas. Green hydrogen uses renewable electricity for this process.',
      'safety':       'The active build monitors hydrogen with MQ-8, combustible gas with MQ-5, motion with PIR, and flame with the flame sensor.',
      'dashboard':    'The dashboard shows real-time data from all sensors, with live charts, status cards, CSV export, and emergency alerts!',
      'default':      'Great question! This project explores green hydrogen production and monitoring using ESP32 and Firebase. Visit the Research or Dashboard pages for more details.'
    },
    ar: {
      'مرحبا':        'أهلاً بك! أنا مساعد الهيدروجين الذكي 🤖. اسألني أي سؤال عن المشروع!',
      'اهلا':         'أهلاً! كيف يمكنني مساعدتك اليوم؟',
      'السلام':       'وعليكم السلام! اسألني أي شيء عن مشروع الهيدروجين الأخضر الذكي.',
      'هيدروجين':     'يُنتَج الهيدروجين الأخضر بفصل الماء (H₂O) إلى هيدروجين (H₂) وأكسجين (O₂) باستخدام كهرباء متجددة — عملية نظيفة تماماً بدون انبعاثات كربونية!',
      'esp32':        'المتحكم ESP32 هو عقل النظام؛ يقرأ بيانات المستشعرات ويرسلها لحظياً إلى Firebase عبر الواي فاي.',
      'mq-8':         'مستشعر MQ-8 متخصص في كشف تركيز غاز الهيدروجين بدقة، ويحول التركيز إلى إشارة تماثلية يقرأها ESP32.',
      'mq8':          'مستشعر MQ-8 متخصص في كشف تركيز غاز الهيدروجين بدقة، ويحول التركيز إلى إشارة تماثلية يقرأها ESP32.',
      'mq-5':         'مستشعر MQ-5 يكشف الغازات القابلة للاشتعال مثل الميثان والغاز الطبيعي والهيدروجين كطبقة أمان إضافية.',
      'mq5':          'مستشعر MQ-5 يكشف الغازات القابلة للاشتعال مثل الميثان والغاز الطبيعي والهيدروجين كطبقة أمان إضافية.',
      'حرارة':        'لا يتضمن البناء الحالي مستشعرًا لقياس الحرارة. يراقب الهيدروجين بواسطة MQ-8 والغاز القابل للاشتعال بواسطة MQ-5 والحركة بواسطة PIR واللهب بواسطة مستشعر اللهب.',
      'لهب':          'مستشعر اللهب يلتقط الأشعة تحت الحمراء الناتجة عن أي شرارة أو حريق ويطلق إنذاراً فورياً.',
      'تحليل':        'التحليل الكهربائي يمرر تياراً مستمراً في الماء مع إلكتروليت لفصله إلى غاز الهيدروجين والأكسجين.',
      'أمان':         'يراقب البناء النشط الهيدروجين بواسطة MQ-8 والغاز القابل للاشتعال بواسطة MQ-5 والحركة بواسطة PIR واللهب بواسطة مستشعر اللهب.',
      'امان':         'يراقب البناء النشط الهيدروجين بواسطة MQ-8 والغاز القابل للاشتعال بواسطة MQ-5 والحركة بواسطة PIR واللهب بواسطة مستشعر اللهب.',
      'لوحة':         'لوحة التحكم تعرض قراءات المستشعرات مباشرة مع رسوم بيانية حية وتصدير CSV وتنبيهات الطوارئ!',
      'firebase':     'قاعدة بيانات Firebase الفورية تحفظ القراءات سحابياً لمتابعة النظام من أي مكان في العالم.',
      'default':      'سؤال رائع! يستكشف هذا المشروع إنتاج ومراقبة الهيدروجين الأخضر باستخدام ESP32 وFirebase. يمكنك زيارة صفحة البحث أو لوحة التحكم لمزيد من التفاصيل.'
    }
  },

  init() {
    this.fab      = document.getElementById('chat-fab');
    this.window   = document.getElementById('chat-window');
    this.messages = document.getElementById('chat-messages');
    this.input    = document.getElementById('chat-input');
    this.sendBtn  = document.getElementById('chat-send');

    if (!this.fab || !this.window) return;

    this.fab.addEventListener('click', () => this.toggle());
    this.sendBtn?.addEventListener('click', () => this.send());
    this.input?.addEventListener('keydown', e => {
      if (e.key === 'Enter') this.send();
    });

    // Close window button
    document.getElementById('chat-close')?.addEventListener('click', () => this.toggle(false));
  },

  isArabic() {
    return document.documentElement.getAttribute('lang') === 'ar';
  },

  renderSuggestions() {
    if (!this.messages) return;
    const old = this.messages.querySelector('.chat-suggestions');
    if (old) old.remove();

    const chips = this.isArabic()
      ? ['ما هو الهيدروجين الأخضر؟', 'كيف يعمل ESP32؟', 'نظام الأمان']
      : ['What is Green Hydrogen?', 'How does ESP32 work?', 'Safety system'];

    const wrap = document.createElement('div');
    wrap.className = 'chat-suggestions';
    wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.4rem;margin-top:0.25rem;';
    chips.forEach(text => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = text;
      btn.style.cssText = 'font-size:0.72rem;padding:0.3rem 0.65rem;border-radius:50px;border:1px solid rgba(0,200,83,0.35);background:rgba(0,200,83,0.08);color:var(--primary);cursor:pointer;';
      btn.addEventListener('click', () => {
        if (this.input) this.input.value = text;
        this.send();
      });
      wrap.appendChild(btn);
    });
    this.messages.appendChild(wrap);
    this.messages.scrollTop = this.messages.scrollHeight;
  },

  toggle(state) {
    this.open = state !== undefined ? state : !this.open;
    this.window?.classList.toggle('open', this.open);
    if (this.open && this.messages?.children.length === 0) {
      const greeting = this.isArabic()
        ? '👋 أهلاً! أنا مساعد الهيدروجين الذكي. اسألني عن المستشعرات أو المشروع أو كيف يعمل النظام!'
        : '👋 Hello! I\'m your Hydrogen Assistant. Ask me about sensors, the project, or how things work!';
      this.addMessage('bot', greeting);
      this.renderSuggestions();
    }
    if (this.open) this.input?.focus();
  },

  addMessage(type, text) {
    if (!this.messages) return;
    const div = document.createElement('div');
    div.className = `chat-msg ${type} fade-row`;
    div.textContent = text;
    this.messages.appendChild(div);
    this.messages.scrollTop = this.messages.scrollHeight;
  },

  getResponse(msg) {
    const lower = msg.toLowerCase();
    const hasArabic = /[\u0600-\u06FF]/.test(msg);
    const dict = hasArabic ? this.responses.ar : (this.isArabic() ? { ...this.responses.ar, ...this.responses.en } : this.responses.en);
    for (const [keyword, response] of Object.entries(dict)) {
      if (keyword !== 'default' && lower.includes(keyword)) return response;
    }
    return hasArabic ? this.responses.ar.default : (this.isArabic() ? this.responses.ar.default : this.responses.en.default);
  },

  send() {
    if (!this.input) return;
    const text = this.input.value.trim();
    if (!text) return;

    this.addMessage('user', text);
    this.input.value = '';

    // Simulate thinking delay
    setTimeout(() => {
      this.addMessage('bot', this.getResponse(text));
    }, 450 + Math.random() * 400);
  }
};

// ── Toast Notification ────────────────────────────────────────
function showToast(message, type = 'info', duration = 3000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position:fixed;bottom:5.5rem;left:50%;transform:translateX(-50%);z-index:9999;display:flex;flex-direction:column;gap:0.5rem;align-items:center;pointer-events:none;';
    document.body.appendChild(container);
  }

  const colors = {
    success: '#00c853', danger: '#f44336', warning: '#ff9800', info: '#00e5ff'
  };

  const toast = document.createElement('div');
  toast.style.cssText = `
    background:#0d1b2a;color:#fff;
    padding:0.6rem 1.25rem;border-radius:8px;
    font-size:0.85rem;box-shadow:0 4px 16px rgba(0,0,0,0.3);
    border-left:3px solid ${colors[type] || colors.info};
    animation:fadeInUp 0.3s ease;pointer-events:all;
    white-space:nowrap;
  `;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'fadeIn 0.3s ease reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ── Loading Screen ────────────────────────────────────────────
function hideLoadingScreen() {
  const screen = document.getElementById('loading-screen');
  if (!screen) return;
  setTimeout(() => {
    screen.classList.add('hidden');
    // Remove from DOM after transition
    setTimeout(() => screen.remove(), 700);
  }, 800);
}

// ── Smooth Anchor Scroll ──────────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ── Button Ripple Effect ──────────────────────────────────────
function initRipple() {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      const size = Math.max(rect.width, rect.height);
      ripple.style.cssText = `
        width:${size}px;height:${size}px;
        left:${e.clientX - rect.left - size/2}px;
        top:${e.clientY - rect.top - size/2}px;
      `;
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });
}

// ── Counter Observers ─────────────────────────────────────────
function initCounters() {
  const counterObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el     = entry.target;
        const target = parseFloat(el.dataset.target || el.textContent);
        const suffix = el.dataset.suffix || '';
        if (!isNaN(target)) animateCounter(el, target, 1800, suffix);
        counterObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-counter]').forEach(el => counterObs.observe(el));
}

// ── Scroll Progress Bar ──────────────────────────────────────
function initScrollProgress() {
  if (document.getElementById('scroll-progress')) return;
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;width:0%;background:linear-gradient(90deg,var(--primary),var(--accent),var(--primary-light));z-index:99997;transition:width 0.1s linear;pointer-events:none;';
  document.body.appendChild(bar);
}

// ── Initialize everything ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  hideLoadingScreen();
  ThemeManager.init();
  NavManager.init();
  BackToTop.init();
  ScrollAnimator.init();
  ChatBot.init();
  initSmoothScroll();
  initRipple();
  initCounters();

  // Hero particles (only on index page)
  if (document.getElementById('hero-canvas')) {
    ParticleSystem.init('hero-canvas');
  }
});

// ── Export for other modules ──────────────────────────────────
window.SGH_Main = {
  ThemeManager,
  NavManager,
  ChatBot,
  ParticleSystem,
  showToast,
  animateCounter,
};

// --- Premium Glow Effect ---
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.stat-card, .feature-card, .dashboard-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', x + 'px');
      card.style.setProperty('--mouse-y', y + 'px');
    });
  });
});

