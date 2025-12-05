import React, { useEffect, useState } from 'react';

// FAQ для вакцин (общие вопросы + специфичные)
const VACCINE_FAQ = {
  default: [
    {
      q: 'Можно ли делать прививку при простуде?',
      a: 'При лёгкой простуде без температуры вакцинация обычно разрешена. При повышенной температуре или тяжёлом течении рекомендуется отложить прививку до выздоровления.'
    },
    {
      q: 'Какие могут быть побочные эффекты?',
      a: 'Наиболее частые: покраснение и боль в месте укола, небольшое повышение температуры, усталость. Обычно проходят за 1-2 дня.'
    },
    {
      q: 'Можно ли мочить место укола?',
      a: 'Да, мочить можно. Не рекомендуется тереть мочалкой и посещать баню/сауну в первые сутки.'
    }
  ],
  'influenza': [
    {
      q: 'Почему нужно прививаться каждый год?',
      a: 'Вирус гриппа постоянно мутирует. Каждый год создаётся новая вакцина на основе прогноза ВОЗ о циркулирующих штаммах.'
    },
    {
      q: 'Когда лучше делать прививку от гриппа?',
      a: 'Оптимально — в сентябре-октябре, до начала сезона. Иммунитет формируется за 2-3 недели.'
    }
  ],
  'covid-19-sputnik': [
    {
      q: 'Можно ли употреблять алкоголь после прививки?',
      a: 'Рекомендуется воздержаться от алкоголя в течение 3 дней после каждой дозы для формирования полноценного иммунного ответа.'
    }
  ],
  'mmr': [
    {
      q: 'Безопасна ли вакцина для ребёнка?',
      a: 'Да, вакцина КПК используется десятилетиями и имеет отличный профиль безопасности. Возможна лёгкая сыпь через 5-12 дней — это нормальная реакция.'
    }
  ],
  'hepatitis-b': [
    {
      q: 'Нужна ли ревакцинация во взрослом возрасте?',
      a: 'Для большинства людей ревакцинация не требуется — иммунитет сохраняется очень долго. Исключение — медработники и люди из групп риска.'
    }
  ],
  'dtp': [
    {
      q: 'Почему после АКДС бывает сильная реакция?',
      a: 'Коклюшный компонент может вызывать более выраженные реакции. Современные бесклеточные вакцины (АаКДС) переносятся легче.'
    }
  ],
  'tick-borne-encephalitis': [
    {
      q: 'Сколько доз нужно для защиты?',
      a: 'Для полной защиты требуется 3 дозы. После первых двух доз (с интервалом 1-3 месяца) формируется базовый иммунитет. Третья доза через 9-12 месяцев закрепляет его.'
    }
  ]
};

function VaccineModal({ vaccine, onClose }) {
  const [activeTab, setActiveTab] = useState('info');
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!vaccine) return null;

  const faqItems = [
    ...(VACCINE_FAQ[vaccine.id] || []),
    ...VACCINE_FAQ.default
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{vaccine.name}</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.9rem' }}>
              {vaccine.fullName}
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--border)',
          padding: '0 2rem'
        }}>
          <button
            onClick={() => setActiveTab('info')}
            style={{
              padding: '1rem 1.5rem',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: '500',
              color: activeTab === 'info' ? 'var(--primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'info' ? '2px solid var(--primary)' : '2px solid transparent',
              marginBottom: '-1px'
            }}
          >
            Информация
          </button>
          <button
            onClick={() => setActiveTab('faq')}
            style={{
              padding: '1rem 1.5rem',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontWeight: '500',
              color: activeTab === 'faq' ? 'var(--primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === 'faq' ? '2px solid var(--primary)' : '2px solid transparent',
              marginBottom: '-1px'
            }}
          >
            Частые вопросы
          </button>
        </div>

        <div className="modal-body">
          {activeTab === 'info' && (
            <>
              {vaccine.inRussianCalendar && (
                <div style={{
                  background: 'var(--success-light)',
                  border: '1px solid #86efac',
                  borderRadius: 'var(--radius)',
                  padding: '0.75rem 1rem',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <span style={{ fontSize: '1.25rem' }}>✅</span>
                  <span style={{ color: '#166534', fontWeight: '500' }}>
                    Входит в национальный календарь прививок РФ
                  </span>
                </div>
              )}

              <div className="modal-section">
                <h3>Защищает от заболеваний</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {vaccine.diseases.map((disease, idx) => (
                    <span
                      key={idx}
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#cffafe',
                        color: 'var(--primary-dark)',
                        borderRadius: '20px',
                        fontSize: '0.9rem',
                        fontWeight: '500'
                      }}
                    >
                      {disease}
                    </span>
                  ))}
                </div>
              </div>

              <div className="modal-section">
                <h3>Описание</h3>
                <p>{vaccine.description}</p>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '1rem',
                marginBottom: '1.5rem'
              }}>
                <div className="modal-section" style={{ margin: 0 }}>
                  <h3>Тип вакцины</h3>
                  <p>{vaccine.type}</p>
                </div>
                <div className="modal-section" style={{ margin: 0 }}>
                  <h3>Эффективность</h3>
                  <p style={{ color: 'var(--success)', fontWeight: '600' }}>{vaccine.efficacy}</p>
                </div>
              </div>

              <div className="modal-section">
                <h3>Схема вакцинации</h3>
                <p>{vaccine.schedule}</p>
              </div>

              <div className="modal-section">
                <h3>Возрастные группы</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {vaccine.ageGroups?.map((group, idx) => (
                    <span key={idx} className="badge badge-warning">{group}</span>
                  ))}
                </div>
              </div>

              <div className="modal-section">
                <h3>Производители</h3>
                <p>{vaccine.manufacturer}</p>
              </div>

              <div className="modal-section">
                <h3>Страны производства</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {vaccine.countries?.map((country, idx) => (
                    <span key={idx} style={{
                      padding: '0.25rem 0.75rem',
                      background: 'var(--bg-light)',
                      borderRadius: '4px',
                      fontSize: '0.9rem'
                    }}>
                      {country}
                    </span>
                  ))}
                </div>
              </div>

              <div className="modal-section">
                <h3>Возможные побочные эффекты</h3>
                <ul style={{ paddingLeft: '1.25rem' }}>
                  {vaccine.sideEffects?.map((effect, idx) => (
                    <li key={idx}>{effect}</li>
                  ))}
                </ul>
              </div>

              <div className="modal-section">
                <h3>Условия хранения</h3>
                <p>Температура: {vaccine.storageTemp}</p>
              </div>
            </>
          )}

          {activeTab === 'faq' && (
            <div>
              <p style={{
                color: 'var(--text-secondary)',
                marginBottom: '1.5rem'
              }}>
                Ответы на частые вопросы о вакцине {vaccine.name}
              </p>

              <div className="accordion">
                {faqItems.map((item, idx) => (
                  <div
                    key={idx}
                    className={`accordion-item ${openFaq === idx ? 'open' : ''}`}
                  >
                    <div
                      className="accordion-header"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    >
                      <div className="accordion-title">
                        <span style={{ color: 'var(--primary)' }}>❓</span>
                        {item.q}
                      </div>
                      <span className="accordion-icon">▼</span>
                    </div>
                    <div className="accordion-content">
                      <p>{item.a}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            background: 'var(--warning-light)',
            border: '1px solid #fcd34d',
            borderRadius: 'var(--radius)'
          }}>
            <p style={{ fontSize: '0.9rem', color: '#92400e' }}>
              <strong>Важно:</strong> Данная информация носит справочный характер.
              Перед вакцинацией обязательно проконсультируйтесь с врачом.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VaccineModal;
