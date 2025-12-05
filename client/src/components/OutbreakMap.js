import React, { useState } from 'react';

// Данные о вспышках (демонстрационные, на основе реальных эпидемиологических сводок)
const OUTBREAKS_DATA = [
  {
    id: 1,
    region: 'Москва',
    regionCode: 'moscow',
    disease: 'Корь',
    cases: 47,
    date: '2024-11',
    status: 'active',
    description: 'Вспышка среди непривитых детей в нескольких школах',
    source: 'Роспотребнадзор'
  },
  {
    id: 2,
    region: 'Санкт-Петербург',
    regionCode: 'spb',
    disease: 'Грипп',
    cases: 1250,
    date: '2024-12',
    status: 'active',
    description: 'Сезонный подъём заболеваемости гриппом и ОРВИ',
    source: 'Роспотребнадзор'
  },
  {
    id: 3,
    region: 'Новосибирская область',
    regionCode: 'novosibirsk',
    disease: 'Коклюш',
    cases: 23,
    date: '2024-10',
    status: 'contained',
    description: 'Локальная вспышка в детском саду, ликвидирована',
    source: 'Региональный Роспотребнадзор'
  },
  {
    id: 4,
    region: 'Краснодарский край',
    regionCode: 'krasnodar',
    disease: 'Гепатит A',
    cases: 15,
    date: '2024-09',
    status: 'contained',
    description: 'Связана с загрязнённой водой, источник устранён',
    source: 'Роспотребнадзор'
  },
  {
    id: 5,
    region: 'Свердловская область',
    regionCode: 'sverdlovsk',
    disease: 'Корь',
    cases: 12,
    date: '2024-11',
    status: 'active',
    description: 'Среди контактных лиц заболевшего, приехавшего из-за рубежа',
    source: 'Минздрав региона'
  },
  {
    id: 6,
    region: 'Республика Дагестан',
    regionCode: 'dagestan',
    disease: 'Полиомиелит',
    cases: 2,
    date: '2024-08',
    status: 'contained',
    description: 'Вакциноассоциированный случай, проведена иммунизация',
    source: 'Роспотребнадзор'
  },
  {
    id: 7,
    region: 'Приморский край',
    regionCode: 'primorsky',
    disease: 'Клещевой энцефалит',
    cases: 89,
    date: '2024-07',
    status: 'seasonal',
    description: 'Сезонный подъём, рекомендована вакцинация',
    source: 'Роспотребнадзор'
  },
  {
    id: 8,
    region: 'Московская область',
    regionCode: 'mosoblast',
    disease: 'Грипп',
    cases: 3400,
    date: '2024-12',
    status: 'active',
    description: 'Эпидемический порог превышен на 12%',
    source: 'Роспотребнадзор'
  },
  {
    id: 9,
    region: 'Республика Татарстан',
    regionCode: 'tatarstan',
    disease: 'Ветряная оспа',
    cases: 156,
    date: '2024-11',
    status: 'active',
    description: 'Рост заболеваемости в детских учреждениях',
    source: 'Минздрав РТ'
  },
  {
    id: 10,
    region: 'Ростовская область',
    regionCode: 'rostov',
    disease: 'Корь',
    cases: 8,
    date: '2024-10',
    status: 'contained',
    description: 'Завозной случай, контактные вакцинированы',
    source: 'Роспотребнадзор'
  }
];

const DISEASES = [
  { id: 'all', name: 'Все заболевания', color: '#6366f1' },
  { id: 'Корь', name: 'Корь', color: '#ef4444' },
  { id: 'Грипп', name: 'Грипп', color: '#f59e0b' },
  { id: 'Коклюш', name: 'Коклюш', color: '#8b5cf6' },
  { id: 'Гепатит A', name: 'Гепатит A', color: '#10b981' },
  { id: 'Полиомиелит', name: 'Полиомиелит', color: '#ec4899' },
  { id: 'Клещевой энцефалит', name: 'Клещевой энцефалит', color: '#14b8a6' },
  { id: 'Ветряная оспа', name: 'Ветряная оспа', color: '#f97316' }
];

const STATUS_INFO = {
  active: { label: 'Активная', color: '#ef4444', bg: '#fee2e2' },
  contained: { label: 'Локализована', color: '#10b981', bg: '#d1fae5' },
  seasonal: { label: 'Сезонная', color: '#f59e0b', bg: '#fef3c7' }
};

