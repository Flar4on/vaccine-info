import React, { useState } from 'react';

// Поликлиники г. Якутска (актуальные данные)
const YAKUTSK_CLINICS = [
  {
    id: 1,
    name: 'ГАУ РС(Я) «Поликлиника №1»',
    type: 'Взрослая',
    address: 'ул. Кирова, 19',
    phone: '+7 (4112) 42-86-09',
    registryPhone: '+7 (4112) 31-90-93',
    vaccines: ['Грипп', 'АДС-М', 'Гепатит B', 'Пневмококк', 'Корь'],
    workHours: 'Пн-Пт: 08:00-19:00, Сб-Вс: 09:00-16:00',
    vaccinationHours: 'Пн-Пт: 08:00-15:00',
    hasOnlineBooking: true,
    website: 'yktpol1.ru',
    district: 'Центральный округ'
  },
  {
    id: 2,
    name: 'ГАУ РС(Я) «Медицинский центр г. Якутска» — Поликлиническое отделение №1',
    type: 'Взрослая',
    address: 'ул. Кальвица, 3',
    phone: '+7 (4112) 50-80-05',
    registryPhone: '+7 (4112) 50-00-03',
    vaccines: ['Грипп', 'АДС-М', 'Гепатит B', 'Пневмококк'],
    workHours: 'Пн-Пт: 08:00-20:00, Сб: 09:00-17:00, Вс: 09:00-14:00',
    vaccinationHours: 'Пн-Пт: 08:00-16:00',
    hasOnlineBooking: true,
    website: 'mcy.mzsakha.ru',
    district: 'Автодорожный округ'
  },
  {
    id: 3,
    name: 'Республиканский центр общественного здоровья и медицинской профилактики',
    type: 'Взрослая',
    address: 'ул. Бестужева-Марлинского, 1',
    phone: '+7 (4112) 50-80-05',
    registryPhone: '+7 (4112) 50-00-03',
    vaccines: ['Грипп', 'Гепатит B', 'ВПЧ', 'Краснуха', 'Профилактика'],
    workHours: 'Пн-Пт: 08:00-18:00',
    vaccinationHours: 'Пн-Пт: 08:00-15:00',
    hasOnlineBooking: true,
    website: 'mcy.mzsakha.ru',
    district: 'Центральный округ'
  },
  {
    id: 4,
    name: 'ГБУ РС(Я) «Якутская городская больница №3»',
    type: 'Взрослая + Детская',
    address: 'ул. Лермонтова, 121',
    phone: '+7 (4112) 35-06-53',
    registryPhone: '+7 (4112) 35-06-53',
    vaccines: ['Грипп', 'АДС-М', 'Корь', 'Краснуха', 'Гепатит B', 'Детские прививки'],
    workHours: 'Пн-Пт: 08:00-20:00, Сб: 09:00-15:00, Вс: 09:00-12:00',
    vaccinationHours: 'Пн-Пт: 08:00-16:00',
    hasOnlineBooking: true,
    website: '',
    district: 'Строительный округ'
  },
  {
    id: 5,
    name: 'ГБУ РС(Я) «Якутская городская больница №2» — Детская поликлиника',
    type: 'Детская',
    address: 'ул. Можайского, 15/5',
    phone: '+7 (4112) 45-45-26',
    registryPhone: '+7 (4112) 45-40-98',
    vaccines: ['Все по нац. календарю', 'АКДС', 'Полиомиелит', 'Пневмококк', 'Гепатит B'],
    workHours: 'Пн-Пт: 08:00-20:00, Сб-Вс: 09:00-12:00 (дежурный врач)',
    vaccinationHours: 'Пн-Пт: 08:00-15:00',
    hasOnlineBooking: true,
    website: 'ygb2.mzsakha.ru',
    district: 'Гагаринский округ'
  },
  {
    id: 6,
    name: 'ГАУ РС(Я) «РБ №2 — ЦЭМП»',
    type: 'Экстренная помощь',
    address: 'ул. Петра Алексеева, 75',
    phone: '+7 (4112) 43-88-79',
    registryPhone: '+7 (4112) 43-88-80',
    vaccines: ['Бешенство', 'Столбняк', 'Экстренная профилактика'],
    workHours: 'Круглосуточно',
    vaccinationHours: 'Круглосуточно (экстренная)',
    hasOnlineBooking: false,
    website: '',
    district: 'Автодорожный округ'
  },
  {
    id: 7,
    name: 'ГАУ РС(Я) «РБ №1 — Национальный центр медицины»',
    type: 'Республиканская',
    address: 'Сергеляхское шоссе, 4',
    phone: '+7 (4112) 39-50-01',
    registryPhone: '+7 (4112) 39-52-83',
    vaccines: ['Все виды', 'Консультации иммунолога'],
    workHours: 'Пн-Пт: 08:00-17:00',
    vaccinationHours: 'По записи',
    hasOnlineBooking: true,
    website: 'rb1ncm.ru',
    district: 'Сергеляхское шоссе'
  },
];

