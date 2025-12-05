import React from 'react';

function HomePage({ onNavigate, vaccines }) {
  const calendarVaccines = vaccines.filter(v => v.inRussianCalendar);

  const features = [
    {
      id: 'calendar',
      icon: '📅',
      iconClass: 'primary',
      title: 'Персональный календарь',
      description: 'Введите дату рождения и получите индивидуальный график прививок для себя или ребёнка'
    },
    {
      id: 'quiz',
      icon: '✅',
      iconClass: 'success',
      title: 'Подбор вакцин',
      description: 'Ответьте на несколько вопросов и узнайте, какие прививки вам рекомендованы'
    },
    {
      id: 'vaccines',
      icon: '💊',
      iconClass: 'purple',
      title: 'Справочник вакцин',
      description: 'Подробная информация о всех вакцинах: состав, эффективность, побочные эффекты'
    },
    {
      id: 'myths',
      icon: '🔍',
      iconClass: 'warning',
      title: 'Мифы и факты',
      description: 'Разбираем популярные заблуждения о вакцинации с научными доказательствами'
    }
  ];

  const stats = [
    { value: vaccines.length + '+', label: 'вакцин в справочнике' },
    { value: calendarVaccines.length, label: 'в нац. календаре РФ' },
    { value: '12+', label: 'заболеваний предотвращают' }
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero" style={{
        background: 'linear-gradient(135deg, #f0fdfa 0%, #cffafe 50%, #e0e7ff 100%)',
        borderRadius: 'var(--radius-xl)',
        padding: '3rem 2rem',
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: '700',
          color: 'var(--text-primary)',
          marginBottom: '1rem',
          lineHeight: 1.2
        }}>
          Всё о вакцинации<br/>
          <span style={{ color: 'var(--primary)' }}>простым языком</span>
        </h1>
        <p style={{
          fontSize: '1.1rem',
          color: 'var(--text-secondary)',
          maxWidth: '600px',
          margin: '0 auto 2rem'
        }}>
          Бесплатная информационная платформа для повышения осведомлённости о профилактических прививках
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-lg" onClick={() => onNavigate('calendar')}>
            📅 Мой календарь прививок
          </button>
          <button className="btn btn-outline btn-lg" onClick={() => onNavigate('quiz')}>
            ✅ Пройти тест
          </button>
        </div>
      </section>

      {/* Stats */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        {stats.map((stat, idx) => (
          <div key={idx} className="section" style={{
            textAlign: 'center',
            padding: '1.5rem'
          }}>
            <div style={{
              fontSize: '2rem',
              fontWeight: '700',
              color: 'var(--primary)',
              marginBottom: '0.25rem'
            }}>
              {stat.value}
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {stat.label}
            </div>
          </div>
        ))}
      </section>

      {/* Features Grid */}
      <section className="section">
        <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>
          <span className="icon">🎯</span>
          Что вы можете узнать
        </h2>
        <div className="cards-grid">
          {features.map(feature => (
            <div
              key={feature.id}
              className="card"
              onClick={() => onNavigate(feature.id)}
            >
              <div className={`card-icon ${feature.iconClass}`}>
                {feature.icon}
              </div>
              <h3 className="card-title">{feature.title}</h3>
              <p className="card-text">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Info */}
      <section className="section">
        <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>
          <span className="icon">💡</span>
          Почему это важно
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          <div className="info-box info">
            <span className="info-box-icon">🛡️</span>
            <div className="info-box-content">
              <div className="info-box-title">Защита от болезней</div>
              <div className="info-box-text">
                Вакцинация — один из самых эффективных способов защиты от инфекционных заболеваний
              </div>
            </div>
          </div>
          <div className="info-box success">
            <span className="info-box-icon">👨‍👩‍👧‍👦</span>
            <div className="info-box-content">
              <div className="info-box-title">Коллективный иммунитет</div>
              <div className="info-box-text">
                Прививаясь, вы защищаете не только себя, но и тех, кто не может быть вакцинирован
              </div>
            </div>
          </div>
          <div className="info-box warning">
            <span className="info-box-icon">📋</span>
            <div className="info-box-content">
              <div className="info-box-title">Бесплатно по ОМС</div>
              <div className="info-box-text">
                Все прививки из национального календаря делаются бесплатно в государственных поликлиниках
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        background: 'var(--bg-gradient)',
        borderRadius: 'var(--radius-xl)',
        padding: '3rem 2rem',
        textAlign: 'center',
        color: 'white'
      }}>
        <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>
          Не знаете, какие прививки вам нужны?
        </h2>
        <p style={{ opacity: 0.9, marginBottom: '1.5rem', maxWidth: '500px', margin: '0 auto 1.5rem' }}>
          Пройдите короткий тест и получите персональные рекомендации
        </p>
        <button
          className="btn btn-lg"
          style={{ background: 'white', color: 'var(--primary)' }}
          onClick={() => onNavigate('quiz')}
        >
          Начать тест →
        </button>
      </section>
    </div>
  );
}

export default HomePage;
