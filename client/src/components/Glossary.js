import React, { useState, useMemo } from 'react';

const GLOSSARY_DATA = [
  {
    term: 'Антитела',
    definition: 'Белки, вырабатываемые иммунной системой для распознавания и нейтрализации чужеродных веществ (антигенов), таких как бактерии и вирусы.',
    category: 'immunity'
  },
  {
    term: 'Антиген',
    definition: 'Вещество (обычно белок), которое иммунная система распознаёт как чужеродное и вырабатывает против него иммунный ответ.',
    category: 'immunity'
  },
  {
    term: 'Аттенуированная вакцина',
    definition: 'Вакцина, содержащая ослабленные (но живые) микроорганизмы. Примеры: БЦЖ, вакцина против кори.',
    category: 'vaccines'
  },
  {
    term: 'Бустерная доза',
    definition: 'Дополнительная доза вакцины, вводимая после завершения первичной вакцинации для усиления и продления иммунитета.',
    category: 'vaccination'
  },
  {
    term: 'Вакцина',
    definition: 'Биологический препарат, обеспечивающий активный иммунитет к определённому заболеванию. Содержит ослабленные или убитые микроорганизмы либо их части.',
    category: 'vaccines'
  },
  {
    term: 'Вакцинация',
    definition: 'Процесс введения вакцины в организм для формирования иммунитета к инфекционному заболеванию.',
    category: 'vaccination'
  },
  {
    term: 'Иммунизация',
    definition: 'Процесс, при котором человек становится защищённым от болезни. Может быть активной (вакцинация) или пассивной (введение готовых антител).',
    category: 'immunity'
  },
  {
    term: 'Иммунитет',
    definition: 'Способность организма защищаться от инфекционных заболеваний. Может быть врождённым или приобретённым (естественным или искусственным).',
    category: 'immunity'
  },
  {
    term: 'Инактивированная вакцина',
    definition: 'Вакцина, содержащая убитые микроорганизмы или их части. Не может вызвать заболевание. Примеры: вакцина против гриппа, гепатита A.',
    category: 'vaccines'
  },
  {
    term: 'Коллективный иммунитет',
    definition: 'Защита непривитых людей в обществе за счёт высокого процента вакцинированных. Снижает распространение инфекции.',
    category: 'immunity'
  },
  {
    term: 'Конъюгированная вакцина',
    definition: 'Вакцина, в которой антиген соединён с белком-носителем для усиления иммунного ответа. Примеры: пневмококковая, менингококковая.',
    category: 'vaccines'
  },
  {
    term: 'мРНК-вакцина',
    definition: 'Вакцина нового типа, содержащая матричную РНК с инструкциями для клеток производить антиген. Примеры: вакцины Pfizer и Moderna от COVID-19.',
    category: 'vaccines'
  },
  {
    term: 'Национальный календарь прививок',
    definition: 'Документ, утверждённый Минздравом, определяющий перечень обязательных прививок и сроки их проведения для граждан России.',
    category: 'vaccination'
  },
  {
    term: 'Побочные эффекты',
    definition: 'Нежелательные реакции на вакцину. Обычно лёгкие (покраснение, температура) и проходят самостоятельно.',
    category: 'vaccination'
  },
  {
    term: 'Противопоказания',
    definition: 'Состояния, при которых вакцинация не рекомендуется или должна быть отложена (аллергия на компоненты, острое заболевание).',
    category: 'vaccination'
  },
  {
    term: 'Ревакцинация',
    definition: 'Повторная вакцинация для восстановления или усиления иммунитета, полученного при первичной вакцинации.',
    category: 'vaccination'
  },
  {
    term: 'Рекомбинантная вакцина',
    definition: 'Вакцина, созданная методами генной инженерии. Содержит белки возбудителя, произведённые в лабораторных условиях.',
    category: 'vaccines'
  },
  {
    term: 'Сероконверсия',
    definition: 'Появление в крови антител к возбудителю после вакцинации или перенесённого заболевания.',
    category: 'immunity'
  },
  {
    term: 'Субъединичная вакцина',
    definition: 'Вакцина, содержащая только отдельные части микроорганизма (обычно белки), достаточные для формирования иммунитета.',
    category: 'vaccines'
  },
  {
    term: 'Токсоид (анатоксин)',
    definition: 'Инактивированный токсин бактерий, используемый для вакцинации. Примеры: дифтерийный и столбнячный анатоксины.',
    category: 'vaccines'
  },
  {
    term: 'Эффективность вакцины',
    definition: 'Показатель того, насколько вакцина снижает риск заболевания в контролируемых условиях испытаний.',
    category: 'vaccination'
  },
  {
    term: 'Векторная вакцина',
    definition: 'Вакцина, использующая безвредный вирус (вектор) для доставки генетического материала возбудителя. Примеры: Спутник V, AstraZeneca.',
    category: 'vaccines'
  }
];

