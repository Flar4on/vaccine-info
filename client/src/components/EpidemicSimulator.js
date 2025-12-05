import React, { useState, useEffect, useRef, useCallback } from 'react';

// Пресеты болезней (реалистичные данные без вакцинации)
const DISEASE_PRESETS = {
  measles: {
    name: 'Корь',
    infectiousness: 0.95,
    recoveryTime: 120,
    mortalityRate: 0.15,  // До 15% смертность у непривитых в развивающихся странах
    complicationRate: 0.30, // 30% осложнений
    r0: '12-18',
    description: 'Без вакцины: 1-2 смерти на 1000, энцефалит, пневмония'
  },
  diphtheria: {
    name: 'Дифтерия',
    infectiousness: 0.7,
    recoveryTime: 150,
    mortalityRate: 0.20,  // 5-10% даже с лечением, до 50% без
    complicationRate: 0.40,
    r0: '6-7',
    description: 'Без антитоксина смертность до 50%, поражение сердца'
  },
  pertussis: {
    name: 'Коклюш',
    infectiousness: 0.85,
    recoveryTime: 200,
    mortalityRate: 0.10,  // Высокая смертность у младенцев
    complicationRate: 0.25,
    r0: '12-17',
    description: 'Смертелен для младенцев, кашель месяцами'
  },
  polio: {
    name: 'Полиомиелит',
    infectiousness: 0.6,
    recoveryTime: 180,
    mortalityRate: 0.05,
    complicationRate: 0.50,  // Паралич у 0.5% инфицированных
    r0: '5-7',
    description: 'Паралич, пожизненная инвалидность, смерть'
  },
  custom: {
    name: 'Своя настройка',
    infectiousness: 0.5,
    recoveryTime: 150,
    mortalityRate: 0.10,
    complicationRate: 0.20,
    r0: '?',
    description: 'Настройте параметры вручную'
  }
};

