/* =====================================================================
   THE W ARCHITECTURE & DESIGN — MODERN ADMIN PANEL
   Direct phone/PC image uploads via Supabase Storage (zero URL inputs)
   ===================================================================== */

let authed = false;
let localPreviewMode = false;
let currentAdmSec = 'req';
let liveRequests = [];
let unsubscribeReq = null;
let reqFilter = 'all';
let reqSearch = '';
let reqLoadError = '';
let authBound = false;
let fbWaitTimer = null;
let sectionDirty = false;
let cloudSettingsState = 'checking';
let cloudSettingsError = '';
let cloudSettingsBusy = false;
const attUrlCache = new Map();

const ADM_IC = {
  image: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>',
  receipt: '<svg viewBox="0 0 24 24"><path d="M4 2v20l3-2 2 2 3-2 3 2 2-2 3 2V2l-3 2-2-2-3 2-3-2-2 2-3-2z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></svg>'
};

const ICON_OPTIONS = [
  ['building', 'مبنى — Architecture'],
  ['home', 'منزل — Intérieur'],
  ['layers', 'طبقات — Façades'],
  ['tree', 'شجرة — Paysage'],
  ['grid', 'شبكة — Plans'],
  ['cube', 'مكعب — 3D'],
  ['pen', 'قلم — Design'],
  ['users', 'فريق — Accompagnement'],
  ['clock', 'ساعة — Délais'],
  ['award', 'وسام — Qualité'],
  ['heart', 'قلب — Passion'],
  ['star', 'نجمة — Créativité'],
  ['shield', 'درع — Authenticité'],
  ['check', 'صح — Validation']
];

const NAV_GROUPS = [
  {
    title: 'إدارة الطلبات',
    items: [
      { id: 'req', label: 'الطلبات الواردة', sub: 'إدارة استمارات العملاء والمرفقات', icon: 'inbox' },
      { id: 'inv', label: 'حساب الفواتير', sub: 'حاسبة عروض الأسعار والفواتير (B2C / B2B)', icon: 'receipt' }
    ]
  },
  {
    title: 'محتوى الموقع',
    items: [
      { id: 'gen', label: 'الإعدادات العامة', sub: 'اسم الاستوديو، الشعار، رقم واتساب والنسخ الاحتياطي', icon: 'gear' },
      { id: 'hdr', label: 'الواجهة الرئيسية', sub: 'تعديل العنوان، الأزرار وخلفية Hero مع معاينة مباشرة', icon: 'star' },
      { id: 'srv', label: 'الخدمات', sub: 'تعديل الخدمات ورفع صورها مباشرة من جهازك', icon: 'building' },
      { id: 'pf', label: 'معرض المشاريع', sub: 'إدارة Portfolio، التصنيفات ومقارنة قبل وبعد', icon: 'image' },
      { id: 'why', label: 'لماذا تختارنا', sub: 'مميزات الاستوديو المعروضة في الصفحة الرئيسية', icon: 'award' },
      { id: 'proc', label: 'منهجية العمل', sub: 'خطوات تنفيذ المشروع مع العميل', icon: 'grid' },
      { id: 'test', label: 'آراء العملاء', sub: 'التقييمات والشهادات المعروضة في الموقع', icon: 'msg' },
      { id: 'faq', label: 'الأسئلة الشائعة', sub: 'إضافة وتعديل الأسئلة والأجوبة', icon: 'file' },
      { id: 'ab', label: 'من نحن', sub: 'نبذة عن الاستوديو، الرسالة والرؤية', icon: 'eye' },
      { id: 'val', label: 'القيم', sub: 'القيم الأساسية للعلامة التجارية', icon: 'heart' },
      { id: 'kw', label: 'الكلمات المفتاحية', sub: 'الكلمات المعروضة داخل صفحة من نحن', icon: 'layers' }
    ]
  },
  {
    title: 'الهوية والباقات',
    items: [
      { id: 'logo', label: 'الشعارات والرموز', sub: 'رفع الشعار الرئيسي والثانوي والأيقونات والمونوغرام', icon: 'image' },
      { id: 'col', label: 'لوحة الألوان', sub: 'تخصيص ألوان الهوية البصرية للموقع', icon: 'home' },
      { id: 'pk', label: 'الباقات والعروض', sub: 'إدارة باقات الخدمات ومحتوياتها', icon: 'cube' },
      { id: 'ct', label: 'التواصل والفوتر', sub: 'روابط الشبكات الاجتماعية، الهاتف والتذييل', icon: 'mail' }
    ]
  }
];

function getNavMeta(id) {
  for (const g of NAV_GROUPS) {
    const found = g.items.find(x => x.id === id);
    if (found) return found;
  }
  return NAV_GROUPS[0].items[0];
}

function setBanner(msg) {
  const banner = document.getElementById('adm-config-banner');
  if (!banner) return;
  if (!msg) { banner.style.display = 'none'; banner.innerHTML = ''; return; }
  banner.style.display = 'block';
  banner.innerHTML = msg;
}

function updateLivePill() {
  const pill = document.getElementById('adm-live-pill');
  if (!pill) return;
  const fbReady = Boolean(window.TWFirebase?.isConfigured());
  const stReady = Boolean(window.TWFirebase?.isStorageConfigured());
  if (localPreviewMode || !fbReady) {
    pill.className = 'adm-live-pill warn';
    pill.innerHTML = '<i></i><span>وضع محلي</span>';
  } else if (fbReady && stReady) {
    pill.className = cloudSettingsState === 'error' ? 'adm-live-pill warn' : 'adm-live-pill';
    pill.innerHTML = cloudSettingsState === 'error' ? '<i></i><span>تحقق من Firestore Rules</span>' : '<i></i><span>متصل • Firestore + Supabase</span>';
  } else {
    pill.className = 'adm-live-pill warn';
    pill.innerHTML = '<i></i><span>Firebase متصل</span>';
  }
}

function checkHash() {
  const h = (window.location.hash || '').replace('#', '').toLowerCase();
  const overlay = document.getElementById('adm-overlay');
  if (h === 'admin') {
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setupAdminAuthState();
  } else {
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
    if (typeof PAGES !== 'undefined' && PAGES.includes(h)) goPage(h, false);
  }
}

function setupAdminAuthState() {
  const fb = window.TWFirebase;
  const localBtn = document.getElementById('adm-local-btn');
  const fields = document.querySelector('.adm-login-fields');
  const loginBtn = document.getElementById('pw-btn');
  const forgotBtn = document.getElementById('adm-forgot');

  if (!document.getElementById('adm-email') || !document.getElementById('adm-pass')) return;

  if (!fb) {
    setBanner('جاري الاتصال بخدمة Firebase...');
    if (fbWaitTimer) clearTimeout(fbWaitTimer);
    fbWaitTimer = setTimeout(() => {
      if (!window.TWFirebase) {
        setBanner('تعذر تحميل ملف <code>js/firebase.js</code>. تأكد من فتح الموقع عبر رابط ويب أو <code>http://localhost:8000</code>.');
        if (localBtn) localBtn.style.display = 'block';
      }
    }, 5000);
    return;
  }

  if (fbWaitTimer) { clearTimeout(fbWaitTimer); fbWaitTimer = null; }

  if (!fb.isConfigured()) {
    const initErr = typeof fb.getInitError === 'function' ? fb.getInitError() : null;
    setBanner(initErr
      ? `فشل تهيئة Firebase: <code>${esc(initErr.code || initErr.message)}</code>`
      : 'لم يتم إدخال إعدادات Firebase بعد داخل <code>js/firebase.js</code>.');
    if (localBtn) localBtn.style.display = 'block';
    if (fields) fields.style.display = 'none';
    if (loginBtn) loginBtn.style.display = 'none';
    if (forgotBtn) forgotBtn.style.display = 'none';
    if (localPreviewMode) showDash(); else showLoginUI();
    return;
  }

  setBanner('');
  if (localBtn) localBtn.style.display = 'none';
  if (fields) fields.style.display = 'flex';
  if (loginBtn) loginBtn.style.display = 'block';
  if (forgotBtn) forgotBtn.style.display = 'inline-block';

  if (!authBound) {
    authBound = true;
    fb.onAuth(user => {
      if (user) {
        authed = true;
        localPreviewMode = false;
        const em = user.email || '';
        const emailEl = document.getElementById('adm-user-email');
        const avEl = document.getElementById('adm-user-avatar');
        if (emailEl) emailEl.textContent = em;
        if (avEl) avEl.textContent = (em || 'A').charAt(0).toUpperCase();
        if (window.location.hash.toLowerCase() === '#admin') showDash();
        startRequestsListener();
        if (typeof startInvoicesListener === 'function') startInvoicesListener();
        if (typeof startPortfolioAdminListener === 'function') startPortfolioAdminListener();
        syncCloudSettingsOnAdminLogin();
      } else {
        authed = false;
        stopRequestsListener();
        if (typeof stopInvoicesListener === 'function') stopInvoicesListener();
        if (typeof stopPortfolioAdminListener === 'function') stopPortfolioAdminListener();
        const emailEl = document.getElementById('adm-user-email');
        if (emailEl) emailEl.textContent = '';
        if (window.location.hash.toLowerCase() === '#admin' && !localPreviewMode) showLoginUI();
      }
    });
  } else if (authed) {
    showDash();
  } else {
    showLoginUI();
  }
}

function showLoginUI() {
  document.getElementById('a-login')?.style && (document.getElementById('a-login').style.display = 'flex');
  document.getElementById('a-dash')?.classList.remove('show');
}

