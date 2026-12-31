export type TestKind = "powder" | "skis" | "combo";
export type SkiStyle = "Классика" | "Конёк";
export type DeviceDirection = "higher" | "lower";

export interface TestRecord {
  id: string;
  kind: TestKind;
  date: string;
  time: string;
  city: string;
  track: string;
  style: SkiStyle;
  airTemp: string;
  snowTemp: string;
  humidity: string;
  snowType: string;
  snowStructure: string;
  powder: string;
  skiPair: string;
  speed: string;
  speedUnit: string;
  glideRating: number;
  deviceName: string;
  deviceModel: string;
  deviceUnit: string;
  deviceDirection: DeviceDirection;
  passes: string;
  measurements: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

const DB_NAME = "vyro-local";
const STORE_NAME = "tests";
const DB_VERSION = 1;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("Локальная база IndexedDB недоступна в этом браузере."));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("date", "date", { unique: false });
        store.createIndex("kind", "kind", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Не удалось открыть локальную базу."));
  });
}

export async function getTests(): Promise<TestRecord[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve((request.result as TestRecord[]).sort((a, b) =>
      `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`)
    ));
    request.onerror = () => reject(request.error ?? new Error("Не удалось загрузить испытания."));
    tx.oncomplete = () => db.close();
    tx.onerror = () => db.close();
  });
}

export async function saveTest(test: TestRecord): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(test);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error("Не удалось сохранить испытание.")); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error("Сохранение отменено.")); };
  });
}

export async function removeTest(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error("Не удалось удалить испытание.")); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error("Удаление отменено.")); };
  });
}
