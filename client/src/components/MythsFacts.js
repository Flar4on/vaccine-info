import React, { useState } from 'react';

const MYTHS_DATA = [
  {
    id: 1,
    myth: 'Вакцины вызывают аутизм',
    fact: 'Многочисленные исследования с участием миллионов детей не выявили никакой связи между вакцинами и аутизмом. Исходное исследование 1998 года было признано мошенничеством, а его автор лишён медицинской лицензии.',
    sources: 'WHO, CDC, множество рецензируемых исследований',
    category: 'safety'
  },
  {
    id: 2,
    myth: 'Лучше переболеть, чем прививаться',
    fact: 'Естественная инфекция может привести к тяжёлым осложнениям и даже смерти. Вакцины обеспечивают иммунитет без риска серьёзных последствий болезни. Например, корь может вызвать энцефалит в 1 случае из 1000.',
    sources: 'CDC, Роспотребнадзор',
    category: 'effectiveness'
  },
  {
    id: 3,
    myth: 'В вакцинах содержатся опасные вещества',
    fact: 'Все компоненты вакцин тщательно изучены и используются в безопасных дозах. Тиомерсал (ртутьсодержащий консервант) был удалён из большинства вакцин, хотя и не представлял опасности. Алюминий в вакцинах содержится в меньших количествах, чем мы получаем с пищей.',
    sources: 'FDA, ВОЗ',
    category: 'composition'
  },
  {
    id: 4,
    myth: 'Слишком много вакцин перегружают иммунную систему ребёнка',
    fact: 'Иммунная система способна реагировать на тысячи антигенов одновременно. Современные вакцины содержат гораздо меньше антигенов, чем вакцины прошлых лет, при этом защищают от большего числа болезней.',
    sources: 'Американская академия педиатрии',
    category: 'safety'
  },
  {
    id: 5,
    myth: 'Если все вокруг привиты, мне прививаться не нужно',
    fact: 'Коллективный иммунитет защищает тех, кто не может быть вакцинирован по медицинским показаниям. Отказ от прививок снижает уровень коллективного иммунитета и ставит под угрозу уязвимые группы населения.',
    sources: 'ВОЗ',
    category: 'effectiveness'
  },
  {
    id: 6,
    myth: 'Вакцины — это заговор фармкомпаний',
    fact: 'Вакцины — одно из наименее прибыльных направлений фармацевтики. Многие программы вакцинации субсидируются государством. Лечение болезней, которые предотвращают вакцины, обходится системе здравоохранения значительно дороже.',
    sources: 'Экономические исследования здравоохранения',
    category: 'other'
  },
  {
    id: 7,
    myth: 'Грипп — несерьёзное заболевание, прививка не нужна',
    fact: 'Грипп ежегодно вызывает сотни тысяч госпитализаций и десятки тысяч смертей по всему миру. Особенно опасен для пожилых, детей и людей с хроническими заболеваниями.',
    sources: 'ВОЗ, CDC',
    category: 'effectiveness'
  },
  {
    id: 8,
    myth: 'Вакцина против гриппа может вызвать грипп',
    fact: 'Инактивированные вакцины против гриппа не содержат живого вируса и физически не могут вызвать грипп. Лёгкие симптомы после вакцинации — это нормальная реакция иммунной системы.',
    sources: 'CDC',
    category: 'safety'
  },
  {
    id: 9,
    myth: 'Болезни, от которых прививают, уже не существуют',
    fact: 'Многие болезни редки именно благодаря вакцинации. При снижении охвата прививками они возвращаются. Примеры: вспышки кори в Европе и США после снижения вакцинации.',
    sources: 'ECDC, CDC',
    category: 'effectiveness'
  },
  {
    id: 10,
    myth: 'Взрослым прививки не нужны',
    fact: 'Иммунитет от детских прививок может ослабевать. Взрослым рекомендуется ревакцинация от дифтерии и столбняка каждые 10 лет, ежегодная прививка от гриппа, а также вакцинация от пневмококка после 65 лет.',
    sources: 'Минздрав РФ, CDC',
    category: 'other'
  }
];

const CATEGORIES = [
  { id: 'all', label: 'Все' },
  { id: 'safety', label: 'Безопасность' },
  { id: 'effectiveness', label: 'Эффективность' },
  { id: 'composition', label: 'Состав' },
  { id: 'other', label: 'Другое' }
];

function MythsFacts() {
  const [openId, setOpenId] = useState(null);
  const [filter, setFilter] = useState('all');

  const filteredMyths = filter === 'all'
    ? MYTHS_DATA
    : MYTHS_DATA.filter(m => m.category === filter);

  const toggleItem = (id) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="myths-facts">
      <div className="section">
        <h2 className="section-title">
          <span className="icon">🔍</span>
          Мифы и факты о вакцинации
        </h2>
        <p className="section-subtitle">
          Разбираем популярные заблуждения с научными доказательствами
        </p>

        <div className="info-box info" style={{ marginTop: '1.5rem' }}>
          <span className="info-box-icon">💡</span>
          <div className="info-box-content">
            <div className="info-box-title">Откуда берутся мифы?</div>
            <div className="info-box-text">
              Дезинформация о вакцинах часто распространяется в интернете. Мы собрали самые
              распространённые заблуждения и опровергли их на основе научных данных.
            </div>
          </div>
        </div>
      </div>

      <div className="section">
        {/* Фильтры */}
        <div className="filter-group" style={{ marginBottom: '1.5rem' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              className={`filter-btn ${filter === cat.id ? 'active' : ''}`}
              onClick={() => setFilter(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Аккордеон */}
        <div className="accordion">
          {filteredMyths.map(item => (
            <div key={item.id} className={`accordion-item ${openId === item.id ? 'open' : ''}`}>
              <div className="accordion-header" onClick={() => toggleItem(item.id)}>
                <div className="accordion-title">
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'var(--danger-light)',
                    color: 'var(--danger)',
                    fontSize: '0.9rem',
                    marginRight: '0.5rem'
                  }}>✕</span>
                  {item.myth}
                </div>
                <span className="accordion-icon">▼</span>
              </div>
              <div className="accordion-content">
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  marginBottom: '1rem'
                }}>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'var(--success-light)',
                    color: 'var(--success)',
                    fontSize: '0.9rem',
                    flexShrink: 0
                  }}>✓</span>
                  <div>
                    <strong style={{ color: 'var(--success)' }}>Факт:</strong>
                    <p style={{ marginTop: '0.25rem' }}>{item.fact}</p>
                  </div>
                </div>
                <div style={{
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                  paddingLeft: '2.5rem'
                }}>
                  <strong>Источники:</strong> {item.sources}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Дополнительная информация */}
      <div className="section">
        <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          <span className="icon">📚</span>
          Где искать достоверную информацию
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1rem'
        }}>
          <div className="card" style={{ cursor: 'default' }}>
            <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              Роспотребнадзор
            </h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Официальная информация о вакцинации в России
            </p>
          </div>
          <div className="card" style={{ cursor: 'default' }}>
            <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              ВОЗ (WHO)
            </h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Всемирная организация здравоохранения
            </p>
          </div>
          <div className="card" style={{ cursor: 'default' }}>
            <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              CDC
            </h4>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Центры по контролю заболеваний США
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MythsFacts;