function showDash() {
  document.getElementById('a-login')?.style && (document.getElementById('a-login').style.display = 'none');
  document.getElementById('a-dash')?.classList.add('show');
  if (localPreviewMode) {
    liveRequests = loadRequests();
    const emailEl = document.getElementById('adm-user-email');
    if (emailEl) emailEl.textContent = 'وضع محلي مؤقت';
  }
  updateLivePill();
  buildNav(currentAdmSec);
  goSec(currentAdmSec);
}

function startRequestsListener() {
  const fb = window.TWFirebase;
  if (!fb || !fb.isConfigured() || unsubscribeReq) return;
  reqLoadError = '';
  unsubscribeReq = fb.subscribeRequests(
    rows => {
      liveRequests = rows;
      reqLoadError = '';
      buildNav(currentAdmSec);
      if (currentAdmSec === 'req' && document.getElementById('req-list-container')) {
        updateReqView();
      } else if (currentAdmSec === 'req' && authed) {
        goSec('req');
      }
    },
    err => {
      console.error('Firestore listener error:', err);
      reqLoadError = err?.code === 'permission-denied'
        ? 'تم رفض الوصول (permission-denied): تأكد أن بريد الدخول مطابق للبريد الموجود في Firestore Rules.'
        : `تعذر تحميل الطلبات (${err?.code || 'unknown'}).`;
      if (currentAdmSec === 'req') goSec('req');
    }
  );
}

function stopRequestsListener() {
  if (unsubscribeReq) { unsubscribeReq(); unsubscribeReq = null; }
  liveRequests = [];
  attUrlCache.clear();
}

function bindLoginEvents() {
  const eyeBtn = document.getElementById('adm-toggle-pw');
  if (eyeBtn) {
    eyeBtn.innerHTML = SVG.eye;
    eyeBtn.addEventListener('click', () => {
      const inp = document.getElementById('adm-pass');
      if (!inp) return;
      const isPw = inp.type === 'password';
      inp.type = isPw ? 'text' : 'password';
      eyeBtn.innerHTML = isPw ? ADM_IC.eyeOff : SVG.eye;
    });
  }
  const loBtn = document.getElementById('lo-btn');
  if (loBtn) {
    loBtn.innerHTML = SVG.logout;
    loBtn.addEventListener('click', () => closeAdm(true));
  }
  document.getElementById('pw-btn')?.addEventListener('click', tryLogin);
  document.getElementById('adm-pass')?.addEventListener('keydown', e => { if (e.key === 'Enter') tryLogin(); });
  document.getElementById('adm-email')?.addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('adm-pass')?.focus(); });
  document.getElementById('adm-back-site')?.addEventListener('click', () => { window.location.hash = '#home'; });
  document.getElementById('adm-local-btn')?.addEventListener('click', () => { localPreviewMode = true; authed = true; showDash(); });
  document.getElementById('adm-forgot')?.addEventListener('click', async () => {
    const email = document.getElementById('adm-email')?.value.trim() || '';
    const errEl = document.getElementById('pw-err');
    if (!errEl) return;
    if (!email) {
      errEl.style.display = 'block';
      errEl.textContent = 'أدخل بريدك الإلكتروني أولاً ثم اضغط نسيت كلمة المرور.';
      return;
    }
    try {
      await window.TWFirebase.resetPassword(email);
      errEl.style.display = 'none';
      toast('تم إرسال رابط استعادة كلمة المرور إلى بريدك');
    } catch (err) {
      errEl.style.display = 'block';
      errEl.textContent = mapAuthError(err);
    }
  });
  document.getElementById('mob-menu')?.addEventListener('click', () => {
    document.getElementById('a-side')?.classList.toggle('open');
    document.getElementById('adm-backdrop')?.classList.toggle('open');
  });
  document.getElementById('adm-backdrop')?.addEventListener('click', () => {
    document.getElementById('a-side')?.classList.remove('open');
    document.getElementById('adm-backdrop')?.classList.remove('open');
  });
}

function mapAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (code === 'auth/operation-not-allowed') return 'تسجيل الدخول بـ Email/Password غير مفعّل في Firebase.';
  if (code === 'auth/configuration-not-found') return 'خدمة Authentication غير مفعّلة في مشروع Firebase.';
  if (code === 'auth/unauthorized-domain') return `النطاق (${window.location.hostname}) غير مضاف ضمن Authorized domains في Firebase.`;
  if (code === 'auth/invalid-email') return 'صيغة البريد الإلكتروني غير صحيحة.';
  if (code === 'auth/too-many-requests') return 'محاولات كثيرة جداً — انتظر قليلاً ثم أعد المحاولة.';
  if (code === 'auth/network-request-failed') return 'تحقق من اتصالك بالإنترنت.';
  return `تعذر تسجيل الدخول (${code || 'unknown'}).`;
}

async function tryLogin() {
  const fb = window.TWFirebase;
  const errEl = document.getElementById('pw-err');
  const email = document.getElementById('adm-email')?.value.trim() || '';
  const pass = document.getElementById('adm-pass')?.value || '';
  if (!errEl) return;
  errEl.style.display = 'none';
  if (!fb || !fb.isConfigured()) {
    errEl.style.display = 'block';
    errEl.textContent = 'Firebase غير متصل حالياً.';
    return;
  }
  if (!email || !pass) {
    errEl.style.display = 'block';
    errEl.textContent = 'يرجى إدخال البريد الإلكتروني وكلمة المرور.';
    return;
  }
  const btn = document.getElementById('pw-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'جاري الدخول...'; }
  try {
    await fb.login(email, pass);
    const passEl = document.getElementById('adm-pass');
    if (passEl) passEl.value = '';
  } catch (err) {
    errEl.style.display = 'block';
    errEl.textContent = mapAuthError(err);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'دخول إلى لوحة التحكم'; }
  }
}

async function closeAdm(signOutToo = false) {
  if (signOutToo && window.TWFirebase?.isConfigured()) {
    await window.TWFirebase.logout();
  }
  localPreviewMode = false;
  window.location.hash = '#home';
  document.getElementById('a-side')?.classList.remove('open');
  document.getElementById('adm-backdrop')?.classList.remove('open');
  renderAll();
}

window.addEventListener('tw-firebase-ready', () => {
  if (fbWaitTimer) { clearTimeout(fbWaitTimer); fbWaitTimer = null; }
  updateLivePill();
  if (window.location.hash.toLowerCase() === '#admin') setupAdminAuthState();
});
window.addEventListener('hashchange', checkHash);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && window.location.hash === '#admin') closeAdm(false); });

function buildNav(activeId = 'req') {
  const nav = document.getElementById('s-nav');
  if (!nav) return;
  const newCount = liveRequests.filter(r => r.status === 'new').length;
  nav.innerHTML = NAV_GROUPS.map(g => `
    <div class="adm-nav-group">
      <div class="adm-nav-group-label">${esc(g.title)}</div>
      ${g.items.map(n => `
        <button type="button" class="adm-nav-item ${n.id === activeId ? 'on' : ''}" data-s="${n.id}">
          ${ADM_IC[n.icon] || SVG[n.icon] || SVG.grid}
          <span>${esc(n.label)}</span>
          ${n.id === 'req' && newCount ? `<span class="adm-badge">${newCount}</span>` : ''}
        </button>`).join('')}
    </div>`).join('');
  nav.querySelectorAll('button[data-s]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentAdmSec = btn.dataset.s;
      buildNav(currentAdmSec);
      document.getElementById('a-side')?.classList.remove('open');
      document.getElementById('adm-backdrop')?.classList.remove('open');
      goSec(currentAdmSec);
      const scroller = document.getElementById('a-main-shell');
      if (scroller) scroller.scrollTop = 0;
    });
  });
}

/* ---------- STICKY SAVE BAR ---------- */
function setDirty(dirty) {
  sectionDirty = dirty;
  const ind = document.getElementById('adm-dirty-ind');
  if (!ind) return;
  ind.classList.toggle('dirty', dirty);
  ind.innerHTML = dirty
    ? '<i></i><span>لديك تعديلات غير محفوظة</span>'
    : '<i></i><span>كل التغييرات محفوظة</span>';
}

function markDirty() {
  if (!sectionDirty) setDirty(true);
}

const SAVE_HANDLERS = {
  gen: 'sGen', hdr: 'sHdr', srv: 'sSrv', why: 'sWhy', proc: 'sProc',
  test: 'sTest', faq: 'sFaq', ab: 'sAb', val: 'sVal', kw: 'sKw',
  logo: 'sLogos', col: 'sCol', pk: 'sPk', ct: 'sCt'
};

function renderSaveBar(secId) {
  const bar = document.getElementById('adm-savebar');
  if (!bar) return;
  const fnName = SAVE_HANDLERS[secId];
  if (!fnName) { bar.classList.remove('show'); bar.innerHTML = ''; return; }
  bar.classList.add('show');
  bar.innerHTML = `
    <div class="adm-dirty-ind" id="adm-dirty-ind"><i></i><span>كل التغييرات محفوظة</span></div>
    <div class="adm-savebar-actions">
      <button type="button" class="adm-btn adm-btn-soft" onclick="goSec('${secId}')">${ADM_IC.refresh}<span>تراجع</span></button>
      <button type="button" class="adm-btn adm-btn-primary" onclick="${fnName}()">${ADM_IC.save}<span>حفظ التعديلات</span></button>
    </div>`;
}

