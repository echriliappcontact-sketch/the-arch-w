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
const attUrlCache = new Map();

function setBanner(msg) {
  const banner = document.getElementById('adm-config-banner');
  if (!banner) return;
  if (!msg) {
    banner.style.display = 'none';
    banner.innerHTML = '';
    return;
  }
  banner.style.display = 'block';
  banner.innerHTML = msg;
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

  if (!document.getElementById('adm-email') || !document.getElementById('adm-pass')) {
    setBanner('ملف <strong>index.html</strong> قديم ولا يحتوي على حقول الدخول الجديدة (<code>adm-email</code> / <code>adm-pass</code>). أعد تحديث <code>index.html</code>.');
    return;
  }

  if (!fb) {
    setBanner('جاري الاتصال بـ <strong>Firebase</strong>...');
    if (fbWaitTimer) clearTimeout(fbWaitTimer);
    fbWaitTimer = setTimeout(() => {
      if (!window.TWFirebase) {
        setBanner('تعذر تحميل ملف <code>js/firebase.js</code>. تأكد من فتح الموقع عبر رابط ويب أو خادم محلي (<code>http://localhost:8000</code>) وليس عبر <code>file://</code>، وتأكد من عدم حجب <code>gstatic.com</code> أو وجود خطأ 404 في تبويب Console.');
        if (localBtn) localBtn.style.display = 'block';
      }
    }, 5000);
    return;
  }

  if (fbWaitTimer) {
    clearTimeout(fbWaitTimer);
    fbWaitTimer = null;
  }

  if (!fb.isConfigured()) {
    const initErr = typeof fb.getInitError === 'function' ? fb.getInitError() : null;
    if (initErr) {
      setBanner(`فشل تهيئة Firebase: <code>${esc(initErr.code || initErr.message || String(initErr))}</code><br>تحقق من اتصال الإنترنت وإصدار Firebase SDK في <code>js/firebase.js</code>.`);
    } else {
      setBanner('لم يتم إدخال إعدادات <strong>Firebase</strong> بعد داخل الملف <code>js/firebase.js</code>.');
    }
    if (localBtn) localBtn.style.display = 'block';
    if (fields) fields.style.display = 'none';
    if (loginBtn) loginBtn.style.display = 'none';
    if (forgotBtn) forgotBtn.style.display = 'none';
    if (localPreviewMode) showDash();
    else showLoginUI();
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
        const emailEl = document.getElementById('adm-user-email');
        if (emailEl) emailEl.textContent = user.email || '';
        if (window.location.hash.toLowerCase() === '#admin') {
          showDash();
        }
        startRequestsListener();
      } else {
        authed = false;
        stopRequestsListener();
        const emailEl = document.getElementById('adm-user-email');
        if (emailEl) emailEl.textContent = '';
        if (window.location.hash.toLowerCase() === '#admin' && !localPreviewMode) {
          showLoginUI();
        }
      }
    });
  } else if (authed) {
    showDash();
  } else {
    showLoginUI();
  }
}

function showLoginUI() {
  const login = document.getElementById('a-login');
  const dash = document.getElementById('a-dash');
  if (login) login.style.display = 'flex';
  if (dash) dash.classList.remove('show');
}

function showDash() {
  const login = document.getElementById('a-login');
  const dash = document.getElementById('a-dash');
  if (login) login.style.display = 'none';
  if (dash) dash.classList.add('show');
  if (localPreviewMode) {
    liveRequests = loadRequests();
    const emailEl = document.getElementById('adm-user-email');
    if (emailEl) emailEl.textContent = 'وضع محلي مؤقت';
  }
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
        updateReqHeaderAndList();
      } else if (currentAdmSec === 'req' && authed) {
        goSec('req');
      }
    },
    err => {
      console.error('Firestore listener error:', err);
      reqLoadError = err?.code === 'permission-denied'
        ? 'تم رفض الوصول (permission-denied): تأكد أن البريد المسجّل به مطابق تماماً للبريد المكتوب في Firestore Rules بدل ADMIN_EMAIL_HERE.'
        : `تعذر تحميل الطلبات من Firestore (${err?.code || 'unknown'}). تحقق من الاتصال وقواعد الحماية.`;
      if (currentAdmSec === 'req') goSec('req');
    }
  );
}

function stopRequestsListener() {
  if (unsubscribeReq) {
    unsubscribeReq();
    unsubscribeReq = null;
  }
  liveRequests = [];
  attUrlCache.clear();
}

