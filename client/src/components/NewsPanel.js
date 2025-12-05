import React from 'react';

function NewsPanel({ news = [], loading, selectedRegion, onClearRegion }) {
  // Фильтруем новости по выбранному региону
  const filteredNews = selectedRegion
    ? news.filter(item => item.region?.id === selectedRegion.regionId)
    : news;

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const truncateText = (text, maxLength = 150) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  if (loading) {
    return (
      <div className="news-panel">
        <h2>Новости об эпидемиях</h2>
        <div className="loading">
          <div className="spinner"></div>
          <span>Загрузка новостей...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="news-panel">
      <h2>
        {selectedRegion ? (
          <>
            Новости: {selectedRegion.regionName}
            <button
              onClick={onClearRegion}
              style={{
                marginLeft: '1rem',
                padding: '0.25rem 0.5rem',
                fontSize: '0.8rem',
                border: '1px solid #ccc',
                borderRadius: '4px',
                background: '#fff',
                cursor: 'pointer'
              }}
            >
              Сбросить
            </button>
          </>
        ) : (
          'Последние новости об эпидемиях'
        )}
      </h2>

      {filteredNews.length === 0 ? (
        <div className="empty-state">
          <p>
            {selectedRegion
              ? 'Нет новостей для выбранного региона'
              : 'Новости загружаются или отсутствуют'}
          </p>
          <p style={{ fontSize: '0.85rem', marginTop: '1rem', color: '#666' }}>
            Попробуйте обновить страницу или выбрать другой регион на карте
          </p>
        </div>
      ) : (
        <div className="news-list">
          {filteredNews.slice(0, 20).map((item, index) => (
            <article
              key={item.id || index}
              className={`news-item severity-${item.severity || 'low'}`}
            >
              <h3>{item.title}</h3>
              <div className="news-meta">
                <span>{formatDate(item.pubDate)}</span>
                <span>•</span>
                <span>{item.source}</span>
              </div>
              <p style={{ fontSize: '0.9rem', color: '#555', lineHeight: 1.5 }}>
                {truncateText(item.description)}
              </p>
              <div style={{ marginTop: '0.5rem' }}>
                {item.region && (
                  <span className="news-region">{item.region.name}</span>
                )}
                {item.diseaseType && (
                  <span className="disease-tag">{item.diseaseType}</span>
                )}
              </div>
              {item.link && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-block',
                    marginTop: '0.5rem',
                    fontSize: '0.85rem',
                    color: '#1a73e8'
                  }}
                >
                  Читать далее →
                </a>
              )}
            </article>
          ))}
        </div>
      )}

      {!selectedRegion && news.length > 0 && (
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          background: '#f0f7ff',
          borderRadius: '8px',
          textAlign: 'center',
          fontSize: '0.85rem',
          color: '#666'
        }}>
          <p>Выберите регион на карте для фильтрации новостей</p>
        </div>
      )}
    </div>
  );
}

export default NewsPanel;
