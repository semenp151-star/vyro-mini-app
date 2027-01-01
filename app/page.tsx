"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Activity, ArrowLeft, BarChart3, BookOpen, CalendarDays, Check, ChevronRight, ClipboardList, Database, Edit3, FlaskConical, Home, Plus, Search, Settings, Snowflake, Trash2, Waves, X } from "lucide-react";
import { getTests, getPowders, getSkiPairs, removeTest, savePowder, saveTest, type PowderRecord, type SkiPairRecord, type TestKind, type TestRecord } from "@/lib/vyro-storage";
import EquipmentLibrary from "@/app/components/EquipmentLibrary";

const kindLabels: Record<TestKind, string> = {
  powder: "Испытание порошка",
  skis: "Испытание лыж",
  combo: "Лыжи + порошок",
};
const kindIcons = { powder: FlaskConical, skis: Snowflake, combo: Waves };
const emptyForm = (): Omit<TestRecord, "id" | "createdAt" | "updatedAt"> => {
  const now = new Date();
  return {
    kind: "powder", date: now.toISOString().slice(0, 10),
    time: now.toTimeString().slice(0, 5), city: "", track: "", style: "Конёк",
    airTemp: "", snowTemp: "", humidity: "", snowType: "", snowStructure: "",
    powder: "", skiPair: "", speed: "", speedUnit: "км/ч", glideRating: 5,
    deviceName: "", deviceModel: "", deviceUnit: "", deviceDirection: "higher",
    passes: "", measurements: "", notes: "",
  };
};