window.addEventListener('tw-firebase-ready', () => {
  if (fbWaitTimer) {
    clearTimeout(fbWaitTimer);
    fbWaitTimer = null;
  }
  if (window.location.hash.toLowerCase() === '#admin') {
    setupAdminAuthState();
  }
});

window.addEventListener('hashchange', checkHash);

document.getElementById('pw-btn')?.addEventListener('click', tryLogin);
document.getElementById('adm-pass')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') tryLogin();
});
document.getElementById('adm-email')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('adm-pass')?.focus();
});
document.getElementById('adm-back-site')?.addEventListener('click', () => { window.location.hash = '#home'; });
document.getElementById('adm-local-btn')?.addEventListener('click', () => {
  localPreviewMode = true;
  authed = true;
  showDash();
});

document.getElementById('adm-forgot')?.addEventListener('click', async () => {
  const email = document.getElementById('adm-email')?.value.trim() || '';
  const errEl = document.getElementById('pw-err');
  if (!errEl) return;
  if (!email) {
    errEl.style.display = 'block';
    errEl.textContent = 'أدخل البريد الإلكتروني أولاً ثم اضغط على Mot de passe oublié.';
    return;
  }
  try {
    await window.TWFirebase.resetPassword(email);
    errEl.style.display = 'none';
    toast('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك');
  } catch (err) {
    errEl.style.display = 'block';
    errEl.textContent = mapAuthError(err);
  }
});

function mapAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة (أو لم يُضف الحساب بعد في Firebase → Authentication → Users).';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'تسجيل الدخول بـ Email/Password غير مفعّل في Firebase → Authentication → Sign-in method.';
  }
  if (code === 'auth/configuration-not-found') {
    return 'خدمة Authentication غير مفعّلة بعد في مشروع Firebase (افتح Authentication واضغط Get started).';
  }
  if (code === 'auth/unauthorized-domain') {
    return `هذا النطاق (${window.location.hostname}) غير مضاف في Firebase → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/invalid-api-key') {
    return 'مفتاح apiKey في js/firebase.js غير صالح.';
  }
  if (code === 'auth/invalid-email') return 'صيغة البريد الإلكتروني غير صحيحة.';
  if (code === 'auth/too-many-requests') return 'محاولات كثيرة جداً — انتظر قليلاً ثم أعد المحاولة.';
  if (code === 'auth/network-request-failed') return 'تحقق من اتصالك بالإنترنت أو مانع الإعلانات.';
  if (code === 'auth/user-disabled') return 'تم تعطيل هذا الحساب في Firebase.';
  return `تعذر تسجيل الدخول حالياً (${code || err?.message || 'unknown-error'}).`;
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
    errEl.textContent = 'Firebase غير متصل حالياً — راجع الرسالة الصفراء أعلاه.';
    return;
  }
  if (!email || !pass) {
    errEl.style.display = 'block';
    errEl.textContent = 'يرجى إدخال البريد الإلكتروني وكلمة المرور.';
    return;
  }
  const btn = document.getElementById('pw-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Connexion...';
  }
  try {
    await fb.login(email, pass);
    const passEl = document.getElementById('adm-pass');
    if (passEl) passEl.value = '';
  } catch (err) {
    console.error('Admin login error:', err);
    errEl.style.display = 'block';
    errEl.textContent = mapAuthError(err);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Connexion';
    }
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

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && window.location.hash === '#admin') closeAdm(false);
});

const NAV = [
  { id: 'req', label: 'Demandes', icon: 'inbox' },
  { id: 'gen', label: 'Général', icon: 'gear' },
  { id: 'hdr', label: 'Hero', icon: 'star' },
  { id: 'srv', label: 'Services', icon: 'building' },
  { id: 'why', label: 'Pourquoi nous', icon: 'award' },
  { id: 'proc', label: 'Processus', icon: 'grid' },
  { id: 'test', label: 'Témoignages', icon: 'msg' },
  { id: 'faq', label: 'FAQ', icon: 'file' },
  { id: 'ab', label: 'À Propos', icon: 'eye' },
  { id: 'val', label: 'Valeurs', icon: 'heart' },
  { id: 'kw', label: 'Mots-clés', icon: 'layers' },
  { id: 'logo', label: 'Logos', icon: 'star' },
  { id: 'col', label: 'Couleurs', icon: 'home' },
  { id: 'pk', label: 'Packs', icon: 'cube' },
  { id: 'ct', label: 'Contact', icon: 'mail' }
];

function buildNav(activeId = 'req') {
  const ul = document.getElementById('s-nav');
  if (!ul) return;
  const newCount = liveRequests.filter(r => r.status === 'new').length;
  ul.innerHTML = NAV.map(n => `
    <li>
      <a href="#" data-s="${n.id}" class="${n.id === activeId ? 'on' : ''}">
        ${SVG[n.icon]}${n.label}
        ${n.id === 'req' && newCount ? `<span class="nav-badge">${newCount}</span>` : ''}
      </a>
    </li>`).join('')
    + `<li class="lo"><a href="#" id="back-site-btn">${SVG.eye}Voir le site</a></li>`
    + `<li><a href="#" id="lo-btn">${SVG.logout}Déconnexion</a></li>`;

  ul.querySelectorAll('a[data-s]').forEach(a => {
    a.onclick = e => {
      e.preventDefault();
      currentAdmSec = a.dataset.s;
      buildNav(currentAdmSec);
      document.getElementById('a-side')?.classList.remove('open');
      document.getElementById('adm-backdrop')?.classList.remove('open');
      goSec(currentAdmSec);
    };
  });
  document.getElementById('back-site-btn')?.addEventListener('click', e => { e.preventDefault(); closeAdm(false); });
  document.getElementById('lo-btn')?.addEventListener('click', e => { e.preventDefault(); closeAdm(true); });
}

document.getElementById('mob-menu')?.addEventListener('click', () => {
  document.getElementById('a-side')?.classList.toggle('open');
  document.getElementById('adm-backdrop')?.classList.toggle('open');
});
document.getElementById('adm-backdrop')?.addEventListener('click', () => {
  document.getElementById('a-side')?.classList.remove('open');
  document.getElementById('adm-backdrop')?.classList.remove('open');
});

function v(id) { return (document.getElementById(id) || {}).value?.trim() || ''; }
function mkI(l, val, id) { return `<div class="fg"><label>${l}</label><input id="${id}" value="${esc(val)}"></div>`; }
function mkT(l, val, id, r = 4) { return `<div class="fg"><label>${l}</label><textarea id="${id}" rows="${r}">${esc(val)}</textarea></div>`; }

function formatReqDate(r) {
  if (r.createdAt && typeof r.createdAt.toDate === 'function') {
    return r.createdAt.toDate().toLocaleString('ar-DZ');
  }
  const iso = r.clientCreatedAt || r.createdAt;
  return iso ? new Date(iso).toLocaleString('ar-DZ') : '—';
}

function getFilteredRequests() {
  const q = reqSearch.trim().toLowerCase();
  return liveRequests.filter(r => {
    if (reqFilter !== 'all' && r.status !== reqFilter) return false;
    if (!q) return true;
    const hay = [
      r.requestCode, r.fullName, r.phone, r.email, r.projectType,
      r.location, r.description, (r.services || []).join(' ')
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

function renderReqCardsHTML(list) {
  if (!list.length) {
    return `<div class="se" style="text-align:center;padding:2.5rem 1.5rem;color:var(--text-muted);font-family:var(--ar);direction:rtl">
      ${liveRequests.length ? 'لا توجد طلبات مطابقة للبحث أو الفلتر.' : 'لا توجد طلبات مستلمة بعد. أي طلب يُرسل من <strong>#devis</strong> سيظهر هنا مباشرة.'}
    </div>`;
  }
  return list.map(r => {
    const code = r.requestCode || r.id || r.docId;
    const atts = Array.isArray(r.attachments) ? r.attachments : [];
    const stLabel = r.status === 'done' ? 'done' : (r.status === 'review' ? 'review' : 'new');
    return `
      <div class="req-card">
        <div class="req-top">
          <div>
            <div class="req-title"><span class="req-status-dot ${stLabel}"></span>${esc(r.fullName)} — <span dir="ltr" style="color:var(--taupe-dark);font-size:.82rem">${esc(code)}</span></div>
            <div class="req-meta">${esc(formatReqDate(r))} · ${esc(r.commPref)}</div>
          </div>
          <select class="req-status" data-id="${esc(r.docId)}" onchange="updateReqStatusById(this.dataset.id, this.value)">
            <option value="new" ${r.status === 'new' ? 'selected' : ''}>جديد</option>
            <option value="review" ${r.status === 'review' ? 'selected' : ''}>قيد المراجعة</option>
            <option value="done" ${r.status === 'done' ? 'selected' : ''}>تم الرد</option>
          </select>
        </div>
        <div class="req-grid">
          <div><strong>الهاتف:</strong> <span dir="ltr">${esc(r.phone)}</span></div>
          <div><strong>البريد:</strong> <span dir="ltr">${esc(r.email || '—')}</span></div>
          <div><strong>الصفة:</strong> ${esc(r.clientRole)}</div>
          <div><strong>نوع المشروع:</strong> <span dir="ltr">${esc(r.projectType)}</span></div>
          <div><strong>الموقع:</strong> ${esc(r.location)}</div>
          <div><strong>الوضعية:</strong> ${esc(r.projectStatus)}</div>
          <div><strong>الخدمات:</strong> ${esc((r.services || []).join(' • '))}</div>
          <div><strong>النطاق:</strong> ${esc(r.serviceScope)}</div>
          <div><strong>توفر الوثائق:</strong> ${esc(r.hasDocs)}</div>
          <div><strong>موعد البدء / الأجل:</strong> ${esc(r.startWhen)} · ${esc(r.deadline)}</div>
          <div><strong>المصدر:</strong> ${esc(r.source)}</div>
        </div>
        <div class="req-desc"><strong>شرح الطلب:</strong> ${esc(r.description)}</div>
        ${atts.length ? `
          <div class="req-att-wrap">
            <div class="req-att-title">الملفات المرفقة (${atts.length})</div>
            <div class="req-att-list">
              ${atts.map(a => {
                const directUrl = a.url ? safeUrl(a.url) : '';
                if (directUrl) {
                  return `<a class="req-att-link" href="${esc(directUrl)}" target="_blank" rel="noopener noreferrer">📎 ${esc(a.name)} (${esc(formatBytes(a.size || 0))})</a>`;
                }
                if (!a.path) {
                  return `<span class="req-att-link">📎 ${esc(a.name)} (${esc(formatBytes(a.size || 0))}) — لم يُرفع</span>`;
                }
                const cached = attUrlCache.get(a.path);
                if (cached) {
                  return `<a class="req-att-link" href="${esc(cached)}" target="_blank" rel="noopener noreferrer">📎 ${esc(a.name)} (${esc(formatBytes(a.size || 0))})</a>`;
                }
                return `<a class="req-att-link loading" data-att-path="${esc(a.path)}" data-att-label="${esc(a.name)} (${esc(formatBytes(a.size || 0))})" href="#" target="_blank" rel="noopener noreferrer">⏳ ${esc(a.name)}</a>`;
              }).join('')}
            </div>
          </div>` : ''}
        <div class="req-actions">
          <a class="btn btn-wa btn-sm" style="font-family:var(--ar);letter-spacing:0;text-transform:none" href="https://wa.me/${formatClientWA(r.phone)}?text=${encodeURIComponent(`مرحباً ${r.fullName}، معكم فريق THE W Architecture & Design بخصوص طلبكم رقم ${code}.`)}" target="_blank" rel="noopener noreferrer">رد عبر WhatsApp</a>
          <button type="button" class="brst" style="padding:.48rem 1rem" data-id="${esc(r.docId)}" onclick="copyReqById(this.dataset.id)">نسخ الملخص</button>
          <button type="button" class="brst" style="padding:.48rem 1rem;color:var(--danger);border-color:#E5B7B2" data-id="${esc(r.docId)}" onclick="deleteReqById(this.dataset.id)">حذف</button>
        </div>
      </div>`;
  }).join('');
}

async function resolveAttachmentLinks() {
  const fb = window.TWFirebase;
  if (!fb || !fb.isStorageConfigured()) return;
  const links = document.querySelectorAll('#req-list-container a[data-att-path]');
  for (const el of links) {
    const path = el.dataset.attPath;
    const label = el.dataset.attLabel;
    try {
      let url = attUrlCache.get(path);
      if (!url) {
        url = await fb.getFileUrl(path);
        attUrlCache.set(path, url);
      }
      el.href = safeUrl(url);
      el.classList.remove('loading');
      el.removeAttribute('data-att-path');
      el.textContent = `📎 ${label}`;
    } catch (err) {
      el.classList.remove('loading');
      el.classList.add('err');
      el.textContent = `⚠ تعذر فتح: ${label}`;
    }
  }
}

function updateReqHeaderAndList() {
  const h = document.getElementById('req-total-heading');
  if (h) h.textContent = `Demandes reçues (${liveRequests.length})`;
  const container = document.getElementById('req-list-container');
  if (container) {
    container.innerHTML = renderReqCardsHTML(getFilteredRequests());
    resolveAttachmentLinks();
  }
}

function setReqFilter(status) {
  reqFilter = status;
  document.querySelectorAll('.rf-btn').forEach(b => b.classList.toggle('on', b.dataset.filter === status));
  updateReqHeaderAndList();
}

function setReqSearch(val) {
  reqSearch = val;
  updateReqHeaderAndList();
}

function renderRequestsSec() {
  const fbReady = Boolean(window.TWFirebase?.isConfigured());
  const stReady = Boolean(window.TWFirebase?.isStorageConfigured());
  let noticeClass = '';
  let noticeText = '';

  if (reqLoadError) {
    noticeClass = 'err';
    noticeText = reqLoadError;
  } else if (fbReady && stReady) {
    noticeClass = '';
    noticeText = 'متصل مجاناً بـ Firebase Spark (Auth/Firestore) وSupabase Storage — الطلبات والملفات تصل مباشرة من أي جهاز.';
  } else if (fbReady && !stReady) {
    noticeClass = 'warn';
    noticeText = 'متصل مجاناً بـ Firebase Spark (Auth/Firestore) — لاستقبال الملفات المرفقة مجاناً، أضف إعدادات Supabase في js/firebase.js.';
  } else {
    noticeClass = 'warn';
    noticeText = 'وضع المعاينة المحلية المؤقتة: الطلبات الظاهرة محفوظة في هذا المتصفح فقط.';
  }

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:1rem">
      <div>
        <h2 id="req-total-heading">Demandes reçues (${liveRequests.length})</h2>
        <p class="sub-h" style="margin-bottom:0">إدارة الطلبات والملفات المرفقة الواردة من الاستمارة</p>
      </div>
      <button type="button" class="bsv" onclick="exportRequestsCSV()">تصدير CSV</button>
    </div>
    <div class="adm-notice-bar ${noticeClass}"><span>${esc(noticeText)}</span></div>
    <div class="req-toolbar">
      <input class="req-search" placeholder="ابحث بالاسم، الهاتف، رقم الطلب أو الولاية..." value="${esc(reqSearch)}" oninput="setReqSearch(this.value)">
      <div class="req-filters">
        <button type="button" class="rf-btn ${reqFilter === 'all' ? 'on' : ''}" data-filter="all" onclick="setReqFilter('all')">الكل</button>
        <button type="button" class="rf-btn ${reqFilter === 'new' ? 'on' : ''}" data-filter="new" onclick="setReqFilter('new')">جديد</button>
        <button type="button" class="rf-btn ${reqFilter === 'review' ? 'on' : ''}" data-filter="review" onclick="setReqFilter('review')">قيد المراجعة</button>
        <button type="button" class="rf-btn ${reqFilter === 'done' ? 'on' : ''}" data-filter="done" onclick="setReqFilter('done')">تم الرد</button>
      </div>
    </div>
    <div id="req-list-container">${renderReqCardsHTML(getFilteredRequests())}</div>`;
}

