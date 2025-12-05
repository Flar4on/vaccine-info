import React, { useState, useEffect } from 'react';

// Национальный календарь для расчёта
const SCHEDULE = [
  { ageMonths: 0, vaccines: ['Гепатит B'] },
  { ageMonths: 0.1, vaccines: ['БЦЖ'] },
  { ageMonths: 1, vaccines: ['Гепатит B'] },
  { ageMonths: 2, vaccines: ['Пневмококковая'] },
  { ageMonths: 3, vaccines: ['АКДС', 'Полиомиелит', 'Гемофильная'] },
  { ageMonths: 4.5, vaccines: ['АКДС', 'Полиомиелит', 'Пневмококковая', 'Гемофильная'] },
  { ageMonths: 6, vaccines: ['АКДС', 'Полиомиелит', 'Гепатит B', 'Гемофильная'] },
  { ageMonths: 12, vaccines: ['Корь, краснуха, паротит'] },
  { ageMonths: 15, vaccines: ['Пневмококковая'] },
  { ageMonths: 18, vaccines: ['АКДС', 'Полиомиелит', 'Гемофильная'] },
  { ageMonths: 20, vaccines: ['Полиомиелит'] },
  { ageMonths: 72, vaccines: ['Корь, краснуха, паротит'] },
  { ageMonths: 84, vaccines: ['АДС-М', 'БЦЖ'] },
  { ageMonths: 168, vaccines: ['АДС-М', 'Полиомиелит'] },
];

