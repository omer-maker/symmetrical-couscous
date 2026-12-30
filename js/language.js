/* ============================================================
   Smart Green Hydrogen – language.js
   Arabic / English Bilingual System (RTL / LTR)
   ============================================================ */

// ── Translation Dictionary ───────────────────────────────────
const translations = {
  en: {
    /* Navigation */
    nav_home:       'Home',
    nav_about:      'About',
    nav_dashboard:  'Dashboard',
    nav_components: 'Components',
    nav_research:   'Research',
    nav_gallery:    'Gallery',
    nav_contact:    'Contact',

    /* Hero */
    hero_tag:      'ISEF Science Fair Project 2026',
    hero_title_1:  'Smart Green',
    hero_title_2:  'Hydrogen',
    hero_subtitle: 'Clean Energy for a Better Future — Using IoT to monitor and control green hydrogen production safely.',
    btn_about:     'About Project',
    btn_dashboard: 'Live Dashboard',
    btn_research:  'Read Research',
    hero_stat_1:   'Live',
    hero_stat_1l:  'Updates',
    hero_stat_2:   '4',
    hero_stat_2l:  'Sensors',
    hero_stat_3:   'IoT',
    hero_stat_3l:  'Enabled',
    hero_badge_1:  'Real-time Monitoring',
    hero_badge_2:  'ESP32 Connected',
    hero_badge_2_waiting: 'ESP32: Waiting',
    hero_badge_2_stale: 'ESP32: Stale',

    /* Stats */
    stats_title:    'Project Overview',
    stats_heading:  'Key Project Metrics',
    stats_subtitle: 'Key metrics and achievements of our smart hydrogen project.',
    stat_h2:   'ADC Precision',
    stat_listener: 'Firebase Listener',
    stat_iot:  'IoT Sensors',
    stat_source: 'Cloud Data Source',

    /* Features */
    features_tag:    'Why Green Hydrogen?',
    features_title:  'Features of Our Project',
    features_sub:    'Our smart system combines renewable energy, IoT monitoring, and safety protocols.',
    feat_clean:      'Clean Energy',
    feat_clean_d:    'Electrolysis splits water into hydrogen and oxygen; production emissions depend on the electricity source.',
    feat_cost:       'Cost Factors',
    feat_cost_d:     'Operating costs depend on the electrolyzer equipment and the electricity used to power it.',
    feat_safe:       'Safe System',
    feat_safe_d:     'MQ-8, MQ-5, a flame sensor, and PIR watch the cell and raise live alerts, including an early rise warning.',
    feat_iot:        'Real-Time Monitoring',
    feat_iot_d:      'ESP32 streams live sensor data to Firebase and the web dashboard — accessible anywhere.',
    feat_env:        'Environmental Impact',
    feat_env_d:      'Hydrogen may reduce fossil-fuel use when produced with low-carbon electricity; its full impact depends on the energy source.',
    feat_future:     'Future Energy',
    feat_future_d:   'Hydrogen is considered the fuel of the future, capable of powering vehicles, homes, and industries.',

    /* CTA */
    cta_tag:       'Get Started',
    cta_title:     'Explore the Full Project',
    cta_sub:       'Visit the dashboard to see live sensor data, read our full research, or explore the components.',
    cta_dashboard: 'Live Dashboard',
    cta_research:  'Read Research',

    /* Footer */
    footer_desc_prefix: 'A student science project by',
    footer_desc_suffix: 'exploring the production and monitoring of green hydrogen using IoT.',
    footer_links:   'Quick Links',
    footer_pages:   'Pages',
    footer_contact: 'Contact',
    footer_copy:    '© 2026 Smart Green Hydrogen. El-Ekhlas Official Language School.',
    footer_made_prefix: 'Designed with ♥ by',

    /* About page */
    about_what_h2:  'What is Green Hydrogen?',
    about_why_h2:   'Why is it Important?',
    about_prob:     'Problem Statement',
    about_obj:      'Objectives',
    about_env:      'Environmental Impact',
    about_future:   'Future Work',
    about_timeline: 'Project Timeline',

    /* Dashboard */
    dash_subtitle:  'Real-time sensor monitoring from ESP32 via Firebase',
    dash_monitor:   'Sensor Monitor',
    dash_h2:        'Hydrogen Level',
    dash_gas:       'Gas Level (MQ-5)',
    dash_temp:      'Temperature',
    dash_flame:     'Flame Sensor',
    dash_wifi:      'WiFi Signal',
    dash_system:    'System Status',
    dash_alarm:     'Alarm Log',
    dash_history:   'Sensor History',
    dash_esp:       'ESP32 Info',
    dash_firebase:  'Firebase Status',
    dash_export:    'Export CSV',
    dash_test_alarm:'Test Alarm',

    /* Components */
    comp_title: 'Project Components',
    comp_sub:   'All hardware components used in our Smart Green Hydrogen system.',

    /* Research */
    res_title:    'Project Research',
    res_download: 'Print / Save PDF',
    res_pres:     'View Live Dashboard',
    poster_toc: 'ISEF Poster',
    poster_section: 'ISEF Poster',
    poster_open: 'Open poster to zoom',
    poster_hardware_note: 'Poster artwork is shown for research context. The active monitored build uses ESP32, MQ-8, MQ-5, PIR, and an active-low flame sensor.',
    poster_preview: 'Poster Preview',
    poster_zoom_out: 'Zoom out',
    poster_zoom_reset: 'Reset zoom',
    poster_zoom_in: 'Zoom in',
    poster_fullscreen: 'Fullscreen',
    poster_close: 'Close',
    poster_fullscreen_error: 'Fullscreen mode is unavailable in this browser.',

    /* Gallery */
    gal_title: 'Project Gallery',
    gal_sub:   'Photos and videos from our prototyping and testing phases.',
    gallery_title: 'Project Gallery',
    gallery_subtitle: 'A visual journey through our science fair project',
    gallery_tag: 'Photos',
    gallery_h2: 'Explore the Build',
    gal_filter_all: 'All',
    gal_filter_hw:  'Hardware',
    gal_filter_sw:  'Software & Lab',
    gal_1_t: 'Electrolysis Cell',
    gal_1_d: 'Initial setup of the green hydrogen generator.',
    gal_2_t: 'ESP32 Brain',
    gal_2_d: 'Wiring the sensors to the ESP32 microcontroller.',
    gal_3_t: 'Live Dashboard',
    gal_3_d: 'Monitoring the data through Firebase in real-time.',
    gal_4_t: 'Lab Testing',
    gal_4_d: 'Ensuring safety and measuring hydrogen output.',
    gal_5_t: 'Clean Energy',
    gal_5_d: 'The future of sustainable power generation.',
    gal_6_t: 'Final Project',
    gal_6_d: 'The complete build ready for the science fair.',

    /* Contact */
    con_title: 'Contact',
    con_name:  'Omar Hany & Adam Hany',
    con_school: 'El-Ekhlas Official Language School',
    con_city:   'Egypt',
    con_send:  'Send Message',
    contact_title: 'Contact Us',
    contact_subtitle: 'Get in touch to learn more about the project',
    con_location_title: 'Location',
    con_email_title: 'Email',
    con_phone_title: 'Phone',
    con_social: 'Follow the Project',
    con_form_title: 'Send a Message',
    con_form_name: 'Full Name',
    con_form_email: 'Email Address',
    con_form_subject: 'Subject',
    con_form_message: 'Message',
    con_form_submit: 'Send Message',

    /* Chat */
    chat_title: 'Hydrogen Assistant',
    chat_sub:   'Ask me anything!',
    chat_placeholder: 'Ask about the project...',

    /* Status */
    status_safe:    'Safe',
    status_danger:  'DANGER',
    status_warning: 'Warning',
    status_online:  'Online',
    status_offline: 'Offline',
    status_normal:  'Normal',
    no_flame:       'No Flame',
    flame_det:      'FLAME!',
  },

  ar: {
    /* Navigation */
    nav_home:       'الرئيسية',
    nav_about:      'عن المشروع',
    nav_dashboard:  'لوحة التحكم',
    nav_components: 'المكونات',
    nav_research:   'البحث',
    nav_gallery:    'معرض الصور',
    nav_contact:    'التواصل',

    /* Hero */
    hero_tag:      'مشروع معرض العلوم ISEF 2026',
    hero_title_1:  'الهيدروجين',
    hero_title_2:  'الأخضر الذكي',
    hero_subtitle: 'طاقة نظيفة لمستقبل أفضل — استخدام إنترنت الأشياء لمراقبة إنتاج الهيدروجين الأخضر بأمان.',
    btn_about:     'عن المشروع',
    btn_dashboard: 'لوحة التحكم المباشرة',
    btn_research:  'قراءة البحث',
    hero_stat_1:   'مباشر',
    hero_stat_1l:  'تحديثات',
    hero_stat_2:   '4',
    hero_stat_2l:  'مستشعرات',
    hero_stat_3:   'IoT',
    hero_stat_3l:  'إنترنت الأشياء',
    hero_badge_1:  'مراقبة فورية',
    hero_badge_2:  'ESP32 متصل',
    hero_badge_2_waiting: 'ESP32: في انتظار البيانات',
    hero_badge_2_stale: 'بيانات ESP32 قديمة',

    /* Stats */
    stats_title:    'نظرة عامة على المشروع',
    stats_heading:  'أبرز مؤشرات المشروع',
    stats_subtitle: 'أبرز أرقام وإنجازات مشروع الهيدروجين الأخضر الذكي.',
    stat_h2:   'دقة ADC',
    stat_listener: 'مستمع Firebase',
    stat_iot:  'مستشعرات IoT',
    stat_source: 'مصدر البيانات السحابي',

    /* Features */
    features_tag:    'لماذا الهيدروجين الأخضر؟',
    features_title:  'مميزات مشروعنا',
    features_sub:    'يجمع نظامنا الذكي بين الطاقة المتجددة ومراقبة إنترنت الأشياء وبروتوكولات السلامة.',
    feat_clean:      'طاقة نظيفة',
    feat_clean_d:    'يفصل التحليل الكهربائي الماء إلى هيدروجين وأكسجين؛ وتعتمد انبعاثات الإنتاج على مصدر الكهرباء.',
    feat_cost:       'عوامل التكلفة',
    feat_cost_d:     'تعتمد تكاليف التشغيل على معدات التحليل الكهربائي والكهرباء المستخدمة لتشغيلها.',
    feat_safe:       'نظام آمن',
    feat_safe_d:     'تراقب مستشعرات MQ-8 وMQ-5 واللهب والحركة الخلية وترسل تنبيهات فورية، بما فيها إنذار مبكر عند ارتفاع القراءة.',
    feat_iot:        'مراقبة فورية',
    feat_iot_d:      'يرسل ESP32 بيانات المستشعرات مباشرة إلى Firebase ولوحة الويب — يمكن الوصول إليها من أي مكان.',
    feat_env:        'أثر بيئي',
    feat_env_d:      'قد يقلل الهيدروجين من استخدام الوقود الأحفوري عند إنتاجه بكهرباء منخفضة الكربون؛ ويتوقف أثره الكامل على مصدر الطاقة.',
    feat_future:     'طاقة المستقبل',
    feat_future_d:   'يُعد الهيدروجين وقود المستقبل القادر على تشغيل السيارات والمنازل والصناعات.',

    /* CTA */
    cta_tag:       'ابدأ الآن',
    cta_title:     'استكشف المشروع بالكامل',
    cta_sub:       'تصفح لوحة التحكم لمشاهدة بيانات المستشعرات المباشرة، أو اقرأ البحث العلمي، أو استعرض المكونات.',
    cta_dashboard: 'لوحة التحكم المباشرة',
    cta_research:  'قراءة البحث',

    /* Footer */
    footer_desc_prefix: 'مشروع علمي طلابي بإعداد',
    footer_desc_suffix: 'يستكشف إنتاج ومراقبة الهيدروجين الأخضر باستخدام إنترنت الأشياء.',
    footer_links:   'روابط سريعة',
    footer_pages:   'الصفحات',
    footer_contact: 'التواصل',
    footer_copy:    '© 2026 الهيدروجين الأخضر الذكي. مدرسة الإخلاص الرسمية لغات.',
    footer_made_prefix: 'صُمم بـ ♥ بواسطة',

    /* About page */
    about_what_h2:  'ما هو الهيدروجين الأخضر؟',
    about_why_h2:   'لماذا هو مهم؟',
    about_prob:     'مشكلة البحث',
    about_obj:      'أهداف المشروع',
    about_env:      'الأثر البيئي',
    about_future:   'العمل المستقبلي',
    about_timeline: 'الجدول الزمني للمشروع',

    /* Dashboard */
    dash_subtitle:  'مراقبة المستشعرات في الوقت الفعلي من ESP32 عبر Firebase',
    dash_monitor:   'مراقب المستشعرات',
    dash_h2:        'مستوى الهيدروجين',
    dash_gas:       'مستوى الغاز (MQ-5)',
    dash_temp:      'درجة الحرارة',
    dash_flame:     'مستشعر اللهب',
    dash_wifi:      'قوة WiFi',
    dash_system:    'حالة النظام',
    dash_alarm:     'سجل التنبيهات',
    dash_history:   'سجل المستشعرات',
    dash_esp:       'معلومات ESP32',
    dash_firebase:  'حالة Firebase',
    dash_export:    'تصدير CSV',
    dash_test_alarm:'تجربة الإنذار',

    /* Components */
    comp_title: 'مكونات المشروع',
    comp_sub:   'جميع مكونات الجهاز المستخدمة في نظام الهيدروجين الأخضر الذكي.',

    /* Research */
    res_title:    'بحث المشروع',
    res_download: 'طباعة / حفظ PDF',
    res_pres:     'عرض لوحة التحكم',
    poster_toc: 'ملصق ISEF',
    poster_section: 'ملصق ISEF',
    poster_open: 'افتح الملصق للتكبير',
    poster_hardware_note: 'يُعرض الملصق لسياق البحث. يستخدم البناء النشط للمراقبة ESP32 وMQ-8 وMQ-5 ومستشعر PIR ومستشعر لهب فعّالًا بالمستوى المنخفض.',
    poster_preview: 'معاينة الملصق',
    poster_zoom_out: 'تصغير',
    poster_zoom_reset: 'إعادة ضبط التكبير',
    poster_zoom_in: 'تكبير',
    poster_fullscreen: 'ملء الشاشة',
    poster_close: 'إغلاق',
    poster_fullscreen_error: 'وضع ملء الشاشة غير متاح في هذا المتصفح.',

    /* Gallery */
    gal_title: 'معرض المشروع',
    gal_sub:   'صور وفيديوهات من مراحل التصميم والاختبار.',
    gallery_title: 'معرض الصور',
    gallery_subtitle: 'رحلة بصرية عبر مشروعنا لمعرض العلوم',
    gallery_tag: 'صور',
    gallery_h2: 'اكتشف البناء',
    gal_filter_all: 'الكل',
    gal_filter_hw:  'الأجهزة',
    gal_filter_sw:  'البرمجيات والمعمل',
    gal_1_t: 'خلية التحليل الكهربائي',
    gal_1_d: 'الإعداد الأولي لمولد الهيدروجين الأخضر.',
    gal_2_t: 'عقل النظام ESP32',
    gal_2_d: 'توصيل المستشعرات بالمتحكم الدقيق ESP32.',
    gal_3_t: 'لوحة التحكم المباشرة',
    gal_3_d: 'مراقبة البيانات عبر Firebase في الوقت الفعلي.',
    gal_4_t: 'الاختبار المعملي',
    gal_4_d: 'ضمان السلامة وقياس إنتاج الهيدروجين.',
    gal_5_t: 'الطاقة النظيفة',
    gal_5_d: 'مستقبل توليد الطاقة المستدامة.',
    gal_6_t: 'المشروع النهائي',
    gal_6_d: 'البناء الكامل جاهز لمعرض العلوم.',

    /* Contact */
    con_title: 'التواصل',
    con_name:  'Omar Hany & Adam Hany',
    con_school: 'مدرسة الإخلاص الرسمية لغات',
    con_city:   'مصر',
    con_send:  'إرسال الرسالة',
    contact_title: 'اتصل بنا',
    contact_subtitle: 'تواصل معنا لمعرفة المزيد عن المشروع',
    con_location_title: 'الموقع',
    con_email_title: 'البريد الإلكتروني',
    con_phone_title: 'الهاتف',
    con_social: 'تابع المشروع',
    con_form_title: 'أرسل رسالة',
    con_form_name: 'الاسم الكامل',
    con_form_email: 'البريد الإلكتروني',
    con_form_subject: 'الموضوع',
    con_form_message: 'الرسالة',
    con_form_submit: 'إرسال الرسالة',

    /* Chat */
    chat_title: 'مساعد الهيدروجين',
    chat_sub:   'اسألني أي شيء!',
    chat_placeholder: 'اسأل عن المشروع...',

    /* Status */
    status_safe:    'آمن',
    status_danger:  'خطر',
    status_warning: 'تحذير',
    status_online:  'متصل',
    status_offline: 'غير متصل',
    status_normal:  'طبيعي',
    no_flame:       'لا يوجد لهب',
    flame_det:      'لهب!',
  }
};

