const MAX_UPLOAD_FILES = 10;
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
const ALLOWED_EXT_RE = /\.(pdf|jpg|jpeg|png|webp|dwg|dxf|zip|rar|doc|docx)$/i;

function blankDraft() {
  return {
    step: 1,
    submitted: false,
    fullName: '', phone: '', email: '',
    clientRole: '', clientRoleOther: '',
    projectType: '', projectTypeOther: '',
    country: '', wilaya: '', commune: '',
    projectStatus: '',
    services: [], serviceScope: '', description: '',
    hasDocs: '',
    startWhen: '', hasDeadline: '', deadlineDetails: '',
    commPref: '', source: '', sourceOther: ''
  };
}

function loadDraft() {
  try {
    const raw = localStorage.getItem('tw_draft');
    if (!raw) return blankDraft();
    const p = JSON.parse(raw);
    return {
      ...blankDraft(),
      ...p,
      submitted: false,
      services: Array.isArray(p.services) ? p.services : []
    };
  } catch (e) {
    return blankDraft();
  }
}

let formState = loadDraft();
let selectedFiles = [];
let maxStepReached = formState.step || 1;
let lastSubmitted = null;
let isSubmittingDevis = false;
let submitErrorMsg = '';

function saveDraft() {
  try {
    const toSave = { ...formState, submitted: false };
    localStorage.setItem('tw_draft', JSON.stringify(toSave));
  } catch (e) {}
}

function goDevisWithService(svc) {
  if (svc && DEVIS_OPTIONS.services.includes(svc)) {
    if (!formState.services.includes(svc)) formState.services.push(svc);
    if (svc === 'Pack complet') formState.serviceScope = 'Pack complet';
    saveDraft();
  }
  formState.submitted = false;
  formState.step = 1;
  submitErrorMsg = '';
  goPage('devis');
  toast('تم تحديد الخدمة تلقائياً في الخطوة 3 — أكمل بياناتك');
}

function optLabelHTML(label) {
  return isLatinOption(label) ? `<span class="opt-fr">${esc(label)}</span>` : `<span>${esc(label)}</span>`;
}

function renderRadioGroup(field, options, cols3 = false) {
  return `
    <div class="opt-grid ${cols3 ? 'cols-3' : ''}" role="radiogroup">
      ${options.map(opt => {
        const sel = formState[field] === opt ? 'selected' : '';
        return `<button type="button" class="opt-card ${sel}" data-field="${field}" data-val="${esc(opt)}" onclick="selectSingle(this.dataset.field, this.dataset.val)">
          <span class="opt-mark"></span>${optLabelHTML(opt)}
        </button>`;
      }).join('')}
    </div>`;
}

function renderMultiGroup(field, options) {
  return `
    <div class="opt-grid" role="group">
      ${options.map(opt => {
        const sel = formState[field].includes(opt) ? 'selected' : '';
        return `<button type="button" class="opt-card multi ${sel}" data-field="${field}" data-val="${esc(opt)}" onclick="toggleMulti(this.dataset.field, this.dataset.val)">
          <span class="opt-mark"></span>${optLabelHTML(opt)}
        </button>`;
      }).join('')}
    </div>`;
}