async function updateReqStatusById(docId, status) {
  const fb = window.TWFirebase;
  if (fb?.isConfigured() && !localPreviewMode) {
    try {
      await fb.updateRequestStatus(docId, status);
      toast('تم تحديث الحالة');
    } catch (err) {
      toast('تعذر تحديث الحالة في Firestore');
    }
    return;
  }
  const idx = liveRequests.findIndex(r => r.docId === docId);
  if (idx > -1) {
    liveRequests[idx].status = status;
    saveRequests(liveRequests);
    buildNav('req');
    updateReqHeaderAndList();
    toast('تم تحديث الحالة');
  }
}

function copyReqById(docId) {
  const r = liveRequests.find(x => x.docId === docId);
  if (r) copyText(formatDevisMessage(r), 'تم نسخ ملخص الطلب');
}

async function deleteReqById(docId) {
  const r = liveRequests.find(x => x.docId === docId);
  if (!r) return;
  const hasUploaded = (r.attachments || []).some(a => a.url);
  const msg = hasUploaded
    ? 'حذف هذا الطلب من قاعدة البيانات؟ (لحذف الملفات المرفوعة وتوفير المساحة يمكنك إزالتها لاحقاً من لوحة Supabase Storage).'
    : 'حذف هذا الطلب نهائياً؟';
  if (!confirm(msg)) return;

  const fb = window.TWFirebase;
  if (fb?.isConfigured() && !localPreviewMode) {
    try {
      await fb.deleteRequest(docId);
      toast('تم حذف الطلب من Firestore');
    } catch (err) {
      console.error(err);
      toast('تعذر حذف الطلب — تحقق من الصلاحيات');
    }
    return;
  }
  liveRequests = liveRequests.filter(x => x.docId !== docId);
  saveRequests(liveRequests);
  buildNav('req');
  updateReqHeaderAndList();
  toast('تم حذف الطلب');
}

