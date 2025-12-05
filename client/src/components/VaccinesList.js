import React, { useState, useMemo } from 'react';

function VaccinesList({ vaccines = [], loading, onVaccineClick }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all, calendar, international

  const filteredVaccines = useMemo(() => {
    let result = vaccines;

    // Фильтр по типу
    if (filter === 'calendar') {
      result = result.filter(v => v.inRussianCalendar);
    } else if (filter === 'international') {
      result = result.filter(v => !v.inRussianCalendar);
    }

    // Поиск
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(v =>
        v.name.toLowerCase().includes(query) ||
        v.fullName?.toLowerCase().includes(query) ||
        v.diseases.some(d => d.toLowerCase().includes(query)) ||
        v.description?.toLowerCase().includes(query)
      );
    }

    return result;
  }, [vaccines, filter, searchQuery]);

  if (loading) {
    return (
      <div className="vaccines-section">
        <div className="loading">
          <div className="spinner"></div>
          <span>Загрузка справочника вакцин...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="vaccines-section">
      <div className="vaccines-header">
        <h2>Справочник вакцин</h2>
        <div className="search-box">
          <input
            type="text"
            className="search-input"
            placeholder="Поиск по названию или заболеванию..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Все вакцины ({vaccines.length})
        </button>
        <button
          className={`filter-btn ${filter === 'calendar' ? 'active' : ''}`}
          onClick={() => setFilter('calendar')}
        >
          Национальный календарь РФ ({vaccines.filter(v => v.inRussianCalendar).length})
        </button>
        <button
          className={`filter-btn ${filter === 'international' ? 'active' : ''}`}
          onClick={() => setFilter('international')}
        >
          Международные ({vaccines.filter(v => !v.inRussianCalendar).length})
        </button>
      </div>

      {filteredVaccines.length === 0 ? (
        <div className="empty-state">
          <p>Вакцины не найдены</p>
          <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: '#666' }}>
            Попробуйте изменить параметры поиска
          </p>
        </div>
      ) : (
        <>
          <p style={{ marginBottom: '1rem', color: '#666', fontSize: '0.9rem' }}>
            Найдено вакцин: {filteredVaccines.length}
          </p>
          <div className="vaccines-grid">
            {filteredVaccines.map(vaccine => (
              <div
                key={vaccine.id}
                className={`vaccine-card ${vaccine.inRussianCalendar ? 'in-calendar' : ''}`}
                onClick={() => onVaccineClick(vaccine)}
              >
                <div className="vaccine-header">
                  <div>
                    <div className="vaccine-name">{vaccine.name}</div>
                    <div className="vaccine-type">{vaccine.type}</div>
                  </div>
                  {vaccine.inRussianCalendar && (
                    <span className="calendar-badge">Нац. календарь</span>
                  )}
                </div>

                <div className="vaccine-diseases">
                  {vaccine.diseases.map((disease, idx) => (
                    <span key={idx} className="disease-badge">{disease}</span>
                  ))}
                </div>

                <p className="vaccine-info">
                  {vaccine.description?.substring(0, 100)}...
                </p>

                <div className="vaccine-stats">
                  <div className="stat">
                    <div className="stat-label">Эффективность</div>
                    <div className="stat-value">{vaccine.efficacy}</div>
                  </div>
                  <div className="stat">
                    <div className="stat-label">Возраст</div>
                    <div className="stat-value">{vaccine.ageGroups?.[0]}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div style={{
        marginTop: '2rem',
        padding: '1.5rem',
        background: '#f0f7ff',
        borderRadius: '12px',
        border: '1px solid #c2d9fc'
      }}>
        <h3 style={{ marginBottom: '1rem', color: '#1a73e8' }}>О национальном календаре прививок</h3>
        <p style={{ lineHeight: 1.6, color: '#555' }}>
          Национальный календарь профилактических прививок — это документ, утверждённый
          Министерством здравоохранения РФ, который определяет сроки и порядок проведения
          вакцинации граждан России. Прививки из календаря делаются бесплатно в
          государственных поликлиниках.
        </p>
        <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
          Вакцины, отмеченные зелёной рамкой, входят в национальный календарь.
        </p>
      </div>
    </div>
  );
}

export default VaccinesList;