function renderDevis() {
  const shell = document.getElementById('devis-shell');
  if (!shell) return;

  if (formState.submitted && lastSubmitted) {
    shell.innerHTML = renderDevisDone(lastSubmitted);
    return;
  }

  const cur = DEVIS_STEPS[formState.step - 1];
  const pct = Math.round((formState.step / 6) * 100);
  const hasDraftContent = Boolean(formState.fullName || formState.phone || formState.services.length || formState.description);

  shell.innerHTML = `
    <div class="devis-head">
      <div class="devis-head-top">
        <div>
          <span class="devis-brand-tag">THE W – ARCHITECTURE & DESIGN</span>
          <h2>استمارة استقبال وتحديد طلب العميل</h2>
          <span class="fr-title">Formulaire général de demande de service</span>
        </div>
        ${hasDraftContent ? '<span class="devis-draft-badge">مسودة محفوظة تلقائياً</span>' : ''}
      </div>
      <div class="devis-intro">
        مرحباً بكم في <strong>THE W – Architecture & Design</strong>.<br>
        هذه الاستمارة مخصصة للتعرف على طلبكم ومشروعكم، وفهم احتياجاتكم الأولية حتى نتمكن من توجيهكم نحو الخدمة المناسبة وإعداد عرض يتناسب مع طبيعة طلبكم. يرجى الإجابة عن الأسئلة التالية باختصار.
      </div>
      <div class="devis-stepper">
        ${DEVIS_STEPS.map(s => {
          const cls = s.id === formState.step ? 'active' : (s.id < formState.step ? 'done' : '');
          return `<button type="button" class="step-dot ${cls}" ${isSubmittingDevis ? 'disabled' : ''} onclick="jumpStep(${s.id})" aria-label="الخطوة ${s.id}: ${esc(s.ar)}">
            <span class="num">${s.id < formState.step ? '✓' : s.id}</span>
            <span class="lbl">${esc(s.short)}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="devis-progress-track"><div class="devis-progress-fill" style="width:${pct}%"></div></div>
    </div>
    <div class="devis-body">
      <div class="devis-step-header">
        <h3>${cur.id}. ${esc(cur.ar)}</h3>
        <span>${cur.id}. ${esc(cur.fr)}</span>
      </div>
      ${renderStepFields(formState.step)}
      <div id="dq-upload-status"></div>
    </div>
    ${submitErrorMsg ? `
      <div class="submit-err-box">
        <strong>تعذر إكمال الإرسال</strong>
        <p>${esc(submitErrorMsg)}</p>
        <div class="submit-err-actions">
          <button type="button" class="btn btn-dark" onclick="submitDevis(false)">إعادة المحاولة</button>
          ${selectedFiles.length ? `<button type="button" class="btn btn-outline-dark" onclick="submitDevis(true)">إرسال الطلب بدون ملفات (وإرسالها عبر WhatsApp لاحقاً)</button>` : ''}
        </div>
      </div>` : ''}
    <div class="devis-foot">
      <div>
        ${formState.step > 1
          ? `<button type="button" class="btn btn-outline-dark" ${isSubmittingDevis ? 'disabled' : ''} onclick="prevStep()">→ السابق</button>`
          : `<button type="button" class="text-link-btn" ${isSubmittingDevis ? 'disabled' : ''} onclick="resetDevis()">مسح الإجابات</button>`}
      </div>
      <div class="devis-step-count">الخطوة ${formState.step} من 6</div>
      <div>
        ${formState.step < 6
          ? `<button type="button" class="btn btn-dark" onclick="nextStep()">التالي ←</button>`
          : `<button type="button" class="btn btn-taupe" id="dq-submit-btn" ${isSubmittingDevis ? 'disabled' : ''} onclick="submitDevis(false)">${isSubmittingDevis ? 'جاري إرسال الطلب...' : 'تأكيد وإرسال الطلب ✓'}</button>`}
      </div>
    </div>`;

  if (formState.step === 4) bindDropzone();
}

function renderStepFields(step) {
  if (step === 1) {
    return `
      <div class="dq-row-2">
        <div class="dq-field" id="f-fullName">
          <label class="dq-label" for="i-fullName"><span class="dq-num">1</span> ما الاسم الكامل؟ <span class="dq-req">*</span></label>
          <input id="i-fullName" class="dq-input" placeholder="مثال: أحمد بن علي" value="${esc(formState.fullName)}" oninput="setVal('fullName', this.value)">
          <div class="dq-err">يرجى إدخال الاسم الكامل.</div>
        </div>
        <div class="dq-field" id="f-phone">
          <label class="dq-label" for="i-phone"><span class="dq-num">2</span> ما رقم الهاتف أو <span class="opt-fr" dir="ltr">WhatsApp</span>؟ <span class="dq-req">*</span></label>
          <input id="i-phone" class="dq-input" type="tel" dir="ltr" style="text-align:right" placeholder="+213 ..." value="${esc(formState.phone)}" oninput="setVal('phone', this.value)">
          <div class="dq-err">يرجى إدخال رقم هاتف أو WhatsApp صالح.</div>
        </div>
      </div>
      <div class="dq-field" id="f-email">
        <label class="dq-label" for="i-email"><span class="dq-num">3</span> ما البريد الإلكتروني؟ <span class="dq-opt">(اختياري)</span></label>
        <input id="i-email" class="dq-input" type="email" dir="ltr" style="text-align:right" placeholder="name@email.com" value="${esc(formState.email)}" oninput="setVal('email', this.value)">
        <div class="dq-err">صيغة البريد الإلكتروني غير صحيحة.</div>
      </div>
      <div class="dq-field" id="f-clientRole">
        <div class="dq-label"><span class="dq-num">4</span> ما صفتكم بالنسبة للمشروع؟ <span class="dq-req">*</span></div>
        ${renderRadioGroup('clientRole', DEVIS_OPTIONS.roles)}
        <div class="opt-conditional ${formState.clientRole === 'أخرى' ? 'show' : ''}" id="cond-clientRole">
          <input class="dq-input" placeholder="يرجى توضيح صفتكم بالنسبة للمشروع..." value="${esc(formState.clientRoleOther)}" oninput="setVal('clientRoleOther', this.value)">
        </div>
        <div class="dq-err">يرجى اختيار صفتكم بالنسبة للمشروع.</div>
      </div>`;
  }

  if (step === 2) {
    return `
      <div class="dq-field" id="f-projectType">
        <div class="dq-label"><span class="dq-num">5</span> ما نوع المشروع؟ <span class="dq-req">*</span></div>
        ${renderRadioGroup('projectType', DEVIS_OPTIONS.projectTypes, true)}
        <div class="opt-conditional ${formState.projectType === 'Autre' ? 'show' : ''}" id="cond-projectType">
          <input class="dq-input" placeholder="يرجى تحديد نوع المشروع..." value="${esc(formState.projectTypeOther)}" oninput="setVal('projectTypeOther', this.value)">
        </div>
        <div class="dq-err">يرجى اختيار نوع المشروع.</div>
      </div>
      <div class="dq-field" id="f-location">
        <div class="dq-label"><span class="dq-num">6</span> أين يقع المشروع؟ <span class="dq-opt">(الدولة، الولاية، البلدية)</span> <span class="dq-req">*</span></div>
        <div class="dq-row-3">
          <input class="dq-input" placeholder="الدولة (مثال: الجزائر)" value="${esc(formState.country)}" oninput="setVal('country', this.value)">
          <input class="dq-input" placeholder="الولاية / المدينة" value="${esc(formState.wilaya)}" oninput="setVal('wilaya', this.value)">
          <input class="dq-input" placeholder="البلدية (اختياري)" value="${esc(formState.commune)}" oninput="setVal('commune', this.value)">
        </div>
        <div class="dq-err">يرجى تحديد الدولة والولاية على الأقل.</div>
      </div>
      <div class="dq-field" id="f-projectStatus">
        <div class="dq-label"><span class="dq-num">7</span> ما الوضعية الحالية للمشروع؟ <span class="dq-req">*</span></div>
        ${renderRadioGroup('projectStatus', DEVIS_OPTIONS.statuses)}
        <div class="dq-err">يرجى تحديد الوضعية الحالية للمشروع.</div>
      </div>`;
  }

  if (step === 3) {
    return `
      <div class="dq-field" id="f-services">
        <div class="dq-label"><span class="dq-num">8</span> ما الخدمة التي تحتاجون إليها؟ <span class="dq-opt">(يمكن اختيار أكثر من خدمة)</span> <span class="dq-req">*</span></div>
        ${renderMultiGroup('services', DEVIS_OPTIONS.services)}
        <div class="dq-err">يرجى اختيار خدمة واحدة على الأقل (أو "لا أعرف، أحتاج إلى توجيه").</div>
      </div>
      <div class="dq-field" id="f-serviceScope">
        <div class="dq-label"><span class="dq-num">9</span> هل تحتاجون إلى خدمة واحدة أم عدة خدمات؟ <span class="dq-req">*</span></div>
        ${renderRadioGroup('serviceScope', DEVIS_OPTIONS.scopes)}
        <div class="dq-err">يرجى تحديد نطاق الخدمات المطلوبة.</div>
      </div>
      <div class="dq-field" id="f-description">
        <label class="dq-label" for="i-desc"><span class="dq-num">10</span> اشرحوا لنا باختصار طلبكم: ماذا تريدون إنجازه أو ما المشكلة التي ترغبون في حلها؟ <span class="dq-req">*</span></label>
        <textarea id="i-desc" class="dq-textarea" maxlength="1500" placeholder="اكتبوا نبذة مختصرة عن المساحة، الفكرة، الأسلوب المفضل، أو المشكلة المراد حلها..." oninput="setVal('description', this.value);document.getElementById('desc-count').textContent=this.value.length+' / 1500'">${esc(formState.description)}</textarea>
        <div class="dq-char" id="desc-count">${formState.description.length} / 1500</div>
        <div class="dq-err">يرجى كتابة شرح مختصر عن طلبكم (10 أحرف على الأقل).</div>
      </div>`;
  }

  if (step === 4) {
    const canUpload = Boolean(window.TWFirebase?.isStorageConfigured());
    return `
      <div class="dq-field" id="f-hasDocs">
        <div class="dq-label"><span class="dq-num">11</span> هل تتوفر لديكم مخططات أو صور أو وثائق متعلقة بالمشروع؟ <span class="dq-req">*</span></div>
        ${renderRadioGroup('hasDocs', DEVIS_OPTIONS.hasDocs, true)}
        <div class="dq-err">يرجى اختيار إحدى الإجابات.</div>
      </div>
      <div class="dq-field">
        <div class="dq-label"><span class="dq-num">12</span> يمكنكم إرفاق الملفات أو الصور المتوفرة لديكم، أو إرسالها لاحقاً <span class="dq-opt">(اختياري)</span></div>
        <div class="dropzone" id="dq-dropzone" tabindex="0" role="button" onclick="document.getElementById('dq-file-input').click()">
          ${SVG.upload}
          <p>اضغط لاختيار الملفات أو اسحبها وأفلتها هنا</p>
          <small>PDF, JPG, PNG, WEBP, DWG, DXF, ZIP, RAR, DOC — حتى ${MAX_UPLOAD_FILES} ملفات (${formatBytes(MAX_FILE_SIZE_BYTES)} لكل ملف)</small>
          <input type="file" id="dq-file-input" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.dwg,.dxf,.zip,.rar,.doc,.docx" style="display:none" onchange="addFiles(this.files);this.value=''">
        </div>
        <div class="file-list" id="dq-file-list">${renderFileList()}</div>
        <div class="file-note">
          ${canUpload
            ? 'تُرفع الملفات تلقائياً عند الضغط على <strong>تأكيد وإرسال الطلب</strong> في الخطوة الأخيرة (يرجى عدم تحديث الصفحة قبل إتمام الإرسال).'
            : 'تُحفظ أسماء الملفات المختارة ضمن ملخص طلبك لتتمكن من إرسالها مباشرة عبر WhatsApp أو البريد الإلكتروني بعد التأكيد.'}
        </div>
      </div>`;
  }

  if (step === 5) {
    return `
      <div class="dq-field" id="f-startWhen">
        <div class="dq-label"><span class="dq-num">13</span> متى ترغبون في بدء الخدمة؟ <span class="dq-req">*</span></div>
        ${renderRadioGroup('startWhen', DEVIS_OPTIONS.startWhen)}
        <div class="dq-err">يرجى اختيار التوقيت المناسب لبدء الخدمة.</div>
      </div>
      <div class="dq-field" id="f-hasDeadline">
        <div class="dq-label"><span class="dq-num">14</span> هل لديكم أجل محدد لإنهاء الخدمة؟ <span class="dq-req">*</span></div>
        ${renderRadioGroup('hasDeadline', DEVIS_OPTIONS.hasDeadline, true)}
        <div class="opt-conditional ${formState.hasDeadline === 'نعم' ? 'show' : ''}" id="cond-hasDeadline">
          <input class="dq-input" placeholder="مثال: قبل نهاية شهر جوان 2027 أو خلال 3 أسابيع..." value="${esc(formState.deadlineDetails)}" oninput="setVal('deadlineDetails', this.value)">
        </div>
        <div class="dq-err">يرجى تحديد ما إذا كان لديكم أجل محدد.</div>
      </div>`;
  }

  const canUpload = Boolean(window.TWFirebase?.isStorageConfigured());
  return `
    <div class="dq-field" id="f-commPref">
      <div class="dq-label"><span class="dq-num">15</span> ما وسيلة التواصل المفضلة لديكم؟ <span class="dq-req">*</span></div>
      ${renderRadioGroup('commPref', DEVIS_OPTIONS.commPrefs, true)}
      <div class="dq-err">يرجى اختيار وسيلة التواصل المفضلة.</div>
    </div>
    <div class="dq-field" id="f-source">
      <div class="dq-label"><span class="dq-num">16</span> كيف تعرفتم على <span class="opt-fr" dir="ltr">THE W – Architecture & Design</span>؟ <span class="dq-req">*</span></div>
      ${renderRadioGroup('source', DEVIS_OPTIONS.sources, true)}
      <div class="opt-conditional ${formState.source === 'أخرى' ? 'show' : ''}" id="cond-source">
        <input class="dq-input" placeholder="اذكر كيف تعرفتم علينا..." value="${esc(formState.sourceOther)}" oninput="setVal('sourceOther', this.value)">
      </div>
      <div class="dq-err">يرجى اختيار كيفية التعرف علينا.</div>
    </div>
    ${selectedFiles.length
      ? `<div class="file-note">${canUpload
          ? `سيتم رفع <strong>${selectedFiles.length}</strong> ملف مرفق مع طلبك فور الضغط على "تأكيد وإرسال الطلب".`
          : `تم تسجيل أسماء <strong>${selectedFiles.length}</strong> ملف ضمن طلبك لإرسالها لاحقاً عبر WhatsApp أو البريد الإلكتروني.`}</div>`
      : ''}`;
}

function setVal(key, val) {
  formState[key] = val;
  saveDraft();
  const fld = document.getElementById('f-' + key) || (['country', 'wilaya'].includes(key) ? document.getElementById('f-location') : null);
  if (fld) fld.classList.remove('error');
}

function selectSingle(field, val) {
  formState[field] = val;
  saveDraft();
  document.querySelectorAll(`.opt-card[data-field="${field}"]`).forEach(btn => {
    btn.classList.toggle('selected', btn.dataset.val === val);
  });
  const condMap = { clientRole: 'أخرى', projectType: 'Autre', hasDeadline: 'نعم', source: 'أخرى' };
  if (condMap[field]) {
    const el = document.getElementById('cond-' + field);
    if (el) el.classList.toggle('show', val === condMap[field]);
  }
  const fld = document.getElementById('f-' + field);
  if (fld) fld.classList.remove('error');
}

function toggleMulti(field, val) {
  const idx = formState[field].indexOf(val);
  if (idx > -1) formState[field].splice(idx, 1);
  else formState[field].push(val);
  saveDraft();
  document.querySelectorAll(`.opt-card[data-field="${field}"]`).forEach(btn => {
    btn.classList.toggle('selected', formState[field].includes(btn.dataset.val));
  });
  const fld = document.getElementById('f-' + field);
  if (fld) fld.classList.remove('error');
}

function renderFileList() {
  if (!selectedFiles.length) return '';
  return selectedFiles.map((f, idx) => `
    <div class="file-chip">
      <span>📎 ${esc(f.name)}</span>
      <div style="display:flex;align-items:center;gap:.5rem">
        <small>${esc(formatBytes(f.size))}</small>
        <button type="button" onclick="removeFile(${idx})" aria-label="حذف">×</button>
      </div>
    </div>`).join('');
}

function addFiles(fileList) {
  const incoming = Array.from(fileList || []);
  let rejected = 0;
  for (const f of incoming) {
    if (selectedFiles.length >= MAX_UPLOAD_FILES) {
      toast(`الحد الأقصى ${MAX_UPLOAD_FILES} ملفات`);
      break;
    }
    if (!ALLOWED_EXT_RE.test(f.name) || f.size === 0 || f.size > MAX_FILE_SIZE_BYTES) {
      rejected++;
      continue;
    }
    if (!selectedFiles.some(x => x.name === f.name && x.size === f.size)) {
      selectedFiles.push(f);
    }
  }
  if (rejected) toast(`تم استبعاد ${rejected} ملف (صيغة غير مدعومة أو أكبر من 15MB)`);
  const el = document.getElementById('dq-file-list');
  if (el) el.innerHTML = renderFileList();
}

function removeFile(idx) {
  selectedFiles.splice(idx, 1);
  const el = document.getElementById('dq-file-list');
  if (el) el.innerHTML = renderFileList();
}

function bindDropzone() {
  const dz = document.getElementById('dq-dropzone');
  if (!dz) return;
  ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('drag'); }));
  dz.addEventListener('drop', e => addFiles(e.dataTransfer.files));
}

function validateStep(step, silent = false) {
  let ok = true;
  const markErr = (id) => {
    ok = false;
    if (!silent) {
      const el = document.getElementById(id);
      if (el) el.classList.add('error');
    }
  };
  if (step === 1) {
    if (formState.fullName.trim().length < 2) markErr('f-fullName');
    if (cleanDigits(formState.phone).length < 8) markErr('f-phone');
    if (formState.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) markErr('f-email');
    if (!formState.clientRole) markErr('f-clientRole');
  } else if (step === 2) {
    if (!formState.projectType) markErr('f-projectType');
    if (!formState.country.trim() || !formState.wilaya.trim()) markErr('f-location');
    if (!formState.projectStatus) markErr('f-projectStatus');
  } else if (step === 3) {
    if (!formState.services.length) markErr('f-services');
    if (!formState.serviceScope) markErr('f-serviceScope');
    if (formState.description.trim().length < 10) markErr('f-description');
  } else if (step === 4) {
    if (!formState.hasDocs) markErr('f-hasDocs');
  } else if (step === 5) {
    if (!formState.startWhen) markErr('f-startWhen');
    if (!formState.hasDeadline) markErr('f-hasDeadline');
  } else if (step === 6) {
    if (!formState.commPref) markErr('f-commPref');
    if (!formState.source) markErr('f-source');
  }
  if (!ok && !silent) {
    const first = document.querySelector('#devis-shell .dq-field.error');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('يرجى إكمال الحقول المطلوبة للمتابعة');
  }
  return ok;
}

function nextStep() {
  if (!validateStep(formState.step)) return;
  if (formState.step < 6) {
    formState.step++;
    if (formState.step > maxStepReached) maxStepReached = formState.step;
    saveDraft();
    renderDevis();
    document.getElementById('devis-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function prevStep() {
  if (formState.step > 1) {
    formState.step--;
    submitErrorMsg = '';
    saveDraft();
    renderDevis();
    document.getElementById('devis-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function jumpStep(target) {
  if (target < formState.step) {
    formState.step = target;
    submitErrorMsg = '';
    saveDraft();
    renderDevis();
  } else if (target <= maxStepReached && validateStep(formState.step)) {
    formState.step = target;
    saveDraft();
    renderDevis();
  }
}

function buildPayload(requestCode, attachments = []) {
  const role = formState.clientRole === 'أخرى' && formState.clientRoleOther.trim()
    ? `أخرى (${formState.clientRoleOther.trim()})` : formState.clientRole;
  const pType = formState.projectType === 'Autre' && formState.projectTypeOther.trim()
    ? `Autre (${formState.projectTypeOther.trim()})` : formState.projectType;
  const deadline = formState.hasDeadline === 'نعم' && formState.deadlineDetails.trim()
    ? `نعم — ${formState.deadlineDetails.trim()}` : formState.hasDeadline;
  const src = formState.source === 'أخرى' && formState.sourceOther.trim()
    ? `أخرى (${formState.sourceOther.trim()})` : formState.source;
  const locParts = [formState.country, formState.wilaya, formState.commune].map(s => s.trim()).filter(Boolean);
  return {
    requestCode,
    clientCreatedAt: new Date().toISOString(),
    status: 'new',
    fullName: formState.fullName.trim(),
    phone: formState.phone.trim(),
    email: formState.email.trim(),
    clientRole: role,
    projectType: pType,
    location: locParts.join('، '),
    projectStatus: formState.projectStatus,
    services: [...formState.services],
    serviceScope: formState.serviceScope,
    description: formState.description.trim(),
    hasDocs: formState.hasDocs,
    attachments,
    startWhen: formState.startWhen,
    deadline,
    commPref: formState.commPref,
    source: src
  };
}

function formatAttachmentNames(r) {
  if (Array.isArray(r.attachments) && r.attachments.length) {
    return r.attachments
      .map(a => `${a.name} (${formatBytes(a.size || 0)})${a.url ? ` — ${a.url}` : ''}`)
      .join(' | ');
  }
  if (Array.isArray(r.files) && r.files.length) return r.files.join(' | ');
  return 'لا توجد (ستُرسل لاحقاً إن وُجدت)';
}

function formatDevisMessage(r) {
  const code = r.requestCode || r.id || 'TW';
  return [
    `*طلب خدمة جديد — THE W Architecture & Design*`,
    `رقم الطلب: ${code}`,
    ``,
    `*1. معلومات العميل:*`,
    `• الاسم الكامل: ${r.fullName}`,
    `• الهاتف / WhatsApp: ${r.phone}`,
    `• البريد الإلكتروني: ${r.email || 'غير مذكور'}`,
    `• الصفة بالنسبة للمشروع: ${r.clientRole}`,
    ``,
    `*2. تعريف المشروع:*`,
    `• نوع المشروع: ${r.projectType}`,
    `• الموقع: ${r.location}`,
    `• الوضعية الحالية: ${r.projectStatus}`,
    ``,
    `*3. طبيعة الطلب:*`,
    `• الخدمات المطلوبة: ${(r.services || []).join(' / ')}`,
    `• نطاق الخدمات: ${r.serviceScope}`,
    `• شرح الطلب: ${r.description}`,
    ``,
    `*4. الوثائق المتوفرة:*`,
    `• توفر الوثائق: ${r.hasDocs}`,
    `• الملفات المرفقة: ${formatAttachmentNames(r)}`,
    ``,
    `*5. الآجال:*`,
    `• موعد البدء المفضل: ${r.startWhen}`,
    `• أجل الإنهاء: ${r.deadline}`,
    ``,
    `*6. التواصل:*`,
    `• وسيلة التواصل المفضلة: ${r.commPref}`,
    `• كيف تعرفتم علينا: ${r.source}`
  ].join('\n');
}

function setUploadUI(title, pct, sub) {
  const box = document.getElementById('dq-upload-status');
  if (!box) return;
  if (!title) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <div class="upload-box">
      <div class="upload-box-title"><span>${esc(title)}</span><span>${pct}%</span></div>
      <div class="upload-track"><div class="upload-fill" style="width:${pct}%"></div></div>
      <div class="upload-sub">${esc(sub || '')}</div>
    </div>`;
}

