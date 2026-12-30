/* ============================================================
   Smart Green Hydrogen – 3d.js
   Interactive hardware inspector + card tilt
   Views: Electrolysis Jar Assembly | ESP32 Sensor Unit
   ============================================================ */

'use strict';

const HARDWARE_VIEWS = {
  jar: {
    src: 'assets/3d/electrolysis-jar-3d.jpg',
    titleKey: 'insp_jar',
    title: { en: 'Electrolysis Jar Assembly', ar: 'مجموعة خلية التحليل' },
    parts: [
      {
        id: 'lid', x: 47, y: 16,
        name: { en: 'Wooden lid & terminals', ar: 'الغطاء الخشبي والأطراف' },
        text: {
          en: 'Bamboo lid with red and black banana jacks. Power reaches the electrode stack through these terminals.',
          ar: 'غطاء خشبي بمقابس موز أحمر وأسود. تصل التغذية إلى مجموعة الأقطاب عبر هذه الأطراف.'
        }
      },
      {
        id: 'stack', x: 47, y: 46,
        name: { en: 'Multi-plate electrode stack', ar: 'مجموعة الأقطاب متعددة الصفائح' },
        text: {
          en: 'Stainless-steel plates bolted in a stack inside the jar. Current splits water into hydrogen and oxygen.',
          ar: 'صفائح ستانلس ستيل مثبتة داخل البرطمان. يمر التيار فيفصل الماء إلى هيدروجين وأكسجين.'
        }
      },
      {
        id: 'electrolyte', x: 42, y: 70,
        name: { en: 'Electrolyte (1% NaOH)', ar: 'الإلكتروليت (هيدروكسيد صوديوم 1%)' },
        text: {
          en: '5 g in 500 mL is 1% solution. The plates sit in this sodium hydroxide bath.',
          ar: '5 جم في 500 مل تعادل محلولاً بنسبة 1%. تغمر الصفائح في حمام هيدروكسيد الصوديوم.'
        }
      },
      {
        id: 'leads', x: 64, y: 24,
        name: { en: 'Power leads', ar: 'أسلاك التغذية' },
        text: {
          en: 'Red and black leads link the lid terminals to the 18650 battery holder.',
          ar: 'السلكان الأحمر والأسود يربطان أطراف الغطاء بحامل بطاريات 18650.'
        }
      },
      {
        id: 'pack', x: 84, y: 68,
        name: { en: '18650 battery pack', ar: 'حزمة بطاريات 18650' },
        text: {
          en: 'Two-cell holder that supplies the jar. It is separate from the sensor-unit pack.',
          ar: 'حامل خليتين يغذي البرطمان، وهو منفصل عن حزمة وحدة المستشعرات.'
        }
      }
    ]
  },
  esp: {
    src: 'assets/3d/esp32-sensor-unit-3d.jpg',
    titleKey: 'insp_esp',
    title: { en: 'ESP32 Sensor Unit', ar: 'وحدة مستشعرات ESP32' },
    parts: [
      {
        id: 'mcu', x: 30, y: 36,
        name: { en: 'ESP32 board', ar: 'لوحة ESP32' },
        text: {
          en: 'Reads the MQ-8, MQ-5, flame, and PIR sensors, then publishes telemetry to Firebase for live dashboard monitoring.',
          ar: 'تقرأ مستشعرات MQ-8 وMQ-5 واللهب والحركة، ثم ترسل بيانات القياس إلى Firebase لمراقبتها مباشرةً.'
        }
      },
      {
        id: 'mq8', x: 70, y: 30,
        name: { en: 'MQ-8 hydrogen sensor', ar: 'مستشعر الهيدروجين MQ-8' },
        text: {
          en: 'Blue Flying-Fish module. Its analog output is mq8_h2, used for level, slope, and time-to-danger.',
          ar: 'الوحدة الزرقاء. خرجها التماثلي هو mq8_h2 ويُستخدم للمستوى ومعدل الارتفاع وزمن الخطر.'
        }
      },
      {
        id: 'mq5', x: 52, y: 40,
        name: { en: 'MQ-5 gas sensor', ar: 'مستشعر الغاز MQ-5' },
        text: {
          en: 'Red module beside the ESP32. Tracks combustible gas as mq5_gas with its own slope and ETA.',
          ar: 'الوحدة الحمراء بجانب ESP32. تقيس الغاز القابل للاشتعال كـ mq5_gas مع معدل ووقت منفصلين.'
        }
      },
      {
        id: 'flame', x: 18, y: 52,
        name: { en: 'Flame sensor', ar: 'مستشعر اللهب' },
        text: {
          en: 'Infrared flame detector on the breadboard. Active-LOW: a LOW pin means flame_on is true.',
          ar: 'كاشف لهب بالأشعة تحت الحمراء. منطق معكوس: الجهد المنخفض يعني وجود لهب.'
        }
      },
      {
        id: 'leds', x: 24, y: 60,
        name: { en: 'Status LEDs', ar: 'مؤشرات LED' },
        text: {
          en: 'Green, yellow, and red LEDs show safe, early-warning, and danger conditions on the bench.',
          ar: 'مؤشرات أخضر وأصفر وأحمر للحالة الآمنة والإنذار المبكر والخطر.'
        }
      },
      {
        id: 'buzzer', x: 13, y: 72,
        name: { en: 'Buzzer', ar: 'الجرس' },
        text: {
          en: 'Audible alarm driven by the ESP32 when the firmware enters DANGER.',
          ar: 'إنذار صوتي يشغّله ESP32 عندما تدخل الحالة DANGER.'
        }
      },
      {
        id: 'pir', x: 57, y: 80,
        name: { en: 'PIR motion sensor', ar: 'مستشعر الحركة PIR' },
        text: {
          en: 'White dome in front of the board. Publishes motion_detected when someone approaches the setup.',
          ar: 'القبة البيضاء أمام اللوحة. ترسل motion_detected عند اقتراب شخص من الجهاز.'
        }
      },
      {
        id: 'pack', x: 86, y: 50,
        name: { en: 'Sensor battery pack', ar: 'بطارية وحدة المستشعرات' },
        text: {
          en: 'Two-cell 18650 holder that powers the breadboard side of the project.',
          ar: 'حامل خليتين 18650 يغذي جانب اللوحة الإلكترونية.'
        }
      }
    ]
  }
};

