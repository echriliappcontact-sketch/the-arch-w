// 1) إعدادات Firebase (خطة Spark المجانية: Auth + Firestore + Analytics)
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCmAsbOrI3XGU3GBKHSVgq5RRbnqmpAL_4",
  authDomain: "the-arch-w.firebaseapp.com",
  projectId: "the-arch-w",
  messagingSenderId: "806148621992",
  appId: "1:806148621992:web:971db483a0cc542610e49d",
  measurementId: "G-6KLBBDMPCL"
};

// 2) إعدادات Supabase Storage (مجاني لرفع ملفات الاستمارة)
export const SUPABASE_CONFIG = {
  url: "https://fukvysznmvfhhykksodr.supabase.co",
  anonKey: "sb_publishable_atkHzelCkdcBC82aMvkKtg_290hiZUR",
  bucket: "the-w-requests"
};

const REQUIRED_FB = ['apiKey', 'projectId', 'appId'];
const fbConfigured = REQUIRED_FB.every(k => {
  const val = String(FIREBASE_CONFIG[k] || '').trim();
  return val.length > 0 && !val.startsWith('PUT_YOUR_');
});

const storageConfigured = ['url', 'anonKey', 'bucket'].every(k => {
  const val = String(SUPABASE_CONFIG[k] || '').trim();
  return val.length > 0 && !val.startsWith('PUT_YOUR_');
});

let app = null;
let auth = null;
let db = null;
let initError = null;
let sdk = null;

const SDK_VERSION = '13.5.1';
const base = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`;

if (fbConfigured) {
  try {
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`)
    ]);
    app = appMod.initializeApp(FIREBASE_CONFIG);
    auth = authMod.getAuth(app);
    db = fsMod.getFirestore(app);
    sdk = { authMod, fsMod };

    // تحميل Analytics بشكل مستقل حتى لا يعيق مانع الإعلانات عمل الموقع أو الاستمارة
    if (FIREBASE_CONFIG.measurementId) {
      import(`${base}/firebase-analytics.js`)
        .then(async (anMod) => {
          const supported = typeof anMod.isSupported === 'function' ? await anMod.isSupported() : true;
          if (supported) anMod.getAnalytics(app);
        })
        .catch(() => {});
    }
  } catch (err) {
    initError = err;
    console.error('Firebase initialization failed:', err);
  }
}

function getSupabaseBaseUrl() {
  return String(SUPABASE_CONFIG.url || '')
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');
}

function sanitizeName(name) {
  return String(name || 'file')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(-100);
}