function FamilyAccount() {
  const [familyMembers, setFamilyMembers] = useState(() => {
    const saved = localStorage.getItem('familyMembers');
    return saved ? JSON.parse(saved) : [];
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [newMember, setNewMember] = useState({ name: '', birthDate: '', type: 'child' });
  const [selectedMember, setSelectedMember] = useState(null);
  const [showVaccineModal, setShowVaccineModal] = useState(false);
  const [newVaccine, setNewVaccine] = useState({ name: '', date: '' });

  // Сохранение в localStorage
  useEffect(() => {
    localStorage.setItem('familyMembers', JSON.stringify(familyMembers));
  }, [familyMembers]);

  // Добавление члена семьи
  const addFamilyMember = (e) => {
    e.preventDefault();
    if (!newMember.name || !newMember.birthDate) return;

    const member = {
      id: Date.now(),
      name: newMember.name,
      birthDate: newMember.birthDate,
      type: newMember.type,
      vaccines: [],
      createdAt: new Date().toISOString()
    };

    setFamilyMembers([...familyMembers, member]);
    setNewMember({ name: '', birthDate: '', type: 'child' });
    setShowAddForm(false);
  };

  // Удаление члена семьи
  const removeMember = (id) => {
    if (window.confirm('Удалить этого члена семьи и все его записи о прививках?')) {
      setFamilyMembers(familyMembers.filter(m => m.id !== id));
      if (selectedMember?.id === id) setSelectedMember(null);
    }
  };

  // Добавление прививки
  const addVaccine = (e) => {
    e.preventDefault();
    if (!selectedMember || !newVaccine.name || !newVaccine.date) return;

    const updatedMembers = familyMembers.map(m => {
      if (m.id === selectedMember.id) {
        return {
          ...m,
          vaccines: [...m.vaccines, {
            id: Date.now(),
            name: newVaccine.name,
            date: newVaccine.date
          }]
        };
      }
      return m;
    });

    setFamilyMembers(updatedMembers);
    setSelectedMember(updatedMembers.find(m => m.id === selectedMember.id));
    setNewVaccine({ name: '', date: '' });
    setShowVaccineModal(false);
  };

  // Удаление прививки
  const removeVaccine = (memberId, vaccineId) => {
    const updatedMembers = familyMembers.map(m => {
      if (m.id === memberId) {
        return {
          ...m,
          vaccines: m.vaccines.filter(v => v.id !== vaccineId)
        };
      }
      return m;
    });

    setFamilyMembers(updatedMembers);
    setSelectedMember(updatedMembers.find(m => m.id === memberId));
  };

  // Расчёт возраста
  const getAge = (birthDate) => {
    const birth = new Date(birthDate);
    const today = new Date();
    const months = (today.getFullYear() - birth.getFullYear()) * 12 + (today.getMonth() - birth.getMonth());
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    if (years > 0) {
      return `${years} ${getYearWord(years)}${remainingMonths > 0 ? ` ${remainingMonths} мес` : ''}`;
    }
    return `${months} мес`;
  };

  // Получение предстоящих прививок
  const getUpcomingVaccines = (member) => {
    const birth = new Date(member.birthDate);
    const today = new Date();
    const ageMonths = (today.getFullYear() - birth.getFullYear()) * 12 + (today.getMonth() - birth.getMonth());

    const completedVaccines = member.vaccines.map(v => v.name.toLowerCase());

    return SCHEDULE
      .filter(item => {
        // Прививки на ближайшие 6 месяцев
        return item.ageMonths >= ageMonths - 1 && item.ageMonths <= ageMonths + 6;
      })
      .flatMap(item => {
        const dueDate = new Date(birth);
        dueDate.setMonth(dueDate.getMonth() + item.ageMonths);

        return item.vaccines
          .filter(v => !completedVaccines.some(cv => cv.includes(v.toLowerCase().split(',')[0])))
          .map(v => ({
            name: v,
            dueDate: dueDate,
            isOverdue: dueDate < today,
            isPending: dueDate >= today
          }));
      });
  };

  // Экспорт в PDF (простой вариант через печать)
  const exportToPDF = (member) => {
    const content = `
      ПРИВИВОЧНЫЙ СЕРТИФИКАТ

      ФИО: ${member.name}
      Дата рождения: ${new Date(member.birthDate).toLocaleDateString('ru-RU')}

      ИСТОРИЯ ВАКЦИНАЦИИ:
      ${member.vaccines.map(v =>
        `${new Date(v.date).toLocaleDateString('ru-RU')} - ${v.name}`
      ).join('\n      ')}

      Дата выдачи: ${new Date().toLocaleDateString('ru-RU')}
      Сформировано на платформе ВакцинаИнфо
    `;

    const win = window.open('', '_blank');
    win.document.write(`<pre style="font-family: Arial; padding: 40px;">${content}</pre>`);
    win.document.close();
    win.print();
  };

  const getYearWord = (n) => {
    const lastTwo = n % 100;
    const lastOne = n % 10;
    if (lastTwo >= 11 && lastTwo <= 19) return 'лет';
    if (lastOne === 1) return 'год';
    if (lastOne >= 2 && lastOne <= 4) return 'года';
    return 'лет';
  };

  // Все напоминания
  const getAllReminders = () => {
    const reminders = [];
    familyMembers.forEach(member => {
      const upcoming = getUpcomingVaccines(member);
      upcoming.forEach(v => {
        reminders.push({
          member: member.name,
          memberId: member.id,
          ...v
        });
      });
    });
    return reminders.sort((a, b) => a.dueDate - b.dueDate);
  };

  const allReminders = getAllReminders();

  return (
    <div className="family-account">
      <div className="section">
        <h2 className="section-title">
          <span className="icon">👨‍👩‍👧‍👦</span>
          Семейный кабинет
        </h2>
        <p className="section-subtitle">
          Ведите записи о прививках всей семьи и получайте напоминания
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem' }}>
        {/* Список членов семьи */}
        <div>
          <div className="section">
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1rem'
            }}>
              <h3 style={{ fontSize: '1.1rem' }}>Члены семьи</h3>
              <button
                className="btn btn-primary"
                onClick={() => setShowAddForm(true)}
                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
              >
                + Добавить
              </button>
            </div>

            {familyMembers.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '2rem',
                color: 'var(--text-muted)'
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>👨‍👩‍👧</div>
                <p>Добавьте членов семьи для отслеживания прививок</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {familyMembers.map(member => {
                  const upcoming = getUpcomingVaccines(member);
                  const hasOverdue = upcoming.some(v => v.isOverdue);

                  return (
                    <div
                      key={member.id}
                      onClick={() => setSelectedMember(member)}
                      style={{
                        padding: '1rem',
                        background: selectedMember?.id === member.id ? '#cffafe' : 'var(--bg-light)',
                        borderRadius: 'var(--radius)',
                        cursor: 'pointer',
                        border: `2px solid ${selectedMember?.id === member.id ? 'var(--primary)' : 'transparent'}`,
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start'
                      }}>
                        <div>
                          <div style={{ fontWeight: '600' }}>{member.name}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {getAge(member.birthDate)}
                          </div>
                        </div>
                        {hasOverdue && (
                          <span style={{
                            width: '10px',
                            height: '10px',
                            background: '#ef4444',
                            borderRadius: '50%'
                          }}></span>
                        )}
                      </div>
                      <div style={{
                        marginTop: '0.5rem',
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)'
                      }}>
                        Прививок: {member.vaccines.length}
                        {upcoming.length > 0 && (
                          <span style={{ color: hasOverdue ? '#ef4444' : '#f59e0b', marginLeft: '0.5rem' }}>
                            • {upcoming.length} предстоит
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Напоминания */}
          {allReminders.length > 0 && (
            <div className="section">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
                🔔 Напоминания
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {allReminders.slice(0, 5).map((reminder, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '0.75rem',
                      background: reminder.isOverdue ? '#fee2e2' : '#fef3c7',
                      borderRadius: 'var(--radius)',
                      fontSize: '0.85rem'
                    }}
                  >
                    <div style={{ fontWeight: '600', color: reminder.isOverdue ? '#991b1b' : '#92400e' }}>
                      {reminder.name}
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {reminder.member} • {reminder.dueDate.toLocaleDateString('ru-RU')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Детали члена семьи */}
        <div>
          {selectedMember ? (
            <>
              <div className="section">
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '1.5rem'
                }}>
                  <div>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
                      {selectedMember.name}
                    </h3>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      Дата рождения: {new Date(selectedMember.birthDate).toLocaleDateString('ru-RU')} •
                      Возраст: {getAge(selectedMember.birthDate)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="btn btn-secondary"
                      onClick={() => exportToPDF(selectedMember)}
                    >
                      📄 Экспорт
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => removeMember(selectedMember.id)}
                      style={{ color: '#ef4444' }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Предстоящие прививки */}
                {(() => {
                  const upcoming = getUpcomingVaccines(selectedMember);
                  if (upcoming.length === 0) return null;

                  return (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>
                        Предстоящие прививки
                      </h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {upcoming.map((v, idx) => (
                          <span
                            key={idx}
                            className={`badge ${v.isOverdue ? 'badge-danger' : 'badge-warning'}`}
                          >
                            {v.name} • {v.dueDate.toLocaleDateString('ru-RU')}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* История прививок */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem'
                }}>
                  <h4 style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
                    История вакцинации ({selectedMember.vaccines.length})
                  </h4>
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowVaccineModal(true)}
                  >
                    + Добавить прививку
                  </button>
                </div>

                {selectedMember.vaccines.length === 0 ? (
                  <div className="info-box info">
                    <span className="info-box-icon">💉</span>
                    <div className="info-box-content">
                      <div className="info-box-title">Нет записей</div>
                      <div className="info-box-text">
                        Добавьте первую прививку, нажав кнопку выше
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="timeline">
                    {selectedMember.vaccines
                      .sort((a, b) => new Date(b.date) - new Date(a.date))
                      .map(vaccine => (
                        <div key={vaccine.id} className="timeline-item completed">
                          <div className="timeline-date">
                            {new Date(vaccine.date).toLocaleDateString('ru-RU', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </div>
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}>
                            <div className="timeline-title">{vaccine.name}</div>
                            <button
                              onClick={() => removeVaccine(selectedMember.id, vaccine.id)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                color: 'var(--text-muted)',
                                fontSize: '1rem'
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))
                    }
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="section" style={{ textAlign: 'center', padding: '4rem' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.5 }}>👈</div>
              <p style={{ color: 'var(--text-muted)' }}>
                Выберите члена семьи или добавьте нового
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Модал добавления члена семьи */}
      {showAddForm && (
        <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h2>Добавить члена семьи</h2>
              <button className="modal-close" onClick={() => setShowAddForm(false)}>×</button>
            </div>
            <form onSubmit={addFamilyMember} className="modal-body">
              <div className="input-group">
                <label className="input-label">Имя</label>
                <input
                  type="text"
                  className="input"
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  placeholder="Иван Иванов"
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Дата рождения</label>
                <input
                  type="date"
                  className="input"
                  value={newMember.birthDate}
                  onChange={(e) => setNewMember({ ...newMember, birthDate: e.target.value })}
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Тип</label>
                <select
                  className="input"
                  value={newMember.type}
                  onChange={(e) => setNewMember({ ...newMember, type: e.target.value })}
                >
                  <option value="child">Ребёнок</option>
                  <option value="adult">Взрослый</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                Добавить
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Модал добавления прививки */}
      {showVaccineModal && (
        <div className="modal-overlay" onClick={() => setShowVaccineModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h2>Добавить прививку</h2>
              <button className="modal-close" onClick={() => setShowVaccineModal(false)}>×</button>
            </div>
            <form onSubmit={addVaccine} className="modal-body">
              <div className="input-group">
                <label className="input-label">Название вакцины</label>
                <select
                  className="input"
                  value={newVaccine.name}
                  onChange={(e) => setNewVaccine({ ...newVaccine, name: e.target.value })}
                  required
                >
                  <option value="">Выберите...</option>
                  <option value="БЦЖ">БЦЖ (туберкулёз)</option>
                  <option value="Гепатит B">Гепатит B</option>
                  <option value="АКДС">АКДС (коклюш, дифтерия, столбняк)</option>
                  <option value="Полиомиелит">Полиомиелит</option>
                  <option value="Пневмококковая">Пневмококковая</option>
                  <option value="Гемофильная инфекция">Гемофильная инфекция</option>
                  <option value="Корь, краснуха, паротит">Корь, краснуха, паротит</option>
                  <option value="Грипп">Грипп</option>
                  <option value="Гепатит A">Гепатит A</option>
                  <option value="Клещевой энцефалит">Клещевой энцефалит</option>
                  <option value="COVID-19">COVID-19</option>
                  <option value="Другое">Другое</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Дата вакцинации</label>
                <input
                  type="date"
                  className="input"
                  value={newVaccine.date}
                  onChange={(e) => setNewVaccine({ ...newVaccine, date: e.target.value })}
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                Сохранить
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Информация о безопасности */}
      <div className="section" style={{ marginTop: '1.5rem' }}>
        <div className="info-box info">
          <span className="info-box-icon">🔒</span>
          <div className="info-box-content">
            <div className="info-box-title">Данные хранятся локально</div>
            <div className="info-box-text">
              Все данные о семье сохраняются только в вашем браузере и не передаются на сервер.
              При очистке данных браузера информация будет удалена.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FamilyAccount;
