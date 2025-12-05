import React, { useState, useMemo } from 'react';

// Данные об экономике вакцинации (на основе исследований ВОЗ и CDC)
const DISEASES_DATA = {
  measles: {
    name: 'Корь',
    icon: '🦠',
    vaccineCost: 450,
    treatmentCost: 85000,
    hospitalizationRate: 0.25,
    hospitalizationCost: 120000,
    disabilityRate: 0.001,
    disabilityCost: 5000000,
    mortalityRate: 0.002,
    productivityLoss: 15000,
    vaccineEfficacy: 0.97,
    description: 'Высококонтагиозное вирусное заболевание'
  },
  influenza: {
    name: 'Грипп',
    icon: '🤧',
    vaccineCost: 800,
    treatmentCost: 12000,
    hospitalizationRate: 0.02,
    hospitalizationCost: 95000,
    disabilityRate: 0.0001,
    disabilityCost: 3000000,
    mortalityRate: 0.001,
    productivityLoss: 8000,
    vaccineEfficacy: 0.6,
    description: 'Сезонное респираторное заболевание'
  },
  hepatitisB: {
    name: 'Гепатит B',
    icon: '🫀',
    vaccineCost: 350,
    treatmentCost: 250000,
    hospitalizationRate: 0.15,
    hospitalizationCost: 180000,
    disabilityRate: 0.05,
    disabilityCost: 8000000,
    mortalityRate: 0.01,
    productivityLoss: 50000,
    vaccineEfficacy: 0.95,
    description: 'Вирусное поражение печени'
  },
  diphtheria: {
    name: 'Дифтерия',
    icon: '🦴',
    vaccineCost: 280,
    treatmentCost: 150000,
    hospitalizationRate: 0.8,
    hospitalizationCost: 200000,
    disabilityRate: 0.1,
    disabilityCost: 6000000,
    mortalityRate: 0.1,
    productivityLoss: 30000,
    vaccineEfficacy: 0.95,
    description: 'Бактериальная инфекция с высокой летальностью'
  },
  pertussis: {
    name: 'Коклюш',
    icon: '😷',
    vaccineCost: 280,
    treatmentCost: 45000,
    hospitalizationRate: 0.05,
    hospitalizationCost: 85000,
    disabilityRate: 0.001,
    disabilityCost: 4000000,
    mortalityRate: 0.002,
    productivityLoss: 20000,
    vaccineEfficacy: 0.85,
    description: 'Опасен для детей до года'
  },
  polio: {
    name: 'Полиомиелит',
    icon: '🦽',
    vaccineCost: 200,
    treatmentCost: 500000,
    hospitalizationRate: 0.95,
    hospitalizationCost: 350000,
    disabilityRate: 0.5,
    disabilityCost: 15000000,
    mortalityRate: 0.05,
    productivityLoss: 100000,
    vaccineEfficacy: 0.99,
    description: 'Может вызвать паралич'
  }
};

const POPULATION_PRESETS = [
  { value: 10000, label: '10 тыс.', desc: 'Посёлок' },
  { value: 50000, label: '50 тыс.', desc: 'Малый город' },
  { value: 100000, label: '100 тыс.', desc: 'Город' },
  { value: 500000, label: '500 тыс.', desc: 'Крупный город' },
  { value: 1000000, label: '1 млн', desc: 'Мегаполис' },
  { value: 12000000, label: '12 млн', desc: 'Москва' },
  { value: 146000000, label: '146 млн', desc: 'Россия' }
];