/* ---------- DIRECT IMAGE UPLOADER COMPONENT ---------- */
function renderSingleImgUploader({ key, url, folder, maxDim = 1600, contain = false, checker = false, tall = false, compact = false, title = 'اضغط لرفع صورة من الهاتف أو الحاسوب', hint = 'JPG, PNG, WEBP, SVG — ضغط تلقائي ذكي' }) {
  const cleanUrl = safeUrl(url);
  const inputId = `file-up-${key}`;
  const prevCls = `img-up-preview ${contain ? 'contain' : ''} ${checker ? 'checker' : ''} ${tall ? 'tall' : ''} ${compact ? 'compact' : ''}`;
  return `
    <div class="img-up-card ${cleanUrl ? 'has-img' : ''}" data-drop-key="${esc(key)}" data-drop-mode="single" data-folder="${esc(folder)}" data-maxdim="${maxDim}">
      <input type="file" id="${esc(inputId)}" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/*" style="display:none"
        onchange="handleSingleImgPick(this, '${esc(key)}', '${esc(folder)}', ${maxDim})">
      <div class="${prevCls}" onclick="document.getElementById('${esc(inputId)}').click()">
        ${cleanUrl
          ? `<img src="${cleanUrl}" alt="معاينة الصورة">`
          : `<div class="img-up-empty">${ADM_IC.upload}<strong>${esc(title)}</strong><span>${esc(hint)}</span></div>`}
      </div>
      <div class="img-up-actions">
        <button type="button" class="adm-btn adm-btn-primary adm-btn-sm" onclick="document.getElementById('${esc(inputId)}').click()">
          ${cleanUrl ? ADM_IC.refresh : ADM_IC.upload}<span>${cleanUrl ? 'تغيير الصورة' : 'اختيار صورة'}</span>
        </button>
        ${cleanUrl ? `<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="clearSiteImg('${esc(key)}')">${ADM_IC.trash}<span>إزالة</span></button>` : ''}
        <span class="img-up-meta">${cleanUrl ? 'مرفوعة وجاهزة' : 'لا توجد صورة'}</span>
      </div>
      <div class="img-up-status-slot" id="up-status-${esc(key)}"></div>
    </div>`;
}

function renderMultiImgUploader({ key, urls, folder, maxDim = 800, addLabel = 'إضافة صور من الهاتف أو الحاسوب' }) {
  const list = Array.isArray(urls) ? urls : [];
  const inputId = `file-multi-${key}`;
  return `
    <div class="img-up-card" data-drop-key="${esc(key)}" data-drop-mode="multi" data-folder="${esc(folder)}" data-maxdim="${maxDim}">
      <input type="file" id="${esc(inputId)}" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/*" style="display:none"
        onchange="handleMultiImgPick(this, '${esc(key)}', '${esc(folder)}', ${maxDim})">
      <div class="multi-img-grid">
        ${list.map((u, idx) => {
          const safe = safeUrl(u);
          if (!safe) return '';
          return `
            <div class="multi-img-tile">
              <img src="${safe}" alt="عنصر ${idx + 1}">
              <button type="button" class="multi-img-del" title="حذف الصورة" onclick="removeMultiImg('${esc(key)}', ${idx})">×</button>
            </div>`;
        }).join('')}
        <button type="button" class="multi-img-add" onclick="document.getElementById('${esc(inputId)}').click()">
          ${ADM_IC.plus}<span>${esc(addLabel)}</span>
        </button>
      </div>
      <div class="img-up-status-slot" id="up-status-${esc(key)}"></div>
    </div>`;
}

function setSlotProgress(key, label, pct, errText = '') {
  const el = document.getElementById(`up-status-${key}`);
  if (!el) return;
  if (errText) {
    el.innerHTML = `<div class="img-up-err">⚠ ${esc(errText)}</div>`;
    return;
  }
  if (!label) { el.innerHTML = ''; return; }
  el.innerHTML = `
    <div class="img-up-prog">
      <div class="img-up-prog-top"><span>${esc(label)}</span><span>${pct}%</span></div>
      <div class="img-up-prog-bar"><i style="width:${pct}%"></i></div>
    </div>`;
}

function mapImgUploadErr(err) {
  const code = err?.code || '';
  if (code === 'storage/invalid-image') return 'يرجى اختيار ملف صورة صالح (JPG, PNG, WEBP, SVG).';
  if (code === 'storage/too-large') return 'حجم الصورة كبير جداً (الحد الأقصى 12MB).';
  if (code === 'storage/unauthorized') return 'تم رفض الرفع من Supabase (تأكد من سياسة INSERT على requests/%).';
  if (code === 'storage/bucket-not-found') return 'لم يُعثر على الـ Bucket (the-w-requests) في Supabase.';
  if (code === 'storage/not-configured') return 'Supabase Storage غير مفعّل في js/firebase.js.';
  return 'تعذر رفع الصورة — تحقق من اتصال الإنترنت وأعد المحاولة.';
}

function applySingleImgUrl(key, url) {
  if (key === 'logoUrl') D.logoUrl = url;
  else if (key === 'heroBg') D.hero.bg = url;
  else if (key === 'logoPrincipal') D.logos.principal.url = url;
  else if (key === 'logoSecondary') D.logos.secondary.url = url;
  else if (key.startsWith('srvImg_')) {
    const idx = parseInt(key.split('_')[1], 10);
    if (D.services[idx]) D.services[idx].image = url;
  }
  save(D);
  renderAll();
  pushSiteSettingsToCloud('', true);
}

function clearSiteImg(key) {
  if (!confirm('هل تريد إزالة هذه الصورة؟')) return;
  applySingleImgUrl(key, '');
  toast('تمت إزالة الصورة');
  goSec(currentAdmSec);
}

async function uploadSingleFileForKey(file, key, folder, maxDim) {
  const fb = window.TWFirebase;
  if (!fb || !fb.isStorageConfigured()) {
    setSlotProgress(key, '', 0, 'Supabase Storage غير مهيأ بعد في js/firebase.js');
    return;
  }
  // حفظ أي نصوص كتبها المستخدم في نفس القسم قبل إعادة الرسم
  stashCurrentInputsToD();
  try {
    setSlotProgress(key, 'جاري تجهيز ورفع الصورة...', 5);
    const meta = await fb.uploadSiteImage(file, folder, maxDim, pct => {
      setSlotProgress(key, 'جاري الرفع إلى Supabase Storage...', pct);
    });
    applySingleImgUrl(key, meta.url);
    toast('تم رفع الصورة بنجاح وحفظها');
    goSec(currentAdmSec);
  } catch (err) {
    console.error('Image upload error:', err);
    setSlotProgress(key, '', 0, mapImgUploadErr(err));
  }
}

function handleSingleImgPick(input, key, folder, maxDim) {
  const file = input.files && input.files[0];
  input.value = '';
  if (file) uploadSingleFileForKey(file, key, folder, maxDim);
}

async function handleMultiFilesForKey(fileList, key, folder, maxDim) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const fb = window.TWFirebase;
  if (!fb || !fb.isStorageConfigured()) {
    setSlotProgress(key, '', 0, 'Supabase Storage غير مهيأ بعد في js/firebase.js');
    return;
  }
  stashCurrentInputsToD();
  const targetArr = key === 'logoIcons' ? D.logos.icons.urls : D.logos.mono.urls;
  try {
    for (let i = 0; i < files.length; i++) {
      setSlotProgress(key, `رفع الصورة ${i + 1} من ${files.length}...`, 0);
      const meta = await fb.uploadSiteImage(files[i], folder, maxDim, pct => {
        setSlotProgress(key, `رفع الصورة ${i + 1} من ${files.length}...`, pct);
      });
      targetArr.push(meta.url);
    }
    save(D);
    renderAll();
    toast(`تم رفع ${files.length} صورة بنجاح`);
    pushSiteSettingsToCloud('', true);
    goSec(currentAdmSec);
  } catch (err) {
    console.error('Multi image upload error:', err);
    setSlotProgress(key, '', 0, mapImgUploadErr(err));
  }
}

function handleMultiImgPick(input, key, folder, maxDim) {
  const files = input.files;
  handleMultiFilesForKey(files, key, folder, maxDim);
  input.value = '';
}

function removeMultiImg(key, idx) {
  stashCurrentInputsToD();
  const arr = key === 'logoIcons' ? D.logos.icons.urls : D.logos.mono.urls;
  arr.splice(idx, 1);
  save(D);
  renderAll();
  toast('تم حذف الصورة');
  pushSiteSettingsToCloud('', true);
  goSec(currentAdmSec);
}

function syncPrincipalToNavbar() {
  if (!D.logos.principal.url) { toast('ارفع الشعار الرئيسي أولاً'); return; }
  D.logoUrl = D.logos.principal.url;
  save(D);
  renderAll();
  toast('تم اعتماد الشعار الرئيسي في الشريط العلوي والـ Hero');
  pushSiteSettingsToCloud('', true);
}

function bindAdminDropzones() {
  document.querySelectorAll('#a-main [data-drop-key]').forEach(zone => {
    const key = zone.dataset.dropKey;
    const mode = zone.dataset.dropMode;
    const folder = zone.dataset.folder;
    const maxDim = parseInt(zone.dataset.maxdim, 10) || 1600;
    ['dragenter', 'dragover'].forEach(ev => zone.addEventListener(ev, e => {
      e.preventDefault(); e.stopPropagation(); zone.classList.add('drag');
    }));
    ['dragleave', 'drop'].forEach(ev => zone.addEventListener(ev, e => {
      e.preventDefault(); e.stopPropagation(); zone.classList.remove('drag');
    }));
    zone.addEventListener('drop', e => {
      const files = e.dataTransfer?.files;
      if (!files || !files.length) return;
      if (mode === 'multi') handleMultiFilesForKey(files, key, folder, maxDim);
      else uploadSingleFileForKey(files[0], key, folder, maxDim);
    });
  });
}

