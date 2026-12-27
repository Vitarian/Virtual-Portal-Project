                                                           
                                                                                                
   
(() => {
  'use strict';

  const DB_NAME = 'vpp-portal-library';
  const DB_VERSION = 2;
  let dbPromise = null;

  function requestResult(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IndexedDB request failed'));
    });
  }

  function transactionDone(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
      tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
    });
  }

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('This browser does not support IndexedDB.'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('entries')) {
          const s = db.createObjectStore('entries', { keyPath: 'tag' });
          s.createIndex('franchise', 'franchise', { unique: false });
          s.createIndex('group', 'group', { unique: false });
          s.createIndex('kind', 'kind', { unique: false });
        }
        if (!db.objectStoreNames.contains('dumps')) {
          db.createObjectStore('dumps', { keyPath: 'tag' });
        }
        if (!db.objectStoreNames.contains('images')) {
          db.createObjectStore('images', { keyPath: 'tag' });
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('dumpBackups')) {
          db.createObjectStore('dumpBackups', { keyPath: 'tag' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('IndexedDB could not be opened.'));
      };
      req.onblocked = () => console.warn('VPP IndexedDB upgrade blocked by another tab.');
    });
    return dbPromise;
  }

  async function getAllEntries() {
    const db = await open();
    const tx = db.transaction('entries', 'readonly');
    const value = await requestResult(tx.objectStore('entries').getAll());
    return value || [];
  }

  async function getEntry(tag) {
    const db = await open();
    const tx = db.transaction('entries', 'readonly');
    const value = await requestResult(tx.objectStore('entries').get(String(tag)));
    return value || null;
  }

  async function putEntry(entry) {
    const db = await open();
    const tx = db.transaction('entries', 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('entries').put({ ...entry, tag: String(entry.tag) });
    await done;
  }

  async function getDumpRecord(tag) {
    const db = await open();
    const tx = db.transaction('dumps', 'readonly');
    const value = await requestResult(tx.objectStore('dumps').get(String(tag)));
    return value || null;
  }

  async function getDump(tag) {
    const db = await open();
    const tx = db.transaction('dumps', 'readonly');
    const value = await requestResult(tx.objectStore('dumps').get(String(tag)));
    return value?.data || null;
  }

  async function putDump(tag, data, extra = {}) {
    const db = await open();
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/octet-stream' });
    const tx = db.transaction('dumps', 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('dumps').put({ tag: String(tag), data: blob, updatedAt: Date.now(), ...extra });
    await done;
  }

  async function deleteDump(tag) {
    const db = await open();
    const tx = db.transaction('dumps', 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('dumps').delete(String(tag));
    await done;
  }

  async function getDumpBackupRecord(tag) {
    const db = await open();
    const tx = db.transaction('dumpBackups', 'readonly');
    const value = await requestResult(tx.objectStore('dumpBackups').get(String(tag)));
    return value || null;
  }

  async function getDumpBackup(tag) {
    const rec = await getDumpBackupRecord(tag);
    return rec?.data || null;
  }

  async function putDumpBackup(tag, data, extra = {}) {
    const db = await open();
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/octet-stream' });
    const tx = db.transaction('dumpBackups', 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('dumpBackups').put({ tag: String(tag), data: blob, createdAt: Date.now(), ...extra });
    await done;
  }

  async function putDumpBackupIfMissing(tag, data, extra = {}) {
    const existing = await getDumpBackupRecord(tag);
    if (existing) return false;
    await putDumpBackup(tag, data, extra);
    return true;
  }

  async function deleteDumpBackup(tag) {
    const db = await open();
    const tx = db.transaction('dumpBackups', 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('dumpBackups').delete(String(tag));
    await done;
  }

  async function getImageRecord(tag) {
    const db = await open();
    const tx = db.transaction('images', 'readonly');
    const value = await requestResult(tx.objectStore('images').get(String(tag)));
    return value || null;
  }

  async function getImage(tag) {
    const db = await open();
    const tx = db.transaction('images', 'readonly');
    const value = await requestResult(tx.objectStore('images').get(String(tag)));
    return value?.data || null;
  }

  async function deleteImage(tag) {
    const db = await open();
    const tx = db.transaction('images', 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('images').delete(String(tag));
    await done;
  }

  async function putImage(tag, data, extra = {}) {
    const db = await open();
    const blob = data instanceof Blob ? data : new Blob([data], { type: extra.type || 'image/png' });
    const tx = db.transaction('images', 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('images').put({ tag: String(tag), data: blob, updatedAt: Date.now(), ...extra });
    await done;
  }

  async function putBundle(entry, dumpData, imageData, options = {}) {
    const db = await open();
    const stores = ['entries'];
    if (dumpData !== undefined && dumpData !== null) stores.push('dumps');
    if (imageData !== undefined && imageData !== null) stores.push('images');
    const tx = db.transaction(stores, 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('entries').put({ ...entry, tag: String(entry.tag) });
    if (dumpData !== undefined && dumpData !== null) {
      const dumpBlob = dumpData instanceof Blob ? dumpData : new Blob([dumpData], { type: 'application/octet-stream' });
      tx.objectStore('dumps').put({ tag: String(entry.tag), data: dumpBlob, updatedAt: Date.now(), source: options.source || '' });
    }
    if (imageData !== undefined && imageData !== null) {
      const imageBlob = imageData instanceof Blob ? imageData : new Blob([imageData], { type: options.imageType || 'image/png' });
      tx.objectStore('images').put({ tag: String(entry.tag), data: imageBlob, updatedAt: Date.now(), source: options.source || '' });
    }
    await done;
  }


  async function getAllRecords(storeName) {
    const db = await open();
    if (!db.objectStoreNames.contains(storeName)) throw new Error('Unknown IndexedDB store: ' + storeName);
    const tx = db.transaction(storeName, 'readonly');
    const value = await requestResult(tx.objectStore(storeName).getAll());
    return value || [];
  }

  async function putRawRecords(storeName, records, batchSize = 100) {
    const db = await open();
    if (!db.objectStoreNames.contains(storeName)) throw new Error('Unknown IndexedDB store: ' + storeName);
    const list = Array.isArray(records) ? records : [];
    const size = Math.max(1, Number(batchSize) || 100);
    for (let i = 0; i < list.length; i += size) {
      const tx = db.transaction(storeName, 'readwrite');
      const done = transactionDone(tx);
      const store = tx.objectStore(storeName);
      for (const record of list.slice(i, i + size)) store.put(record);
      await done;
    }
  }

  async function clearStores(storeNames) {
    const db = await open();
    const names = (storeNames || []).filter(name => db.objectStoreNames.contains(name));
    if (!names.length) return;
    const tx = db.transaction(names, 'readwrite');
    const done = transactionDone(tx);
    for (const name of names) tx.objectStore(name).clear();
    await done;
  }

  async function getKeys(storeName) {
    const db = await open();
    const tx = db.transaction(storeName, 'readonly');
    const keys = await requestResult(tx.objectStore(storeName).getAllKeys());
    return keys || [];
  }

  async function count(storeName = 'entries') {
    const db = await open();
    const tx = db.transaction(storeName, 'readonly');
    const n = await requestResult(tx.objectStore(storeName).count());
    return n || 0;
  }

  async function getMeta(key) {
    const db = await open();
    const tx = db.transaction('meta', 'readonly');
    const value = await requestResult(tx.objectStore('meta').get(String(key)));
    return value?.value;
  }

  async function setMeta(key, value) {
    const db = await open();
    const tx = db.transaction('meta', 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('meta').put({ key: String(key), value, updatedAt: Date.now() });
    await done;
  }

  async function clearAll() {
    const db = await open();
    const tx = db.transaction(['entries', 'dumps', 'images', 'meta', 'dumpBackups'], 'readwrite');
    const done = transactionDone(tx);
    tx.objectStore('entries').clear();
    tx.objectStore('dumps').clear();
    tx.objectStore('images').clear();
    tx.objectStore('meta').clear();
    tx.objectStore('dumpBackups').clear();
    await done;
  }

  async function estimate() {
    if (!navigator.storage?.estimate) return null;
    return navigator.storage.estimate();
  }

  async function requestPersistence() {
    if (!navigator.storage?.persist) return false;
    try { return await navigator.storage.persist(); }
    catch { return false; }
  }

  window.VPPLibraryDB = {
    name: DB_NAME,
    version: DB_VERSION,
    open,
    getAllEntries,
    getEntry,
    putEntry,
    getDumpRecord,
    getDump,
    putDump,
    deleteDump,
    getDumpBackupRecord,
    getDumpBackup,
    putDumpBackup,
    putDumpBackupIfMissing,
    deleteDumpBackup,
    getImageRecord,
    getImage,
    putImage,
    deleteImage,
    putBundle,
    getAllRecords,
    putRawRecords,
    clearStores,
    getKeys,
    count,
    getMeta,
    setMeta,
    clearAll,
    estimate,
    requestPersistence
  };
})();
