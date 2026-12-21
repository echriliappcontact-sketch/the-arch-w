/* =====================================================================
   THE W ARCHITECTURE & DESIGN — INVOICE & DEVIS GENERATOR
   Synced with Firebase Firestore (invoices collection) + local fallback
   ===================================================================== */

const INV_STORAGE_KEY = 'tw_invoices';

let liveInvoices = [];
let invoicesCloudReady = false;
let invoicesLoadError = '';
let unsubscribeInvoices = null;

function loadSavedInvoices() {
  try {
    const raw = JSON.parse(localStorage.getItem(INV_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch { return []; }
}

function saveInvoicesList(list) {
  localStorage.setItem(INV_STORAGE_KEY, JSON.stringify(list));
}

function isInvoiceCloudActive() {
  return Boolean(
    window.TWFirebase?.isConfigured() &&
    typeof authed !== 'undefined' && authed &&
    (typeof localPreviewMode === 'undefined' || !localPreviewMode) &&
    !invoicesLoadError
  );
}

function getInvoicesPool() {
  if (isInvoiceCloudActive() && invoicesCloudReady) return liveInvoices;
  return loadSavedInvoices();
}

function getLocalOnlyInvoices() {
  if (!isInvoiceCloudActive() || !invoicesCloudReady) return [];
  const cloudIds = new Set(liveInvoices.map(x => x.id));
  return loadSavedInvoices().filter(x => x && x.id && !cloudIds.has(x.id));
}

function startInvoicesListener() {
  const fb = window.TWFirebase;
  if (!fb || !fb.isConfigured() || typeof fb.subscribeInvoices !== 'function' || unsubscribeInvoices) return;
  invoicesLoadError = '';
  unsubscribeInvoices = fb.subscribeInvoices(
    rows => {
      liveInvoices = rows;
      invoicesCloudReady = true;
      invoicesLoadError = '';
      if (rows.length || !getLocalOnlyInvoices().length) {
        // احتفاظ بالفواتير المحلية غير المنقولة فقط أثناء دمجها في التخزين المؤقت
        const cloudIds = new Set(rows.map(x => x.id));
        const pendingLocal = loadSavedInvoices().filter(x => x && x.id && !cloudIds.has(x.id));
        saveInvoicesList([...rows, ...pendingLocal]);
      }
      const badge = document.getElementById('inv-tab-cnt');
      if (badge) badge.textContent = rows.length;
      if (typeof currentAdmSec !== 'undefined' && currentAdmSec === 'inv' && invState.activeTab === 'history') {
        const histSlot = document.getElementById('inv-history-slot');
        if (histSlot) histSlot.innerHTML = renderInvoiceHistoryBodyHTML();
      }
    },
    err => {
      console.error('Invoices listener error:', err);
      invoicesCloudReady = false;
      invoicesLoadError = err?.code === 'permission-denied'
        ? 'تم رفض الوصول إلى سجل الفواتير (permission-denied): حدّث قواعد Firestore Rules بإضافة قسم match /invoices/{invoiceId} ثم اضغط Publish.'
        : `تعذر تحميل الفواتير من Firestore (${err?.code || 'unknown'}).`;
      if (typeof currentAdmSec !== 'undefined' && currentAdmSec === 'inv' && invState.activeTab === 'history') {
        const histSlot = document.getElementById('inv-history-slot');
        if (histSlot) histSlot.innerHTML = renderInvoiceHistoryBodyHTML();
      }
    }
  );
}

function stopInvoicesListener() {
  if (unsubscribeInvoices) { unsubscribeInvoices(); unsubscribeInvoices = null; }
  liveInvoices = [];
  invoicesCloudReady = false;
  invoicesLoadError = '';
}

async function migrateLocalInvoicesToCloud() {
  const fb = window.TWFirebase;
  const pending = getLocalOnlyInvoices();
  if (!fb || !fb.isConfigured() || !pending.length) {
    toast('لا توجد فواتير محلية بحاجة للنقل');
    return;
  }
  try {
    for (const inv of pending) {
      await fb.saveInvoice(inv.id, inv);
    }
    toast(`تم نقل ${pending.length} فاتورة إلى Firestore بنجاح`);
  } catch (err) {
    console.error('Invoice migration error:', err);
    toast(err?.code === 'permission-denied'
      ? 'تعذر النقل: تأكد من نشر قواعد Firestore Rules الجديدة'
      : 'تعذر نقل الفواتير حالياً');
  }
}

function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function generateDocNumber(docType = 'DEVIS') {
  const prefix = docType === 'FACTURE' ? 'FAC' : 'DEV';
  const year = new Date().getFullYear();
  const key = `${prefix}-${year}-`;
  const combined = [...liveInvoices, ...loadSavedInvoices()];
  const maxNum = combined.reduce((acc, inv) => {
    const num = String(inv?.docNumber || '');
    if (!num.startsWith(key)) return acc;
    const n = parseInt(num.slice(key.length), 10);
    return Number.isFinite(n) && n > acc ? n : acc;
  }, 0);
  return `${key}${String(maxNum + 1).padStart(3, '0')}`;
}

function fmtDA(n) {
  const val = Math.round(Number(n) || 0);
  return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' DA';
}

function fmtQtyUnit(qty, unit) {
  const q = Number(qty) || 0;
  const labels = {
    m2: 'm²',
    facade: q > 1 ? 'façades' : 'façade',
    coupe: q > 1 ? 'coupes' : 'coupe',
    image: q > 1 ? 'images' : 'image',
    semaine: q > 1 ? 'semaines' : 'semaine',
    mois: 'mois',
    forfait: 'forfait'
  };
  return labels[unit] || unit || 'unité';
}

function tierRate(item, tier, mode) {
  const r = tier === 'B2B' ? item.b2b : item.b2c;
  if (mode === 'min') return r.min;
  if (mode === 'max') return r.max;
  return Math.round((r.min + r.max) / 2);
}

function blankInvoiceState() {
  return {
    activeTab: 'build',
    editingId: null,
    docType: 'DEVIS',
    docNumber: generateDocNumber('DEVIS'),
    issueDate: todayISO(0),
    validUntil: todayISO(15),
    tier: 'B2C',
    priceMode: 'mid',
    defaultArea: 100,
    client: {
      name: '',
      phone: '',
      email: '',
      location: '',
      projectType: '',
      requestCode: '',
      requestDocId: '',
      requestedServices: []
    },
    items: [],
    discountType: 'percent',
    discountValue: 0,
    taxEnabled: false,
    taxRate: 19,
    depositEnabled: true,
    depositPercent: 50,
    paymentMethod: 'BaridiMob / CCP / Virement / Espèces',
    notes: 'Les délais démarrent après réception de l’acompte et de l’ensemble des documents nécessaires. Toute modification majeure hors cahier des charges initial fera l’objet d’un avenant.',
    catalogFilterCat: 'all',
    catalogSearch: '',
    customLabel: '',
    customUnit: 'forfait',
    customQty: 1,
    customPrice: 5000
  };
}

let invState = blankInvoiceState();

function calcLine(line) {
  const qty = Math.max(0, Number(line.qty) || 0);
  const pu = Math.max(0, Number(line.unitPrice) || 0);
  const raw = qty * pu;
  const minT = Number(line.minTotal) || 0;
  const minApplied = minT > 0 && qty > 0 && raw < minT;
  return { qty, pu, raw, total: minApplied ? minT : raw, minApplied };
}

function calcInvoiceTotals(st = invState) {
  const subtotal = st.items.reduce((sum, it) => sum + calcLine(it).total, 0);
  const dVal = Math.max(0, Number(st.discountValue) || 0);
  const discountAmount = st.discountType === 'percent'
    ? Math.round(subtotal * Math.min(100, dVal) / 100)
    : Math.round(Math.min(subtotal, dVal));
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const taxRate = st.taxEnabled ? Math.max(0, Number(st.taxRate) || 0) : 0;
  const taxAmount = Math.round(afterDiscount * taxRate / 100);
  const grandTotal = Math.round(afterDiscount + taxAmount);
  const depPct = st.depositEnabled ? Math.max(0, Math.min(100, Number(st.depositPercent) || 0)) : 0;
  const depositAmount = st.depositEnabled ? Math.round(grandTotal * depPct / 100) : 0;
  const remainingAmount = Math.max(0, grandTotal - depositAmount);
  return { subtotal, discountAmount, afterDiscount, taxRate, taxAmount, grandTotal, depPct, depositAmount, remainingAmount };
}

function makeLineFromCatalog(item, tier = invState.tier, mode = invState.priceMode, qtyOverride = null) {
  const range = tier === 'B2B' ? item.b2b : item.b2c;
  const qty = qtyOverride !== null ? qtyOverride : (item.unit === 'm2' ? (Number(invState.defaultArea) || 100) : 1);
  return {
    uid: 'ln_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    serviceId: item.id,
    isCustom: false,
    label: item.name,
    unit: item.unit,
    qty,
    unitPrice: tierRate(item, tier, mode),
    min: range.min,
    max: range.max,
    minTotal: range.minTotal || 0,
    includes: Array.isArray(item.includes) ? [...item.includes] : []
  };
}

function detectB2BFromRole(roleStr) {
  const s = String(roleStr || '').toLowerCase();
  return ['مكتب دراسات', 'مهندس معماري', 'مقاول', 'شركة', 'architecte', 'entreprise', 'bureau'].some(k => s.includes(k));
}

function mapRequestServicesToCatalogIds(req) {
  const ids = [];
  const pType = String(req.projectType || '').toLowerCase();
  const isCommercialBuilding = ['immeuble', 'résidence', 'residence', 'local', 'bureau', 'restaurant', 'café', 'cafe', 'immobilier'].some(k => pType.includes(k));
  const push = (id) => { if (!ids.includes(id)) ids.push(id); };

  (req.services || []).forEach(s => {
    const low = String(s || '').toLowerCase();
    if (low.includes('pack complet')) push('pk_complet');
    else if (low.includes('étude architecturale') || low.includes('etude architecturale')) push('cs_analyse');
    else if (low.includes('conception architecturale')) push(isCommercialBuilding ? 'con_batiment' : 'con_maison');
    else if (low.includes('plans 2d')) push('plan_arch2d');
    else if (low.includes('exécution') || low.includes('execution')) { push('plan_arch2d'); push('plan_amenag'); }
    else if (low.includes('design intérieur') || low.includes('design interieur')) push('des_int');
    else if (low.includes('façades') || low.includes('facades') || low.includes('extérieur')) { push('des_ext'); push('des_fac3d'); }
    else if (low.includes('landscape')) push('des_jardin');
    else if (low.includes('rénovation') || low.includes('renovation')) push('con_renov');
    else if (low.includes('modélisation 3d') || low.includes('modelisation 3d')) { push('td_model'); push('td_rendu'); }
    else if (low.includes('conseil architectural')) push('cs_consult');
    else if (low.includes('accompagnement')) push('cs_acc_mois');
  });
  return ids;
}

function openInvoiceFromRequest(docId) {
  const req = (typeof liveRequests !== 'undefined' ? liveRequests : []).find(x => x.docId === docId);
  if (!req) { toast('تعذر العثور على بيانات الطلب'); return; }

  const isB2B = detectB2BFromRole(req.clientRole);
  invState = blankInvoiceState();
  invState.tier = isB2B ? 'B2B' : 'B2C';
  invState.client = {
    name: req.fullName || '',
    phone: req.phone || '',
    email: req.email || '',
    location: req.location || '',
    projectType: req.projectType || '',
    requestCode: req.requestCode || req.docId || '',
    requestDocId: req.docId || '',
    requestedServices: Array.isArray(req.services) ? [...req.services] : []
  };

  mapRequestServicesToCatalogIds(req).forEach(cid => {
    const found = findPricingItem(cid);
    if (found) invState.items.push(makeLineFromCatalog(found.item, invState.tier, invState.priceMode));
  });

  if (typeof currentAdmSec !== 'undefined') currentAdmSec = 'inv';
  if (typeof buildNav === 'function') buildNav('inv');
  if (typeof goSec === 'function') goSec('inv');
  toast(`تم تجهيز فاتورة ${invState.tier} لطلب ${req.fullName}`);
}

function setInvTab(tab) {
  invState.activeTab = tab;
  if (typeof goSec === 'function') goSec('inv');
}

function setInvDocType(type) {
  invState.docType = type;
  if (!invState.editingId) invState.docNumber = generateDocNumber(type);
  goSec('inv');
}

function setInvTier(tier) {
  invState.tier = tier;
  invState.items.forEach(line => {
    if (line.isCustom || !line.serviceId) return;
    const found = findPricingItem(line.serviceId);
    if (!found) return;
    const r = tier === 'B2B' ? found.item.b2b : found.item.b2c;
    line.min = r.min;
    line.max = r.max;
    line.minTotal = r.minTotal || 0;
    line.unitPrice = tierRate(found.item, tier, invState.priceMode);
  });
  goSec('inv');
  toast(`تم التحويل إلى أسعار ${tier === 'B2B' ? 'المحترفين (B2B)' : 'الأفراد (B2C)'}`);
}

function setInvPriceMode(mode) {
  invState.priceMode = mode;
  invState.items.forEach(line => {
    if (line.isCustom || !line.serviceId) return;
    const found = findPricingItem(line.serviceId);
    if (found) line.unitPrice = tierRate(found.item, invState.tier, mode);
  });
  goSec('inv');
}

function applyDefaultAreaToAll() {
  const area = Math.max(1, Number(invState.defaultArea) || 1);
  let count = 0;
  invState.items.forEach(line => {
    if (line.unit === 'm2') { line.qty = area; count++; }
  });
  goSec('inv');
  toast(count ? `تم تطبيق المساحة ${area} m² على ${count} بنود` : 'لا توجد بنود مقاسة بـ m² حالياً');
}

function toggleCatalogItem(serviceId) {
  const idx = invState.items.findIndex(x => x.serviceId === serviceId);
  if (idx > -1) {
    invState.items.splice(idx, 1);
  } else {
    const found = findPricingItem(serviceId);
    if (!found) return;
    invState.items.push(makeLineFromCatalog(found.item, invState.tier, invState.priceMode));
  }
  goSec('inv');
}

function addCustomLine() {
  const label = (document.getElementById('inv-c-label')?.value || invState.customLabel || '').trim();
  const unit = document.getElementById('inv-c-unit')?.value || invState.customUnit || 'forfait';
  const qty = Math.max(0.1, Number(document.getElementById('inv-c-qty')?.value) || 1);
  const pu = Math.max(0, Number(document.getElementById('inv-c-price')?.value) || 0);
  if (!label) { toast('اكتب اسم البند المخصص أولاً'); return; }
  invState.items.push({
    uid: 'cu_' + Date.now().toString(36),
    serviceId: null,
    isCustom: true,
    label,
    unit,
    qty,
    unitPrice: pu,
    min: 0,
    max: 0,
    minTotal: 0,
    includes: []
  });
  invState.customLabel = '';
  goSec('inv');
  toast('تمت إضافة البند المخصص');
}

function removeInvLine(uid) {
  invState.items = invState.items.filter(x => x.uid !== uid);
  goSec('inv');
}

function updateInvLineField(uid, field, val) {
  const line = invState.items.find(x => x.uid === uid);
  if (!line) return;
  line[field] = Math.max(0, Number(val) || 0);
  const calc = calcLine(line);
  const totEl = document.getElementById(`inv-lt-${uid}`);
  if (totEl) totEl.textContent = fmtDA(calc.total);
  const minEl = document.getElementById(`inv-lm-${uid}`);
  if (minEl) {
    if (calc.minApplied) {
      minEl.style.display = 'inline-block';
      minEl.textContent = `تم تطبيق الحد الأدنى (${fmtDA(line.minTotal)})`;
    } else {
      minEl.style.display = 'none';
    }
  }
  updateInvTotalsDOM();
}

function updateInvTotalsDOM() {
  const t = calcInvoiceTotals();
  const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  setTxt('inv-tot-sub', fmtDA(t.subtotal));
  setTxt('inv-tot-disc', t.discountAmount ? `- ${fmtDA(t.discountAmount)}` : '0 DA');
  setTxt('inv-tot-tax', fmtDA(t.taxAmount));
  setTxt('inv-tot-grand', fmtDA(t.grandTotal));
  setTxt('inv-tot-dep', fmtDA(t.depositAmount));
  setTxt('inv-tot-rem', fmtDA(t.remainingAmount));
  setTxt('inv-tot-dep-lbl', `التسبيق عند البدء (${t.depPct}%)`);
}

function invFieldSet(path, val) {
  if (path.startsWith('client.')) {
    invState.client[path.slice(7)] = val;
  } else {
    invState[path] = val;
  }
  updateInvTotalsDOM();
}

function loadReqFromDropdown(docId) {
  if (!docId) return;
  openInvoiceFromRequest(docId);
}

function setCatalogFilter(catId) {
  invState.catalogFilterCat = catId;
  const area = document.getElementById('inv-catalog-wrap');
  if (area) area.innerHTML = renderCatalogGroupsHTML();
  document.querySelectorAll('.inv-cat-chip').forEach(b => b.classList.toggle('on', b.dataset.cat === catId));
}

function setCatalogSearch(val) {
  invState.catalogSearch = val;
  const area = document.getElementById('inv-catalog-wrap');
  if (area) area.innerHTML = renderCatalogGroupsHTML();
}

function renderCatalogGroupsHTML() {
  const q = invState.catalogSearch.trim().toLowerCase();
  const groups = PRICING_CATALOG
    .filter(g => invState.catalogFilterCat === 'all' || g.id === invState.catalogFilterCat)
    .map(g => ({
      ...g,
      filtered: g.items.filter(it => !q || it.name.toLowerCase().includes(q) || g.title.toLowerCase().includes(q) || (it.includes || []).join(' ').toLowerCase().includes(q))
    }))
    .filter(g => g.filtered.length);

  if (!groups.length) {
    return `<div style="text-align:center;padding:1.5rem;color:#7C7368;font-size:.86rem">لا توجد خدمة مطابقة للبحث.</div>`;
  }

  return groups.map(g => `
    <div class="inv-cat-group">
      <div class="inv-cat-title"><span>${g.badge} ${esc(g.title)}</span><small>${esc(g.ar)}</small></div>
      <div class="inv-srv-grid">
        ${g.filtered.map(it => {
          const sel = invState.items.some(x => x.serviceId === it.id);
          const r = invState.tier === 'B2B' ? it.b2b : it.b2c;
          const unitLbl = (PRICING_UNITS[it.unit] || {}).label || 'DA';
          return `
            <button type="button" class="inv-srv-tile ${sel ? 'sel' : ''}" onclick="toggleCatalogItem('${it.id}')">
              <div class="inv-srv-tile-top">
                <span class="inv-srv-name">${esc(it.name)}</span>
                <span class="inv-srv-check">${sel ? '✓' : '+'}</span>
              </div>
              <span class="inv-srv-price">${r.min.toLocaleString('fr-FR')} — ${r.max.toLocaleString('fr-FR')} ${esc(unitLbl)}</span>
              ${r.minTotal ? `<span class="inv-srv-min">الحد الأدنى: ${fmtDA(r.minTotal)}</span>` : ''}
              ${it.includes ? `<span class="inv-pack-inc">${esc(it.includes.join(' • '))}</span>` : ''}
            </button>`;
        }).join('')}
      </div>
    </div>`).join('');
}

function buildInvoiceTextSummary() {
  const t = calcInvoiceTotals();
  const c = invState.client;
  const docLabel = invState.docType === 'FACTURE' ? 'FACTURE' : 'DEVIS';
  const lines = [
    `*${docLabel} N° ${invState.docNumber}* — THE W Architecture & Design`,
    `Catégorie tarifaire : ${invState.tier === 'B2B' ? 'B2B / Professionnels' : 'B2C / Particuliers'}`,
    `Date : ${invState.issueDate}${invState.validUntil ? ` | Valable jusqu'au : ${invState.validUntil}` : ''}`,
    ``,
    `*Client :* ${c.name || '—'}`,
    c.phone ? `Tél / WhatsApp : ${c.phone}` : '',
    c.location ? `Projet : ${c.projectType ? c.projectType + ' — ' : ''}${c.location}` : '',
    c.requestCode ? `Réf. demande : ${c.requestCode}` : '',
    ``,
    `*Prestations sélectionnées :*`,
    ...invState.items.map((ln, idx) => {
      const k = calcLine(ln);
      const minStr = k.minApplied ? ` [min appliqué: ${fmtDA(ln.minTotal)}]` : '';
      return `${idx + 1}. ${ln.label} (${k.qty} ${fmtQtyUnit(k.qty, ln.unit)} × ${fmtDA(k.pu)}) = *${fmtDA(k.total)}*${minStr}`;
    }),
    ``,
    `Sous-total HT : ${fmtDA(t.subtotal)}`,
    t.discountAmount ? `Remise${invState.discountType === 'percent' ? ` (${invState.discountValue}%)` : ''} : - ${fmtDA(t.discountAmount)}` : '',
    invState.taxEnabled ? `TVA (${t.taxRate}%) : ${fmtDA(t.taxAmount)}` : '',
    `*TOTAL À PAYER : ${fmtDA(t.grandTotal)}*`,
    invState.depositEnabled ? `Acompte (${t.depPct}%) : ${fmtDA(t.depositAmount)} | Reste : ${fmtDA(t.remainingAmount)}` : '',
    invState.paymentMethod ? `Paiement : ${invState.paymentMethod}` : '',
    ``,
    `*${INVOICE_SIGNATURE.name}*`,
    `${INVOICE_SIGNATURE.role}`,
    `${INVOICE_SIGNATURE.brand}`
  ].filter(Boolean);
  return lines.join('\n');
}

function sendInvoiceWhatsApp() {
  if (!invState.items.length) { toast('اختر خدمة واحدة على الأقل أولاً'); return; }
  const txt = buildInvoiceTextSummary();
  const digits = invState.client.phone ? formatClientWA(invState.client.phone) : '';
  const url = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(txt)}`
    : getWAUrl(txt);
  window.open(url, '_blank', 'noopener,noreferrer');
}

async function saveCurrentInvoice() {
  if (!invState.items.length) { toast('اختر خدمة واحدة على الأقل قبل الحفظ'); return; }
  const totals = calcInvoiceTotals();
  const record = {
    id: invState.editingId || ('inv_' + Date.now().toString(36)),
    savedAt: new Date().toISOString(),
    docType: invState.docType,
    docNumber: invState.docNumber,
    issueDate: invState.issueDate,
    validUntil: invState.validUntil,
    tier: invState.tier,
    priceMode: invState.priceMode,
    defaultArea: invState.defaultArea,
    client: { ...invState.client },
    items: invState.items.map(x => ({ ...x })),
    discountType: invState.discountType,
    discountValue: invState.discountValue,
    taxEnabled: invState.taxEnabled,
    taxRate: invState.taxRate,
    depositEnabled: invState.depositEnabled,
    depositPercent: invState.depositPercent,
    paymentMethod: invState.paymentMethod,
    notes: invState.notes,
    grandTotal: totals.grandTotal
  };

  // حفظ محلي فوري كنسخة احتياطية
  const localList = loadSavedInvoices();
  const idx = localList.findIndex(x => x.id === record.id);
  if (idx > -1) localList[idx] = record;
  else localList.unshift(record);
  saveInvoicesList(localList);
  invState.editingId = record.id;

  const fb = window.TWFirebase;
  if (fb?.isConfigured() && typeof authed !== 'undefined' && authed && (typeof localPreviewMode === 'undefined' || !localPreviewMode)) {
    try {
      await fb.saveInvoice(record.id, record);
      toast(`تم حفظ ${record.docNumber} في Firestore ومزامنتها بين أجهزتك`);
    } catch (err) {
      console.error('Save invoice Firestore error:', err);
      toast(err?.code === 'permission-denied'
        ? `حُفظت ${record.docNumber} محلياً فقط — حدّث Firestore Rules لقسم invoices`
        : `حُفظت ${record.docNumber} محلياً — تعذرت المزامنة مع Firestore`);
    }
  } else {
    toast(`تم حفظ ${record.docNumber} في السجل المحلي`);
  }
  goSec('inv');
}

function loadSavedInvoice(id) {
  const pool = [...liveInvoices, ...loadSavedInvoices()];
  const rec = pool.find(x => x.id === id);
  if (!rec) return;
  invState = {
    ...blankInvoiceState(),
    ...rec,
    editingId: rec.id,
    activeTab: 'build',
    client: { ...blankInvoiceState().client, ...(rec.client || {}) },
    items: Array.isArray(rec.items) ? rec.items.map(x => ({ ...x })) : []
  };
  goSec('inv');
  toast(`تم فتح ${rec.docNumber}`);
}

async function deleteSavedInvoice(id) {
  if (!confirm('حذف هذه الفاتورة نهائياً من السجل؟')) return;
  const fb = window.TWFirebase;
  if (fb?.isConfigured() && typeof authed !== 'undefined' && authed && (typeof localPreviewMode === 'undefined' || !localPreviewMode)) {
    try {
      await fb.deleteInvoice(id);
    } catch (err) {
      console.error('Delete invoice error:', err);
      toast(err?.code === 'permission-denied'
        ? 'تعذر الحذف من Firestore — تحقق من Rules لقسم invoices'
        : 'تعذر حذف الفاتورة من Firestore');
      return;
    }
  }
  saveInvoicesList(loadSavedInvoices().filter(x => x.id !== id));
  liveInvoices = liveInvoices.filter(x => x.id !== id);
  goSec('inv');
  toast('تم حذف الفاتورة');
}

function startNewInvoice() {
  invState = blankInvoiceState();
  goSec('inv');
}

function printInvoiceA4() {
  if (!invState.items.length) { toast('اختر خدمة واحدة على الأقل للطباعة'); return; }
  if (invState.activeTab !== 'preview') {
    invState.activeTab = 'preview';
    goSec('inv');
  }
  setTimeout(() => window.print(), 180);
}

function renderInvoiceBuildHTML() {
  const reqs = typeof liveRequests !== 'undefined' ? liveRequests : [];
  const totals = calcInvoiceTotals();

  return `
    ${invState.client.requestCode ? `
      <div class="inv-req-ref-banner inv-no-print">
        <div>
          <strong>مرتبط بالطلب رقم ${esc(invState.client.requestCode)} — ${esc(invState.client.name)}</strong>
          ${invState.client.requestedServices?.length
            ? `<div class="inv-req-ref-tags">${invState.client.requestedServices.map(s => `<span>${esc(s)}</span>`).join('')}</div>`
            : ''}
        </div>
        <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" onclick="startNewInvoice()">فاتورة فارغة جديدة</button>
      </div>` : ''}

    <div class="inv-controls-bar">
      <div class="inv-ctrl-box">
        <label class="top">نوع العميل وشبكة الأسعار</label>
        <div class="inv-seg">
          <button type="button" class="${invState.tier === 'B2C' ? 'on' : ''}" onclick="setInvTier('B2C')">B2C • أفراد</button>
          <button type="button" class="tier-b2b ${invState.tier === 'B2B' ? 'on' : ''}" onclick="setInvTier('B2B')">B2B • محترفون</button>
        </div>
      </div>
      <div class="inv-ctrl-box">
        <label class="top">مستوى التسعير الافتراضي</label>
        <div class="inv-seg">
          <button type="button" class="${invState.priceMode === 'min' ? 'on' : ''}" onclick="setInvPriceMode('min')">أدنى (Min)</button>
          <button type="button" class="${invState.priceMode === 'mid' ? 'on' : ''}" onclick="setInvPriceMode('mid')">متوسط</button>
          <button type="button" class="${invState.priceMode === 'max' ? 'on' : ''}" onclick="setInvPriceMode('max')">أقصى (Max)</button>
        </div>
      </div>
      <div class="inv-ctrl-box">
        <label class="top">المساحة الافتراضية للمشروع (m²)</label>
        <div class="inv-area-row">
          <input type="number" min="1" value="${esc(invState.defaultArea)}" oninput="invState.defaultArea=Math.max(1,Number(this.value)||1)">
          <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" style="flex:1" onclick="applyDefaultAreaToAll()">تطبيق على كل m²</button>
        </div>
      </div>
    </div>

    <div class="adm-card">
      <div class="adm-card-head">
        <h3>بيانات العميل والوثيقة</h3>
        ${reqs.length ? `
          <select style="padding:.45rem .8rem;border:1.5px solid #DED5C8;border-radius:9px;font-size:.8rem;background:#FCFAF7;max-width:260px" onchange="loadReqFromDropdown(this.value)">
            <option value="">استيراد من طلب وارد...</option>
            ${reqs.map(r => `<option value="${esc(r.docId)}">${esc(r.fullName)} — ${esc(r.requestCode || r.docId)}</option>`).join('')}
          </select>` : ''}
      </div>
      <div class="adm-grid-4">
        <div class="adm-field">
          <label>نوع الوثيقة</label>
          <div class="inv-seg">
            <button type="button" class="${invState.docType === 'DEVIS' ? 'on' : ''}" onclick="setInvDocType('DEVIS')">Devis</button>
            <button type="button" class="${invState.docType === 'FACTURE' ? 'on' : ''}" onclick="setInvDocType('FACTURE')">Facture</button>
          </div>
        </div>
        <div class="adm-field"><label>رقم الوثيقة</label><input dir="ltr" value="${esc(invState.docNumber)}" oninput="invFieldSet('docNumber', this.value)"></div>
        <div class="adm-field"><label>تاريخ الإصدار</label><input type="date" dir="ltr" value="${esc(invState.issueDate)}" oninput="invFieldSet('issueDate', this.value)"></div>
        <div class="adm-field"><label>${invState.docType === 'FACTURE' ? 'تاريخ الاستحقاق' : 'صالحة إلى غاية'}</label><input type="date" dir="ltr" value="${esc(invState.validUntil)}" oninput="invFieldSet('validUntil', this.value)"></div>
      </div>
      <div class="adm-grid-3">
        <div class="adm-field"><label>اسم العميل الكامل</label><input placeholder="مثال: أحمد بن علي" value="${esc(invState.client.name)}" oninput="invFieldSet('client.name', this.value)"></div>
        <div class="adm-field"><label>الهاتف / WhatsApp</label><input dir="ltr" placeholder="+213 ..." value="${esc(invState.client.phone)}" oninput="invFieldSet('client.phone', this.value)"></div>
        <div class="adm-field"><label>البريد الإلكتروني (اختياري)</label><input dir="ltr" type="email" placeholder="client@email.com" value="${esc(invState.client.email)}" oninput="invFieldSet('client.email', this.value)"></div>
        <div class="adm-field"><label>نوع المشروع</label><input dir="ltr" placeholder="Villa / Appartement / Local..." value="${esc(invState.client.projectType)}" oninput="invFieldSet('client.projectType', this.value)"></div>
        <div class="adm-field"><label>موقع المشروع</label><input placeholder="الولاية / البلدية" value="${esc(invState.client.location)}" oninput="invFieldSet('client.location', this.value)"></div>
        <div class="adm-field"><label>مرجع الطلب (إن وُجد)</label><input dir="ltr" placeholder="TW-..." value="${esc(invState.client.requestCode)}" oninput="invFieldSet('client.requestCode', this.value)"></div>
      </div>
    </div>

    <div class="adm-card">
      <div class="adm-card-head">
        <h3>اختر الخدمات والباقات (${esc(invState.tier)})</h3>
        <input style="padding:.48rem .85rem;border:1.5px solid #DED5C8;border-radius:10px;background:#FCFAF7;font-size:.82rem;min-width:220px" placeholder="ابحث عن خدمة أو باقة..." value="${esc(invState.catalogSearch)}" oninput="setCatalogSearch(this.value)">
      </div>
      <div class="inv-cat-filters">
        <button type="button" class="inv-cat-chip ${invState.catalogFilterCat === 'all' ? 'on' : ''}" data-cat="all" onclick="setCatalogFilter('all')">الكل</button>
        ${PRICING_CATALOG.map(c => `<button type="button" class="inv-cat-chip ${invState.catalogFilterCat === c.id ? 'on' : ''}" data-cat="${c.id}" onclick="setCatalogFilter('${c.id}')">${c.badge} ${esc(c.ar)}</button>`).join('')}
      </div>
      <div id="inv-catalog-wrap">${renderCatalogGroupsHTML()}</div>
    </div>

    <div class="adm-card">
      <div class="adm-card-head">
        <h3>بنود الفاتورة المختارة (${invState.items.length})</h3>
        <p>يمكنك تعديل الكمية والسعر الفردي لكل خدمة بحرية تامة</p>
      </div>
      ${invState.items.length ? `
        <div class="inv-lines-wrap">
          <table class="inv-lines-table">
            <thead>
              <tr>
                <th>الخدمة / الباقة</th>
                <th>الكمية / المساحة</th>
                <th>سعر الوحدة (DA)</th>
                <th>المجموع</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${invState.items.map(ln => {
                const k = calcLine(ln);
                const rangeStr = !ln.isCustom && ln.max ? `${ln.min.toLocaleString('fr-FR')} — ${ln.max.toLocaleString('fr-FR')} ${(PRICING_UNITS[ln.unit] || {}).label || 'DA'}` : (PRICING_UNITS[ln.unit] || {}).label || 'بند مخصص';
                return `
                  <tr>
                    <td>
                      <span class="inv-line-name">${esc(ln.label)}</span>
                      <span class="inv-line-range">${esc(rangeStr)}</span>
                      <span class="inv-line-min-badge" id="inv-lm-${ln.uid}" style="display:${k.minApplied ? 'inline-block' : 'none'}">تم تطبيق الحد الأدنى (${fmtDA(ln.minTotal)})</span>
                    </td>
                    <td>
                      <div style="display:flex;align-items:center;gap:.35rem">
                        <input type="number" step="any" min="0" value="${esc(ln.qty)}" oninput="updateInvLineField('${ln.uid}', 'qty', this.value)">
                        <span style="font-size:.76rem;color:#7C7368;white-space:nowrap" dir="ltr">${esc(fmtQtyUnit(ln.qty, ln.unit))}</span>
                      </div>
                    </td>
                    <td><input type="number" step="50" min="0" class="price-in" value="${esc(ln.unitPrice)}" oninput="updateInvLineField('${ln.uid}', 'unitPrice', this.value)"></td>
                    <td class="inv-line-total" id="inv-lt-${ln.uid}">${fmtDA(k.total)}</td>
                    <td><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" onclick="removeInvLine('${ln.uid}')" title="إزالة">×</button></td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>`
        : `<div style="text-align:center;padding:1.8rem;color:#7C7368;font-size:.88rem;background:#FAF6F0;border-radius:10px">لم تختر أي خدمة بعد — اضغط على الخدمات من الشبكة أعلاه أو أضف بنداً مخصصاً أدناه.</div>`}

      <div class="inv-custom-row">
        <div class="adm-field" style="margin:0"><label>إضافة بند مخصص</label><input id="inv-c-label" placeholder="مثال: Modifications supplémentaires" value="${esc(invState.customLabel)}" oninput="invState.customLabel=this.value"></div>
        <div class="adm-field" style="margin:0"><label>الوحدة</label>
          <select id="inv-c-unit" onchange="invState.customUnit=this.value">
            ${Object.entries(PRICING_UNITS).map(([k, u]) => `<option value="${k}" ${invState.customUnit === k ? 'selected' : ''}>${u.short}</option>`).join('')}
          </select>
        </div>
        <div class="adm-field" style="margin:0"><label>الكمية</label><input id="inv-c-qty" type="number" min="0.1" step="any" value="${esc(invState.customQty)}"></div>
        <div class="adm-field" style="margin:0"><label>السعر (DA)</label><input id="inv-c-price" type="number" min="0" step="100" value="${esc(invState.customPrice)}"></div>
        <button type="button" class="adm-btn adm-btn-gold" onclick="addCustomLine()">+ إضافة</button>
      </div>
    </div>

    <div class="inv-summary-layout">
      <div class="adm-card" style="margin-bottom:0">
        <div class="adm-card-head"><h3>الخصم، التسبيق وشروط الدفع</h3></div>
        <div class="adm-grid-2">
          <div class="adm-field">
            <label>الخصم / التخفيض (Remise)</label>
            <div style="display:flex;gap:.45rem">
              <select style="width:92px" onchange="invState.discountType=this.value;updateInvTotalsDOM()">
                <option value="percent" ${invState.discountType === 'percent' ? 'selected' : ''}>%</option>
                <option value="fixed" ${invState.discountType === 'fixed' ? 'selected' : ''}>DA</option>
              </select>
              <input type="number" min="0" value="${esc(invState.discountValue)}" oninput="invState.discountValue=Number(this.value)||0;updateInvTotalsDOM()">
            </div>
          </div>
          <div class="adm-field">
            <label style="display:flex;align-items:center;gap:.45rem;cursor:pointer">
              <input type="checkbox" ${invState.depositEnabled ? 'checked' : ''} onchange="invState.depositEnabled=this.checked;goSec('inv')"> تفعيل التسبيق (Acompte %)
            </label>
            <input type="number" min="0" max="100" ${invState.depositEnabled ? '' : 'disabled'} value="${esc(invState.depositPercent)}" oninput="invState.depositPercent=Number(this.value)||0;updateInvTotalsDOM()">
          </div>
        </div>
        <div class="adm-grid-2">
          <div class="adm-field">
            <label style="display:flex;align-items:center;gap:.45rem;cursor:pointer">
              <input type="checkbox" ${invState.taxEnabled ? 'checked' : ''} onchange="invState.taxEnabled=this.checked;goSec('inv')"> تفعيل الضريبة (TVA %)
            </label>
            <input type="number" min="0" max="100" ${invState.taxEnabled ? '' : 'disabled'} value="${esc(invState.taxRate)}" oninput="invState.taxRate=Number(this.value)||0;updateInvTotalsDOM()">
          </div>
          <div class="adm-field">
            <label>طريقة الدفع</label>
            <input value="${esc(invState.paymentMethod)}" oninput="invFieldSet('paymentMethod', this.value)">
          </div>
        </div>
        <div class="adm-field">
          <label>ملاحظات وشروط إضافية تظهر أسفل الفاتورة</label>
          <textarea rows="2" dir="ltr" oninput="invFieldSet('notes', this.value)">${esc(invState.notes)}</textarea>
        </div>
      </div>

      <div class="inv-totals-card">
        <div style="font-size:.78rem;color:#C8B99F;margin-bottom:.75rem;font-weight:700">ملخص الحساب المباشر (${esc(invState.tier)})</div>
        <div class="inv-tot-row"><span>المجموع الفرعي</span><strong id="inv-tot-sub">${fmtDA(totals.subtotal)}</strong></div>
        <div class="inv-tot-row"><span>التخفيض (Remise)</span><strong id="inv-tot-disc">${totals.discountAmount ? `- ${fmtDA(totals.discountAmount)}` : '0 DA'}</strong></div>
        ${invState.taxEnabled ? `<div class="inv-tot-row"><span>TVA (${totals.taxRate}%)</span><strong id="inv-tot-tax">${fmtDA(totals.taxAmount)}</strong></div>` : ''}
        <div class="inv-tot-row grand"><span>المجموع الكلي</span><strong id="inv-tot-grand">${fmtDA(totals.grandTotal)}</strong></div>
        ${invState.depositEnabled ? `
          <div class="inv-tot-row deposit"><span id="inv-tot-dep-lbl">التسبيق عند البدء (${totals.depPct}%)</span><strong id="inv-tot-dep">${fmtDA(totals.depositAmount)}</strong></div>
          <div class="inv-tot-row"><span>المتبقي عند التسليم</span><strong id="inv-tot-rem">${fmtDA(totals.remainingAmount)}</strong></div>` : ''}

        <div class="inv-action-stack">
          <button type="button" class="adm-btn adm-btn-gold span-2" onclick="setInvTab('preview')">معاينة الفاتورة الجاهزة للطباعة (A4)</button>
          <button type="button" class="adm-btn adm-btn-wa" onclick="sendInvoiceWhatsApp()">إرسال عبر WhatsApp</button>
          <button type="button" class="adm-btn adm-btn-soft" onclick="saveCurrentInvoice()">حفظ في السحابة</button>
          <button type="button" class="adm-btn adm-btn-soft span-2" onclick="copyText(buildInvoiceTextSummary(), 'تم نسخ ملخص الفاتورة')">نسخ نص الفاتورة</button>
        </div>
      </div>
    </div>`;
}

function renderInvoicePreviewHTML() {
  const t = calcInvoiceTotals();
  const c = invState.client;
  const logo = safeUrl(D.logoUrl) || defaults().logoUrl;
  const contact = D.contact || {};
  const docTitle = invState.docType === 'FACTURE' ? 'FACTURE' : 'DEVIS';

  return `
    <div class="inv-preview-toolbar inv-no-print">
      <div style="display:flex;gap:.5rem;flex-wrap:wrap">
        <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" onclick="setInvTab('build')">→ العودة للتعديل</button>
        <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" onclick="saveCurrentInvoice()">حفظ في السحابة</button>
      </div>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap">
        <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" onclick="copyText(buildInvoiceTextSummary(), 'تم نسخ ملخص الفاتورة')">نسخ الملخص</button>
        <button type="button" class="adm-btn adm-btn-wa adm-btn-sm" onclick="sendInvoiceWhatsApp()">إرسال WhatsApp</button>
        <button type="button" class="adm-btn adm-btn-primary adm-btn-sm" onclick="printInvoiceA4()">طباعة / حفظ PDF</button>
      </div>
    </div>
    <div class="inv-paper-stage">
      <div class="inv-sheet" id="inv-print-sheet">
        <div>
          <div class="inv-sh-head">
            <div class="inv-sh-brand">
              <img src="${logo}" alt="THE W">
              <div>
                <h2>${esc(D.company || 'THE W ARCHITECTURE & DESIGN')}</h2>
                <p>${esc(D.slogan || 'Concevoir • Imaginer • Sublimer')}</p>
                <div class="inv-sh-contact">
                  ${contact.phone ? `Tél / WhatsApp : ${esc(contact.phone)}<br>` : ''}
                  ${contact.email ? `E-mail : ${esc(contact.email)}` : ''}
                  ${contact.instagram ? ` · Instagram : ${esc(contact.instagram)}` : ''}
                </div>
              </div>
            </div>
            <div class="inv-sh-doc">
              <div class="inv-sh-doc-type">${docTitle}</div>
              <div>
                <span class="inv-sh-doc-num">N° ${esc(invState.docNumber)}</span>
                <span class="inv-sh-tier">${esc(invState.tier)}</span>
              </div>
              <div class="inv-sh-dates">
                Date d'émission : <strong>${esc(invState.issueDate)}</strong><br>
                ${invState.validUntil ? `${invState.docType === 'FACTURE' ? 'Échéance' : "Valable jusqu'au"} : <strong>${esc(invState.validUntil)}</strong>` : ''}
              </div>
            </div>
          </div>

          <div class="inv-sh-meta">
            <div class="inv-sh-box">
              <div class="inv-sh-box-label">Client</div>
              <strong>${esc(c.name || 'Client Particulier')}</strong>
              ${c.phone ? `<div>Tél / WhatsApp : ${esc(c.phone)}</div>` : ''}
              ${c.email ? `<div>E-mail : ${esc(c.email)}</div>` : ''}
            </div>
            <div class="inv-sh-box">
              <div class="inv-sh-box-label">Projet</div>
              <strong>${esc(c.projectType || 'Prestation Architecture & Design')}</strong>
              ${c.location ? `<div>Localisation : ${esc(c.location)}</div>` : ''}
              ${c.requestCode ? `<div>Réf. demande : ${esc(c.requestCode)}</div>` : ''}
            </div>
          </div>

          <table class="inv-sh-table">
            <thead>
              <tr>
                <th style="width:46%">Prestation</th>
                <th class="ctr" style="width:12%">Qté</th>
                <th class="ctr" style="width:11%">Unité</th>
                <th class="num" style="width:15%">P.U.</th>
                <th class="num" style="width:16%">Total</th>
              </tr>
            </thead>
            <tbody>
              ${invState.items.length
                ? invState.items.map(ln => {
                    const k = calcLine(ln);
                    return `
                      <tr>
                        <td>
                          <strong>${esc(ln.label)}</strong>
                          ${ln.includes?.length ? `<div class="inv-sh-inc">${esc(ln.includes.join(' • '))}</div>` : ''}
                          ${k.minApplied ? `<div class="inv-sh-min-note">Minimum forfaitaire appliqué : ${fmtDA(ln.minTotal)}</div>` : ''}
                        </td>
                        <td class="ctr">${esc(k.qty)}</td>
                        <td class="ctr">${esc(fmtQtyUnit(k.qty, ln.unit))}</td>
                        <td class="num">${fmtDA(k.pu)}</td>
                        <td class="num"><strong>${fmtDA(k.total)}</strong></td>
                      </tr>`;
                  }).join('')
                : `<tr><td colspan="5" style="text-align:center;color:#8F7F69;padding:24px">Aucune prestation sélectionnée.</td></tr>`}
            </tbody>
          </table>

          <div class="inv-sh-bottom">
            <div class="inv-sh-notes">
              <strong>Notes & conditions</strong>
              ${esc(invState.notes || '—')}
            </div>
            <table class="inv-sh-totals">
              <tr><td>Sous-total HT</td><td>${fmtDA(t.subtotal)}</td></tr>
              ${t.discountAmount ? `<tr><td>Remise${invState.discountType === 'percent' ? ` (${invState.discountValue}%)` : ''}</td><td>- ${fmtDA(t.discountAmount)}</td></tr>` : ''}
              ${invState.taxEnabled ? `<tr><td>TVA (${t.taxRate}%)</td><td>${fmtDA(t.taxAmount)}</td></tr>` : ''}
              <tr class="grand"><td>TOTAL ${invState.taxEnabled ? 'TTC' : 'À PAYER'}</td><td>${fmtDA(t.grandTotal)}</td></tr>
              ${invState.depositEnabled ? `
                <tr class="dep"><td>Acompte (${t.depPct}%)</td><td>${fmtDA(t.depositAmount)}</td></tr>
                <tr><td>Reste à payer</td><td>${fmtDA(t.remainingAmount)}</td></tr>` : ''}
            </table>
          </div>
        </div>

        <div class="inv-sh-foot">
          <div class="inv-sh-pay-info">
            <strong>Modalités de paiement :</strong> ${esc(invState.paymentMethod || '—')}<br>
            Tarifs exprimés en Dinar Algérien (DA).${invState.taxEnabled ? '' : ' Non assujetti à la TVA.'}<br>
            Merci pour votre confiance en <strong>THE W Architecture & Design</strong>.
          </div>
          <div class="inv-sh-sign">
            <div class="inv-sh-sign-label">Signature & Cachet</div>
            <div class="inv-sh-sign-name">${esc(INVOICE_SIGNATURE.name)}</div>
            <div class="inv-sh-sign-role">${esc(INVOICE_SIGNATURE.role)}</div>
            <div class="inv-sh-sign-brand">${esc(INVOICE_SIGNATURE.brand)}</div>
          </div>
        </div>
      </div>
    </div>`;
}

function renderInvoiceHistoryBodyHTML() {
  const list = getInvoicesPool();
  const pendingLocal = getLocalOnlyInvoices();
  let banner = '';

  if (invoicesLoadError) {
    banner = `<div class="adm-notice-bar err"><span>${esc(invoicesLoadError)}</span></div>`;
  } else if (isInvoiceCloudActive() && invoicesCloudReady) {
    banner = `<div class="adm-notice-bar"><span>متزامن مباشرة مع Firebase Firestore (invoices) — فواتيرك متاحة من هاتفك وحاسوبك.</span></div>`;
    if (pendingLocal.length) {
      banner += `<div class="adm-notice-bar warn"><span>لديك <strong>${pendingLocal.length}</strong> فاتورة محفوظة محلياً في هذا المتصفح ولم تُنقل بعد إلى Firestore.</span><button type="button" class="adm-btn adm-btn-gold adm-btn-sm" onclick="migrateLocalInvoicesToCloud()">نقل الفواتير المحلية إلى Firestore</button></div>`;
    }
  } else {
    banner = `<div class="adm-notice-bar warn"><span>وضع التخزين المحلي المؤقت (سجّل الدخول بحساب الأدمن لمزامنة الفواتير مع Firestore).</span></div>`;
  }

  if (!list.length) {
    return `${banner}<div class="adm-card" style="text-align:center;padding:3rem 1.5rem;color:#7C7368">لا توجد فواتير أو عروض أسعار محفوظة بعد. أنشئ فاتورة واضغط <strong>حفظ في السحابة</strong> لتظهر هنا على جميع أجهزتك.</div>`;
  }
  return `${banner}${list.map(inv => `
    <div class="inv-hist-card">
      <div class="inv-hist-main">
        <div>
          <span class="inv-type-pill ${inv.docType === 'DEVIS' ? 'devis' : ''}">${esc(inv.docType)}</span>
          <strong>${esc(inv.docNumber)} — ${esc(inv.client?.name || 'بدون اسم')}</strong>
        </div>
        <div class="meta">
          ${esc(inv.issueDate)} · ${esc(inv.tier)} · ${(inv.items || []).length} بند
          ${inv.client?.location ? ` · ${esc(inv.client.location)}` : ''}
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:.8rem;flex-wrap:wrap">
        <div class="inv-hist-amount">${fmtDA(inv.grandTotal || 0)}</div>
        <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" data-id="${esc(inv.id)}" onclick="loadSavedInvoice(this.dataset.id)">فتح / تعديل</button>
        <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-id="${esc(inv.id)}" onclick="deleteSavedInvoice(this.dataset.id)">حذف</button>
      </div>
    </div>`).join('')}`;
}

function renderInvoiceSection() {
  const savedCount = getInvoicesPool().length;
  const tab = invState.activeTab || 'build';
  return `
    <div class="inv-tabs inv-no-print">
      <div class="inv-tab-group">
        <button type="button" class="inv-tab ${tab === 'build' ? 'on' : ''}" onclick="setInvTab('build')">إنشاء / تعديل الفاتورة</button>
        <button type="button" class="inv-tab ${tab === 'preview' ? 'on' : ''}" onclick="setInvTab('preview')">معاينة الطباعة (A4)</button>
        <button type="button" class="inv-tab ${tab === 'history' ? 'on' : ''}" onclick="setInvTab('history')">السجل المحفوظ <span class="inv-cnt" id="inv-tab-cnt">${savedCount}</span></button>
      </div>
      <button type="button" class="adm-btn adm-btn-soft adm-btn-sm" onclick="startNewInvoice()">+ فاتورة جديدة</button>
    </div>
    ${tab === 'preview'
      ? renderInvoicePreviewHTML()
      : (tab === 'history'
        ? `<div id="inv-history-slot">${renderInvoiceHistoryBodyHTML()}</div>`
        : renderInvoiceBuildHTML())}`;
}
