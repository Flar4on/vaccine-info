import React, { useState, useMemo } from 'react';

// Национальный календарь прививок РФ с улучшенной структурой
const VACCINATION_SCHEDULE = [
  {
    id: 1,
    ageMonths: 0,
    ageDays: 1,
    label: 'Первые 24 часа',
    ageGroup: 'newborn',
    vaccines: [
      { name: 'Гепатит B', dose: '1-я доза', required: true }
    ]
  },
  {
    id: 2,
    ageMonths: 0,
    ageDays: 5,
    label: '3-7 день',
    ageGroup: 'newborn',
    vaccines: [
      { name: 'БЦЖ-М или БЦЖ', dose: 'первичная', required: true }
    ]
  },
  {
    id: 3,
    ageMonths: 1,
    label: '1 месяц',
    ageGroup: 'infant',
    vaccines: [
      { name: 'Гепатит B', dose: '2-я доза', required: true }
    ]
  },
  {
    id: 4,
    ageMonths: 2,
    label: '2 месяца',
    ageGroup: 'infant',
    vaccines: [
      { name: 'Пневмококковая', dose: '1-я доза', required: true }
    ]
  },
  {
    id: 5,
    ageMonths: 3,
    label: '3 месяца',
    ageGroup: 'infant',
    vaccines: [
      { name: 'АКДС', dose: '1-я доза', required: true },
      { name: 'Полиомиелит', dose: '1-я доза', required: true },
      { name: 'Гемофильная инфекция', dose: '1-я доза', required: false }
    ]
  },
  {
    id: 6,
    ageMonths: 4.5,
    label: '4,5 месяца',
    ageGroup: 'infant',
    vaccines: [
      { name: 'АКДС', dose: '2-я доза', required: true },
      { name: 'Полиомиелит', dose: '2-я доза', required: true },
      { name: 'Пневмококковая', dose: '2-я доза', required: true },
      { name: 'Гемофильная инфекция', dose: '2-я доза', required: false }
    ]
  },
  {
    id: 7,
    ageMonths: 6,
    label: '6 месяцев',
    ageGroup: 'infant',
    vaccines: [
      { name: 'АКДС', dose: '3-я доза', required: true },
      { name: 'Полиомиелит', dose: '3-я доза', required: true },
      { name: 'Гепатит B', dose: '3-я доза', required: true },
      { name: 'Гемофильная инфекция', dose: '3-я доза', required: false }
    ]
  },
  {
    id: 8,
    ageMonths: 12,
    label: '12 месяцев',
    ageGroup: 'toddler',
    vaccines: [
      { name: 'Корь, краснуха, паротит', dose: '1-я доза', required: true }
    ]
  },
  {
    id: 9,
    ageMonths: 15,
    label: '15 месяцев',
    ageGroup: 'toddler',
    vaccines: [
      { name: 'Пневмококковая', dose: 'ревакцинация', required: true }
    ]
  },
  {
    id: 10,
    ageMonths: 18,
    label: '18 месяцев',
    ageGroup: 'toddler',
    vaccines: [
      { name: 'АКДС', dose: '1-я ревакцинация', required: true },
      { name: 'Полиомиелит', dose: '1-я ревакцинация', required: true },
      { name: 'Гемофильная инфекция', dose: 'ревакцинация', required: false }
    ]
  },
  {
    id: 11,
    ageMonths: 20,
    label: '20 месяцев',
    ageGroup: 'toddler',
    vaccines: [
      { name: 'Полиомиелит', dose: '2-я ревакцинация', required: true }
    ]
  },
  {
    id: 12,
    ageMonths: 72,
    label: '6 лет',
    ageGroup: 'child',
    vaccines: [
      { name: 'Корь, краснуха, паротит', dose: 'ревакцинация', required: true }
    ]
  },
  {
    id: 13,
    ageMonths: 84,
    label: '6-7 лет',
    ageGroup: 'child',
    vaccines: [
      { name: 'АДС-М', dose: '2-я ревакцинация', required: true },
      { name: 'БЦЖ', dose: 'ревакцинация', required: false }
    ]
  },
  {
    id: 14,
    ageMonths: 168,
    label: '14 лет',
    ageGroup: 'teen',
    vaccines: [
      { name: 'АДС-М', dose: '3-я ревакцинация', required: true },
      { name: 'Полиомиелит', dose: '3-я ревакцинация', required: true }
    ]
  }
];