function EconomicCalculator() {
  const [selectedDisease, setSelectedDisease] = useState('measles');
  const [populationSize, setPopulationSize] = useState(1000000);
  const [vaccinationRate, setVaccinationRate] = useState(95);
  const [incidenceRate, setIncidenceRate] = useState(50);

  const disease = DISEASES_DATA[selectedDisease];

  const calculations = useMemo(() => {
    // Расчёт без вакцинации
    const casesWithoutVax = (populationSize / 100000) * incidenceRate;
    const hospitalizationsWithoutVax = casesWithoutVax * disease.hospitalizationRate;
    const disabilitiesWithoutVax = casesWithoutVax * disease.disabilityRate;
    const deathsWithoutVax = casesWithoutVax * disease.mortalityRate;

    const costWithoutVax = {
      treatment: casesWithoutVax * disease.treatmentCost,
      hospitalization: hospitalizationsWithoutVax * disease.hospitalizationCost,
      disability: disabilitiesWithoutVax * disease.disabilityCost,
      productivity: casesWithoutVax * disease.productivityLoss,
      total: 0
    };
    costWithoutVax.total = costWithoutVax.treatment + costWithoutVax.hospitalization +
                           costWithoutVax.disability + costWithoutVax.productivity;

    // Расчёт с вакцинацией
    const vaccinatedCount = populationSize * (vaccinationRate / 100);
    const vaccinationCost = vaccinatedCount * disease.vaccineCost;

    // Эффективность коллективного иммунитета
    const herdImmunityFactor = vaccinationRate >= 95 ? 0.02 :
                               vaccinationRate >= 90 ? 0.08 :
                               vaccinationRate >= 80 ? 0.2 :
                               vaccinationRate >= 70 ? 0.4 :
                               vaccinationRate >= 50 ? 0.6 : 0.85;

    const casesWithVax = casesWithoutVax * herdImmunityFactor;
    const hospitalizationsWithVax = casesWithVax * disease.hospitalizationRate;
    const disabilitiesWithVax = casesWithVax * disease.disabilityRate;
    const deathsWithVax = casesWithVax * disease.mortalityRate;

    const costWithVax = {
      vaccination: vaccinationCost,
      treatment: casesWithVax * disease.treatmentCost,
      hospitalization: hospitalizationsWithVax * disease.hospitalizationCost,
      disability: disabilitiesWithVax * disease.disabilityCost,
      productivity: casesWithVax * disease.productivityLoss,
      total: 0
    };
    costWithVax.total = costWithVax.vaccination + costWithVax.treatment +
                        costWithVax.hospitalization + costWithVax.disability + costWithVax.productivity;

    // Экономия
    const savings = costWithoutVax.total - costWithVax.total;
    const roi = vaccinationCost > 0 ? ((savings) / vaccinationCost * 100) : 0;

    return {
      withoutVax: {
        cases: Math.round(casesWithoutVax),
        hospitalizations: Math.round(hospitalizationsWithoutVax),
        disabilities: Math.round(disabilitiesWithoutVax),
        deaths: Math.round(deathsWithoutVax),
        cost: costWithoutVax
      },
      withVax: {
        cases: Math.round(casesWithVax),
        hospitalizations: Math.round(hospitalizationsWithVax),
        disabilities: Math.round(disabilitiesWithVax),
        deaths: Math.round(deathsWithVax),
        cost: costWithVax,
        vaccinatedCount: Math.round(vaccinatedCount)
      },
      savings,
      roi,
      livesSaved: Math.max(0, Math.round(deathsWithoutVax - deathsWithVax)),
      casesAverted: Math.max(0, Math.round(casesWithoutVax - casesWithVax)),
      herdImmunityFactor
    };
  }, [selectedDisease, populationSize, vaccinationRate, incidenceRate, disease]);

  const formatCurrency = (value) => {
    if (Math.abs(value) >= 1000000000) {
      return (value / 1000000000).toFixed(1) + ' млрд ₽';
    }
    if (Math.abs(value) >= 1000000) {
      return (value / 1000000).toFixed(1) + ' млн ₽';
    }
    if (Math.abs(value) >= 1000) {
      return (value / 1000).toFixed(0) + ' тыс ₽';
    }
    return Math.round(value) + ' ₽';
  };

  const formatNumber = (value) => {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + ' млн';
    }
    if (value >= 1000) {
      return (value / 1000).toFixed(0) + ' тыс';
    }
    return value.toLocaleString();
  };

  // Для визуализации bar chart
  const maxCost = Math.max(calculations.withoutVax.cost.total, calculations.withVax.cost.total);

  return (
    <div className="economic-calculator">
      {/* Header */}
      <div className="section">
        <h2 className="section-title">
          <span className="icon">📊</span>
          Экономический эффект вакцинации
        </h2>
        <p className="section-subtitle">
          Сравните затраты на лечение с затратами на профилактику и увидите реальную экономию
        </p>
      </div>

      {/* Выбор заболевания */}
      <div className="section">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>🦠</span> Выберите заболевание
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: '0.75rem'
        }}>
          {Object.entries(DISEASES_DATA).map(([key, data]) => (
            <button
              key={key}
              onClick={() => setSelectedDisease(key)}
              style={{
                padding: '1rem',
                border: `2px solid ${selectedDisease === key ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)',
                background: selectedDisease === key ? 'var(--primary-light)' : 'var(--bg-white)',
                cursor: 'pointer',
                transition: 'all 0.2s',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{data.icon}</div>
              <div style={{
                fontWeight: '600',
                color: selectedDisease === key ? 'var(--primary-dark)' : 'var(--text-primary)',
                fontSize: '0.9rem'
              }}>
                {data.name}
              </div>
            </button>
          ))}
        </div>

        {/* Инфо о выбранном заболевании */}
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          background: 'var(--bg-light)',
          borderRadius: 'var(--radius)',
          display: 'flex',
          gap: '1.5rem',
          flexWrap: 'wrap'
        }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
              {disease.description}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Вакцина</div>
              <div style={{ fontWeight: '600', color: 'var(--success)' }}>{disease.vaccineCost} ₽</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Лечение</div>
              <div style={{ fontWeight: '600', color: 'var(--danger)' }}>{formatCurrency(disease.treatmentCost)}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Летальность</div>
              <div style={{ fontWeight: '600' }}>{(disease.mortalityRate * 100).toFixed(1)}%</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Эффективность</div>
              <div style={{ fontWeight: '600', color: 'var(--primary)' }}>{(disease.vaccineEfficacy * 100)}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Параметры */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem'
      }}>
        {/* Население */}
        <div className="section">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>👥</span> Население
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
            gap: '0.5rem'
          }}>
            {POPULATION_PRESETS.map(preset => (
              <button
                key={preset.value}
                onClick={() => setPopulationSize(preset.value)}
                style={{
                  padding: '0.75rem 0.5rem',
                  border: `2px solid ${populationSize === preset.value ? 'var(--primary)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-sm)',
                  background: populationSize === preset.value ? 'var(--primary-light)' : 'var(--bg-white)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  color: populationSize === preset.value ? 'var(--primary-dark)' : 'var(--text-primary)'
                }}>
                  {preset.label}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {preset.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Охват вакцинацией */}
        <div className="section">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>💉</span> Охват вакцинацией
          </h3>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1rem'
          }}>
            <div style={{
              fontSize: '3rem',
              fontWeight: '700',
              color: vaccinationRate >= 95 ? 'var(--success)' :
                     vaccinationRate >= 80 ? 'var(--warning)' : 'var(--danger)',
              lineHeight: 1
            }}>
              {vaccinationRate}%
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {vaccinationRate >= 95 ? 'Коллективный иммунитет' :
               vaccinationRate >= 80 ? 'Хороший охват' :
               vaccinationRate >= 50 ? 'Недостаточный охват' : 'Критически низкий'}
            </div>
          </div>

          <input
            type="range"
            min="0"
            max="99"
            value={vaccinationRate}
            onChange={(e) => setVaccinationRate(parseInt(e.target.value))}
            style={{
              width: '100%',
              height: '8px',
              borderRadius: '4px',
              appearance: 'none',
              background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${vaccinationRate}%, var(--border) ${vaccinationRate}%, var(--border) 100%)`,
              cursor: 'pointer'
            }}
          />

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '0.5rem',
            fontSize: '0.75rem',
            color: 'var(--text-muted)'
          }}>
            <span>0%</span>
            <span>50%</span>
            <span>95%+</span>
          </div>
        </div>

        {/* Заболеваемость */}
        <div className="section">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>📈</span> Заболеваемость без вакцинации
          </h3>

          <div style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '0.5rem',
            marginBottom: '1rem'
          }}>
            <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>
              {incidenceRate}
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              случаев на 100 000 населения
            </div>
          </div>

          <input
            type="range"
            min="1"
            max="500"
            value={incidenceRate}
            onChange={(e) => setIncidenceRate(parseInt(e.target.value))}
            style={{
              width: '100%',
              height: '8px',
              borderRadius: '4px',
              appearance: 'none',
              background: `linear-gradient(to right, var(--warning) 0%, var(--warning) ${incidenceRate / 5}%, var(--border) ${incidenceRate / 5}%, var(--border) 100%)`,
              cursor: 'pointer'
            }}
          />
        </div>
      </div>

      {/* Результаты */}
      <div className="section" style={{
        background: calculations.savings > 0
          ? 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)'
          : 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
        border: `2px solid ${calculations.savings > 0 ? '#86efac' : '#fca5a5'}`
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2rem',
          textAlign: 'center'
        }}>
          <div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Экономия бюджета
            </div>
            <div style={{
              fontSize: '2.5rem',
              fontWeight: '700',
              color: calculations.savings > 0 ? '#059669' : '#dc2626'
            }}>
              {calculations.savings > 0 ? '+' : ''}{formatCurrency(calculations.savings)}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Возврат инвестиций (ROI)
            </div>
            <div style={{
              fontSize: '2.5rem',
              fontWeight: '700',
              color: calculations.roi > 0 ? '#059669' : '#dc2626'
            }}>
              {calculations.roi > 0 ? '+' : ''}{calculations.roi.toFixed(0)}%
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Спасённых жизней
            </div>
            <div style={{
              fontSize: '2.5rem',
              fontWeight: '700',
              color: '#059669'
            }}>
              {calculations.livesSaved.toLocaleString()}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Предотвращено случаев
            </div>
            <div style={{
              fontSize: '2.5rem',
              fontWeight: '700',
              color: 'var(--primary-dark)'
            }}>
              {formatNumber(calculations.casesAverted)}
            </div>
          </div>
        </div>
      </div>

      {/* Визуальное сравнение */}
      <div className="section">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>
          Сравнение затрат
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Без вакцинации */}
          <div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.5rem'
            }}>
              <span style={{ fontWeight: '600', color: '#dc2626' }}>
                ❌ Без вакцинации
              </span>
              <span style={{ fontWeight: '700', color: '#dc2626' }}>
                {formatCurrency(calculations.withoutVax.cost.total)}
              </span>
            </div>
            <div style={{
              height: '40px',
              background: '#fecaca',
              borderRadius: 'var(--radius)',
              width: `${(calculations.withoutVax.cost.total / maxCost) * 100}%`,
              minWidth: '50px',
              display: 'flex',
              alignItems: 'center',
              paddingLeft: '1rem',
              transition: 'width 0.5s ease'
            }}>
              <span style={{ fontSize: '0.85rem', color: '#991b1b', whiteSpace: 'nowrap' }}>
                {calculations.withoutVax.cases.toLocaleString()} случаев, {calculations.withoutVax.deaths} смертей
              </span>
            </div>
          </div>

          {/* С вакцинацией */}
          <div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.5rem'
            }}>
              <span style={{ fontWeight: '600', color: '#059669' }}>
                ✅ С вакцинацией ({vaccinationRate}%)
              </span>
              <span style={{ fontWeight: '700', color: '#059669' }}>
                {formatCurrency(calculations.withVax.cost.total)}
              </span>
            </div>
            <div style={{
              height: '40px',
              background: '#bbf7d0',
              borderRadius: 'var(--radius)',
              width: `${(calculations.withVax.cost.total / maxCost) * 100}%`,
              minWidth: '50px',
              display: 'flex',
              alignItems: 'center',
              paddingLeft: '1rem',
              transition: 'width 0.5s ease'
            }}>
              <span style={{ fontSize: '0.85rem', color: '#166534', whiteSpace: 'nowrap' }}>
                {calculations.withVax.cases.toLocaleString()} случаев, {calculations.withVax.deaths} смертей
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Детальная таблица */}
      <div className="section">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
          Детализация расходов
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', minWidth: '500px' }}>
            <thead>
              <tr style={{ background: 'var(--bg-light)' }}>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: '600' }}>Статья расходов</th>
                <th style={{ textAlign: 'right', padding: '0.75rem', fontWeight: '600', color: '#dc2626' }}>Без вакцинации</th>
                <th style={{ textAlign: 'right', padding: '0.75rem', fontWeight: '600', color: '#059669' }}>С вакцинацией</th>
                <th style={{ textAlign: 'right', padding: '0.75rem', fontWeight: '600', color: 'var(--primary)' }}>Экономия</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '0.75rem' }}>💉 Вакцинация</td>
                <td style={{ textAlign: 'right', padding: '0.75rem', color: 'var(--text-muted)' }}>—</td>
                <td style={{ textAlign: 'right', padding: '0.75rem' }}>{formatCurrency(calculations.withVax.cost.vaccination)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem', color: '#dc2626' }}>
                  -{formatCurrency(calculations.withVax.cost.vaccination)}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '0.75rem' }}>🏥 Лечение</td>
                <td style={{ textAlign: 'right', padding: '0.75rem' }}>{formatCurrency(calculations.withoutVax.cost.treatment)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem' }}>{formatCurrency(calculations.withVax.cost.treatment)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem', color: '#059669' }}>
                  +{formatCurrency(calculations.withoutVax.cost.treatment - calculations.withVax.cost.treatment)}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '0.75rem' }}>🛏️ Госпитализация</td>
                <td style={{ textAlign: 'right', padding: '0.75rem' }}>{formatCurrency(calculations.withoutVax.cost.hospitalization)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem' }}>{formatCurrency(calculations.withVax.cost.hospitalization)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem', color: '#059669' }}>
                  +{formatCurrency(calculations.withoutVax.cost.hospitalization - calculations.withVax.cost.hospitalization)}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '0.75rem' }}>♿ Инвалидизация</td>
                <td style={{ textAlign: 'right', padding: '0.75rem' }}>{formatCurrency(calculations.withoutVax.cost.disability)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem' }}>{formatCurrency(calculations.withVax.cost.disability)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem', color: '#059669' }}>
                  +{formatCurrency(calculations.withoutVax.cost.disability - calculations.withVax.cost.disability)}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '0.75rem' }}>📉 Потеря продуктивности</td>
                <td style={{ textAlign: 'right', padding: '0.75rem' }}>{formatCurrency(calculations.withoutVax.cost.productivity)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem' }}>{formatCurrency(calculations.withVax.cost.productivity)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem', color: '#059669' }}>
                  +{formatCurrency(calculations.withoutVax.cost.productivity - calculations.withVax.cost.productivity)}
                </td>
              </tr>
              <tr style={{ background: 'var(--bg-light)', fontWeight: '700' }}>
                <td style={{ padding: '0.75rem' }}>ИТОГО</td>
                <td style={{ textAlign: 'right', padding: '0.75rem', color: '#dc2626' }}>{formatCurrency(calculations.withoutVax.cost.total)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem', color: '#059669' }}>{formatCurrency(calculations.withVax.cost.total)}</td>
                <td style={{ textAlign: 'right', padding: '0.75rem', color: calculations.savings > 0 ? '#059669' : '#dc2626' }}>
                  {calculations.savings > 0 ? '+' : ''}{formatCurrency(calculations.savings)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Методология */}
      <div className="section">
        <div className="info-box info">
          <span className="info-box-icon">📚</span>
          <div className="info-box-content">
            <div className="info-box-title">Методология расчёта</div>
            <div className="info-box-text">
              <p style={{ marginBottom: '0.5rem' }}>
                Расчёты основаны на данных ВОЗ, CDC и российских клинических рекомендаций.
                Учитываются прямые медицинские расходы, стоимость госпитализации,
                долгосрочные затраты на инвалидизацию и экономические потери от временной нетрудоспособности.
              </p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Эффект коллективного иммунитета: при охвате 95%+ заболеваемость снижается на 98%,
                при 80-95% — на 80-92%, при 50-80% — на 40-60%.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EconomicCalculator;