const CATEGORIES = [
  { id: 'all', label: 'Все термины', icon: '📚' },
  { id: 'immunity', label: 'Иммунитет', icon: '🛡️' },
  { id: 'vaccines', label: 'Типы вакцин', icon: '💉' },
  { id: 'vaccination', label: 'Вакцинация', icon: '📋' }
];

function Glossary() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const filteredTerms = useMemo(() => {
    let result = GLOSSARY_DATA;

    if (category !== 'all') {
      result = result.filter(item => item.category === category);
    }

    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(item =>
        item.term.toLowerCase().includes(query) ||
        item.definition.toLowerCase().includes(query)
      );
    }

    return result.sort((a, b) => a.term.localeCompare(b.term, 'ru'));
  }, [search, category]);

  // Группировка по первой букве
  const groupedTerms = useMemo(() => {
    const groups = {};
    filteredTerms.forEach(item => {
      const letter = item.term[0].toUpperCase();
      if (!groups[letter]) {
        groups[letter] = [];
      }
      groups[letter].push(item);
    });
    return groups;
  }, [filteredTerms]);

  const letters = Object.keys(groupedTerms).sort((a, b) => a.localeCompare(b, 'ru'));

  return (
    <div className="glossary">
      <div className="section">
        <h2 className="section-title">
          <span className="icon">📖</span>
          Глоссарий терминов
        </h2>
        <p className="section-subtitle">
          Объяснение медицинских терминов, связанных с вакцинацией
        </p>

        {/* Поиск */}
        <div style={{ marginTop: '1.5rem' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Поиск термина..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: '400px' }}
          />
        </div>

        {/* Категории */}
        <div className="filter-group" style={{ marginTop: '1rem' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              className={`filter-btn ${category === cat.id ? 'active' : ''}`}
              onClick={() => setCategory(cat.id)}
            >
              <span style={{ marginRight: '0.5rem' }}>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="section">
        {filteredTerms.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>Ничего не найдено</h3>
            <p>Попробуйте изменить поисковый запрос</p>
          </div>
        ) : (
          <>
            {/* Алфавитный указатель */}
            <div style={{
              display: 'flex',
              gap: '0.5rem',
              flexWrap: 'wrap',
              marginBottom: '1.5rem',
              padding: '1rem',
              background: 'var(--bg-light)',
              borderRadius: 'var(--radius)'
            }}>
              {letters.map(letter => (
                <a
                  key={letter}
                  href={`#letter-${letter}`}
                  style={{
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '6px',
                    background: 'var(--bg-white)',
                    color: 'var(--primary)',
                    textDecoration: 'none',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    border: '1px solid var(--border)'
                  }}
                >
                  {letter}
                </a>
              ))}
            </div>

            {/* Термины по группам */}
            {letters.map(letter => (
              <div key={letter} id={`letter-${letter}`} style={{ marginBottom: '2rem' }}>
                <h3 style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  color: 'var(--primary)',
                  marginBottom: '1rem',
                  paddingBottom: '0.5rem',
                  borderBottom: '2px solid var(--primary)'
                }}>
                  {letter}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {groupedTerms[letter].map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '1.25rem',
                        background: 'var(--bg-light)',
                        borderRadius: 'var(--radius)',
                        borderLeft: '4px solid var(--primary)'
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        marginBottom: '0.5rem'
                      }}>
                        <h4 style={{
                          fontSize: '1.1rem',
                          fontWeight: '600',
                          color: 'var(--text-primary)'
                        }}>
                          {item.term}
                        </h4>
                        <span className={`badge ${
                          item.category === 'immunity' ? 'badge-success' :
                          item.category === 'vaccines' ? 'badge-primary' : 'badge-warning'
                        }`}>
                          {CATEGORIES.find(c => c.id === item.category)?.label}
                        </span>
                      </div>
                      <p style={{
                        color: 'var(--text-secondary)',
                        lineHeight: 1.6
                      }}>
                        {item.definition}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

export default Glossary;