function exportRequestsCSV() {
  const headers = ['ID', 'Date', 'Status', 'Full Name', 'Phone', 'Email', 'Role', 'Project Type', 'Location', 'Project Status', 'Services', 'Scope', 'Description', 'Documents', 'Attachments', 'Start', 'Deadline', 'Preferred Contact', 'Source'];
  const q = x => `"${String(x ?? '').replace(/"/g, '""')}"`;
  const rows = liveRequests.map(r => [
    r.requestCode || r.docId,
    formatReqDate(r),
    r.status, r.fullName, r.phone, r.email, r.clientRole, r.projectType, r.location,
    r.projectStatus, (r.services || []).join(' | '), r.serviceScope, r.description, r.hasDocs,
    (r.attachments || []).map(a => a.url ? `${a.name}: ${a.url}` : a.name).join(' | '),
    r.startWhen, r.deadline, r.commPref, r.source
  ].map(q).join(','));
  const csv = '\uFEFF' + [headers.map(q).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'the-w-demandes.csv'; a.click();
  URL.revokeObjectURL(url);
  toast('تم تصدير ملف CSV');
}

function goSec(id) {
  currentAdmSec = id;
  const m = document.getElementById('a-main');
  if (!m) return;
  const localNote = '<div class="adm-notice-bar warn"><span>تنبيه: تعديلات محتوى الموقع في هذا القسم تُحفظ حالياً داخل هذا المتصفح فقط (localStorage).</span></div>';
  const S = {
    req: () => renderRequestsSec(),
    gen: () => `<h2>Général</h2><p class="sub-h">Paramètres principaux</p>${localNote}${mkI('Nom entreprise', D.company, 'e-c')}${mkI('Slogan', D.slogan, 'e-s')}${mkI('URL Logo', D.logoUrl, 'e-l')}${mkI('Numéro WhatsApp (sans +)', D.whatsapp, 'e-wa-num')}<div class="fbtns"><button type="button" class="bsv" onclick="sGen()">Enregistrer</button><button type="button" class="brst" onclick="if(confirm('Réinitialiser tout?'))rst()">Réinitialiser</button></div>`,
    hdr: () => `<h2>Hero</h2><p class="sub-h">Bannière d'accueil</p>${localNote}${mkI('Titre', D.hero.title, 'e-ht')}${mkI('Sous-titre', D.hero.subtitle, 'e-hs')}${mkI('Bouton Portfolio', D.hero.cta1, 'e-hc1')}${mkI('Bouton Formulaire', D.hero.cta2, 'e-hc2')}${mkI('Image fond (URL)', D.hero.bg, 'e-hb')}<div class="fbtns"><button type="button" class="bsv" onclick="sHdr()">Enregistrer</button></div>`,
    srv: () => `<h2>Services</h2><p class="sub-h">6 services</p>${localNote}${D.services.map((s, i) => `<div class="se"><h4>Service ${i + 1}</h4><div class="fr">${mkI('Titre', s.title, `e-st${i}`)}${mkI('Titre AR', s.ar, `e-sa${i}`)}</div>${mkI('Icône', s.icon, `e-si${i}`)}${mkT('Description', s.desc, `e-sd${i}`, 3)}${mkT('Sous-services (un par ligne)', s.items.join('\n'), `e-sl${i}`, 5)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sSrv()">Enregistrer</button></div>`,
    why: () => `<h2>Pourquoi nous</h2>${localNote}${D.whyUs.map((w, i) => `<div class="se"><h4>${i + 1}</h4><div class="fr">${mkI('Titre', w.title, `e-wt${i}`)}${mkI('Icône', w.icon, `e-wi${i}`)}</div>${mkI('Description', w.desc, `e-wd${i}`)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sWhy()">Enregistrer</button></div>`,
    proc: () => `<h2>Processus</h2>${localNote}${D.process.map((p, i) => mkI(`Étape ${i + 1}`, p.title + ' ||| ' + p.desc, `e-p${i}`)).join('')}<p style="font-size:.68rem;color:var(--taupe-dark)">Format: Titre ||| Description</p><div class="fbtns"><button type="button" class="bsv" onclick="sProc()">Enregistrer</button></div>`,
    test: () => `<h2>Témoignages</h2>${localNote}${D.testimonials.map((t, i) => `<div class="se"><h4>Témoignage ${i + 1}</h4><div class="fr">${mkI('Nom', t.name, `e-tn${i}`)}${mkI('Rôle', t.role, `e-tr${i}`)}</div>${mkI('Étoiles (1-5)', t.stars, `e-ts${i}`)}${mkT('Texte', t.text, `e-tx${i}`, 3)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sTest()">Enregistrer</button></div>`,
    faq: () => `<h2>FAQ</h2>${localNote}${D.faq.map((f, i) => `<div class="se"><h4>Q${i + 1}</h4>${mkI('Question', f.q, `e-fq${i}`)}${mkT('Réponse', f.a, `e-fa${i}`, 3)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sFaq()">Enregistrer</button></div>`,
    ab: () => `<h2>À Propos</h2>${localNote}${mkT('Texte', D.about.text, 'e-at')}${mkT('Mission', D.about.mission, 'e-am', 3)}${mkT('Vision', D.about.vision, 'e-av', 3)}<div class="fbtns"><button type="button" class="bsv" onclick="sAb()">Enregistrer</button></div>`,
    val: () => `<h2>Valeurs</h2>${localNote}${D.values.map((vl, i) => `<div class="fr">${mkI(`V${i + 1} Titre`, vl.title, `e-vt${i}`)}${mkI('Icône', vl.icon, `e-vi${i}`)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sVal()">Enregistrer</button></div>`,
    kw: () => `<h2>Mots-clés</h2>${localNote}${mkT('Un par ligne', D.keywords.join('\n'), 'e-kw', 8)}<div class="fbtns"><button type="button" class="bsv" onclick="sKw()">Enregistrer</button></div>`,
    logo: () => { const L = D.logos; return `<h2>Logos</h2>${localNote}${mkI('Principal titre', L.principal.title, 'e-lpt')}${mkI('Principal URL', L.principal.url, 'e-lpu')}${mkI('Secondaire titre', L.secondary.title, 'e-lst')}${mkI('Secondaire URL', L.secondary.url, 'e-lsu')}${mkI('Icônes titre', L.icons.title, 'e-lit')}${mkT('Icônes URLs', L.icons.urls.join('\n'), 'e-liu')}${mkI('Mono titre', L.mono.title, 'e-lmt')}${mkT('Mono URLs', L.mono.urls.join('\n'), 'e-lmu')}<div class="fbtns"><button type="button" class="bsv" onclick="sLogos()">Enregistrer</button></div>`; },
    col: () => `<h2>Couleurs</h2>${localNote}${D.palette.map((c, i) => `<div class="fr" style="align-items:end"><div class="fg"><label>Nom</label><input id="e-cf${i}" value="${esc(c.fr)}"></div><div class="fg"><label>Hex</label><div style="display:flex;gap:.4rem;align-items:center"><input type="color" value="${esc(c.hex)}" style="width:42px;height:36px;padding:2px;border:1px solid var(--beige);border-radius:4px" onchange="document.getElementById('e-ch${i}').value=this.value"><input id="e-ch${i}" value="${esc(c.hex)}"></div></div></div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sCol()">Enregistrer</button></div>`,
    pk: () => `<h2>Packs</h2>${localNote}${D.packs.map((p, i) => `<div class="se"><h4>Pack ${i + 1}</h4><div class="fr">${mkI('Titre', p.title, `e-pt${i}`)}${mkI('Emoji', p.emoji || '', `e-pe${i}`)}</div>${mkT('Items (un par ligne)', p.items.join('\n'), `e-pi${i}`, 4)}</div>`).join('')}<div class="fbtns"><button type="button" class="bsv" onclick="sPk()">Enregistrer</button></div>`,
    ct: () => { const c = D.contact; return `<h2>Contact</h2>${localNote}${mkI('Email', c.email, 'e-em')}${mkI('Instagram', c.instagram, 'e-ig')}${mkI('Facebook', c.facebook, 'e-fb')}${mkI('TikTok', c.tiktok, 'e-tk')}${mkI('Téléphone', c.phone, 'e-ph')}${mkT('Message localisation', c.location, 'e-loc', 3)}${mkI('Copyright', D.footer.copyright, 'e-fc')}${mkI('Tagline', D.footer.tagline, 'e-ft')}<div class="fbtns"><button type="button" class="bsv" onclick="sCt()">Enregistrer</button></div>`; }
  };
  m.innerHTML = S[id] ? S[id]() : '';
  if (id === 'req') resolveAttachmentLinks();
}

function sGen() {
  D.company = v('e-c'); D.slogan = v('e-s'); D.logoUrl = v('e-l');
  const w = cleanDigits(v('e-wa-num'));
  if (w) D.whatsapp = w;
  save(D); renderAll(); toast('Paramètres enregistrés');
}
function sHdr() { D.hero = { title: v('e-ht'), subtitle: v('e-hs'), cta1: v('e-hc1'), cta2: v('e-hc2'), bg: v('e-hb') }; save(D); renderAll(); toast('Hero enregistré'); }
function sSrv() {
  D.services.forEach((s, i) => {
    s.title = v(`e-st${i}`); s.ar = v(`e-sa${i}`); s.icon = v(`e-si${i}`);
    s.desc = v(`e-sd${i}`); s.items = v(`e-sl${i}`).split('\n').map(x => x.trim()).filter(Boolean);
  });
  save(D); renderAll(); toast('Services enregistrés');
}
function sWhy() {
  D.whyUs.forEach((w, i) => { w.title = v(`e-wt${i}`); w.icon = v(`e-wi${i}`); w.desc = v(`e-wd${i}`); });
  save(D); renderAll(); toast('Enregistré');
}
function sProc() {
  D.process.forEach((p, i) => {
    const parts = v(`e-p${i}`).split('|||').map(x => x.trim());
    p.title = parts[0] || ''; p.desc = parts[1] || '';
  });
  save(D); renderAll(); toast('Processus enregistré');
}
function sTest() {
  D.testimonials.forEach((t, i) => {
    t.name = v(`e-tn${i}`); t.role = v(`e-tr${i}`);
    t.stars = parseInt(v(`e-ts${i}`), 10) || 5; t.text = v(`e-tx${i}`);
  });
  save(D); renderAll(); toast('Témoignages enregistrés');
}
function sFaq() {
  D.faq.forEach((f, i) => { f.q = v(`e-fq${i}`); f.a = v(`e-fa${i}`); });
  save(D); renderAll(); toast('FAQ enregistrée');
}
function sAb() { D.about = { text: v('e-at'), mission: v('e-am'), vision: v('e-av') }; save(D); renderAll(); toast('À Propos enregistré'); }
function sVal() {
  D.values.forEach((vl, i) => { vl.title = v(`e-vt${i}`); vl.icon = v(`e-vi${i}`); });
  save(D); renderAll(); toast('Valeurs enregistrées');
}
function sKw() { D.keywords = v('e-kw').split('\n').map(x => x.trim()).filter(Boolean); save(D); renderAll(); toast('Mots-clés enregistrés'); }
function sLogos() {
  D.logos.principal = { title: v('e-lpt'), url: v('e-lpu') };
  D.logos.secondary = { title: v('e-lst'), url: v('e-lsu') };
  D.logos.icons = { title: v('e-lit'), urls: v('e-liu').split('\n').map(x => x.trim()).filter(Boolean) };
  D.logos.mono = { title: v('e-lmt'), urls: v('e-lmu').split('\n').map(x => x.trim()).filter(Boolean) };
  save(D); renderAll(); toast('Logos enregistrés');
}
function sCol() {
  D.palette.forEach((c, i) => { c.fr = v(`e-cf${i}`); c.hex = v(`e-ch${i}`); });
  save(D); renderAll(); toast('Couleurs enregistrées');
}
function sPk() {
  D.packs.forEach((p, i) => {
    p.title = v(`e-pt${i}`); p.emoji = v(`e-pe${i}`);
    p.items = v(`e-pi${i}`).split('\n').map(x => x.trim()).filter(Boolean);
  });
  save(D); renderAll(); toast('Packs enregistrés');
}
function sCt() {
  D.contact = {
    email: v('e-em'), instagram: v('e-ig'), facebook: v('e-fb'),
    tiktok: v('e-tk'), phone: v('e-ph'), location: v('e-loc')
  };
  D.footer = { copyright: v('e-fc'), tagline: v('e-ft') };
  save(D); renderAll(); toast('Contact enregistré');
}
