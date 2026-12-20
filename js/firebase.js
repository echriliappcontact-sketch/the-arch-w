// إعدادات مشروع Firebase: the-arch-w
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCmAsbOrI3XGU3GBKHSVgq5RRbnqmpAL_4",
  authDomain: "the-arch-w.firebaseapp.com",
  projectId: "the-arch-w",
  storageBucket: "the-arch-w.firebasestorage.app",
  messagingSenderId: "806148621992",
  appId: "1:806148621992:web:971db483a0cc542610e49d",
  measurementId: "G-6KLBBDMPCL"
};

const REQUIRED_KEYS = ['apiKey', 'projectId', 'storageBucket', 'appId'];
const configured = REQUIRED_KEYS.every(k => {
  const val = String(FIREBASE_CONFIG[k] || '').trim();
  return val.length > 0 && !val.startsWith('PUT_YOUR_');
});

let app = null;
let auth = null;
let db = null;
let storage = null;
let initError = null;
let sdk = null;

const SDK_VERSION = '13.5.1';
const base = `https://www.gstatic.com/firebasejs/${SDK_VERSION}`;

if (configured) {
  try {
    const [appMod, authMod, fsMod, stMod] = await Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`),
      import(`${base}/firebase-storage.js`)
    ]);
    app = appMod.initializeApp(FIREBASE_CONFIG);
    auth = authMod.getAuth(app);
    db = fsMod.getFirestore(app);
    storage = stMod.getStorage(app);
    sdk = { authMod, fsMod, stMod };

    // تحميل Analytics بشكل مستقل حتى لا يوقف مانع الإعلانات عمل الموقع أو الاستمارة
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

function sanitizeName(name) {
  return String(name || 'file')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(-110);
}

const TWFirebase = {
  isConfigured() {
    return Boolean(configured && app && sdk);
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
    if (!this.isConfigured()) return Promise.reject(Object.assign(new Error('Firebase not configured'), { code: 'not-configured' }));
    const safeFileName = `${Date.now()}_${index}_${sanitizeName(file.name)}`;
    const storagePath = `requests/${reqId}/${safeFileName}`;
    const storageRef = sdk.stMod.ref(storage, storagePath);
    const metadata = { contentType: file.type || 'application/octet-stream' };

    return new Promise((resolve, reject) => {
      const task = sdk.stMod.uploadBytesResumable(storageRef, file, metadata);
      task.on(
        'state_changed',
        snap => {
          const pct = snap.totalBytes ? Math.round((snap.bytesTransferred / snap.totalBytes) * 100) : 0;
          if (typeof onProgress === 'function') onProgress(pct);
        },
        err => reject(err),
        () => {
          resolve({
            name: file.name,
            size: file.size,
            contentType: metadata.contentType,
            path: task.snapshot.ref.fullPath
          });
        }
      );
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
    if (!this.isConfigured()) throw Object.assign(new Error('Firebase not configured'), { code: 'not-configured' });
    const fileRef = sdk.stMod.ref(storage, storagePath);
    return sdk.stMod.getDownloadURL(fileRef);
  },

  async deleteRequest(docId, attachments = []) {
    if (!this.isConfigured()) throw Object.assign(new Error('Firebase not configured'), { code: 'not-configured' });
    for (const att of attachments) {
      if (!att || !att.path) continue;
      try {
        await sdk.stMod.deleteObject(sdk.stMod.ref(storage, att.path));
      } catch (err) {
        if (err?.code !== 'storage/object-not-found') throw err;
      }
    }
    return sdk.fsMod.deleteDoc(sdk.fsMod.doc(db, 'service_requests', docId));
  }
};

window.TWFirebase = TWFirebase;
window.dispatchEvent(new Event('tw-firebase-ready'));
