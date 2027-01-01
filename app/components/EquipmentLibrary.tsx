"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Bike, Check, Edit3, FlaskConical, Plus, Trash2, X } from "lucide-react";
import {
  getPowders, getSkiPairs, removePowder, removeSkiPair, savePowder, saveSkiPair,
  type PowderRecord, type SkiPairRecord, type SkiStyle,
} from "@/lib/vyro-storage";

type CatalogTab = "skis" | "powders";
const blankSki = (): Omit<SkiPairRecord, "id" | "createdAt" | "updatedAt"> => ({
  name: "", brand: "", model: "", lengthCm: "", style: "Конёк",
  stiffness: "", baseStructure: "", serialNumber: "", odometerKm: "", notes: "",
});
const blankPowder = (): Omit<PowderRecord, "id" | "createdAt" | "updatedAt"> => ({
  name: "", manufacturer: "", series: "", minTempC: "", maxTempC: "",
  description: "", stockAmount: "", stockUnit: "г", qrCode: "",
});

export default function EquipmentLibrary() {
  const [active, setActive] = useState<CatalogTab>("skis");
  const [skis, setSkis] = useState<SkiPairRecord[]>([]);
  const [powders, setPowders] = useState<PowderRecord[]>([]);
  const [powderQuery, setPowderQuery] = useState("");
  const [skiForm, setSkiForm] = useState(blankSki);
  const [powderForm, setPowderForm] = useState(blankPowder);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    try {
      const [nextSkis, nextPowders] = await Promise.all([getSkiPairs(), getPowders()]);
      setSkis(nextSkis);
      setPowders(nextPowders);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить справочники.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, []);

  const filteredPowders = powders.filter(item =>
    [item.name, item.manufacturer, item.series, item.description, item.qrCode]
      .join(" ").toLocaleLowerCase().includes(powderQuery.trim().toLocaleLowerCase())
  );

  function newEntry() {
    setEditingId(null);
    setError("");
    if (active === "skis") setSkiForm(blankSki());
    else setPowderForm(blankPowder());
    setFormOpen(true);
  }

  function editSki(item: SkiPairRecord) {
    const { id, createdAt, updatedAt, ...fields } = item;
    setEditingId(id);
    setSkiForm(fields);
    setFormOpen(true);
  }

  function editPowder(item: PowderRecord) {
    const { id, createdAt, updatedAt, ...fields } = item;
    setEditingId(id);
    setPowderForm(fields);
    setFormOpen(true);
  }

  async function submitSki(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const now = new Date().toISOString();
    const old = skis.find(item => item.id === editingId);
    try {
      await saveSkiPair({ ...skiForm, id: editingId ?? crypto.randomUUID(), createdAt: old?.createdAt ?? now, updatedAt: now });
      await refresh();
      setFormOpen(false);
      setNotice(editingId ? "Паспорт лыж обновлён" : "Пара лыж добавлена");
      setEditingId(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Не удалось сохранить пару лыж."); }
  }

  async function submitPowder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const now = new Date().toISOString();
    const old = powders.find(item => item.id === editingId);
    try {
      await savePowder({ ...powderForm, id: editingId ?? crypto.randomUUID(), createdAt: old?.createdAt ?? now, updatedAt: now });
      await refresh();
      setFormOpen(false);
      setNotice(editingId ? "Порошок обновлён" : "Порошок добавлен");
      setEditingId(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Не удалось сохранить порошок."); }
  }

  async function deleteSki(item: SkiPairRecord) {
    if (!window.confirm(`Удалить паспорт «${item.name}»?`)) return;
    try { await removeSkiPair(item.id); await refresh(); setNotice("Пара лыж удалена из справочника"); }
    catch (e) { setError(e instanceof Error ? e.message : "Не удалось удалить пару лыж."); }
  }

  async function deletePowder(item: PowderRecord) {
    if (!window.confirm(`Удалить порошок «${item.name}» из справочника?`)) return;
    try { await removePowder(item.id); await refresh(); setNotice("Порошок удалён из справочника"); }
    catch (e) { setError(e instanceof Error ? e.message : "Не удалось удалить порошок."); }
  }

  return (
    <section className="catalog-page">
      <div className="page-heading">
        <div className="eyebrow">VYRO / EQUIPMENT DATABASE</div>
        <h1>Справочники</h1>
        <p>Паспорта лыж и каталог порошков. Данные сохраняются на этом устройстве.</p>
      </div>
      <div className="catalog-tabs">
        <button className={active === "skis" ? "catalog-tab active" : "catalog-tab"} onClick={() => { setActive("skis"); setFormOpen(false); setError(""); }}>
          <Bike size={17}/> Лыжи <b>{skis.length}</b>
        </button>
        <button className={active === "powders" ? "catalog-tab active" : "catalog-tab"} onClick={() => { setActive("powders"); setFormOpen(false); setError(""); }}>
          <FlaskConical size={17}/> Порошки <b>{powders.length}</b>
        </button>
      </div>

      {formOpen ? (
        <div className="catalog-form-card">
          <div className="catalog-form-heading">
            <button className="back-button" type="button" onClick={() => setFormOpen(false)}><ArrowLeft size={17}/> К списку</button>
            <span className="eyebrow">{editingId ? "EDIT ENTRY" : "NEW ENTRY"}</span>
          </div>
          <h2>{active === "skis" ? (editingId ? "Изменить паспорт" : "Новая пара лыж") : (editingId ? "Изменить порошок" : "Новый порошок")}</h2>
          {active === "skis" ? (
            <form onSubmit={submitSki} className="catalog-form">
              <label>Название пары *<input required value={skiForm.name} onChange={e => setSkiForm(f => ({...f, name:e.target.value}))} placeholder="Например, Atomic Redster S9"/></label>
              <div className="field-grid">
                <label>Производитель<input value={skiForm.brand} onChange={e => setSkiForm(f => ({...f, brand:e.target.value}))} placeholder="Atomic"/></label>
                <label>Модель<input value={skiForm.model} onChange={e => setSkiForm(f => ({...f, model:e.target.value}))} placeholder="Redster S9"/></label>
                <label>Длина, см<input inputMode="numeric" value={skiForm.lengthCm} onChange={e => setSkiForm(f => ({...f, lengthCm:e.target.value}))} placeholder="192"/></label>
                <label>Стиль<select value={skiForm.style} onChange={e => setSkiForm(f => ({...f, style:e.target.value as SkiStyle}))}><option>Конёк</option><option>Классика</option></select></label>
                <label>Жёсткость<input value={skiForm.stiffness} onChange={e => setSkiForm(f => ({...f, stiffness:e.target.value}))} placeholder="Мягкие / средние / жёсткие"/></label>
                <label>Пробег, км<input inputMode="decimal" value={skiForm.odometerKm} onChange={e => setSkiForm(f => ({...f, odometerKm:e.target.value}))} placeholder="0"/></label>
              </div>
              <label>Структура скользящей поверхности<input value={skiForm.baseStructure} onChange={e => setSkiForm(f => ({...f, baseStructure:e.target.value}))} placeholder="Тип или номер структуры"/></label>
              <label>Серийный номер<input value={skiForm.serialNumber} onChange={e => setSkiForm(f => ({...f, serialNumber:e.target.value}))}/></label>
              <label>Заметки и обслуживание<textarea rows={3} value={skiForm.notes} onChange={e => setSkiForm(f => ({...f, notes:e.target.value}))} placeholder="Параметры, шлифовка, сервис…"/></label>
              {error && <div className="error-box">{error}</div>}
              <button className="primary-button submit-button" type="submit"><Check size={17}/> Сохранить паспорт</button>
            </form>
          ) : (
            <form onSubmit={submitPowder} className="catalog-form">
              <label>Название порошка *<input required value={powderForm.name} onChange={e => setPowderForm(f => ({...f, name:e.target.value}))} placeholder="Например, FC Powder"/></label>
              <div className="field-grid">
                <label>Производитель<input value={powderForm.manufacturer} onChange={e => setPowderForm(f => ({...f, manufacturer:e.target.value}))} placeholder="Производитель"/></label>
                <label>Серия / модель<input value={powderForm.series} onChange={e => setPowderForm(f => ({...f, series:e.target.value}))} placeholder="Серия"/></label>
                <label>От, °C<input inputMode="decimal" value={powderForm.minTempC} onChange={e => setPowderForm(f => ({...f, minTempC:e.target.value}))} placeholder="-10"/></label>
                <label>До, °C<input inputMode="decimal" value={powderForm.maxTempC} onChange={e => setPowderForm(f => ({...f, maxTempC:e.target.value}))} placeholder="-2"/></label>
                <label>Остаток<input inputMode="decimal" value={powderForm.stockAmount} onChange={e => setPowderForm(f => ({...f, stockAmount:e.target.value}))} placeholder="0"/></label>
                <label>Единица<select value={powderForm.stockUnit} onChange={e => setPowderForm(f => ({...f, stockUnit:e.target.value}))}><option>г</option><option>кг</option><option>шт.</option></select></label>
              </div>
              <label>Описание<textarea rows={3} value={powderForm.description} onChange={e => setPowderForm(f => ({...f, description:e.target.value}))} placeholder="Назначение и особенности порошка…"/></label>
              <label>QR-код / артикул (необязательно)<input value={powderForm.qrCode} onChange={e => setPowderForm(f => ({...f, qrCode:e.target.value}))} placeholder="Можно добавить позже"/></label>
              {error && <div className="error-box">{error}</div>}
              <button className="primary-button submit-button" type="submit"><Check size={17}/> Сохранить порошок</button>
            </form>
          )}
        </div>
      ) : (
        <>
          {active === "powders" && <div className="search-wrap"><input value={powderQuery} onChange={e => setPowderQuery(e.target.value)} placeholder="Поиск по названию, производителю, серии…"/></div>}
          <div className="catalog-toolbar">
            <span>{active === "skis" ? "МОИ ПАРЫ ЛЫЖ" : "МОИ ПОРОШКИ"}</span>
            <button className="catalog-add" onClick={newEntry}><Plus size={16}/> Добавить</button>
          </div>
          {error && <div className="error-box">{error}</div>}
          {loading ? <div className="empty-state">Загружаем справочники…</div> : active === "skis" ? (
            skis.length ? <div className="catalog-list">{skis.map(item => (
              <article className="catalog-card" key={item.id}>
                <div className="catalog-card-top"><div className="catalog-card-icon"><Bike size={19}/></div><div className="catalog-card-title"><strong>{item.name}</strong><span>{[item.brand,item.model].filter(Boolean).join(" · ") || "Производитель не указан"}</span></div><span className="catalog-style">{item.style}</span></div>
                <div className="catalog-details">{[item.lengthCm && `${item.lengthCm} см`,item.stiffness && `Жёсткость: ${item.stiffness}`,item.odometerKm && `Пробег: ${item.odometerKm} км`,item.baseStructure && `Структура: ${item.baseStructure}`].filter(Boolean).join("  ·  ")}</div>
                {item.serialNumber && <div className="catalog-details">Серийный № {item.serialNumber}</div>}
                {item.notes && <p className="catalog-notes">{item.notes}</p>}
                <div className="record-actions"><button onClick={() => editSki(item)}><Edit3 size={14}/> Изменить</button><button className="delete-action" onClick={() => void deleteSki(item)}><Trash2 size={14}/> Удалить</button></div>
              </article>
            ))}</div> : <div className="empty-state"><Bike size={29}/><strong>Пока нет пар лыж</strong><span>Добавь первую пару — создай её паспорт.</span></div>
          ) : (
            filteredPowders.length ? <div className="catalog-list">{filteredPowders.map(item => (
              <article className="catalog-card" key={item.id}>
                <div className="catalog-card-top"><div className="catalog-card-icon"><FlaskConical size={19}/></div><div className="catalog-card-title"><strong>{item.name}</strong><span>{[item.manufacturer,item.series].filter(Boolean).join(" · ") || "Производитель не указан"}</span></div></div>
                {(item.minTempC || item.maxTempC) && <div className="catalog-details">Рабочий диапазон: {item.minTempC || "—"}…{item.maxTempC || "—"} °C</div>}
                {item.stockAmount && <div className="catalog-details">Остаток: {item.stockAmount} {item.stockUnit}</div>}
                {item.description && <p className="catalog-notes">{item.description}</p>}
                {item.qrCode && <div className="catalog-details">QR / артикул: {item.qrCode}</div>}
                <div className="record-actions"><button onClick={() => editPowder(item)}><Edit3 size={14}/> Изменить</button><button className="delete-action" onClick={() => void deletePowder(item)}><Trash2 size={14}/> Удалить</button></div>
              </article>
            ))}</div> : <div className="empty-state"><FlaskConical size={29}/><strong>{powders.length ? "Ничего не найдено" : "Каталог пока пуст"}</strong><span>{powders.length ? "Попробуй изменить поисковый запрос." : "Добавь порошки, чтобы вести единый справочник."}</span></div>
          )}
        </>
      )}
      {notice && <div className="toast"><Check size={15}/>{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
    </section>
  );
}
