
"use client";

import { useState } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  FlaskConical,
  Home,
  Menu,
  Plus,
  Search,
  Settings,
  Snowflake,
  Trophy,
  Waves,
} from "lucide-react";

const tests = [
  { name: "Испытание порошка", detail: "Проверка скольжения порошка", icon: FlaskConical },
  { name: "Испытание лыж", detail: "Сравнение пар лыж", icon: Snowflake },
  { name: "Лыжи + порошок", detail: "Проверка готовой комбинации", icon: Waves },
];

export default function HomePage() {
  const [tab, setTab] = useState("Главная");

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">V</div>
          <div>
            <div className="brand-name">VYRO<span>.</span></div>
            <div className="brand-sub">SKI PERFORMANCE</div>
          </div>
        </div>
        <button className="icon-button" aria-label="Меню">
          <Menu size={23} />
        </button>
      </header>

      <section className="hero">
        <div className="hero-label"><span className="live-dot" /> PERFORMANCE LAB</div>
        <h1>ТВОЁ СКОЛЬЖЕНИЕ.<br /><span>ТВОИ РЕЗУЛЬТАТЫ.</span></h1>
        <p>Спортивная лаборатория лыжных гонок.</p>
        <div className="hero-bottom">
          <span>PUSH YOUR LIMITS</span>
          <div className="hero-line" />
          <span>01 / 04</span>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">WORKSPACE</div>
            <h2>Твоя лаборатория</h2>
          </div>
          <div className="round-icon"><Activity size={21} /></div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span>ВСЕГО ТЕСТОВ</span>
            <strong>—</strong>
            <small>История испытаний</small>
          </div>
          <div className="stat-card">
            <span>ПОРОШКИ</span>
            <strong>—</strong>
            <small>В справочнике</small>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">TEST CENTER</div>
            <h2>Новые испытания</h2>
          </div>
          <button className="text-button" onClick={() => setTab("Испытания")}>
            Все <ArrowRight size={16} />
          </button>
        </div>

        <div className="test-list">
          {tests.map((test) => {
            const Icon = test.icon;
            return (
              <button className="test-card" key={test.name} onClick={() => setTab(test.name)}>
                <div className="test-icon"><Icon size={22} /></div>
                <div className="test-info">
                  <strong>{test.name}</strong>
                  <span>{test.detail}</span>
                </div>
                <ArrowRight size={19} className="arrow" />
              </button>
            );
          })}
        </div>
      </section>

      <section className="feature-card">
        <div className="feature-icon"><Trophy size={25} /></div>
        <div>
          <div className="eyebrow">SMART ANALYTICS</div>
          <h3>Точные решения.<br />На основе твоих тестов.</h3>
          <p>Сравнение результатов и поиск лучших комбинаций.</p>
        </div>
        <BarChart3 className="feature-decoration" size={76} />
      </section>

      <nav className="bottom-nav">
        {[
          { label: "Главная", icon: Home },
          { label: "Испытания", icon: FlaskConical },
          { label: "Поиск", icon: Search },
          { label: "Статистика", icon: BarChart3 },
          { label: "Профиль", icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              className={tab === item.label ? "nav-item active" : "nav-item"}
              onClick={() => setTab(item.label)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </main>
  );
}