/* ---------- HELPERS ---------- */
function v(id) { return (document.getElementById(id) || {}).value?.trim() ?? ''; }
function mkI(l, val, id, opts = {}) {
  const dirAttr = opts.dir ? `dir="${opts.dir}"` : '';
  const type = opts.type || 'text';
  const extra = opts.oninput || 'markDirty()';
  return `<div class="adm-field"><label for="${id}">${l}</label><input type="${type}" id="${id}" value="${esc(val)}" ${dirAttr} oninput="${extra}"></div>`;
}
function mkT(l, val, id, r = 3) {
  return `<div class="adm-field"><label for="${id}">${l}</label><textarea id="${id}" rows="${r}" oninput="markDirty()">${esc(val)}</textarea></div>`;
}
function mkIconSelect(l, selected, id) {
  return `<div class="adm-field"><label for="${id}">${l}</label><select id="${id}" onchange="markDirty()">
    ${ICON_OPTIONS.map(([val, lbl]) => `<option value="${val}" ${selected === val ? 'selected' : ''}>${lbl}</option>`).join('')}
  </select></div>`;
}

// حفظ القيم الحالية مؤقتاً داخل الذاكرة قبل إعادة رسم القسم بعد رفع صورة
function stashCurrentInputsToD() {
  try {
    if (currentAdmSec === 'gen' && document.getElementById('e-c')) {
      D.company = v('e-c'); D.slogan = v('e-s');
      const w = cleanDigits(v('e-wa-num')); if (w) D.whatsapp = w;
    } else if (currentAdmSec === 'hdr' && document.getElementById('e-ht')) {
      D.hero.title = v('e-ht'); D.hero.subtitle = v('e-hs');
      D.hero.cta1 = v('e-hc1'); D.hero.cta2 = v('e-hc2');
    } else if (currentAdmSec === 'srv') {
      D.services.forEach((s, i) => {
        if (!document.getElementById(`e-st${i}`)) return;
        s.title = v(`e-st${i}`); s.ar = v(`e-sa${i}`); s.icon = v(`e-si${i}`);
        s.desc = v(`e-sd${i}`); s.items = v(`e-sl${i}`).split('\n').map(x => x.trim()).filter(Boolean);
      });
    } else if (currentAdmSec === 'logo' && document.getElementById('e-lpt')) {
      D.logos.principal.title = v('e-lpt'); D.logos.secondary.title = v('e-lst');
      D.logos.icons.title = v('e-lit'); D.logos.mono.title = v('e-lmt');
    }
  } catch (e) {}
}

/* ---------- REQUESTS CRM SECTION ---------- */
function formatReqDate(r) {
  if (r.createdAt && typeof r.createdAt.toDate === 'function') return r.createdAt.toDate().toLocaleString('ar-DZ');
  const iso = r.clientCreatedAt || r.createdAt;
  return iso ? new Date(iso).toLocaleString('ar-DZ') : '—';
}

function isImageAttachment(a) {
  const ct = String(a?.contentType || '').toLowerCase();
  const name = String(a?.name || '').toLowerCase();
  return ct.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/.test(name);
}

function getFilteredRequests() {
  const q = reqSearch.trim().toLowerCase();
  return liveRequests.filter(r => {
    if (reqFilter !== 'all' && r.status !== reqFilter) return false;
    if (!q) return true;
    return [r.requestCode, r.fullName, r.phone, r.email, r.projectType, r.location, r.description, (r.services || []).join(' ')]
      .join(' ').toLowerCase().includes(q);
  });
}

function renderReqCardsHTML(list) {
  if (!list.length) {
    return `<div class="adm-card" style="text-align:center;padding:3rem 1.5rem;color:#7C7368">
      ${liveRequests.length ? 'لا توجد طلبات مطابقة للبحث أو الفلتر.' : 'لا توجد طلبات مستلمة بعد. أي طلب يُرسل من الاستمارة سيظهر هنا مباشرة.'}
    </div>`;
  }
  return list.map(r => {
    const code = r.requestCode || r.id || r.docId;
    const atts = Array.isArray(r.attachments) ? r.attachments : [];
    const imgAtts = atts.filter(a => a.url && isImageAttachment(a));
    const otherAtts = atts.filter(a => !imgAtts.includes(a));
    const st = r.status === 'done' ? 'done' : (r.status === 'review' ? 'review' : 'new');
    return `
      <div class="req-card status-${st}">
        <div class="req-top">
          <div>
            <div class="req-title">${esc(r.fullName)} <span class="req-code-pill">${esc(code)}</span></div>
            <div class="req-meta">${esc(formatReqDate(r))} · وسيلة التواصل المفضلة: <strong>${esc(r.commPref)}</strong></div>
          </div>
          <select class="req-status" data-id="${esc(r.docId)}" onchange="updateReqStatusById(this.dataset.id, this.value)">
            <option value="new" ${r.status === 'new' ? 'selected' : ''}>جديد</option>
            <option value="review" ${r.status === 'review' ? 'selected' : ''}>قيد المراجعة</option>
            <option value="done" ${r.status === 'done' ? 'selected' : ''}>تم الرد</option>
          </select>
        </div>
        <div class="req-grid">
          <div class="req-kv"><strong>الهاتف / WhatsApp</strong><span dir="ltr" style="display:inline-block">${esc(r.phone)}</span></div>
          <div class="req-kv"><strong>البريد الإلكتروني</strong><span dir="ltr" style="display:inline-block">${esc(r.email || '—')}</span></div>
          <div class="req-kv"><strong>الصفة</strong><span>${esc(r.clientRole)}</span></div>
          <div class="req-kv"><strong>نوع المشروع</strong><span dir="ltr" style="display:inline-block">${esc(r.projectType)}</span></div>
          <div class="req-kv"><strong>الموقع</strong><span>${esc(r.location)}</span></div>
          <div class="req-kv"><strong>الوضعية الحالية</strong><span>${esc(r.projectStatus)}</span></div>
          <div class="req-kv"><strong>نطاق الخدمات</strong><span>${esc(r.serviceScope)}</span></div>
          <div class="req-kv"><strong>البدء / الأجل</strong><span>${esc(r.startWhen)} · ${esc(r.deadline)}</span></div>
          <div class="req-kv"><strong>مصدر المعرفة</strong><span>${esc(r.source)}</span></div>
        </div>
        <div class="req-services-tags">
          ${(r.services || []).map(s => `<span>${esc(s)}</span>`).join('')}
        </div>
        <div class="req-desc"><strong>شرح الطلب:</strong> ${esc(r.description)}</div>
        ${atts.length ? `
          <div class="req-att-wrap">
            <div class="req-att-title">الوثائق والملفات المرفقة (${atts.length}) · توفر الوثائق: ${esc(r.hasDocs)}</div>
            ${imgAtts.length ? `<div class="req-thumbs">${imgAtts.map(a => `<a class="req-thumb" href="${esc(safeUrl(a.url))}" target="_blank" rel="noopener noreferrer"><img src="${esc(safeUrl(a.url))}" alt="${esc(a.name)}" loading="lazy"><span>${esc(a.name)}</span></a>`).join('')}</div>` : ''}
            ${otherAtts.length ? `<div class="req-att-list">${otherAtts.map(a => {
              const u = safeUrl(a.url);
              return u
                ? `<a class="req-att-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">📎 ${esc(a.name)} (${esc(formatBytes(a.size || 0))})</a>`
                : `<span class="req-att-link">📎 ${esc(a.name)} (${esc(formatBytes(a.size || 0))})</span>`;
            }).join('')}</div>` : ''}
          </div>` : `<div style="font-size:.8rem;color:#7C7368;margin-bottom:.85rem">توفر الوثائق: ${esc(r.hasDocs)} — لا توجد مرفقات مرفوعة</div>`}
        <div class="req-actions">
          <a class="adm-btn adm-btn-wa adm-btn-sm" href="https://wa.me/${formatClientWA(r.phone)}?text=${encodeURIComponent(`مرحباً ${r.fullName}، معكم فريق THE W Architecture & Design بخصوص طلبكم رقم ${code}.`)}" target="_blank" rel="noopener noreferrer">رد عبر WhatsApp</a>
          <button type="button" class="adm-btn adm-btn-gold adm-btn-sm" data-id="${esc(r.docId)}" onclick="openInvoiceFromRequest(this.dataset.id)">${ADM_IC.receipt}<span>إنشاء فاتورة</span></button>
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-id="${esc(r.docId)}" onclick="copyReqById(this.dataset.id)">${ADM_IC.copy}<span>نسخ الملخص</span></button>
          <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-id="${esc(r.docId)}" onclick="deleteReqById(this.dataset.id)">${ADM_IC.trash}<span>حذف</span></button>
        </div>
      </div>`;
  }).join('');
}

function updateReqView() {
  const cTotal = liveRequests.length;
  const cNew = liveRequests.filter(r => r.status === 'new').length;
  const cRev = liveRequests.filter(r => r.status === 'review').length;
  const cDone = liveRequests.filter(r => r.status === 'done').length;
  const elT = document.getElementById('kpi-all'); if (elT) elT.textContent = cTotal;
  const elN = document.getElementById('kpi-new'); if (elN) elN.textContent = cNew;
  const elR = document.getElementById('kpi-review'); if (elR) elR.textContent = cRev;
  const elD = document.getElementById('kpi-done'); if (elD) elD.textContent = cDone;
  document.querySelectorAll('.kpi-card').forEach(c => c.classList.toggle('on', c.dataset.filter === reqFilter));
  document.querySelectorAll('.rf-btn').forEach(b => b.classList.toggle('on', b.dataset.filter === reqFilter));
  const container = document.getElementById('req-list-container');
  if (container) container.innerHTML = renderReqCardsHTML(getFilteredRequests());
}