function ClinicFinder() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterDistrict, setFilterDistrict] = useState('all');

  const districts = [...new Set(YAKUTSK_CLINICS.map(c => c.district))];

  const filteredClinics = YAKUTSK_CLINICS.filter(clinic => {
    const matchesSearch = searchQuery === '' ||
      clinic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      clinic.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      clinic.vaccines.some(v => v.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = filterType === 'all' ||
      (filterType === 'adult' && clinic.type === 'Взрослая') ||
      (filterType === 'child' && clinic.type === 'Детская') ||
      (filterType === 'special' && (clinic.type === 'Экстренная помощь' || clinic.type === 'Республиканская'));

    const matchesDistrict = filterDistrict === 'all' || clinic.district === filterDistrict;

    return matchesSearch && matchesType && matchesDistrict;
  });

  const getTypeColor = (type) => {
    switch(type) {
      case 'Детская': return '#10b981';
      case 'Экстренная помощь': return '#ef4444';
      case 'Республиканская': return '#8b5cf6';
      default: return '#0891b2';
    }
  };

  return (
    <div className="clinic-finder">
      <div className="section">
        <h2 className="section-title">
          <span className="icon">🏥</span>
          Где сделать прививку в Якутске
        </h2>
        <p className="section-subtitle">
          Государственные медицинские учреждения г. Якутска с услугами вакцинации
        </p>
      </div>

      {/* Фильтры */}
      <div className="section">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '1rem'
        }}>
          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Поиск</label>
            <input
              type="text"
              className="input"
              placeholder="Название, адрес или вакцина..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Тип учреждения</label>
            <select
              className="input"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">Все учреждения</option>
              <option value="adult">Взрослые поликлиники</option>
              <option value="child">Детские поликлиники</option>
              <option value="special">Республиканские / Экстренная</option>
            </select>
          </div>

          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Район</label>
            <select
              className="input"
              value={filterDistrict}
              onChange={(e) => setFilterDistrict(e.target.value)}
            >
              <option value="all">Все районы</option>
              {districts.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          color: 'var(--text-secondary)',
          fontSize: '0.9rem'
        }}>
          <span>Найдено: {filteredClinics.length} учреждений</span>
        </div>
      </div>

      {/* Список поликлиник */}
      <div className="section" style={{ padding: '1rem' }}>
        {filteredClinics.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>Ничего не найдено</h3>
            <p>Попробуйте изменить параметры поиска</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredClinics.map((clinic) => (
              <div
                key={clinic.id}
                className="card"
                style={{
                  cursor: 'default',
                  borderLeft: `4px solid ${getTypeColor(clinic.type)}`
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '1rem',
                  flexWrap: 'wrap',
                  gap: '0.5rem'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                      <h4 style={{
                        fontSize: '1.05rem',
                        fontWeight: '600',
                        color: 'var(--text-primary)',
                        margin: 0
                      }}>
                        {clinic.name}
                      </h4>
                      {clinic.hasOnlineBooking && (
                        <span style={{
                          background: '#dbeafe',
                          color: '#1d4ed8',
                          padding: '0.125rem 0.5rem',
                          borderRadius: '10px',
                          fontSize: '0.7rem',
                          fontWeight: '500'
                        }}>
                          Госуслуги
                        </span>
                      )}
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      📍 {clinic.address}
                    </p>
                  </div>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    background: `${getTypeColor(clinic.type)}20`,
                    color: getTypeColor(clinic.type),
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontWeight: '500'
                  }}>
                    {clinic.type}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '1rem',
                  marginBottom: '1rem'
                }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      📞 Регистратура
                    </div>
                    <a
                      href={`tel:${clinic.registryPhone.replace(/[^+\d]/g, '')}`}
                      style={{
                        color: 'var(--primary)',
                        textDecoration: 'none',
                        fontWeight: '600',
                        fontSize: '0.95rem'
                      }}
                    >
                      {clinic.registryPhone}
                    </a>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      🕐 Часы работы
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                      {clinic.workHours}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      💉 Прививочный кабинет
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '500' }}>
                      {clinic.vaccinationHours}
                    </div>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    Доступные вакцины:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                    {clinic.vaccines.map((v, i) => (
                      <span
                        key={i}
                        style={{
                          padding: '0.25rem 0.625rem',
                          background: '#f1f5f9',
                          color: 'var(--text-secondary)',
                          borderRadius: '12px',
                          fontSize: '0.8rem'
                        }}
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                </div>

                {clinic.website && (
                  <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                    <a
                      href={`https://${clinic.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--primary)', fontSize: '0.85rem' }}
                    >
                      🌐 {clinic.website}
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Как записаться */}
      <div className="section">
        <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          <span className="icon">📝</span>
          Как записаться на вакцинацию
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1rem'
        }}>
          <div className="info-box info">
            <span className="info-box-icon">🌐</span>
            <div className="info-box-content">
              <div className="info-box-title">Портал Госуслуг</div>
              <div className="info-box-text">
                <a href="https://gosuslugi.ru" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>
                  gosuslugi.ru
                </a>
                <br />
                Онлайн-запись к врачу и на вакцинацию
              </div>
            </div>
          </div>

          <div className="info-box success">
            <span className="info-box-icon">📞</span>
            <div className="info-box-content">
              <div className="info-box-title">Единый номер 122</div>
              <div className="info-box-text">
                Бесплатная горячая линия<br />
                Работает круглосуточно
              </div>
            </div>
          </div>

          <div className="info-box warning">
            <span className="info-box-icon">🏥</span>
            <div className="info-box-content">
              <div className="info-box-title">Контакт-центр МЦЯ</div>
              <div className="info-box-text">
                <strong>508-805</strong> или <strong>500-003</strong><br />
                Медицинский центр г. Якутска
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Документы */}
      <div className="section">
        <div className="info-box" style={{
          background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
          border: '1px solid #7dd3fc'
        }}>
          <span className="info-box-icon">📋</span>
          <div className="info-box-content">
            <div className="info-box-title">Документы для вакцинации</div>
            <div className="info-box-text">
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '0.5rem',
                marginTop: '0.5rem'
              }}>
                <div>✓ Паспорт</div>
                <div>✓ Полис ОМС</div>
                <div>✓ СНИЛС</div>
                <div>✓ Прививочный сертификат</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Важная информация */}
      <div className="section" style={{
        background: 'linear-gradient(135deg, #0891b2 0%, #0e7490 100%)',
        color: 'white',
        textAlign: 'center'
      }}>
        <h3 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>
          Прививки из национального календаря — бесплатно!
        </h3>
        <p style={{ opacity: 0.9, marginBottom: '1rem', fontSize: '0.95rem' }}>
          Для всех граждан России по полису ОМС
        </p>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          <span style={{
            display: 'inline-block',
            padding: '0.5rem 1rem',
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '20px',
            fontSize: '0.9rem'
          }}>
            📞 Единый номер: 122
          </span>
          <span style={{
            display: 'inline-block',
            padding: '0.5rem 1rem',
            background: 'rgba(255,255,255,0.2)',
            borderRadius: '20px',
            fontSize: '0.9rem'
          }}>
            🏥 Минздрав РС(Я): 8 800 100 14 03
          </span>
        </div>
      </div>

      {/* Источники */}
      <div className="section" style={{ background: '#f8fafc' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Данные актуальны на декабрь 2024. Перед визитом рекомендуем уточнить информацию по телефону.
        </p>
      </div>
    </div>
  );
}

export default ClinicFinder;
