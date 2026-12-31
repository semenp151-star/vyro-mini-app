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

export interface SkiPairRecord {
  id: string;
  name: string;
  brand: string;
  model: string;
  lengthCm: string;
  style: SkiStyle;
  stiffness: string;
  baseStructure: string;
  serialNumber: string;
  odometerKm: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PowderRecord {
  id: string;
  name: string;
  manufacturer: string;
  series: string;
  minTempC: string;
  maxTempC: string;
  description: string;
  stockAmount: string;
  stockUnit: string;
  qrCode: string;
  createdAt: string;
  updatedAt: string;
}

const DB_NAME = "vyro-local";
const TESTS_STORE = "tests";
const SKIS_STORE = "skis";
const POWDERS_STORE = "powders";
const DB_VERSION = 2;

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("Локальная база IndexedDB недоступна в этом браузере."));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(TESTS_STORE)) {
        const tests = db.createObjectStore(TESTS_STORE, { keyPath: "id" });
        tests.createIndex("date", "date", { unique: false });
        tests.createIndex("kind", "kind", { unique: false });
      }
      if (!db.objectStoreNames.contains(SKIS_STORE)) {
        db.createObjectStore(SKIS_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(POWDERS_STORE)) {
        db.createObjectStore(POWDERS_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Не удалось открыть локальную базу."));
    request.onblocked = () => reject(new Error("Обновление базы ожидает закрытия другой вкладки VYRO."));
  });
}

function readAll<T>(storeName: string): Promise<T[]> {
  return openDatabase().then(db => new Promise<T[]>((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const request = tx.objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result as T[]);
    request.onerror = () => reject(request.error ?? new Error("Не удалось прочитать локальные данные."));
    tx.oncomplete = () => db.close();
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error("Ошибка чтения локальных данных.")); };
  }));
}

function writeRecord<T extends { id: string }>(storeName: string, record: T): Promise<void> {
  return openDatabase().then(db => new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).put(record);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error("Не удалось сохранить запись.")); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error("Сохранение отменено.")); };
  }));
}

function deleteRecord(storeName: string, id: string): Promise<void> {
  return openDatabase().then(db => new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error ?? new Error("Не удалось удалить запись.")); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error("Удаление отменено.")); };
  }));
}

export async function getTests(): Promise<TestRecord[]> {
  const rows = await readAll<TestRecord>(TESTS_STORE);
  return rows.sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));
}

export function saveTest(test: TestRecord): Promise<void> {
  return writeRecord(TESTS_STORE, test);
}

export function removeTest(id: string): Promise<void> {
  return deleteRecord(TESTS_STORE, id);
}

export async function getSkiPairs(): Promise<SkiPairRecord[]> {
  return (await readAll<SkiPairRecord>(SKIS_STORE)).sort((a, b) => a.name.localeCompare(b.name, "ru"));
}

export function saveSkiPair(pair: SkiPairRecord): Promise<void> {
  return writeRecord(SKIS_STORE, pair);
}

export function removeSkiPair(id: string): Promise<void> {
  return deleteRecord(SKIS_STORE, id);
}

export async function getPowders(): Promise<PowderRecord[]> {
  return (await readAll<PowderRecord>(POWDERS_STORE)).sort((a, b) => a.name.localeCompare(b.name, "ru"));
}

export function savePowder(powder: PowderRecord): Promise<void> {
  return writeRecord(POWDERS_STORE, powder);
}

export function removePowder(id: string): Promise<void> {
  return deleteRecord(POWDERS_STORE, id);
}