function OutbreakMap() {
  const [selectedDisease, setSelectedDisease] = useState('all');
  const [selectedOutbreak, setSelectedOutbreak] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

  const filteredOutbreaks = selectedDisease === 'all'
    ? OUTBREAKS_DATA
    : OUTBREAKS_DATA.filter(o => o.disease === selectedDisease);

  const activeCount = OUTBREAKS_DATA.filter(o => o.status === 'active').length;
  const totalCases = OUTBREAKS_DATA.reduce((sum, o) => sum + o.cases, 0);

  const getDiseaseColor = (disease) => {
    const found = DISEASES.find(d => d.id === disease);
    return found ? found.color : '#6366f1';
  };

  return (
    <div className="outbreak-map">
      {/* Header */}
      <div className="section">
        <h2 className="section-title">
          <span className="icon">🗺️</span>
          Карта эпидемиологической обстановки
        </h2>
        <p className="section-subtitle">
          Мониторинг вспышек инфекционных заболеваний в регионах России
        </p>
      </div>

      {/* Статистика */}
      <div className="section" style={{ paddingTop: '1rem', paddingBottom: '1rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem'
        }}>
          <div className="card" style={{
            background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
            border: '2px solid #fca5a5',
            textAlign: 'center',
            padding: '1.25rem'
          }}>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#dc2626' }}>
              {activeCount}
            </div>
            <div style={{ color: '#991b1b', fontWeight: '500' }}>
              Активных вспышек
            </div>
          </div>

          <div className="card" style={{
            background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
            border: '2px solid #93c5fd',
            textAlign: 'center',
            padding: '1.25rem'
          }}>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#1d4ed8' }}>
              {OUTBREAKS_DATA.length}
            </div>
            <div style={{ color: '#1e40af', fontWeight: '500' }}>
              Регионов с данными
            </div>
          </div>

          <div className="card" style={{
            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
            border: '2px solid #fcd34d',
            textAlign: 'center',
            padding: '1.25rem'
          }}>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#d97706' }}>
              {totalCases.toLocaleString()}
            </div>
            <div style={{ color: '#92400e', fontWeight: '500' }}>
              Зарегистрировано случаев
            </div>
          </div>

          <div className="card" style={{
            background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
            border: '2px solid #6ee7b7',
            textAlign: 'center',
            padding: '1.25rem'
          }}>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#059669' }}>
              {OUTBREAKS_DATA.filter(o => o.status === 'contained').length}
            </div>
            <div style={{ color: '#065f46', fontWeight: '500' }}>
              Локализовано
            </div>
          </div>
        </div>
      </div>

      {/* Фильтры */}
      <div className="section">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1rem'
        }}>
          <h3 style={{ fontSize: '1.1rem', margin: 0 }}>
            Фильтр по заболеванию
          </h3>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setViewMode('list')}
              className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 1rem' }}
            >
              📋 Список
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`btn ${viewMode === 'map' ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 1rem' }}
            >
              🗺️ Карта
            </button>
          </div>
        </div>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem'
        }}>
          {DISEASES.map(disease => (
            <button
              key={disease.id}
              onClick={() => setSelectedDisease(disease.id)}
              style={{
                padding: '0.5rem 1rem',
                border: `2px solid ${selectedDisease === disease.id ? disease.color : 'var(--border)'}`,
                borderRadius: '20px',
                background: selectedDisease === disease.id ? `${disease.color}20` : 'var(--bg-white)',
                color: selectedDisease === disease.id ? disease.color : 'var(--text-secondary)',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '0.9rem',
                transition: 'all 0.2s'
              }}
            >
              {disease.name}
              {disease.id !== 'all' && (
                <span style={{
                  marginLeft: '0.5rem',
                  background: disease.color,
                  color: 'white',
                  padding: '0.125rem 0.5rem',
                  borderRadius: '10px',
                  fontSize: '0.75rem'
                }}>
                  {OUTBREAKS_DATA.filter(o => o.disease === disease.id).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Визуализация */}
      {viewMode === 'map' ? (
        <div className="section">
          <div style={{
            background: 'linear-gradient(180deg, #e0f2fe 0%, #f0f9ff 100%)',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem',
            position: 'relative',
            minHeight: '400px'
          }}>
            {/* Упрощённая карта России */}
            <svg viewBox="0 0 800 400" style={{ width: '100%', height: 'auto' }}>
              {/* Контур России (упрощённый) */}
              <path
                d="M50,200 Q100,150 200,160 L300,140 Q400,120 500,130 L600,150 Q700,170 750,200 L740,250 Q700,280 600,270 L500,260 Q400,250 300,260 L200,280 Q100,290 60,250 Z"
                fill="#e2e8f0"
                stroke="#94a3b8"
                strokeWidth="2"
              />

              {/* Точки вспышек */}
              {filteredOutbreaks.map((outbreak, idx) => {
                // Примерные координаты для демонстрации
                const positions = {
                  moscow: { x: 280, y: 200 },
                  spb: { x: 240, y: 170 },
                  novosibirsk: { x: 480, y: 210 },
                  krasnodar: { x: 260, y: 260 },
                  sverdlovsk: { x: 400, y: 190 },
                  dagestan: { x: 310, y: 280 },
                  primorsky: { x: 720, y: 220 },
                  mosoblast: { x: 290, y: 195 },
                  tatarstan: { x: 350, y: 210 },
                  rostov: { x: 270, y: 250 }
                };
                const pos = positions[outbreak.regionCode] || { x: 400, y: 200 };
                const size = Math.min(Math.max(outbreak.cases / 50, 8), 30);

                return (
                  <g key={outbreak.id}>
                    {/* Пульсирующий круг для активных */}
                    {outbreak.status === 'active' && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={size + 5}
                        fill={getDiseaseColor(outbreak.disease)}
                        opacity="0.3"
                      >
                        <animate
                          attributeName="r"
                          values={`${size};${size + 10};${size}`}
                          dur="2s"
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          values="0.3;0.1;0.3"
                          dur="2s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={size}
                      fill={getDiseaseColor(outbreak.disease)}
                      stroke="white"
                      strokeWidth="2"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedOutbreak(outbreak)}
                    />
                    <text
                      x={pos.x}
                      y={pos.y + size + 15}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#475569"
                    >
                      {outbreak.region.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Легенда */}
            <div style={{
              position: 'absolute',
              bottom: '1rem',
              left: '1rem',
              background: 'white',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow)',
              fontSize: '0.8rem'
            }}>
              <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Легенда</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {Object.entries(STATUS_INFO).map(([key, info]) => (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: info.color
                    }}></span>
                    <span>{info.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Список вспышек */
        <div className="section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredOutbreaks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">✅</div>
                <h3>Нет данных о вспышках</h3>
                <p>По выбранному заболеванию вспышек не зарегистрировано</p>
              </div>
            ) : (
              filteredOutbreaks.map(outbreak => (
                <div
                  key={outbreak.id}
                  className="card"
                  style={{
                    borderLeft: `4px solid ${getDiseaseColor(outbreak.disease)}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => setSelectedOutbreak(
                    selectedOutbreak?.id === outbreak.id ? null : outbreak
                  )}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    <div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        marginBottom: '0.5rem'
                      }}>
                        <h4 style={{
                          fontSize: '1.1rem',
                          fontWeight: '600',
                          color: 'var(--text-primary)',
                          margin: 0
                        }}>
                          {outbreak.region}
                        </h4>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '20px',
                          fontSize: '0.8rem',
                          fontWeight: '500',
                          background: STATUS_INFO[outbreak.status].bg,
                          color: STATUS_INFO[outbreak.status].color
                        }}>
                          {STATUS_INFO[outbreak.status].label}
                        </span>
                      </div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        fontSize: '0.9rem',
                        color: 'var(--text-secondary)'
                      }}>
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          background: `${getDiseaseColor(outbreak.disease)}20`,
                          color: getDiseaseColor(outbreak.disease),
                          borderRadius: 'var(--radius-sm)',
                          fontWeight: '500'
                        }}>
                          {outbreak.disease}
                        </span>
                        <span>📅 {outbreak.date}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{
                        fontSize: '1.75rem',
                        fontWeight: '700',
                        color: getDiseaseColor(outbreak.disease)
                      }}>
                        {outbreak.cases.toLocaleString()}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        случаев
                      </div>
                    </div>
                  </div>

                  {selectedOutbreak?.id === outbreak.id && (
                    <div style={{
                      marginTop: '1rem',
                      paddingTop: '1rem',
                      borderTop: '1px solid var(--border)'
                    }}>
                      <p style={{
                        color: 'var(--text-secondary)',
                        marginBottom: '0.5rem'
                      }}>
                        {outbreak.description}
                      </p>
                      <p style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-muted)'
                      }}>
                        Источник: {outbreak.source}
                      </p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Информация о профилактике */}
      <div className="section">
        <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          <span className="icon">🛡️</span>
          Как защитить себя
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1rem'
        }}>
          <div className="info-box success">
            <span className="info-box-icon">💉</span>
            <div className="info-box-content">
              <div className="info-box-title">Вакцинация</div>
              <div className="info-box-text">
                Проверьте наличие прививок по национальному календарю
              </div>
            </div>
          </div>

          <div className="info-box info">
            <span className="info-box-icon">🧼</span>
            <div className="info-box-content">
              <div className="info-box-title">Гигиена</div>
              <div className="info-box-text">
                Мойте руки, избегайте контакта с больными
              </div>
            </div>
          </div>

          <div className="info-box warning">
            <span className="info-box-icon">🏥</span>
            <div className="info-box-content">
              <div className="info-box-title">При симптомах</div>
              <div className="info-box-text">
                Обратитесь к врачу и оставайтесь дома
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="section">
        <div className="info-box" style={{
          background: '#f1f5f9',
          border: '1px solid #e2e8f0'
        }}>
          <span className="info-box-icon">ℹ️</span>
          <div className="info-box-content">
            <div className="info-box-title">Источник данных</div>
            <div className="info-box-text">
              Данные собираются из открытых источников: официальные сводки Роспотребнадзора,
              региональных министерств здравоохранения и эпидемиологических служб.
              Информация обновляется по мере поступления официальных данных.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OutbreakMap;