export default function HomePage() {
  const [records, setRecords] = useState<TestRecord[]>([]);
  const [powderCatalog, setPowderCatalog] = useState<PowderRecord[]>([]);
  const [skiCatalog, setSkiCatalog] = useState<SkiPairRecord[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("Главная");
  const [kindFilter, setKindFilter] = useState<"all" | TestKind>("all");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TestRecord | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function refresh() {
    try { setRecords(await getTests()); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Ошибка локальной базы."); }
    finally { setLoading(false); }
  }
  async function refreshCatalogs() {
    try {
      const [powderRows, skiRows] = await Promise.all([getPowders(), getSkiPairs()]);
      setPowderCatalog(powderRows);
      setSkiCatalog(skiRows);
      setCatalogLoading(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить справочники.");
      setCatalogLoading(false);
    }
  }
  useEffect(() => {
    void refresh();
    void refreshCatalogs();
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  const filtered = useMemo(() => records.filter((r) => {
    const matchesKind = kindFilter === "all" || r.kind === kindFilter;
    const haystack = [r.city, r.track, r.powder, r.skiPair, r.snowType, r.snowStructure, r.notes, kindLabels[r.kind]].join(" ").toLowerCase();
    return matchesKind && haystack.includes(query.toLowerCase().trim());
  }), [records, kindFilter, query]);

  function openNew(kind: TestKind) {
    void refreshCatalogs();
    setEditing(null); setForm({ ...emptyForm(), kind }); setError(""); setFormOpen(true); setTab("Испытания");
  }
  function openEdit(record: TestRecord) {
    void refreshCatalogs();
    setEditing(record); setForm({ ...record }); setError(""); setFormOpen(true);
  }
  async function submitForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.city.trim()) { setError("Укажи город — это обязательное поле."); return; }
    if ((form.kind === "powder" || form.kind === "combo") && !form.powder.trim()) { setError("Укажи название порошка."); return; }
    if ((form.kind === "skis" || form.kind === "combo") && !form.skiPair.trim()) { setError("Укажи пару лыж."); return; }
    const now = new Date().toISOString();
    const record: TestRecord = {
      ...form, id: editing?.id ?? crypto.randomUUID(),
      createdAt: editing?.createdAt ?? now, updatedAt: now,
    };
    try {
      if ((form.kind === "powder" || form.kind === "combo") && form.powder.trim() &&
          !powderCatalog.some(item => item.name.trim().toLocaleLowerCase() === form.powder.trim().toLocaleLowerCase())) {
        const powderName = form.powder.trim();
        await savePowder({
          id: crypto.randomUUID(), name: powderName, manufacturer: "", series: "",
          minTempC: "", maxTempC: "", description: "", stockAmount: "",
          stockUnit: "г", qrCode: "", createdAt: now, updatedAt: now,
        });
        await refreshCatalogs();
      }
      await saveTest(record);
      await refresh();
      setFormOpen(false); setEditing(null);
      setNotice(editing ? "Испытание обновлено" : "Испытание сохранено");
      window.setTimeout(() => setNotice(""), 2600);
    } catch (e) { setError(e instanceof Error ? e.message : "Не удалось сохранить."); }
  }
  async function deleteRecord(record: TestRecord) {
    if (!window.confirm("Удалить это испытание? Это действие нельзя отменить.")) return;
    try { await removeTest(record.id); await refresh(); setNotice("Испытание удалено"); window.setTimeout(() => setNotice(""), 2600); }
    catch (e) { setError(e instanceof Error ? e.message : "Не удалось удалить."); }
  }

  const count = records.length;
  const powders = new Set(records.map(r => r.powder.trim()).filter(Boolean)).size;
  const average = count ? (records.reduce((sum, r) => sum + r.glideRating, 0) / count).toFixed(1) : "—";
  const matchingSkiCatalog = skiCatalog.filter(pair => pair.style === form.style);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">V</div><div><div className="brand-name">VYRO<span>.</span></div><div className="brand-sub">SKI PERFORMANCE</div></div></div>
        <div className="local-status"><span className="status-dot" /> ЛОКАЛЬНО</div>
      </header>

      {tab === "Главная" && !formOpen && <>
        <section className="hero">
          <div className="hero-label"><span className="live-dot" /> PERFORMANCE LAB</div>
          <h1>ТВОЁ СКОЛЬЖЕНИЕ.<br/><span>ТВОИ РЕЗУЛЬТАТЫ.</span></h1>
          <p>Спортивная лаборатория лыжных гонок.</p>
          <div className="hero-bottom"><span>PUSH YOUR LIMITS</span><div className="hero-line"/><span>01 / 04</span></div>
        </section>
        <section className="section">
          <div className="section-heading"><div><div className="eyebrow">WORKSPACE</div><h2>Твоя лаборатория</h2></div><div className="round-icon"><Activity size={21}/></div></div>
          <div className="stats-grid">
            <div className="stat-card"><span>ВСЕГО ИСПЫТАНИЙ</span><strong>{loading ? "…" : count}</strong><small>Сохранено на устройстве</small></div>
            <div className="stat-card"><span>ПОРОШКИ</span><strong>{powders}</strong><small>В испытаниях</small></div>
            <div className="stat-card"><span>СРЕДНЕЕ СКОЛЬЖЕНИЕ</span><strong>{average}</strong><small>Из 10 баллов</small></div>
            <div className="stat-card"><span>РЕЖИМ</span><strong>OFF</strong><small>Подготовлено к офлайн-работе</small></div>
          </div>
        </section>
        <section className="section">
          <div className="section-heading"><div><div className="eyebrow">TEST CENTER</div><h2>Новые испытания</h2></div><button className="text-button" onClick={() => setTab("Испытания")}>Все <ChevronRight size={16}/></button></div>
          <div className="test-list">{(["powder","skis","combo"] as TestKind[]).map(k => { const Icon = kindIcons[k]; return <button className="test-card" key={k} onClick={() => openNew(k)}><div className="test-icon"><Icon size={22}/></div><div className="test-info"><strong>{kindLabels[k]}</strong><span>{k === "powder" ? "Проверка порошка и показаний прибора" : k === "skis" ? "Паспорт пары и оценка скольжения" : "Проверка конкретной комбинации"}</span></div><ChevronRight size={19} className="arrow"/></button>; })}</div>
        </section>
        <section className="feature-card"><div className="feature-icon"><BarChart3 size={25}/></div><div><div className="eyebrow">REAL TEST DATA</div><h3>Точные решения.<br/>На основе твоих тестов.</h3><p>VYRO не подставляет выдуманные результаты — база начинается с твоих испытаний.</p></div></section>
      </>}

      {(tab === "Испытания" || tab === "История") && !formOpen && <>
        <section className="page-heading"><div className="eyebrow">TEST CENTER / DATABASE</div><h1>{tab === "История" ? "История испытаний" : "Испытания"}</h1><p>Все записи хранятся локально на этом устройстве.</p></section>
        <div className="quick-actions">{(["powder","skis","combo"] as TestKind[]).map(k => { const Icon = kindIcons[k]; return <button key={k} className="quick-action" onClick={() => openNew(k)}><Icon size={18}/><span>Добавить<br/>{k === "powder" ? "порошок" : k === "skis" ? "лыжи" : "комбинацию"}</span><Plus size={16}/></button>; })}</div>
        <div className="search-wrap"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Поиск: порошок, город, трасса…"/>{query && <button onClick={() => setQuery("")}><X size={16}/></button>}</div>
        <div className="filter-row">{[["all","Все"],["powder","Порошки"],["skis","Лыжи"],["combo","Лыжи + порошок"]].map(([value,label]) => <button key={value} className={kindFilter === value ? "filter-chip selected" : "filter-chip"} onClick={() => setKindFilter(value as typeof kindFilter)}>{label}</button>)}</div>
        {error && <div className="error-box">{error}</div>}
        {loading ? <div className="empty-state">Загружаем локальную базу…</div> : filtered.length === 0 ? <div className="empty-state"><Database size={30}/><strong>{records.length ? "Ничего не найдено" : "Пока нет испытаний"}</strong><span>{records.length ? "Измени запрос или фильтр." : "Создай первое испытание — оно появится здесь."}</span></div> :
          <div className="records-list">{filtered.map(r => { const Icon = kindIcons[r.kind]; return <article className="record-card" key={r.id}><div className="record-top"><div className="record-icon"><Icon size={19}/></div><div className="record-main"><strong>{r.powder || r.skiPair || "Испытание"}</strong><span>{kindLabels[r.kind]} · {r.city}</span></div><div className="rating"><b>{r.glideRating}</b><small>/ 10</small></div></div><div className="record-meta"><span><CalendarDays size={13}/> {r.date}</span>{r.track && <span>{r.track}</span>}<span>{r.style}</span></div><div className="record-summary">{[r.airTemp && `Воздух ${r.airTemp}°C`,r.snowTemp && `Снег ${r.snowTemp}°C`,r.snowType,r.speed && `${r.speed} ${r.speedUnit}`].filter(Boolean).join(" · ")}</div>{r.notes && <p className="record-notes">{r.notes}</p>}<div className="record-actions"><button onClick={() => openEdit(r)}><Edit3 size={15}/> Изменить</button><button className="delete-action" onClick={() => void deleteRecord(r)}><Trash2 size={15}/> Удалить</button></div></article>; })}</div>}
      </>}

      {tab === "Поиск" && !formOpen && <section className="page-heading"><div className="eyebrow">PERSONAL DATA</div><h1>Поиск испытаний</h1><p>Поиск по сохранённой базе VYRO.</p><div className="search-wrap"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Порошок, город, трасса, снег…"/></div><button className="primary-button" onClick={() => setTab("Испытания")}>Показать {filtered.length} результатов <ChevronRight size={17}/></button></section>}
      {tab === "Статистика" && !formOpen && <section className="page-heading"><div className="eyebrow">ANALYTICS</div><h1>Статистика</h1><p>Только по реально сохранённым испытаниям. Рекомендации появятся после накопления данных.</p><div className="stats-grid"><div className="stat-card"><span>ИСПЫТАНИЯ</span><strong>{count}</strong></div><div className="stat-card"><span>СРЕДНЕЕ СКОЛЬЖЕНИЕ</span><strong>{average}</strong></div></div><div className="empty-state"><BarChart3 size={30}/><strong>{count ? "Данные будут расширены" : "Недостаточно данных"}</strong><span>VYRO не создаёт фиктивные рейтинги и TOP-5.</span></div></section>}
      {tab === "Справочники" && !formOpen && <EquipmentLibrary />}
      {tab === "Профиль" && !formOpen && <section className="page-heading"><div className="eyebrow">VYRO / ACCOUNT</div><h1>Профиль</h1><p>Единый аккаунт для WEB, Android и Telegram.</p><a className="primary-button" href="/login">Войти / создать VYRO ID <ChevronRight size={17}/></a><div className="info-panel"><strong>Локальное хранение</strong><span>Текущая WEB-версия продолжает сохранять испытания и справочники в IndexedDB этого браузера. Существующие локальные записи не удаляются.</span></div><div className="info-panel"><strong>Облачная платформа</strong><span>Серверная основа и регистрация VYRO ID добавлены в отдельную ветку разработки. После подключения Supabase появится общий аккаунт; двусторонняя синхронизация будет подключена следующим этапом.</span></div></section>}

      {formOpen && <section className="form-page"><div className="form-header"><button className="back-button" onClick={() => setFormOpen(false)}><ArrowLeft size={18}/> Назад</button><span className="eyebrow">{editing ? "EDIT TEST" : "NEW TEST"}</span></div><h1>{editing ? "Редактирование" : "Новое испытание"}</h1><div className="kind-switch">{(["powder","skis","combo"] as TestKind[]).map(k => <button key={k} className={form.kind === k ? "kind-option active" : "kind-option"} onClick={() => setForm(f => ({...f,kind:k}))}>{k === "powder" ? "Порошок" : k === "skis" ? "Лыжи" : "Лыжи + порошок"}</button>)}</div>
        <form onSubmit={submitForm}>
          <div className="form-section-title">ОСНОВНАЯ ИНФОРМАЦИЯ</div>
          <div className="field-grid"><label>Дата<input type="date" value={form.date} onChange={e => setForm(f=>({...f,date:e.target.value}))} required/></label><label>Время<input type="time" value={form.time} onChange={e => setForm(f=>({...f,time:e.target.value}))}/></label></div>
          <label>Город *<input value={form.city} onChange={e=>setForm(f=>({...f,city:e.target.value}))} placeholder="Например, Иматра" required/></label>
          <label>Трасса<input value={form.track} onChange={e=>setForm(f=>({...f,track:e.target.value}))} placeholder="Название трассы или участка"/></label>
          <label>Стиль лыж<select value={form.style} onChange={e=>setForm(f=>({...f,style:e.target.value as TestRecord["style"]}))}><option>Конёк</option><option>Классика</option></select></label>
          {(form.kind === "powder" || form.kind === "combo") && <label>Порошок *<input list="vyro-powder-options" value={form.powder} onChange={e=>setForm(f=>({...f,powder:e.target.value}))} placeholder="Начни вводить название или выбери из списка" required/><datalist id="vyro-powder-options">{powderCatalog.map(item=><option key={item.id} value={item.name}>{[item.manufacturer,item.series].filter(Boolean).join(" · ")}</option>)}</datalist>{catalogLoading ? <small>Загружаем каталог порошков…</small> : powderCatalog.length===0 ? <small>Каталог пока пуст. Введи название вручную — после сохранения испытания порошок автоматически появится в справочнике.</small> : <small>Поиск по каталогу: {powderCatalog.length} порошков. Можно также ввести новое название — оно сохранится в справочнике после испытания.</small>}</label>}
          {(form.kind === "skis" || form.kind === "combo") && <label>Пара лыж *<select value={form.skiPair} onChange={e=>setForm(f=>({...f,skiPair:e.target.value}))} required><option value="">Выбери пару лыж из паспорта</option>{form.skiPair && !skiCatalog.some(item=>item.name===form.skiPair) && <option value={form.skiPair}>{form.skiPair} · сохранённое название</option>}{matchingSkiCatalog.map(item=><option key={item.id} value={item.name}>{item.name}{item.brand ? ` · ${item.brand}` : ""}{item.model ? ` / ${item.model}` : ""}{item.lengthCm ? ` · ${item.lengthCm} см` : ""}</option>)}</select>{catalogLoading ? <small>Загружаем паспорта лыж…</small> : matchingSkiCatalog.length===0 ? <small>Нет пар с типом «{form.style}». Добавь подходящую пару во вкладке «Справочники».</small> : <small>Показаны пары для стиля «{form.style}» · {matchingSkiCatalog.length}</small>}</label>}
          <div className="form-section-title">УСЛОВИЯ СНЕГА И ПОГОДЫ</div>
          <div className="field-grid"><label>Температура воздуха, °C<input inputMode="decimal" value={form.airTemp} onChange={e=>setForm(f=>({...f,airTemp:e.target.value}))} placeholder="-5"/></label><label>Температура снега, °C<input inputMode="decimal" value={form.snowTemp} onChange={e=>setForm(f=>({...f,snowTemp:e.target.value}))} placeholder="-7"/></label><label>Влажность, %<input inputMode="decimal" value={form.humidity} onChange={e=>setForm(f=>({...f,humidity:e.target.value}))} placeholder="75"/></label><label>Тип снега<input value={form.snowType} onChange={e=>setForm(f=>({...f,snowType:e.target.value}))} placeholder="Свежий, старый…"/></label></div>
          <label>Структура снега<input value={form.snowStructure} onChange={e=>setForm(f=>({...f,snowStructure:e.target.value}))} placeholder="Крупный, мелкий, зернистый…"/></label>
          {form.kind === "powder" && <><div className="form-section-title">ИЗМЕРЕНИЯ ПРИБОРА</div><label>Название прибора<input value={form.deviceName} onChange={e=>setForm(f=>({...f,deviceName:e.target.value}))} placeholder="Название"/></label><div className="field-grid"><label>Модель<input value={form.deviceModel} onChange={e=>setForm(f=>({...f,deviceModel:e.target.value}))}/></label><label>Единица измерения<input value={form.deviceUnit} onChange={e=>setForm(f=>({...f,deviceUnit:e.target.value}))} placeholder="с / Н / баллы"/></label></div><label>Направление оценки<select value={form.deviceDirection} onChange={e=>setForm(f=>({...f,deviceDirection:e.target.value as TestRecord["deviceDirection"]}))}><option value="higher">Больше — лучше</option><option value="lower">Меньше — лучше</option></select></label><div className="field-grid"><label>Количество проходов<input inputMode="numeric" value={form.passes} onChange={e=>setForm(f=>({...f,passes:e.target.value}))}/></label><label>Измерения прибора<input value={form.measurements} onChange={e=>setForm(f=>({...f,measurements:e.target.value}))} placeholder="Например: 12,1; 11,8"/></label></div></>}
          <div className="form-section-title">РЕЗУЛЬТАТ</div><div className="field-grid"><label>Реальная скорость<input inputMode="decimal" value={form.speed} onChange={e=>setForm(f=>({...f,speed:e.target.value}))} placeholder="км/ч"/></label><label>Единица скорости<select value={form.speedUnit} onChange={e=>setForm(f=>({...f,speedUnit:e.target.value}))}><option>км/ч</option><option>м/с</option><option>сек</option></select></label></div>
          <label>Оценка скольжения: <b>{form.glideRating}/10</b><input type="range" min="1" max="10" value={form.glideRating} onChange={e=>setForm(f=>({...f,glideRating:Number(e.target.value)}))}/></label>
          <label>Комментарии<textarea rows={4} value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} placeholder="Поведение порошка, особенности скольжения…"/></label>
          {error && <div className="error-box">{error}</div>}<button className="primary-button submit-button" type="submit"><Check size={18}/>{editing ? "Сохранить изменения" : "Сохранить испытание"}</button>
        </form>
      </section>}

      {notice && <div className="toast"><Check size={16}/>{notice}</div>}
      <nav className="bottom-nav">{[{label:"Главная",icon:Home},{label:"Испытания",icon:ClipboardList},{label:"Поиск",icon:Search},{label:"Статистика",icon:BarChart3},{label:"Справочники",icon:BookOpen},{label:"Профиль",icon:Settings}].map(item=>{const Icon=item.icon;return <button key={item.label} className={tab===item.label?"nav-item active":"nav-item"} onClick={()=>{setFormOpen(false);setTab(item.label);}}><Icon size={20}/><span>{item.label}</span></button>;})}</nav>
    </main>
  );
}