function randomToken() {
  if (globalThis.crypto && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '');
  }
  return `${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

function encodeStoragePath(path) {
  return String(path || '').split('/').map(encodeURIComponent).join('/');
}

function buildPublicUrl(storagePath) {
  const baseUrl = getSupabaseBaseUrl();
  const bucket = encodeURIComponent(SUPABASE_CONFIG.bucket);
  return `${baseUrl}/storage/v1/object/public/${bucket}/${encodeStoragePath(storagePath)}`;
}

const TWFirebase = {
  isConfigured() {
    return Boolean(fbConfigured && app && sdk);
  },

  isStorageConfigured() {
    return storageConfigured;
  },

  getInitError() {
    return initError;
  },

  getCurrentUser() {
    return auth ? auth.currentUser : null;
  },

  onAuth(callback) {
    if (!this.isConfigured()) {
      callback(null);
      return () => {};
    }
    return sdk.authMod.onAuthStateChanged(auth, callback);
  },

  async login(email, password) {
    if (!this.isConfigured()) throw Object.assign(new Error('Firebase not configured'), { code: 'not-configured' });
    return sdk.authMod.signInWithEmailAndPassword(auth, email, password);
  },

  async logout() {
    if (!this.isConfigured()) return;
    return sdk.authMod.signOut(auth);
  },

  async resetPassword(email) {
    if (!this.isConfigured()) throw Object.assign(new Error('Firebase not configured'), { code: 'not-configured' });
    return sdk.authMod.sendPasswordResetEmail(auth, email);
  },

  createRequestRef() {
    if (!this.isConfigured()) throw Object.assign(new Error('Firebase not configured'), { code: 'not-configured' });
    const ref = sdk.fsMod.doc(sdk.fsMod.collection(db, 'service_requests'));
    return { id: ref.id, ref };
  },

  uploadFile(reqId, file, index, onProgress) {
    if (!this.isStorageConfigured()) {
      return Promise.reject(Object.assign(new Error('Storage not configured'), { code: 'storage/not-configured' }));
    }

    const baseUrl = getSupabaseBaseUrl();
    const bucket = encodeURIComponent(SUPABASE_CONFIG.bucket);
    const safeFileName = `${randomToken()}_${index}_${sanitizeName(file.name)}`;
    const storagePath = `requests/${reqId}/${safeFileName}`;
    const uploadEndpoint = `${baseUrl}/storage/v1/object/${bucket}/${encodeStoragePath(storagePath)}`;
    const publicUrl = buildPublicUrl(storagePath);
    const contentType = file.type || 'application/octet-stream';

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', uploadEndpoint, true);
      xhr.setRequestHeader('apikey', SUPABASE_CONFIG.anonKey);
      // إرسال Authorization فقط إذا كان المفتاح JWT قديماً (يبدأ بـ eyJ)، أما sb_publishable فيعمل عبر apikey
      if (SUPABASE_CONFIG.anonKey.startsWith('eyJ')) {
        xhr.setRequestHeader('Authorization', `Bearer ${SUPABASE_CONFIG.anonKey}`);
      }
      xhr.setRequestHeader('x-upsert', 'false');
      xhr.setRequestHeader('Content-Type', contentType);

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onProgress === 'function') {
          onProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      };

      xhr.onerror = () => {
        console.error('Supabase upload network error');
        reject(Object.assign(new Error('Network error'), { code: 'storage/network' }));
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({
            name: file.name,
            size: file.size,
            contentType,
            path: storagePath,
            url: publicUrl,
            provider: 'supabase'
          });
          return;
        }
        console.error('Supabase upload failed:', xhr.status, xhr.responseText);
        let code = 'storage/unknown';
        if (xhr.status === 401 || xhr.status === 403) code = 'storage/unauthorized';
        else if (xhr.status === 404) code = 'storage/bucket-not-found';
        else if (xhr.status === 413) code = 'storage/too-large';
        reject(Object.assign(new Error(xhr.responseText || `HTTP ${xhr.status}`), { code, status: xhr.status }));
      };

      xhr.send(file);
    });
  },

  async saveRequest(docRef, payload) {
    if (!this.isConfigured()) throw Object.assign(new Error('Firebase not configured'), { code: 'not-configured' });
    await sdk.fsMod.setDoc(docRef, {
      ...payload,
      createdAt: sdk.fsMod.serverTimestamp()
    });
    return docRef.id;
  },

  subscribeRequests(onData, onError) {
    if (!this.isConfigured()) return () => {};
    const q = sdk.fsMod.query(
      sdk.fsMod.collection(db, 'service_requests'),
      sdk.fsMod.orderBy('createdAt', 'desc')
    );
    return sdk.fsMod.onSnapshot(
      q,
      snapshot => {
        const rows = snapshot.docs.map(d => ({ docId: d.id, ...d.data() }));
        onData(rows);
      },
      err => {
        if (typeof onError === 'function') onError(err);
      }
    );
  },

  async updateRequestStatus(docId, status) {
    if (!this.isConfigured()) throw Object.assign(new Error('Firebase not configured'), { code: 'not-configured' });
    return sdk.fsMod.updateDoc(sdk.fsMod.doc(db, 'service_requests', docId), { status });
  },

  async getFileUrl(storagePath) {
    if (!this.isStorageConfigured()) {
      throw Object.assign(new Error('Storage not configured'), { code: 'storage/not-configured' });
    }
    return buildPublicUrl(storagePath);
  },

  async deleteRequest(docId) {
    if (!this.isConfigured()) throw Object.assign(new Error('Firebase not configured'), { code: 'not-configured' });
    return sdk.fsMod.deleteDoc(sdk.fsMod.doc(db, 'service_requests', docId));
  }
};

window.TWFirebase = TWFirebase;
window.dispatchEvent(new Event('tw-firebase-ready'));