function inspectorLang() {
  return document.documentElement.getAttribute('lang') === 'ar' ? 'ar' : 'en';
}

function inspectorText(entry) {
  const lang = inspectorLang();
  return entry[lang] || entry.en;
}

const HardwareInspector = {
  mounts: [],

  init(root) {
    if (!root) return;
    const state = { root, view: 'jar', part: 'stack' };
    root.innerHTML = this._markup();
    root.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.view = btn.getAttribute('data-view');
        state.part = HARDWARE_VIEWS[state.view].parts[0].id;
        this._render(state);
      });
    });
    root.addEventListener('click', (event) => {
      const partBtn = event.target.closest('[data-part]');
      if (!partBtn || !root.contains(partBtn)) return;
      state.part = partBtn.getAttribute('data-part');
      this._render(state);
    });
    this._bindTilt(root.querySelector('.inspector-stage'));
    this.mounts.push(state);
    this._render(state);
  },

  refresh() {
    this.mounts.forEach(state => this._render(state));
  },

  _markup() {
    return `
      <div class="inspector-toolbar" role="tablist">
        <button type="button" class="inspector-tab" data-view="jar" role="tab">Electrolysis Jar Assembly</button>
        <button type="button" class="inspector-tab" data-view="esp" role="tab">ESP32 Sensor Unit</button>
      </div>
      <div class="inspector-layout">
        <div class="inspector-stage" tabindex="0" aria-label="3D hardware view">
          <div class="inspector-plane">
            <img class="inspector-photo" alt="" draggable="false" />
            <div class="inspector-hotspots"></div>
          </div>
          <div class="inspector-caption"></div>
        </div>
        <aside class="inspector-panel">
          <h3 class="inspector-panel-title"></h3>
          <p class="inspector-panel-copy"></p>
          <ul class="inspector-parts"></ul>
        </aside>
      </div>
    `;
  },

  _render(state) {
    const lang = inspectorLang();
    const model = HARDWARE_VIEWS[state.view];
    const part = model.parts.find(item => item.id === state.part) || model.parts[0];
    state.part = part.id;
    const root = state.root;

    root.querySelectorAll('.inspector-tab').forEach(btn => {
      const on = btn.getAttribute('data-view') === state.view;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      const key = btn.getAttribute('data-view') === 'jar' ? HARDWARE_VIEWS.jar.title : HARDWARE_VIEWS.esp.title;
      btn.textContent = inspectorText(key);
    });

    const photo = root.querySelector('.inspector-photo');
    if (photo && photo.getAttribute('src') !== model.src) {
      photo.src = model.src;
      photo.alt = inspectorText(model.title);
    } else if (photo) {
      photo.alt = inspectorText(model.title);
    }

    root.querySelector('.inspector-caption').textContent = inspectorText(model.title);
    root.querySelector('.inspector-panel-title').textContent = inspectorText(part.name);
    root.querySelector('.inspector-panel-copy').textContent = inspectorText(part.text);

    const spots = root.querySelector('.inspector-hotspots');
    spots.innerHTML = model.parts.map(item => `
      <button type="button" class="inspector-spot ${item.id === part.id ? 'active' : ''}"
        data-part="${item.id}"
        style="left:${item.x}%;top:${item.y}%;"
        aria-label="${inspectorText(item.name)}"
        title="${inspectorText(item.name)}"></button>
    `).join('');

    root.querySelector('.inspector-parts').innerHTML = model.parts.map(item => `
      <li>
        <button type="button" class="inspector-part ${item.id === part.id ? 'active' : ''}" data-part="${item.id}">
          <span class="inspector-part-dot"></span>
          <span>${inspectorText(item.name)}</span>
        </button>
      </li>
    `).join('');

    root.setAttribute('data-view', state.view);
    root.setAttribute('lang', lang);
  },

  _bindTilt(stage) {
    if (!stage) return;
    const plane = stage.querySelector('.inspector-plane');
    const tilt = (clientX, clientY) => {
      const rect = stage.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width - 0.5;
      const y = (clientY - rect.top) / rect.height - 0.5;
      plane.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`;
    };
    stage.addEventListener('pointermove', (event) => tilt(event.clientX, event.clientY));
    stage.addEventListener('pointerleave', () => {
      plane.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }
};

// ── VanillaTilt 3D Card Effect ────────────────────────────────
const Tilt3D = {
  instances: [],

  init(selector, options = {}) {
    if (typeof VanillaTilt === 'undefined') {
      this._manualTilt(selector, options);
      return;
    }
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    VanillaTilt.init(els, {
      max: options.max || 12,
      speed: options.speed || 400,
      glare: options.glare !== false,
      'max-glare': options.maxGlare || 0.15,
      scale: options.scale || 1.03,
      perspective: options.perspective || 800,
      ...options
    });
    this.instances.push(...els);
  },

  _manualTilt(selector, options) {
    const max = options.max || 12;
    document.querySelectorAll(selector).forEach(el => {
      el.style.transition = 'transform 0.3s ease';
      el.style.transformStyle = 'preserve-3d';
      el.style.willChange = 'transform';

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top)  / rect.height - 0.5;
        el.style.transform = `perspective(800px) rotateX(${-y * max}deg) rotateY(${x * max}deg) scale(1.03)`;
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
      });
    });
  },

  destroy() {
    this.instances.forEach(el => {
      if (el.vanillaTilt) el.vanillaTilt.destroy();
    });
  }
};

// ── Floating shapes (kept subtle behind the hero) ─────────────
const FloatingShapes = {
  init() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    const shapes = [
      { cls: 'shape-cube',   size: 60,  top: '15%', left: '3%',  dur: 8, delay: 0   },
      { cls: 'shape-ring',   size: 80,  top: '70%', left: '5%',  dur: 11, delay: 1  },
      { cls: 'shape-sphere', size: 50,  top: '25%', right: '3%', dur: 9, delay: 0.5 },
      { cls: 'shape-ring',   size: 100, top: '60%', right: '2%', dur: 13, delay: 2  },
      { cls: 'shape-cube',   size: 35,  top: '80%', left: '15%', dur: 7, delay: 1.5 },
    ];

    shapes.forEach(s => {
      const el = document.createElement('div');
      el.className = `floating-shape ${s.cls}`;
      el.style.cssText = `
        position: absolute;
        width: ${s.size}px;
        height: ${s.size}px;
        ${s.top  ? `top: ${s.top};`   : ''}
        ${s.left ? `left: ${s.left};` : ''}
        ${s.right ? `right: ${s.right};` : ''}
        animation: floatShape ${s.dur}s ease-in-out ${s.delay}s infinite;
        pointer-events: none;
        z-index: 0;
      `;
      hero.appendChild(el);
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.hardware-inspector').forEach(root => HardwareInspector.init(root));

  Tilt3D.init('.stat-card', { max: 10, glare: true, maxGlare: 0.12 });
  Tilt3D.init('.feature-card', { max: 8, glare: true, maxGlare: 0.1 });
  Tilt3D.init('.component-card', { max: 10, glare: true, maxGlare: 0.12 });
  Tilt3D.init('.impact-card', { max: 8, glare: true, maxGlare: 0.1 });

  FloatingShapes.init();
});

document.addEventListener('languageChanged', () => HardwareInspector.refresh());

window.SGH_3D = { HardwareInspector, Tilt3D, FloatingShapes };