function setReqFilter(status) { reqFilter = status; updateReqView(); }
function setReqSearch(val) { reqSearch = val; updateReqView(); }

function renderRequestsSec() {
  const cTotal = liveRequests.length;
  const cNew = liveRequests.filter(r => r.status === 'new').length;
  const cRev = liveRequests.filter(r => r.status === 'review').length;
  const cDone = liveRequests.filter(r => r.status === 'done').length;
  return `
    ${reqLoadError ? `<div class="adm-notice-bar err"><span>${esc(reqLoadError)}</span></div>` : ''}
    <div class="kpi-grid">
      <button type="button" class="kpi-card ${reqFilter === 'all' ? 'on' : ''}" data-filter="all" onclick="setReqFilter('all')"><span>إجمالي الطلبات</span><strong id="kpi-all">${cTotal}</strong></button>
      <button type="button" class="kpi-card new ${reqFilter === 'new' ? 'on' : ''}" data-filter="new" onclick="setReqFilter('new')"><span>طلبات جديدة</span><strong id="kpi-new">${cNew}</strong></button>
      <button type="button" class="kpi-card review ${reqFilter === 'review' ? 'on' : ''}" data-filter="review" onclick="setReqFilter('review')"><span>قيد المراجعة</span><strong id="kpi-review">${cRev}</strong></button>
      <button type="button" class="kpi-card done ${reqFilter === 'done' ? 'on' : ''}" data-filter="done" onclick="setReqFilter('done')"><span>تم الرد</span><strong id="kpi-done">${cDone}</strong></button>
    </div>
    <div class="req-toolbar">
      <input class="req-search" placeholder="ابحث بالاسم، الهاتف، رقم الطلب أو الولاية..." value="${esc(reqSearch)}" oninput="setReqSearch(this.value)">
      <div class="req-filters">
        <button type="button" class="rf-btn ${reqFilter === 'all' ? 'on' : ''}" data-filter="all" onclick="setReqFilter('all')">الكل</button>
        <button type="button" class="rf-btn ${reqFilter === 'new' ? 'on' : ''}" data-filter="new" onclick="setReqFilter('new')">جديد</button>
        <button type="button" class="rf-btn ${reqFilter === 'review' ? 'on' : ''}" data-filter="review" onclick="setReqFilter('review')">قيد المراجعة</button>
        <button type="button" class="rf-btn ${reqFilter === 'done' ? 'on' : ''}" data-filter="done" onclick="setReqFilter('done')">تم الرد</button>
      </div>
      <button type="button" class="adm-btn adm-btn-primary adm-btn-sm" onclick="exportRequestsCSV()">${ADM_IC.download}<span>تصدير CSV</span></button>
    </div>
    <div id="req-list-container">${renderReqCardsHTML(getFilteredRequests())}</div>`;
}

async function updateReqStatusById(docId, status) {
  const fb = window.TWFirebase;
  if (fb?.isConfigured() && !localPreviewMode) {
    try { await fb.updateRequestStatus(docId, status); toast('تم تحديث حالة الطلب'); }
    catch { toast('تعذر تحديث الحالة'); }
    return;
  }
  const idx = liveRequests.findIndex(r => r.docId === docId);
  if (idx > -1) { liveRequests[idx].status = status; saveRequests(liveRequests); buildNav('req'); updateReqView(); toast('تم تحديث الحالة'); }
}

function copyReqById(docId) {
  const r = liveRequests.find(x => x.docId === docId);
  if (r && typeof formatDevisMessage === 'function') copyText(formatDevisMessage(r), 'تم نسخ ملخص الطلب');
}

async function deleteReqById(docId) {
  if (!confirm('حذف هذا الطلب نهائياً من قاعدة البيانات؟')) return;
  const fb = window.TWFirebase;
  if (fb?.isConfigured() && !localPreviewMode) {
    try { await fb.deleteRequest(docId); toast('تم حذف الطلب'); }
    catch { toast('تعذر حذف الطلب'); }
    return;
  }
  liveRequests = liveRequests.filter(x => x.docId !== docId);
  saveRequests(liveRequests); buildNav('req'); updateReqView(); toast('تم حذف الطلب');
}

function exportRequestsCSV() {
  const headers = ['ID', 'Date', 'Status', 'Full Name', 'Phone', 'Email', 'Role', 'Project Type', 'Location', 'Project Status', 'Services', 'Scope', 'Description', 'Documents', 'Attachments', 'Start', 'Deadline', 'Preferred Contact', 'Source'];
  const q = x => `"${String(x ?? '').replace(/"/g, '""')}"`;
  const rows = liveRequests.map(r => [
    r.requestCode || r.docId, formatReqDate(r), r.status, r.fullName, r.phone, r.email,
    r.clientRole, r.projectType, r.location, r.projectStatus, (r.services || []).join(' | '),
    r.serviceScope, r.description, r.hasDocs,
    (r.attachments || []).map(a => a.url ? `${a.name}: ${a.url}` : a.name).join(' | '),
    r.startWhen, r.deadline, r.commPref, r.source
  ].map(q).join(','));
  const csv = '\uFEFF' + [headers.map(q).join(','), ...rows].join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const a = document.createElement('a'); a.href = url; a.download = 'the-w-demandes.csv'; a.click(); URL.revokeObjectURL(url);
  toast('تم تصدير ملف CSV');
}

/* ---------- SITE BACKUP / RESTORE (JSON) ---------- */
function exportSiteConfig() {
  const blob = new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'the-w-settings.json'; a.click(); URL.revokeObjectURL(url);
  toast('تم تنزيل نسخة احتياطية من إعدادات الموقع');
}
function importSiteConfig(input) {
  const f = input.files && input.files[0];
  input.value = '';
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || typeof parsed !== 'object' || !parsed.company) throw new Error('bad');
      D = window.mergeSiteData ? window.mergeSiteData(parsed) : { ...defaults(), ...parsed };
      save(D); renderAll(); goSec(currentAdmSec);
      toast('تم استعادة إعدادات الموقع محلياً');
      pushSiteSettingsToCloud('تمت استعادة الإعدادات ومزامنتها في Firestore', false);
    } catch { toast('ملف JSON غير صالح'); }
  };
  reader.readAsText(f);
}

/* ---------- SECTION RENDERERS ---------- */
function updateHeroMiniPreview() {
  const p = document.getElementById('hero-mini-preview');
  if (!p) return;
  const bg = safeUrl(D.hero.bg) || defaults().hero.bg;
  p.style.backgroundImage = `url("${bg}")`;
  const h = p.querySelector('h4'); if (h) h.textContent = v('e-ht') || D.hero.title;
  const sub = p.querySelector('p'); if (sub) sub.textContent = v('e-hs') || D.hero.subtitle;
  const b1 = p.querySelector('.b1'); if (b1) b1.textContent = v('e-hc2') || D.hero.cta2;
  const b2 = p.querySelector('.b2'); if (b2) b2.textContent = v('e-hc1') || D.hero.cta1;
  markDirty();
}