function mapSubmitError(err) {
  const code = err?.code || '';
  if (code === 'storage/unauthorized') {
    return 'تم رفض رفع الملف (تحقق من سياسة RLS الخاصة برفع الملفات في Supabase Storage).';
  }
  if (code === 'storage/bucket-not-found') {
    return 'لم يتم العثور على مساحة التخزين (تأكد من اسم الـ Bucket وتفعيله كـ Public).';
  }
  if (code === 'storage/too-large') {
    return 'حجم أحد الملفات يتجاوز الحد المسموح به.';
  }
  if (code === 'permission-denied') {
    return 'رفضت قاعدة البيانات حفظ الطلب (تحقق من قواعد Firestore Rules).';
  }
  if (code === 'storage/network' || code === 'unavailable' || code === 'auth/network-request-failed') {
    return 'انقطع الاتصال بالإنترنت أثناء إرسال الطلب. يرجى إعادة المحاولة.';
  }
  return 'حدث خطأ أثناء إرسال الطلب. يمكنك إعادة المحاولة أو الإرسال بدون ملفات ثم إرسالها عبر WhatsApp.';
}

async function submitDevis(skipFiles = false) {
  if (isSubmittingDevis) return;
  for (let s = 1; s <= 6; s++) {
    if (!validateStep(s, s !== formState.step)) {
      formState.step = s;
      renderDevis();
      validateStep(s, false);
      return;
    }
  }

  submitErrorMsg = '';
  const fb = window.TWFirebase;
  const requestCode = 'TW-' + Date.now().toString().slice(-6);

  if (!fb || !fb.isConfigured()) {
    const localRec = {
      docId: requestCode,
      ...buildPayload(requestCode, selectedFiles.map(f => ({ name: f.name, size: f.size, path: '', url: '', provider: 'manual' }))),
      localOnly: true
    };
    const all = loadRequests();
    all.unshift(localRec);
    saveRequests(all);
    lastSubmitted = localRec;
    formState.submitted = true;
    localStorage.removeItem('tw_draft');
    renderDevis();
    toast('جهّزنا ملخص الطلب — يرجى إرساله عبر WhatsApp لتأكيد الاستلام');
    return;
  }

  isSubmittingDevis = true;
  renderDevis();

  try {
    const { id: docId, ref: docRef } = fb.createRequestRef();
    const uploadedAttachments = [];
    const storageReady = fb.isStorageConfigured();
    let filesPendingManually = false;

    if (!skipFiles && selectedFiles.length) {
      if (storageReady) {
        for (let i = 0; i < selectedFiles.length; i++) {
          const f = selectedFiles[i];
          setUploadUI(`جاري رفع الملف ${i + 1} من ${selectedFiles.length}`, 0, f.name);
          const meta = await fb.uploadFile(docId, f, i, pct => {
            setUploadUI(`جاري رفع الملف ${i + 1} من ${selectedFiles.length}`, pct, f.name);
          });
          uploadedAttachments.push(meta);
        }
      } else {
        filesPendingManually = true;
        selectedFiles.forEach(f => {
          uploadedAttachments.push({
            name: f.name,
            size: f.size,
            contentType: f.type || 'application/octet-stream',
            path: '',
            url: '',
            provider: 'manual'
          });
        });
      }
    }

    setUploadUI('جاري حفظ تفاصيل طلبك...', 100, requestCode);
    const payload = buildPayload(requestCode, uploadedAttachments);
    await fb.saveRequest(docRef, payload);

    lastSubmitted = {
      docId,
      ...payload,
      localOnly: false,
      skippedFiles: (skipFiles && selectedFiles.length > 0) || filesPendingManually
    };
    selectedFiles = [];
    formState.submitted = true;
    isSubmittingDevis = false;
    localStorage.removeItem('tw_draft');
    renderDevis();
    document.getElementById('devis-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('تم استلام طلبك بنجاح');
  } catch (err) {
    console.error('Submit error:', err);
    isSubmittingDevis = false;
    submitErrorMsg = mapSubmitError(err);
    renderDevis();
  }
}

function renderDevisDone(r) {
  const code = r.requestCode || r.id;
  const isLocal = Boolean(r.localOnly);
  const uploadedCount = (r.attachments || []).filter(a => a.url || a.path).length;
  const attText = uploadedCount
    ? `${uploadedCount} ملف مرفوع (${r.attachments.filter(a => a.url || a.path).map(a => a.name).join('، ')})`
    : (r.skippedFiles ? 'لم تُرفع الملفات — يمكنك إرسالها عبر WhatsApp أو البريد الإلكتروني' : 'لا توجد');

  const headline = isLocal ? 'الطلب جاهز — أرسِله الآن لتأكيد الاستلام' : 'تم استلام طلبك بنجاح';
  const closingText = isLocal
    ? `شكراً لاختياركم <strong>THE W – Architecture & Design</strong>.<br>تعذّر إرسال الطلب تلقائياً في الوقت الحالي، لذا يرجى الضغط على <strong>إرسال الطلب عبر WhatsApp</strong> أو البريد الإلكتروني حتى يصلنا مباشرة.`
    : `شكراً لاختياركم <strong>THE W – Architecture & Design</strong>.<br>لقد وصلنا طلبكم بنجاح وتم تسجيله برقم <strong dir="ltr">${esc(code)}</strong>. سيقوم فريقنا الآن بالاطلاع على المعلومات المقدمة وتحديد طبيعة الخدمة والتفاصيل الضرورية، ثم التواصل معكم بشأن الخطوة التالية وعرض السعر.`;
  const waBtnLabel = isLocal ? 'إرسال الطلب عبر WhatsApp' : 'مشاركة نسخة عبر WhatsApp';
  const mailBtnLabel = isLocal ? 'إرسال الطلب عبر البريد' : 'إرسال نسخة عبر البريد';

  return `
    <div class="devis-head" style="padding:1.6rem 2.2rem">
      <span class="devis-brand-tag">THE W – ARCHITECTURE & DESIGN</span>
      <div style="font-size:.82rem;color:var(--taupe-light)">رقم الطلب: <strong dir="ltr">${esc(code)}</strong></div>
    </div>
    <div class="devis-done">
      <div class="done-icon">${SVG.check}</div>
      <h3>${headline}</h3>
      <div class="devis-closing">${closingText}</div>
      ${isLocal ? '' : '<p style="font-size:.82rem;color:var(--taupe-dark);margin:-.6rem 0 .9rem">إجراء اختياري: يمكنك الاحتفاظ بنسخة من ملخص طلبك أو فتح محادثة مباشرة معنا.</p>'}
      <div class="done-actions">
        <button type="button" class="btn btn-wa" onclick="openWA(formatDevisMessage(lastSubmitted))">${SVG.wa}${waBtnLabel}</button>
        <button type="button" class="btn btn-dark" onclick="sendDevisEmail()">${mailBtnLabel}</button>
        <button type="button" class="btn btn-outline-dark" onclick="copyText(formatDevisMessage(lastSubmitted), 'تم نسخ ملخص الطلب')">نسخ ملخص الطلب</button>
      </div>
      <div class="summary-box">
        <div class="summary-row"><strong>الاسم الكامل</strong><span>${esc(r.fullName)}</span></div>
        <div class="summary-row"><strong>الهاتف / WhatsApp</strong><span dir="ltr" style="text-align:right">${esc(r.phone)}</span></div>
        ${r.email ? `<div class="summary-row"><strong>البريد الإلكتروني</strong><span dir="ltr" style="text-align:right">${esc(r.email)}</span></div>` : ''}
        <div class="summary-row"><strong>الصفة</strong><span>${esc(r.clientRole)}</span></div>
        <div class="summary-row"><strong>نوع المشروع</strong><span dir="ltr" style="text-align:right">${esc(r.projectType)}</span></div>
        <div class="summary-row"><strong>موقع المشروع</strong><span>${esc(r.location)}</span></div>
        <div class="summary-row"><strong>الوضعية الحالية</strong><span>${esc(r.projectStatus)}</span></div>
        <div class="summary-row"><strong>الخدمات المطلوبة</strong><span>${esc((r.services || []).join(' • '))}</span></div>
        <div class="summary-row"><strong>نطاق الخدمات</strong><span>${esc(r.serviceScope)}</span></div>
        <div class="summary-row"><strong>شرح الطلب</strong><span>${esc(r.description)}</span></div>
        <div class="summary-row"><strong>الوثائق / الملفات</strong><span>${esc(r.hasDocs)} — ${esc(attText)}</span></div>
        <div class="summary-row"><strong>موعد البدء</strong><span>${esc(r.startWhen)}</span></div>
        <div class="summary-row"><strong>أجل الإنهاء</strong><span>${esc(r.deadline)}</span></div>
        <div class="summary-row"><strong>وسيلة التواصل المفضلة</strong><span>${esc(r.commPref)}</span></div>
        <div class="summary-row"><strong>مصدر المعرفة بنا</strong><span>${esc(r.source)}</span></div>
      </div>
      <div class="done-secondary">
        <button type="button" class="text-link-btn" onclick="startFreshDevis()">تقديم طلب جديد</button>
        <button type="button" class="text-link-btn" onclick="goPage('home')">العودة للرئيسية</button>
      </div>
    </div>`;
}

function sendDevisEmail() {
  if (!lastSubmitted) return;
  const code = lastSubmitted.requestCode || lastSubmitted.id;
  const subject = `Demande de service ${code} - ${lastSubmitted.fullName}`;
  const body = formatDevisMessage(lastSubmitted).replace(/\*/g, '');
  window.location.href = `mailto:${encodeURIComponent(D.contact.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function startFreshDevis() {
  formState = blankDraft();
  selectedFiles = [];
  maxStepReached = 1;
  lastSubmitted = null;
  submitErrorMsg = '';
  localStorage.removeItem('tw_draft');
  renderDevis();
}

function resetDevis() {
  if (!confirm('هل تريد مسح جميع الإجابات والبدء من جديد؟')) return;
  startFreshDevis();
  toast('تم مسح الاستمارة');
}