// ── Language State ───────────────────────────────────────────
let currentLang = localStorage.getItem('sgh-lang') || 'en';

// ── Apply Language ───────────────────────────────────────────
function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('sgh-lang', lang);

  // Set direction and language attribute
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');

  // Update all elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[lang] && translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  // Update placeholders
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (translations[lang] && translations[lang][key]) {
      el.placeholder = translations[lang][key];
    }
  });

  // Update language button text and tooltip
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.textContent = lang === 'ar' ? 'EN' : 'AR';
    btn.setAttribute('title', lang === 'ar' ? 'Switch to English' : 'التبديل للعربية');
  });

  // Update active state
  document.querySelectorAll('[data-lang]').forEach(el => {
    el.classList.toggle('active', el.dataset.lang === lang);
  });

  // Dispatch event for other scripts to react
  document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
}

// ── Toggle Language ──────────────────────────────────────────
function toggleLanguage() {
  applyLanguage(currentLang === 'en' ? 'ar' : 'en');
}

// ── Get Translation Helper ───────────────────────────────────
function t(key) {
  return (translations[currentLang] && translations[currentLang][key])
    ? translations[currentLang][key]
    : (translations['en'][key] || key);
}

// ── Initialize ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  applyLanguage(currentLang);

  // Bind language toggle buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', toggleLanguage);
  });
});

// Export for use in other scripts
window.SGH_Lang = { applyLanguage, toggleLanguage, t, currentLang: () => currentLang };