function addService() {
  stashCurrentInputsToD();
  D.services.push({ icon: 'building', title: 'Nouveau service', ar: 'خدمة جديدة', desc: '', image: '', items: [] });
  save(D); pushSiteSettingsToCloud('', true); goSec('srv'); toast('تمت إضافة خدمة جديدة');
}
function removeService(i) {
  if (!confirm('حذف هذه الخدمة؟')) return;
  D.services.splice(i, 1); save(D); pushSiteSettingsToCloud('', true); renderAll(); goSec('srv'); toast('تم حذف الخدمة');
}
function addWhy() { D.whyUs.push({ icon: 'award', title: 'ميزة جديدة', desc: '' }); save(D); pushSiteSettingsToCloud('', true); goSec('why'); }
function removeWhy(i) { D.whyUs.splice(i, 1); save(D); pushSiteSettingsToCloud('', true); renderAll(); goSec('why'); }
function addProc() { D.process.push({ title: 'Nouvelle étape', desc: '' }); save(D); pushSiteSettingsToCloud('', true); goSec('proc'); }
function removeProc(i) { D.process.splice(i, 1); save(D); pushSiteSettingsToCloud('', true); renderAll(); goSec('proc'); }
function addTest() { D.testimonials.push({ name: 'Client', role: '', text: '', stars: 5 }); save(D); pushSiteSettingsToCloud('', true); goSec('test'); }
function removeTest(i) { D.testimonials.splice(i, 1); save(D); pushSiteSettingsToCloud('', true); renderAll(); goSec('test'); }
function setTestStars(i, n) {
  D.testimonials[i].stars = n;
  document.querySelectorAll(`#star-pick-${i} button`).forEach((b, idx) => b.classList.toggle('on', idx < n));
  markDirty();
}
function addFaq() { D.faq.push({ q: '', a: '' }); save(D); pushSiteSettingsToCloud('', true); goSec('faq'); }
function removeFaq(i) { D.faq.splice(i, 1); save(D); pushSiteSettingsToCloud('', true); renderAll(); goSec('faq'); }
function addVal() { D.values.push({ icon: 'star', title: 'Valeur', desc: '' }); save(D); pushSiteSettingsToCloud('', true); goSec('val'); }
function removeVal(i) { D.values.splice(i, 1); save(D); pushSiteSettingsToCloud('', true); renderAll(); goSec('val'); }
function addPack() { D.packs.push({ emoji: '✨', title: 'Nouveau Pack', devisKey: 'Pack complet', items: [] }); save(D); pushSiteSettingsToCloud('', true); goSec('pk'); }
function removePack(i) { D.packs.splice(i, 1); save(D); pushSiteSettingsToCloud('', true); renderAll(); goSec('pk'); }
function addKeyword() {
  const inp = document.getElementById('kw-new-input');
  const val = inp ? inp.value.trim() : '';
  if (!val) return;
  if (!D.keywords.includes(val)) { D.keywords.push(val); save(D); pushSiteSettingsToCloud('', true); renderAll(); goSec('kw'); }
}
function removeKeyword(i) { D.keywords.splice(i, 1); save(D); pushSiteSettingsToCloud('', true); renderAll(); goSec('kw'); }
function updateColorPreview(i, hex) {
  const sw = document.getElementById(`pal-sw-${i}`);
  const chip = document.getElementById(`pal-chip-${i}`);
  const txt = document.getElementById(`e-ch${i}`);
  const pk = document.getElementById(`e-cp${i}`);
  if (sw) sw.style.background = hex;
  if (chip) chip.textContent = hex.toUpperCase();
  if (txt && txt.value !== hex) txt.value = hex;
  if (pk && /^#[0-9A-Fa-f]{6}$/.test(hex)) pk.value = hex;
  markDirty();
}

function goSec(id) {
  currentAdmSec = id;
  sectionDirty = false;
  const meta = getNavMeta(id);
  const titleEl = document.getElementById('adm-page-title');
  const subEl = document.getElementById('adm-page-sub');
  if (titleEl) titleEl.textContent = meta.label;
  if (subEl) subEl.textContent = meta.sub;

  const m = document.getElementById('a-main');
  if (!m) return;

  const localBanner = `<div id="adm-settings-banner-slot">${getSettingsSyncBannerHTML()}</div>`;

  const S = {
    req: () => renderRequestsSec(),
    inv: () => renderInvoiceSection(),
    pf: () => (typeof renderPortfolioAdminSection === 'function' ? renderPortfolioAdminSection() : ''),

    gen: () => `
      ${localBanner}
      <div class="adm-card">
        <div class="adm-card-head"><h3>الهوية الأساسية ورقم التواصل</h3><p>المعلومات الرئيسية الظاهرة في شريط التنقل والتذييل</p></div>
        <div class="adm-grid-2">
          <div>
            ${mkI('اسم الاستوديو / الشركة', D.company, 'e-c', { dir: 'ltr' })}
            ${mkI('الشعار النصي (Slogan)', D.slogan, 'e-s', { dir: 'ltr' })}
            ${mkI('رقم WhatsApp (بدون + وبصيغة دولية)', D.whatsapp, 'e-wa-num', { dir: 'ltr' })}
          </div>
          <div class="adm-field">
            <label>شعار الموقع (رفع مباشر من الهاتف أو الحاسوب)</label>
            ${renderSingleImgUploader({ key: 'logoUrl', url: D.logoUrl, folder: 'logo', maxDim: 600, contain: true, checker: true, title: 'اضغط لرفع الشعار', hint: 'يفضّل PNG بخلفية شفافة' })}
          </div>
        </div>
      </div>
      <div class="adm-card">
        <div class="adm-card-head"><h3>النسخ الاحتياطي وإعادة الضبط</h3><p>احفظ إعدادات موقعك أو استعدها على جهاز آخر</p></div>
        <div style="display:flex;flex-wrap:wrap;gap:.75rem;align-items:center">
          <button type="button" class="adm-btn adm-btn-soft" onclick="exportSiteConfig()">${ADM_IC.download}<span>تصدير الإعدادات (JSON)</span></button>
          <label class="adm-btn adm-btn-soft" style="margin:0;cursor:pointer">${ADM_IC.upload}<span>استيراد إعدادات</span><input type="file" accept=".json,application/json" style="display:none" onchange="importSiteConfig(this)"></label>
          <button type="button" class="adm-btn adm-btn-danger" style="margin-right:auto" onclick="if(confirm('إعادة ضبط جميع نصوص وصور الموقع إلى الافتراضي؟')){rst();pushSiteSettingsToCloud('تمت إعادة الضبط ومزامنتها في Firestore', false);goSec('gen');}">${ADM_IC.refresh}<span>إعادة الضبط الافتراضي</span></button>
        </div>
      </div>`,

    hdr: () => `
      ${localBanner}
      <div class="adm-card">
        <div class="adm-card-head"><h3>معاينة حية للواجهة الرئيسية</h3><p>تتحدث المعاينة تلقائياً عند الكتابة أو رفع صورة خلفية جديدة</p></div>
        <div class="hero-mini-preview" id="hero-mini-preview" style="background-image:url('${esc(safeUrl(D.hero.bg) || defaults().hero.bg)}')">
          <h4>${esc(D.hero.title)}</h4>
          <p>${esc(D.hero.subtitle)}</p>
          <div class="hero-mini-btns"><span class="b1">${esc(D.hero.cta2)}</span><span class="b2">${esc(D.hero.cta1)}</span></div>
        </div>
        <div class="adm-field" style="margin-bottom:1.3rem">
          <label>صورة خلفية الواجهة الرئيسية (Hero Background)</label>
          ${renderSingleImgUploader({ key: 'heroBg', url: D.hero.bg, folder: 'hero', maxDim: 1920, tall: true, title: 'ارفع صورة معمارية للخلفية من جهازك', hint: 'يفضّل صورة أفقية عالية الدقة (تُضغط تلقائياً لتسريع التحميل)' })}
        </div>
        <div class="adm-grid-2">
          ${mkI('العنوان الرئيسي', D.hero.title, 'e-ht', { dir: 'ltr', oninput: 'updateHeroMiniPreview()' })}
          ${mkI('العنوان الفرعي', D.hero.subtitle, 'e-hs', { dir: 'ltr', oninput: 'updateHeroMiniPreview()' })}
          ${mkI('زر طلب الخدمة / الاستمارة', D.hero.cta2, 'e-hc2', { dir: 'ltr', oninput: 'updateHeroMiniPreview()' })}
          ${mkI('زر المشاريع / Portfolio', D.hero.cta1, 'e-hc1', { dir: 'ltr', oninput: 'updateHeroMiniPreview()' })}
        </div>
      </div>`,

    srv: () => `
      ${localBanner}
      <div style="display:flex;justify-content:flex-end;margin-bottom:1rem">
        <button type="button" class="adm-btn adm-btn-gold" onclick="addService()">${ADM_IC.plus}<span>إضافة خدمة جديدة</span></button>
      </div>
      ${D.services.map((s, i) => `
        <div class="adm-card">
          <div class="adm-card-head">
            <h3><span class="adm-card-num">${String(i + 1).padStart(2, '0')}</span> ${esc(s.title)}</h3>
            <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="removeService(${i})">${ADM_IC.trash}<span>حذف</span></button>
          </div>
          <div class="adm-grid-2">
            <div>
              <div class="adm-grid-2">
                ${mkI('العنوان (فرنسي)', s.title, `e-st${i}`, { dir: 'ltr' })}
                ${mkI('العنوان (عربي)', s.ar, `e-sa${i}`)}
              </div>
              ${mkIconSelect('الأيقونة', s.icon, `e-si${i}`)}
              ${mkT('وصف الخدمة', s.desc, `e-sd${i}`, 2)}
              ${mkT('العناصر الفرعية (عنصر في كل سطر)', (s.items || []).join('\n'), `e-sl${i}`, 4)}
            </div>
            <div class="adm-field">
              <label>صورة الخدمة (رفع مباشر من الهاتف أو الحاسوب)</label>
              ${renderSingleImgUploader({ key: `srvImg_${i}`, url: s.image || '', folder: 'services', maxDim: 1200, tall: true, title: 'اضغط لرفع صورة الخدمة', hint: 'إذا تُركت فارغة ستُستخدم الصورة الافتراضية' })}
            </div>
          </div>
        </div>`).join('')}`,

    logo: () => {
      const L = D.logos;
      return `
        ${localBanner}
        <div class="adm-grid-2">
          <div class="adm-card">
            <div class="adm-card-head">
              <h3>الشعار الرئيسي</h3>
              <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" onclick="syncPrincipalToNavbar()">اعتماد في الشريط العلوي</button>
            </div>
            ${mkI('العنوان', L.principal.title, 'e-lpt', { dir: 'ltr' })}
            ${renderSingleImgUploader({ key: 'logoPrincipal', url: L.principal.url, folder: 'branding', maxDim: 900, contain: true, checker: true, title: 'ارفع الشعار الرئيسي' })}
          </div>
          <div class="adm-card">
            <div class="adm-card-head"><h3>الشعار الثانوي</h3></div>
            ${mkI('العنوان', L.secondary.title, 'e-lst', { dir: 'ltr' })}
            ${renderSingleImgUploader({ key: 'logoSecondary', url: L.secondary.url, folder: 'branding', maxDim: 900, contain: true, checker: true, title: 'ارفع الشعار الثانوي' })}
          </div>
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>مجموعة الأيقونات (Icônes)</h3><p>يمكنك اختيار عدة صور دفعة واحدة من الهاتف أو الحاسوب</p></div>
          ${mkI('عنوان المجموعة', L.icons.title, 'e-lit', { dir: 'ltr' })}
          ${renderMultiImgUploader({ key: 'logoIcons', urls: L.icons.urls, folder: 'branding-icons', maxDim: 512, addLabel: 'رفع أيقونة أو أكثر' })}
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>المونوغرام (Monogramme)</h3><p>ارفع نسخ المونوغرام مباشرة بدون روابط</p></div>
          ${mkI('عنوان المجموعة', L.mono.title, 'e-lmt', { dir: 'ltr' })}
          ${renderMultiImgUploader({ key: 'logoMono', urls: L.mono.urls, folder: 'branding-mono', maxDim: 800, addLabel: 'رفع مونوغرام أو أكثر' })}
        </div>`;
    },

    why: () => `
      ${localBanner}
      <div style="display:flex;justify-content:flex-end;margin-bottom:1rem">
        <button type="button" class="adm-btn adm-btn-gold" onclick="addWhy()">${ADM_IC.plus}<span>إضافة ميزة</span></button>
      </div>
      <div class="adm-grid-2">
        ${D.whyUs.map((w, i) => `
          <div class="adm-card" style="margin-bottom:0">
            <div class="adm-card-head"><h3><span class="adm-card-num">${i + 1}</span> ميزة</h3><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="removeWhy(${i})">${ADM_IC.trash}</button></div>
            ${mkI('العنوان', w.title, `e-wt${i}`, { dir: 'ltr' })}
            ${mkIconSelect('الأيقونة', w.icon, `e-wi${i}`)}
            ${mkT('الوصف المختصر', w.desc, `e-wd${i}`, 2)}
          </div>`).join('')}
      </div>`,

    proc: () => `
      ${localBanner}
      <div style="display:flex;justify-content:flex-end;margin-bottom:1rem">
        <button type="button" class="adm-btn adm-btn-gold" onclick="addProc()">${ADM_IC.plus}<span>إضافة خطوة</span></button>
      </div>
      ${D.process.map((p, i) => `
        <div class="adm-card">
          <div class="adm-card-head"><h3><span class="adm-card-num">${i + 1}</span> ${esc(p.title)}</h3><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="removeProc(${i})">${ADM_IC.trash}</button></div>
          <div class="adm-grid-2">
            ${mkI('اسم المرحلة', p.title, `e-prt${i}`, { dir: 'ltr' })}
            ${mkI('شرح قصير', p.desc, `e-prd${i}`, { dir: 'ltr' })}
          </div>
        </div>`).join('')}`,

    test: () => `
      ${localBanner}
      <div style="display:flex;justify-content:flex-end;margin-bottom:1rem">
        <button type="button" class="adm-btn adm-btn-gold" onclick="addTest()">${ADM_IC.plus}<span>إضافة رأي عميل</span></button>
      </div>
      <div class="adm-grid-2">
        ${D.testimonials.map((t, i) => {
          const stars = Math.max(1, Math.min(5, Number(t.stars) || 5));
          return `
            <div class="adm-card" style="margin-bottom:0">
              <div class="adm-card-head"><h3>${esc(t.name)}</h3><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="removeTest(${i})">${ADM_IC.trash}</button></div>
              <div class="adm-grid-2">${mkI('الاسم', t.name, `e-tn${i}`, { dir: 'ltr' })}${mkI('الصفة', t.role, `e-tr${i}`, { dir: 'ltr' })}</div>
              <div class="adm-field"><label>التقييم بالنجوم</label><div class="star-picker" id="star-pick-${i}">${[1,2,3,4,5].map(n => `<button type="button" class="${n <= stars ? 'on' : ''}" onclick="setTestStars(${i}, ${n})">★</button>`).join('')}</div></div>
              ${mkT('نص الشهادة', t.text, `e-tx${i}`, 3)}
            </div>`;
        }).join('')}
      </div>`,

    faq: () => `
      ${localBanner}
      <div style="display:flex;justify-content:flex-end;margin-bottom:1rem">
        <button type="button" class="adm-btn adm-btn-gold" onclick="addFaq()">${ADM_IC.plus}<span>إضافة سؤال</span></button>
      </div>
      ${D.faq.map((f, i) => `
        <div class="adm-card">
          <div class="adm-card-head"><h3><span class="adm-card-num">Q${i + 1}</span> سؤال شائع</h3><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="removeFaq(${i})">${ADM_IC.trash}</button></div>
          ${mkI('السؤال', f.q, `e-fq${i}`, { dir: 'ltr' })}
          ${mkT('الإجابة', f.a, `e-fa${i}`, 3)}
        </div>`).join('')}`,

    ab: () => `
      ${localBanner}
      <div class="adm-card">
        <div class="adm-card-head"><h3>تقديم الاستوديو</h3></div>
        ${mkT('النص التعريفي الرئيسي', D.about.text, 'e-at', 5)}
        <div class="adm-grid-2">
          ${mkT('الرسالة (Mission)', D.about.mission, 'e-am', 4)}
          ${mkT('الرؤية (Vision)', D.about.vision, 'e-av', 4)}
        </div>
      </div>`,

    val: () => `
      ${localBanner}
      <div style="display:flex;justify-content:flex-end;margin-bottom:1rem">
        <button type="button" class="adm-btn adm-btn-gold" onclick="addVal()">${ADM_IC.plus}<span>إضافة قيمة</span></button>
      </div>
      <div class="adm-grid-2">
        ${D.values.map((vl, i) => `
          <div class="adm-card" style="margin-bottom:0">
            <div class="adm-card-head"><h3><span class="adm-card-num">${i + 1}</span> ${esc(vl.title)}</h3><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="removeVal(${i})">${ADM_IC.trash}</button></div>
            ${mkI('العنوان', vl.title, `e-vt${i}`, { dir: 'ltr' })}
            ${mkI('وصف قصير', vl.desc || '', `e-vd${i}`, { dir: 'ltr' })}
            ${mkIconSelect('الأيقونة', vl.icon, `e-vi${i}`)}
          </div>`).join('')}
      </div>`,

    kw: () => `
      ${localBanner}
      <div class="adm-card">
        <div class="adm-card-head"><h3>الكلمات المفتاحية للهوية</h3><p>تظهر كوسوم أنيقة داخل صفحة من نحن</p></div>
        <div class="kw-tag-editor">
          ${D.keywords.map((k, i) => `<span class="kw-tag-chip">${esc(k)} <button type="button" onclick="removeKeyword(${i})">×</button></span>`).join('')}
        </div>
        <div class="kw-add-row">
          <input id="kw-new-input" class="adm-field" style="margin:0;padding:.72rem .95rem;border:1.5px solid #DED5C8;border-radius:10px;background:#FCFAF7" dir="ltr" placeholder="أكتب كلمة جديدة مثل Elegant" onkeydown="if(event.key==='Enter'){event.preventDefault();addKeyword();}">
          <button type="button" class="adm-btn adm-btn-primary" onclick="addKeyword()">${ADM_IC.plus}<span>إضافة</span></button>
        </div>
      </div>`,

    col: () => `
      ${localBanner}
      <div class="pal-edit-grid">
        ${D.palette.map((c, i) => `
          <div class="pal-edit-card">
            <div class="pal-edit-swatch" id="pal-sw-${i}" style="background:${esc(c.hex)}">
              <input type="color" id="e-cp${i}" value="${esc(c.hex)}" oninput="updateColorPreview(${i}, this.value)">
              <span class="pal-edit-chip" id="pal-chip-${i}">${esc(c.hex.toUpperCase())}</span>
            </div>
            <div class="pal-edit-body">
              ${mkI('الاسم (فرنسي)', c.fr, `e-cf${i}`, { dir: 'ltr' })}
              ${mkI('كود اللون (Hex)', c.hex, `e-ch${i}`, { dir: 'ltr', oninput: `updateColorPreview(${i}, this.value)` })}
            </div>
          </div>`).join('')}
      </div>`,

    pk: () => `
      ${localBanner}
      <div style="display:flex;justify-content:flex-end;margin-bottom:1rem">
        <button type="button" class="adm-btn adm-btn-gold" onclick="addPack()">${ADM_IC.plus}<span>إضافة باقة</span></button>
      </div>
      <div class="adm-grid-2">
        ${D.packs.map((p, i) => `
          <div class="adm-card" style="margin-bottom:0">
            <div class="adm-card-head"><h3>${esc(p.title)}</h3><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="removePack(${i})">${ADM_IC.trash}</button></div>
            <div class="adm-grid-2">${mkI('عنوان الباقة', p.title, `e-pt${i}`, { dir: 'ltr' })}${mkI('الرمز / Emoji', p.emoji || '', `e-pe${i}`)}</div>
            ${mkT('محتويات الباقة (سطر لكل عنصر)', (p.items || []).join('\n'), `e-pi${i}`, 4)}
          </div>`).join('')}
      </div>`,

    ct: () => {
      const c = D.contact;
      return `
        ${localBanner}
        <div class="adm-card">
          <div class="adm-card-head"><h3>قنوات التواصل الرسمية</h3></div>
          <div class="adm-grid-2">
            ${mkI('البريد الإلكتروني', c.email, 'e-em', { dir: 'ltr', type: 'email' })}
            ${mkI('رقم الهاتف المعروض', c.phone, 'e-ph', { dir: 'ltr', type: 'tel' })}
            ${mkI('Instagram', c.instagram, 'e-ig', { dir: 'ltr' })}
            ${mkI('Facebook', c.facebook, 'e-fb', { dir: 'ltr' })}
            ${mkI('TikTok', c.tiktok, 'e-tk', { dir: 'ltr' })}
          </div>
          ${mkT('رسالة الموقع / العمل عن بُعد', c.location, 'e-loc', 3)}
        </div>
        <div class="adm-card">
          <div class="adm-card-head"><h3>تذييل الموقع (Footer)</h3></div>
          <div class="adm-grid-2">
            ${mkI('الوصف المختصر (Tagline)', D.footer.tagline, 'e-ft', { dir: 'ltr' })}
            ${mkI('حقوق النشر (Copyright)', D.footer.copyright, 'e-fc', { dir: 'ltr' })}
          </div>
        </div>`;
    }
  };

  m.innerHTML = S[id] ? S[id]() : '';
  renderSaveBar(id);
  bindAdminDropzones();
  if (id === 'pf' && typeof bindPortfolioAdminDropzones === 'function') bindPortfolioAdminDropzones();
}

/* ---------- SAVE HANDLERS ---------- */
function commitSave(msg) {
  save(D);
  renderAll();
  setDirty(false);
  const fb = window.TWFirebase;
  if (fb?.isConfigured() && authed && !localPreviewMode) {
    pushSiteSettingsToCloud(msg + ' ومزامنته مع Firestore', false);
  } else {
    toast(msg);
  }
}
function sGen() {
  D.company = v('e-c'); D.slogan = v('e-s');
  const w = cleanDigits(v('e-wa-num')); if (w) D.whatsapp = w;
  commitSave('تم حفظ الإعدادات العامة');
}
function sHdr() {
  D.hero.title = v('e-ht'); D.hero.subtitle = v('e-hs');
  D.hero.cta1 = v('e-hc1'); D.hero.cta2 = v('e-hc2');
  commitSave('تم حفظ الواجهة الرئيسية');
}
function sSrv() {
  D.services.forEach((s, i) => {
    s.title = v(`e-st${i}`); s.ar = v(`e-sa${i}`); s.icon = v(`e-si${i}`);
    s.desc = v(`e-sd${i}`); s.items = v(`e-sl${i}`).split('\n').map(x => x.trim()).filter(Boolean);
  });
  commitSave('تم حفظ الخدمات');
}
function sWhy() {
  D.whyUs.forEach((w, i) => { w.title = v(`e-wt${i}`); w.icon = v(`e-wi${i}`); w.desc = v(`e-wd${i}`); });
  commitSave('تم حفظ المميزات');
}
function sProc() {
  D.process.forEach((p, i) => { p.title = v(`e-prt${i}`); p.desc = v(`e-prd${i}`); });
  commitSave('تم حفظ منهجية العمل');
}
function sTest() {
  D.testimonials.forEach((t, i) => { t.name = v(`e-tn${i}`); t.role = v(`e-tr${i}`); t.text = v(`e-tx${i}`); });
  commitSave('تم حفظ آراء العملاء');
}
function sFaq() {
  D.faq.forEach((f, i) => { f.q = v(`e-fq${i}`); f.a = v(`e-fa${i}`); });
  commitSave('تم حفظ الأسئلة الشائعة');
}
function sAb() {
  D.about = { text: v('e-at'), mission: v('e-am'), vision: v('e-av') };
  commitSave('تم حفظ صفحة من نحن');
}
function sVal() {
  D.values.forEach((vl, i) => { vl.title = v(`e-vt${i}`); vl.desc = v(`e-vd${i}`); vl.icon = v(`e-vi${i}`); });
  commitSave('تم حفظ القيم');
}
function sKw() { commitSave('تم حفظ الكلمات المفتاحية'); }
function sLogos() {
  D.logos.principal.title = v('e-lpt'); D.logos.secondary.title = v('e-lst');
  D.logos.icons.title = v('e-lit'); D.logos.mono.title = v('e-lmt');
  commitSave('تم حفظ الشعارات والرموز');
}
function sCol() {
  D.palette.forEach((c, i) => { c.fr = v(`e-cf${i}`); c.hex = v(`e-ch${i}`); });
  commitSave('تم حفظ لوحة الألوان');
}
function sPk() {
  D.packs.forEach((p, i) => {
    p.title = v(`e-pt${i}`); p.emoji = v(`e-pe${i}`);
    p.items = v(`e-pi${i}`).split('\n').map(x => x.trim()).filter(Boolean);
  });
  commitSave('تم حفظ الباقات');
}
function sCt() {
  D.contact = { email: v('e-em'), instagram: v('e-ig'), facebook: v('e-fb'), tiktok: v('e-tk'), phone: v('e-ph'), location: v('e-loc') };
  D.footer = { copyright: v('e-fc'), tagline: v('e-ft') };
  commitSave('تم حفظ بيانات التواصل');
}

bindLoginEvents();


/* ---------- FIRESTORE SITE SETTINGS SYNC ---------- */
function getSettingsSyncBannerHTML() {
  const fbReady = Boolean(window.TWFirebase?.isConfigured());
  if (!fbReady || localPreviewMode) {
    return '<div class="adm-notice-bar warn"><span>وضع محلي: التعديلات محفوظة في هذا المتصفح فقط حتى تسجّل الدخول بحساب الأدمن مع تفعيل Firebase.</span></div>';
  }
  if (cloudSettingsState === 'synced') {
    return '<div class="adm-notice-bar"><span>متزامن مع Firebase Firestore (site_settings) وSupabase Storage — أي تعديل أو صورة تظهر لجميع الزوار ومن أي جهاز.</span></div>';
  }
  if (cloudSettingsState === 'missing') {
    return '<div class="adm-notice-bar warn"><span>إعدادات الموقع الحالية محفوظة في هذا المتصفح ولم تُنشر بعد إلى Firestore. اضغط الزر لنقلها مع كل صورك المرفوعة.</span><button type="button" class="adm-btn adm-btn-gold adm-btn-sm" onclick="publishCurrentSettingsToCloud()">نشر الإعدادات الحالية إلى Firestore</button></div>';
  }
  if (cloudSettingsState === 'error') {
    return `<div class="adm-notice-bar err"><span>${esc(cloudSettingsError || 'تعذرت مزامنة الإعدادات مع Firestore (تحقق من Rules لقسم site_settings).')}</span><button type="button" class="adm-btn adm-btn-soft adm-btn-sm" onclick="publishCurrentSettingsToCloud()">إعادة المحاولة</button></div>`;
  }
  return '<div class="adm-notice-bar"><span>جاري التحقق من مزامنة إعدادات الموقع مع Firestore...</span></div>';
}

function updateSettingsBannerDOM() {
  const slot = document.getElementById('adm-settings-banner-slot');
  if (slot) slot.innerHTML = getSettingsSyncBannerHTML();
  updateLivePill();
}

window.onCloudSiteSettingsLoaded = (state, payload) => {
  if (state === 'synced') {
    cloudSettingsState = 'synced';
    cloudSettingsError = '';
  } else if (state === 'missing') {
    cloudSettingsState = 'missing';
    cloudSettingsError = '';
  } else {
    cloudSettingsState = 'error';
    const code = payload?.code || '';
    cloudSettingsError = code === 'permission-denied'
      ? 'تم رفض الوصول إلى site_settings (permission-denied): حدّث قواعد Firestore Rules ثم اضغط Publish.'
      : `تعذرت قراءة إعدادات الموقع من Firestore (${code || 'unknown'}).`;
  }
  updateSettingsBannerDOM();
};

async function syncCloudSettingsOnAdminLogin() {
  const fb = window.TWFirebase;
  if (!fb || !fb.isConfigured() || typeof fb.fetchSiteSettings !== 'function') return;
  try {
    const cloud = await fb.fetchSiteSettings();
    if (cloud) {
      cloudSettingsState = 'synced';
      cloudSettingsError = '';
      if (!sectionDirty) {
        D = window.mergeSiteData ? window.mergeSiteData(cloud) : { ...defaults(), ...cloud };
        save(D);
        renderAll();
        if (currentAdmSec !== 'req' && currentAdmSec !== 'inv' && window.location.hash.toLowerCase() === '#admin') {
          goSec(currentAdmSec);
        }
      }
    } else {
      cloudSettingsState = 'missing';
      cloudSettingsError = '';
    }
  } catch (err) {
    cloudSettingsState = 'error';
    cloudSettingsError = err?.code === 'permission-denied'
      ? 'تم رفض الوصول إلى site_settings (permission-denied): حدّث قواعد Firestore Rules ثم اضغط Publish.'
      : `تعذر جلب إعدادات الموقع من Firestore (${err?.code || 'unknown'}).`;
  }
  updateSettingsBannerDOM();
}

async function pushSiteSettingsToCloud(successMsg = '', silent = false) {
  const fb = window.TWFirebase;
  if (!fb || !fb.isConfigured() || !authed || localPreviewMode || typeof fb.saveSiteSettings !== 'function') return false;
  if (cloudSettingsBusy) return false;
  cloudSettingsBusy = true;
  try {
    await fb.saveSiteSettings(D);
    cloudSettingsState = 'synced';
    cloudSettingsError = '';
    updateSettingsBannerDOM();
    if (!silent && successMsg) toast(successMsg);
    return true;
  } catch (err) {
    console.error('Firestore saveSiteSettings error:', err);
    cloudSettingsState = 'error';
    const code = err?.code || '';
    cloudSettingsError = code === 'permission-denied'
      ? 'تعذر حفظ الإعدادات في Firestore (permission-denied): تأكد من نشر قواعد Firestore Rules الجديدة لقسم site_settings.'
      : `تعذرت مزامنة الإعدادات مع Firestore (${code || 'unknown'}).`;
    updateSettingsBannerDOM();
    toast(code === 'permission-denied'
      ? 'حُفظ محلياً فقط — حدّث قواعد Firestore Rules لقسم site_settings'
      : 'حُفظ محلياً — تعذرت المزامنة مع Firestore');
    return false;
  } finally {
    cloudSettingsBusy = false;
  }
}

async function publishCurrentSettingsToCloud() {
  await pushSiteSettingsToCloud('تم نشر جميع إعدادات وصور الموقع إلى Firestore بنجاح', false);
}