// Прививки для взрослых (повторяющиеся)
const ADULT_VACCINES = [
  {
    name: 'АДС-М',
    description: 'Дифтерия и столбняк',
    intervalYears: 10,
    required: true,
    note: 'Каждые 10 лет'
  },
  {
    name: 'Грипп',
    description: 'Сезонный грипп',
    intervalYears: 1,
    required: false,
    note: 'Ежегодно осенью'
  },
  {
    name: 'Пневмококковая',
    description: 'Для групп риска',
    intervalYears: 5,
    required: false,
    note: 'Для людей 65+ и групп риска'
  }
];

const AGE_GROUP_NAMES = {
  newborn: 'Новорождённый',
  infant: 'До года',
  toddler: 'Ранний возраст',
  child: 'Дошкольник',
  teen: 'Подросток',
  adult: 'Взрослый'
};

function VaccineCalendar() {
  const [birthDate, setBirthDate] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [filter, setFilter] = useState('all'); // all, upcoming, missed

  const calculateAge = (birthDateStr) => {
    const birth = new Date(birthDateStr);
    const today = new Date();

    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalMonths = years * 12 + months;
    return { years, months, days, totalMonths };
  };

  const personalSchedule = useMemo(() => {
    if (!birthDate) return { items: [], stats: { completed: 0, upcoming: 0, missed: 0 } };

    const birth = new Date(birthDate);
    const today = new Date();
    const age = calculateAge(birthDate);

    let completed = 0, upcoming = 0, missed = 0;

    const items = VACCINATION_SCHEDULE.map(item => {
      const vaccineDate = new Date(birth);
      vaccineDate.setMonth(vaccineDate.getMonth() + Math.floor(item.ageMonths));

      // Добавляем дни для первых прививок
      if (item.ageDays) {
        vaccineDate.setDate(birth.getDate() + item.ageDays);
      } else {
        // Для дробных месяцев (4.5)
        const fractionalDays = (item.ageMonths % 1) * 30;
        if (fractionalDays > 0) {
          vaccineDate.setDate(vaccineDate.getDate() + Math.round(fractionalDays));
        }
      }

      const isPast = vaccineDate < today;
      const daysDiff = Math.ceil((vaccineDate - today) / (1000 * 60 * 60 * 24));

      let status;
      if (isPast) {
        // Прошедшие прививки - предполагаем сделаны если возраст прошёл
        status = 'completed';
        completed++;
      } else if (daysDiff <= 90) {
        // В ближайшие 3 месяца
        status = 'upcoming';
        upcoming++;
      } else {
        status = 'future';
      }

      return {
        ...item,
        date: vaccineDate,
        status,
        daysDiff,
        formattedDate: vaccineDate.toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })
      };
    });

    return {
      items,
      stats: { completed, upcoming, missed },
      isAdult: age.years >= 18
    };
  }, [birthDate]);

  // Расчёт прививок для взрослых
  const adultVaccines = useMemo(() => {
    if (!birthDate || !personalSchedule.isAdult) return [];

    const age = calculateAge(birthDate);
    const today = new Date();

    return ADULT_VACCINES.map(vaccine => {
      // Рассчитываем когда была последняя прививка (предположительно)
      const lastDoseAge = Math.floor(age.years / vaccine.intervalYears) * vaccine.intervalYears;
      const nextDoseAge = lastDoseAge + vaccine.intervalYears;
      const yearsUntilNext = nextDoseAge - age.years;

      const nextDate = new Date(today);
      nextDate.setFullYear(nextDate.getFullYear() + yearsUntilNext);

      let status;
      if (yearsUntilNext <= 0) {
        status = 'due'; // Пора делать
      } else if (yearsUntilNext <= 1) {
        status = 'upcoming'; // В этом году
      } else {
        status = 'future';
      }

      return {
        ...vaccine,
        nextDate,
        yearsUntilNext,
        status
      };
    });
  }, [birthDate, personalSchedule.isAdult]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (birthDate) {
      setShowCalendar(true);
    }
  };

  const age = birthDate ? calculateAge(birthDate) : null;

  const filteredItems = personalSchedule.items.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return item.status === 'upcoming';
    if (filter === 'completed') return item.status === 'completed';
    return true;
  });

  return (
    <div className="vaccine-calendar">
      <div className="section">
        <h2 className="section-title">
          <span className="icon">📅</span>
          Персональный календарь прививок
        </h2>
        <p className="section-subtitle">
          Введите дату рождения для расчёта индивидуального графика вакцинации по национальному календарю РФ
        </p>

        <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
          <div style={{
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap',
            alignItems: 'flex-end'
          }}>
            <div className="input-group" style={{ margin: 0, flex: '1', minWidth: '200px', maxWidth: '300px' }}>
              <label className="input-label">Дата рождения</label>
              <input
                type="date"
                className="input"
                value={birthDate}
                onChange={(e) => {
                  setBirthDate(e.target.value);
                  setShowCalendar(false);
                }}
                max={new Date().toISOString().split('T')[0]}
                required
                style={{ fontSize: '1rem', padding: '0.75rem 1rem' }}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg">
              Рассчитать график
            </button>
          </div>
        </form>
      </div>

      {age && showCalendar && (
        <>
          {/* Информация о возрасте */}
          <div className="section" style={{ paddingTop: '1rem', paddingBottom: '1rem' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem'
            }}>
              <div className="card" style={{
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                color: 'white',
                textAlign: 'center',
                padding: '1.5rem'
              }}>
                <div style={{ fontSize: '2.5rem', fontWeight: '700', marginBottom: '0.25rem' }}>
                  {age.years > 0 ? age.years : age.months}
                </div>
                <div style={{ opacity: 0.9 }}>
                  {age.years > 0 ? getYearWord(age.years) : getMonthWord(age.months)}
                </div>
              </div>

              <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--success)', marginBottom: '0.25rem' }}>
                  {personalSchedule.stats.completed}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  Пройдено этапов
                </div>
              </div>

              <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--warning)', marginBottom: '0.25rem' }}>
                  {personalSchedule.stats.upcoming}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  Ближайшие прививки
                </div>
              </div>
            </div>
          </div>

          {/* Прививки для взрослых */}
          {personalSchedule.isAdult && (
            <div className="section">
              <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
                <span className="icon">💉</span>
                Рекомендуемые прививки для взрослых
              </h3>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '1rem'
              }}>
                {adultVaccines.map((vaccine, idx) => (
                  <div
                    key={idx}
                    className="card"
                    style={{
                      borderLeft: `4px solid ${
                        vaccine.status === 'due' ? 'var(--danger)' :
                        vaccine.status === 'upcoming' ? 'var(--warning)' :
                        'var(--border)'
                      }`
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <div>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.25rem' }}>
                          {vaccine.name}
                        </h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {vaccine.description}
                        </p>
                      </div>
                      <span className={`badge ${
                        vaccine.status === 'due' ? 'badge-danger' :
                        vaccine.status === 'upcoming' ? 'badge-warning' :
                        'badge-secondary'
                      }`}>
                        {vaccine.status === 'due' ? 'Пора!' :
                         vaccine.status === 'upcoming' ? 'Скоро' :
                         `Через ${vaccine.yearsUntilNext} ${getYearWord(vaccine.yearsUntilNext)}`}
                      </span>
                    </div>
                    <div style={{
                      fontSize: '0.9rem',
                      color: 'var(--text-secondary)',
                      padding: '0.5rem 0.75rem',
                      background: 'var(--bg-light)',
                      borderRadius: 'var(--radius-sm)'
                    }}>
                      {vaccine.note}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Детский календарь */}
          {!personalSchedule.isAdult && (
            <div className="section">
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                gap: '1rem'
              }}>
                <h3 className="section-title" style={{ fontSize: '1.25rem', margin: 0 }}>
                  График вакцинации
                </h3>

                {/* Фильтры */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[
                    { id: 'all', label: 'Все' },
                    { id: 'upcoming', label: 'Ближайшие' },
                    { id: 'completed', label: 'Пройденные' }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setFilter(f.id)}
                      className={`btn ${filter === f.id ? 'btn-primary' : 'btn-outline'}`}
                      style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Легенда */}
              <div style={{
                display: 'flex',
                gap: '1.5rem',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                padding: '0.75rem 1rem',
                background: 'var(--bg-light)',
                borderRadius: 'var(--radius)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: 'var(--success)'
                  }}></span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Пройдено</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: 'var(--warning)'
                  }}></span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Ближайшие (до 3 мес.)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: 'var(--border)'
                  }}></span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Будущие</span>
                </div>
              </div>

              {/* Карточки прививок */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {filteredItems.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📋</div>
                    <h3>Нет прививок для отображения</h3>
                    <p>Измените фильтр для просмотра других этапов</p>
                  </div>
                ) : (
                  filteredItems.map((item) => (
                    <div
                      key={item.id}
                      className="card"
                      style={{
                        borderLeft: `4px solid ${
                          item.status === 'completed' ? 'var(--success)' :
                          item.status === 'upcoming' ? 'var(--warning)' :
                          'var(--border)'
                        }`,
                        opacity: item.status === 'future' ? 0.7 : 1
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
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            marginBottom: '0.25rem'
                          }}>
                            <span style={{
                              fontSize: '1.5rem',
                              filter: item.status === 'future' ? 'grayscale(1)' : 'none'
                            }}>
                              {item.status === 'completed' ? '✅' :
                               item.status === 'upcoming' ? '⏰' : '📌'}
                            </span>
                            <h4 style={{
                              fontSize: '1.1rem',
                              fontWeight: '600',
                              color: 'var(--text-primary)'
                            }}>
                              {item.label}
                            </h4>
                          </div>
                          <p style={{
                            fontSize: '0.9rem',
                            color: 'var(--text-muted)',
                            marginLeft: '2.25rem'
                          }}>
                            {item.formattedDate}
                            {item.status === 'upcoming' && item.daysDiff > 0 && (
                              <span style={{
                                marginLeft: '0.5rem',
                                color: 'var(--warning)',
                                fontWeight: '500'
                              }}>
                                (через {item.daysDiff} {getDayWord(item.daysDiff)})
                              </span>
                            )}
                          </p>
                        </div>
                        <span className={`badge ${
                          item.status === 'completed' ? 'badge-success' :
                          item.status === 'upcoming' ? 'badge-warning' :
                          'badge-secondary'
                        }`}>
                          {AGE_GROUP_NAMES[item.ageGroup]}
                        </span>
                      </div>

                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        marginLeft: '2.25rem'
                      }}>
                        {item.vaccines.map((v, i) => (
                          <div
                            key={i}
                            style={{
                              padding: '0.5rem 0.75rem',
                              background: v.required ? '#e0f2fe' : 'var(--bg-light)',
                              border: `1px solid ${v.required ? '#7dd3fc' : 'var(--border)'}`,
                              borderRadius: 'var(--radius-sm)',
                              fontSize: '0.9rem'
                            }}
                          >
                            <span style={{ fontWeight: '500' }}>{v.name}</span>
                            <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                              ({v.dose})
                            </span>
                            {!v.required && (
                              <span style={{
                                marginLeft: '0.5rem',
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)'
                              }}>
                                *
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <p style={{
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
                marginTop: '1rem',
                fontStyle: 'italic'
              }}>
                * Прививки для групп риска
              </p>
            </div>
          )}
        </>
      )}

      {/* Информационный блок */}
      <div className="section">
        <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          <span className="icon">ℹ️</span>
          О национальном календаре прививок
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div className="info-box info">
            <span className="info-box-icon">📋</span>
            <div className="info-box-content">
              <div className="info-box-title">Обязательные прививки</div>
              <div className="info-box-text">
                Включены в ОМС и бесплатны для всех граждан РФ
              </div>
            </div>
          </div>

          <div className="info-box success">
            <span className="info-box-icon">🏥</span>
            <div className="info-box-content">
              <div className="info-box-title">Где сделать</div>
              <div className="info-box-text">
                В поликлинике по месту жительства или прикрепления
              </div>
            </div>
          </div>

          <div className="info-box warning">
            <span className="info-box-icon">📞</span>
            <div className="info-box-content">
              <div className="info-box-title">Запись</div>
              <div className="info-box-text">
                Через Госуслуги, по телефону или лично в регистратуре
              </div>
            </div>
          </div>
        </div>

        <div className="info-box" style={{
          background: '#fef3c7',
          border: '1px solid #fcd34d'
        }}>
          <span className="info-box-icon">⚠️</span>
          <div className="info-box-content">
            <div className="info-box-title">Важно</div>
            <div className="info-box-text">
              Данный календарь носит информационный характер. Точные сроки вакцинации
              определяет врач с учётом индивидуальных особенностей и противопоказаний.
              При пропуске прививки обратитесь к педиатру или терапевту для составления
              индивидуального графика.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Вспомогательные функции для склонения
function getYearWord(n) {
  const lastTwo = Math.abs(n) % 100;
  const lastOne = Math.abs(n) % 10;
  if (lastTwo >= 11 && lastTwo <= 19) return 'лет';
  if (lastOne === 1) return 'год';
  if (lastOne >= 2 && lastOne <= 4) return 'года';
  return 'лет';
}

function getMonthWord(n) {
  const lastTwo = Math.abs(n) % 100;
  const lastOne = Math.abs(n) % 10;
  if (lastTwo >= 11 && lastTwo <= 19) return 'месяцев';
  if (lastOne === 1) return 'месяц';
  if (lastOne >= 2 && lastOne <= 4) return 'месяца';
  return 'месяцев';
}

function getDayWord(n) {
  const lastTwo = Math.abs(n) % 100;
  const lastOne = Math.abs(n) % 10;
  if (lastTwo >= 11 && lastTwo <= 19) return 'дней';
  if (lastOne === 1) return 'день';
  if (lastOne >= 2 && lastOne <= 4) return 'дня';
  return 'дней';
}

export default VaccineCalendar;