function EpidemicSimulator() {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [selectedDisease, setSelectedDisease] = useState('measles');

  // Параметры симуляции
  const [params, setParams] = useState({
    populationSize: 200,
    vaccinationRate: 0,
    infectiousness: 0.95,
    recoveryTime: 120,
    mortalityRate: 0.15,
    complicationRate: 0.30,
    initialInfected: 3,
    speed: 1.5
  });

  // Статистика
  const [stats, setStats] = useState({
    susceptible: 0,
    infected: 0,
    recovered: 0,
    complicated: 0,  // с осложнениями
    vaccinated: 0,
    dead: 0,
    peakInfected: 0,
    totalInfected: 0
  });

  const [history, setHistory] = useState([]);
  const peopleRef = useRef([]);
  const peakInfectedRef = useRef(0);
  const totalInfectedRef = useRef(0);

  // Применить пресет болезни
  const applyDiseasePreset = (diseaseId) => {
    setSelectedDisease(diseaseId);
    const preset = DISEASE_PRESETS[diseaseId];
    if (preset && diseaseId !== 'custom') {
      setParams(p => ({
        ...p,
        infectiousness: preset.infectiousness,
        recoveryTime: preset.recoveryTime,
        mortalityRate: preset.mortalityRate,
        complicationRate: preset.complicationRate
      }));
    }
  };

  // Инициализация популяции
  const initPopulation = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const people = [];
    const vaccinatedCount = Math.floor(params.populationSize * params.vaccinationRate / 100);

    for (let i = 0; i < params.populationSize; i++) {
      const isVaccinated = i < vaccinatedCount;
      // Группируем людей ближе к центру для большего количества контактов
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * Math.min(canvas.width, canvas.height) * 0.4;
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      people.push({
        id: i,
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
        vx: (Math.random() - 0.5) * params.speed * 2,
        vy: (Math.random() - 0.5) * params.speed * 2,
        status: isVaccinated ? 'vaccinated' : 'susceptible',
        infectedTime: 0,
        radius: 6
      });
    }

    // Заражаем начальных в центре популяции
    let infected = 0;
    const centerPeople = people
      .filter(p => p.status === 'susceptible')
      .sort((a, b) => {
        const distA = Math.sqrt((a.x - canvas.width/2)**2 + (a.y - canvas.height/2)**2);
        const distB = Math.sqrt((b.x - canvas.width/2)**2 + (b.y - canvas.height/2)**2);
        return distA - distB;
      });

    for (let i = 0; i < Math.min(params.initialInfected, centerPeople.length); i++) {
      centerPeople[i].status = 'infected';
      infected++;
    }

    peopleRef.current = people;
    peakInfectedRef.current = infected;
    totalInfectedRef.current = infected;
    updateStats(people);
    setHistory([]);
  }, [params]);

  // Обновление статистики
  const updateStats = (people) => {
    const infected = people.filter(p => p.status === 'infected').length;
    if (infected > peakInfectedRef.current) {
      peakInfectedRef.current = infected;
    }

    const newStats = {
      susceptible: people.filter(p => p.status === 'susceptible').length,
      infected: infected,
      recovered: people.filter(p => p.status === 'recovered').length,
      complicated: people.filter(p => p.status === 'complicated').length,
      vaccinated: people.filter(p => p.status === 'vaccinated').length,
      dead: people.filter(p => p.status === 'dead').length,
      peakInfected: peakInfectedRef.current,
      totalInfected: totalInfectedRef.current
    };
    setStats(newStats);
    return newStats;
  };

  // Основной цикл симуляции
  const simulate = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const people = peopleRef.current;

    // Очистка
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Обновление позиций
    people.forEach(person => {
      if (person.status === 'dead') return;

      // Движение с небольшим случайным отклонением
      person.vx += (Math.random() - 0.5) * 0.1;
      person.vy += (Math.random() - 0.5) * 0.1;

      // Ограничение скорости
      const maxSpeed = params.speed * 2;
      const currentSpeed = Math.sqrt(person.vx ** 2 + person.vy ** 2);
      if (currentSpeed > maxSpeed) {
        person.vx = (person.vx / currentSpeed) * maxSpeed;
        person.vy = (person.vy / currentSpeed) * maxSpeed;
      }

      person.x += person.vx;
      person.y += person.vy;

      // Отскок от стен
      if (person.x <= person.radius || person.x >= canvas.width - person.radius) {
        person.vx *= -0.9;
        person.x = Math.max(person.radius, Math.min(canvas.width - person.radius, person.x));
      }
      if (person.y <= person.radius || person.y >= canvas.height - person.radius) {
        person.vy *= -0.9;
        person.y = Math.max(person.radius, Math.min(canvas.height - person.radius, person.y));
      }

      // Притяжение к центру (люди держатся вместе)
      const dx = canvas.width / 2 - person.x;
      const dy = canvas.height / 2 - person.y;
      person.vx += dx * 0.0002;
      person.vy += dy * 0.0002;

      // Выздоровление с возможными исходами
      if (person.status === 'infected') {
        person.infectedTime++;
        if (person.infectedTime > params.recoveryTime) {
          const rand = Math.random();
          if (rand < params.mortalityRate) {
            person.status = 'dead';
          } else if (rand < params.mortalityRate + params.complicationRate) {
            person.status = 'complicated';  // Осложнения/инвалидность
          } else {
            person.status = 'recovered';
          }
        }
      }
    });

    // Проверка контактов и заражения (увеличенный радиус!)
    const infectionRadius = 25; // Радиус заражения
    for (let i = 0; i < people.length; i++) {
      if (people[i].status !== 'infected') continue;

      for (let j = 0; j < people.length; j++) {
        if (i === j) continue;
        if (people[j].status !== 'susceptible') continue;

        const dx = people[i].x - people[j].x;
        const dy = people[i].y - people[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < infectionRadius) {
          // Вероятность зависит от расстояния
          const proximityFactor = 1 - (distance / infectionRadius);
          if (Math.random() < params.infectiousness * proximityFactor * 0.3) {
            people[j].status = 'infected';
            totalInfectedRef.current++;
          }
        }
      }
    }

    // Отрисовка зоны заражения для заражённых
    people.forEach(person => {
      if (person.status === 'infected') {
        ctx.beginPath();
        ctx.arc(person.x, person.y, infectionRadius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
        ctx.fill();
      }
    });

    // Отрисовка людей
    people.forEach(person => {
      ctx.beginPath();
      ctx.arc(person.x, person.y, person.radius, 0, Math.PI * 2);

      switch (person.status) {
        case 'susceptible':
          ctx.fillStyle = '#94a3b8';
          break;
        case 'infected':
          ctx.fillStyle = '#ef4444';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 10;
          break;
        case 'recovered':
          ctx.fillStyle = '#10b981';
          break;
        case 'complicated':
          ctx.fillStyle = '#f59e0b';  // Оранжевый - осложнения
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 5;
          break;
        case 'vaccinated':
          ctx.fillStyle = '#0891b2';
          break;
        case 'dead':
          ctx.fillStyle = '#1e293b';
          // Крестик для умерших
          ctx.beginPath();
          ctx.moveTo(person.x - 4, person.y - 4);
          ctx.lineTo(person.x + 4, person.y + 4);
          ctx.moveTo(person.x + 4, person.y - 4);
          ctx.lineTo(person.x - 4, person.y + 4);
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 2;
          ctx.stroke();
          break;
        default:
          ctx.fillStyle = '#94a3b8';
      }

      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Обновление статистики
    const newStats = updateStats(people);
    setHistory(prev => {
      const newHistory = [...prev, newStats];
      // Ограничиваем историю
      if (newHistory.length > 500) {
        return newHistory.slice(-500);
      }
      return newHistory;
    });

    // Продолжение анимации
    if (newStats.infected > 0) {
      animationRef.current = requestAnimationFrame(simulate);
    } else {
      setIsRunning(false);
    }
  }, [params]);

  // Запуск/пауза
  const toggleSimulation = () => {
    if (isRunning) {
      cancelAnimationFrame(animationRef.current);
      setIsRunning(false);
    } else {
      if (!hasStarted) {
        initPopulation();
        setHasStarted(true);
      }
      setIsRunning(true);
    }
  };

  // Сброс
  const resetSimulation = () => {
    cancelAnimationFrame(animationRef.current);
    setIsRunning(false);
    setHasStarted(false);
    peakInfectedRef.current = 0;
    totalInfectedRef.current = 0;
    initPopulation();
  };

  useEffect(() => {
    initPopulation();
    return () => cancelAnimationFrame(animationRef.current);
  }, []);

  useEffect(() => {
    if (isRunning) {
      animationRef.current = requestAnimationFrame(simulate);
    }
    return () => cancelAnimationFrame(animationRef.current);
  }, [isRunning, simulate]);

  // Отрисовка графика
  const renderChart = () => {
    if (history.length < 2) return null;

    const width = 100;
    const height = 60;
    const maxValue = params.populationSize;

    const points = {
      infected: [],
      recovered: [],
      dead: []
    };

    const step = Math.max(1, Math.floor(history.length / 100));

    for (let i = 0; i < history.length; i += step) {
      const x = (i / history.length) * width;
      points.infected.push(`${x},${height - (history[i].infected / maxValue) * height}`);
      points.recovered.push(`${x},${height - (history[i].recovered / maxValue) * height}`);
      points.dead.push(`${x},${height - (history[i].dead / maxValue) * height * 5}`); // масштаб x5
    }

    return (
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '80px', background: '#f8fafc', borderRadius: '8px' }}>
        <polyline points={points.recovered.join(' ')} fill="none" stroke="#10b981" strokeWidth="1.5" />
        <polyline points={points.infected.join(' ')} fill="none" stroke="#ef4444" strokeWidth="2" />
        <polyline points={points.dead.join(' ')} fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="2,2" />
      </svg>
    );
  };

  const diseaseInfo = DISEASE_PRESETS[selectedDisease];

  return (
    <div className="epidemic-simulator">
      <div className="section">
        <h2 className="section-title">
          <span className="icon">🦠</span>
          Симулятор распространения эпидемии
        </h2>
        <p className="section-subtitle">
          Наблюдайте, как вакцинация влияет на скорость и масштаб эпидемии
        </p>
      </div>

      {/* Выбор болезни */}
      <div className="section">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Тип заболевания</h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {Object.entries(DISEASE_PRESETS).map(([id, disease]) => (
            <button
              key={id}
              onClick={() => {
                applyDiseasePreset(id);
                if (!isRunning) setTimeout(initPopulation, 0);
              }}
              style={{
                padding: '0.75rem 1.25rem',
                border: `2px solid ${selectedDisease === id ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: 'var(--radius)',
                background: selectedDisease === id ? 'var(--primary-light)' : 'var(--bg-white)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{
                fontWeight: '600',
                color: selectedDisease === id ? 'var(--primary-dark)' : 'var(--text-primary)'
              }}>
                {disease.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                R₀: {disease.r0}
              </div>
            </button>
          ))}
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.75rem' }}>
          {diseaseInfo.description}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem' }}>
        {/* Область симуляции */}
        <div className="section">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '0.5rem'
          }}>
            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Популяция ({params.populationSize} чел.)</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className={`btn ${isRunning ? 'btn-outline' : 'btn-primary'}`}
                onClick={toggleSimulation}
                style={{ minWidth: '120px' }}
              >
                {isRunning ? '⏸ Пауза' : hasStarted ? '▶ Продолжить' : '▶ Запустить'}
              </button>
              <button className="btn btn-outline" onClick={resetSimulation}>
                🔄 Сброс
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={600}
            height={400}
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: 'var(--radius)',
              border: '2px solid var(--border)',
              background: '#f8fafc'
            }}
          />

          {/* Легенда */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            marginTop: '1rem',
            flexWrap: 'wrap',
            justifyContent: 'center',
            padding: '0.75rem',
            background: 'var(--bg-light)',
            borderRadius: 'var(--radius)'
          }}>
            {[
              { color: '#94a3b8', label: `Здоровые (${stats.susceptible})` },
              { color: '#ef4444', label: `Больные (${stats.infected})` },
              { color: '#10b981', label: `Выздоровели (${stats.recovered})` },
              { color: '#f59e0b', label: `Осложнения (${stats.complicated})` },
              { color: '#0891b2', label: `Привиты (${stats.vaccinated})` },
              { color: '#1e293b', label: `Умерли (${stats.dead})` }
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: item.color
                }}></span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.label}</span>
              </div>
            ))}
          </div>

          {/* График */}
          {history.length > 10 && (
            <div style={{ marginTop: '1rem' }}>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Динамика эпидемии
              </div>
              {renderChart()}
            </div>
          )}
        </div>

        {/* Панель управления */}
        <div>
          <div className="section">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
              💉 Вакцинация: <span style={{
                color: params.vaccinationRate >= 70 ? 'var(--success)' :
                       params.vaccinationRate >= 40 ? 'var(--warning)' : 'var(--danger)'
              }}>{params.vaccinationRate}%</span>
            </h3>

            <input
              type="range"
              min="0"
              max="95"
              value={params.vaccinationRate}
              onChange={(e) => {
                setParams(p => ({ ...p, vaccinationRate: parseInt(e.target.value) }));
                if (!isRunning && !hasStarted) initPopulation();
              }}
              style={{
                width: '100%',
                height: '8px',
                borderRadius: '4px',
                appearance: 'none',
                background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${params.vaccinationRate}%, var(--border) ${params.vaccinationRate}%, var(--border) 100%)`,
                cursor: 'pointer'
              }}
            />
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              marginTop: '0.25rem'
            }}>
              <span>0%</span>
              <span style={{ color: 'var(--warning)' }}>70% коллективный иммунитет</span>
              <span>95%</span>
            </div>

            {selectedDisease === 'custom' && (
              <>
                <div className="input-group" style={{ marginTop: '1rem' }}>
                  <label className="input-label">
                    Заразность: {Math.round(params.infectiousness * 100)}%
                  </label>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={params.infectiousness * 100}
                    onChange={(e) => setParams(p => ({ ...p, infectiousness: parseInt(e.target.value) / 100 }))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="input-group">
                  <label className="input-label" style={{ color: '#dc2626' }}>
                    💀 Смертность: {Math.round(params.mortalityRate * 100)}%
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={params.mortalityRate * 100}
                    onChange={(e) => setParams(p => ({ ...p, mortalityRate: parseInt(e.target.value) / 100 }))}
                    style={{ width: '100%' }}
                  />
                </div>

                <div className="input-group">
                  <label className="input-label" style={{ color: '#d97706' }}>
                    ♿ Осложнения: {Math.round(params.complicationRate * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={params.complicationRate * 100}
                    onChange={(e) => setParams(p => ({ ...p, complicationRate: parseInt(e.target.value) / 100 }))}
                    style={{ width: '100%' }}
                  />
                </div>
              </>
            )}

            <div className="input-group" style={{ marginTop: '1rem' }}>
              <label className="input-label">
                Начальных больных: {params.initialInfected}
              </label>
              <input
                type="range"
                min="1"
                max="20"
                value={params.initialInfected}
                onChange={(e) => setParams(p => ({ ...p, initialInfected: parseInt(e.target.value) }))}
                style={{ width: '100%' }}
              />
            </div>
          </div>

          {/* Статистика */}
          <div className="section">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>📊 Итоги эпидемии</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
              <div style={{
                padding: '0.75rem',
                background: '#fee2e2',
                borderRadius: 'var(--radius)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#dc2626' }}>
                  {stats.dead}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#991b1b' }}>💀 Погибло</div>
              </div>
              <div style={{
                padding: '0.75rem',
                background: '#fef3c7',
                borderRadius: 'var(--radius)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#d97706' }}>
                  {stats.complicated}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#92400e' }}>♿ Осложнения</div>
              </div>
              <div style={{
                padding: '0.75rem',
                background: '#dbeafe',
                borderRadius: 'var(--radius)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1d4ed8' }}>
                  {stats.totalInfected}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#1e40af' }}>Переболело</div>
              </div>
              <div style={{
                padding: '0.75rem',
                background: '#d1fae5',
                borderRadius: 'var(--radius)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#059669' }}>
                  {stats.recovered}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#065f46' }}>Без последствий</div>
              </div>
            </div>

            {stats.infected === 0 && stats.totalInfected > 0 && (
              <div style={{
                marginTop: '1rem',
                padding: '1rem',
                background: (stats.dead + stats.complicated) > 0 ? '#fee2e2' : '#d1fae5',
                borderRadius: 'var(--radius)',
                border: (stats.dead + stats.complicated) > 10 ? '2px solid #ef4444' : 'none'
              }}>
                <div style={{
                  fontWeight: '700',
                  marginBottom: '0.75rem',
                  color: (stats.dead + stats.complicated) > 0 ? '#dc2626' : '#059669',
                  fontSize: '1.1rem'
                }}>
                  {(stats.dead + stats.complicated) > params.populationSize * 0.1
                    ? '⚠️ Катастрофа!'
                    : (stats.dead + stats.complicated) > 0
                    ? '❌ Эпидемия с жертвами'
                    : '✅ Эпидемия остановлена'}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  <div>Заразилось: <strong>{Math.round(stats.totalInfected / params.populationSize * 100)}%</strong> населения</div>
                  {stats.dead > 0 && (
                    <div style={{ color: '#dc2626' }}>
                      Погибло: <strong>{stats.dead} чел.</strong> ({((stats.dead / stats.totalInfected) * 100).toFixed(1)}%)
                    </div>
                  )}
                  {stats.complicated > 0 && (
                    <div style={{ color: '#d97706' }}>
                      Осложнения: <strong>{stats.complicated} чел.</strong> — инвалидность, хронические болезни
                    </div>
                  )}
                  {stats.vaccinated > 0 && (
                    <div style={{ color: '#0891b2', marginTop: '0.5rem' }}>
                      Вакцинация защитила {stats.vaccinated} человек
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Выводы */}
          <div className="section" style={{ background: '#fef3c7', border: '1px solid #fcd34d' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: '#92400e' }}>⚠️ Что показывает симуляция</h3>
            <ul style={{ paddingLeft: '1rem', fontSize: '0.85rem', color: '#78350f', lineHeight: 1.7 }}>
              <li><strong>Без вакцин:</strong> Да, большинство выздоровеет — но часть погибнет или станет инвалидами</li>
              <li><strong>Дифтерия:</strong> Без антитоксина до 50% смертность</li>
              <li><strong>Корь:</strong> Энцефалит, пневмония, слепота</li>
              <li><strong>Полиомиелит:</strong> Паралич на всю жизнь</li>
              <li style={{ marginTop: '0.5rem', fontWeight: '600' }}>Вакцинация предотвращает не только смерть, но и осложнения!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EpidemicSimulator;
