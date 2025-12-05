import React, { useState } from 'react';

const QUESTIONS = [
  {
    id: 'age',
    question: 'Какой у вас возраст?',
    options: [
      { value: 'child', title: 'До 18 лет', desc: 'Ребёнок или подросток' },
      { value: 'adult', title: '18-49 лет', desc: 'Взрослый' },
      { value: 'senior', title: '50-64 года', desc: 'Средний возраст' },
      { value: 'elderly', title: '65+ лет', desc: 'Пожилой возраст' }
    ]
  },
  {
    id: 'travel',
    question: 'Планируете ли вы путешествия в ближайшее время?',
    options: [
      { value: 'no', title: 'Нет', desc: 'Не планирую выезжать за границу' },
      { value: 'europe', title: 'Европа/США', desc: 'Развитые страны' },
      { value: 'asia', title: 'Азия/Африка', desc: 'Тропические страны' },
      { value: 'unsure', title: 'Пока не знаю', desc: 'Планы не определены' }
    ]
  },
  {
    id: 'health',
    question: 'Есть ли у вас хронические заболевания?',
    options: [
      { value: 'no', title: 'Нет', desc: 'Я здоров' },
      { value: 'respiratory', title: 'Органы дыхания', desc: 'Астма, ХОБЛ и др.' },
      { value: 'heart', title: 'Сердечно-сосудистые', desc: 'Гипертония, ИБС и др.' },
      { value: 'diabetes', title: 'Диабет', desc: 'Сахарный диабет' }
    ]
  },
  {
    id: 'work',
    question: 'Ваша профессиональная деятельность связана с рисками?',
    options: [
      { value: 'no', title: 'Нет', desc: 'Обычная офисная работа' },
      { value: 'medical', title: 'Медицина', desc: 'Работа с пациентами' },
      { value: 'education', title: 'Образование', desc: 'Работа с детьми' },
      { value: 'animals', title: 'Животные', desc: 'Ветеринария, сельское хозяйство' }
    ]
  },
  {
    id: 'season',
    question: 'Какой сейчас сезон?',
    options: [
      { value: 'autumn', title: 'Осень', desc: 'Сентябрь-ноябрь' },
      { value: 'winter', title: 'Зима', desc: 'Декабрь-февраль' },
      { value: 'spring', title: 'Весна', desc: 'Март-май' },
      { value: 'summer', title: 'Лето', desc: 'Июнь-август' }
    ]
  }
];

function VaccineQuiz({ vaccines, onVaccineClick }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswer = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setAnswers({});
    setShowResults(false);
  };

  const getRecommendations = () => {
    const recommendations = [];

    // Базовые рекомендации для всех
    recommendations.push({
      vaccine: 'Грипп',
      priority: 'high',
      reason: 'Рекомендуется ежегодно всем, особенно в осенне-зимний период',
      match: vaccines.find(v => v.id === 'influenza')
    });

    // По возрасту
    if (answers.age === 'elderly') {
      recommendations.push({
        vaccine: 'Пневмококковая',
        priority: 'high',
        reason: 'Рекомендуется людям старше 65 лет для защиты от пневмонии',
        match: vaccines.find(v => v.id === 'pneumococcal')
      });
      recommendations.push({
        vaccine: 'Опоясывающий лишай',
        priority: 'medium',
        reason: 'Рекомендуется людям старше 50 лет',
        match: vaccines.find(v => v.id === 'shingles')
      });
    }

    if (answers.age === 'senior') {
      recommendations.push({
        vaccine: 'Пневмококковая',
        priority: 'medium',
        reason: 'Рекомендуется людям с хроническими заболеваниями',
        match: vaccines.find(v => v.id === 'pneumococcal')
      });
    }

    // По путешествиям
    if (answers.travel === 'asia') {
      recommendations.push({
        vaccine: 'Гепатит A',
        priority: 'high',
        reason: 'Обязательна при поездках в страны Азии и Африки',
        match: vaccines.find(v => v.id === 'hepatitis-a')
      });
      recommendations.push({
        vaccine: 'Брюшной тиф',
        priority: 'medium',
        reason: 'Рекомендуется при поездках в эндемичные регионы',
        match: vaccines.find(v => v.id === 'typhoid')
      });
      recommendations.push({
        vaccine: 'Жёлтая лихорадка',
        priority: 'high',
        reason: 'Может быть обязательна для въезда в некоторые страны',
        match: vaccines.find(v => v.id === 'yellow-fever')
      });
    }

    if (answers.travel === 'europe') {
      recommendations.push({
        vaccine: 'Клещевой энцефалит',
        priority: 'medium',
        reason: 'Рекомендуется при посещении лесных зон Европы',
        match: vaccines.find(v => v.id === 'tick-borne-encephalitis')
      });
    }

    // По здоровью
    if (answers.health === 'respiratory' || answers.health === 'heart' || answers.health === 'diabetes') {
      recommendations.push({
        vaccine: 'Пневмококковая',
        priority: 'high',
        reason: 'Рекомендуется людям с хроническими заболеваниями',
        match: vaccines.find(v => v.id === 'pneumococcal')
      });
    }

    // По работе
    if (answers.work === 'medical') {
      recommendations.push({
        vaccine: 'Гепатит B',
        priority: 'high',
        reason: 'Обязательна для медицинских работников',
        match: vaccines.find(v => v.id === 'hepatitis-b')
      });
    }

    if (answers.work === 'animals') {
      recommendations.push({
        vaccine: 'Бешенство',
        priority: 'high',
        reason: 'Рекомендуется при работе с животными',
        match: vaccines.find(v => v.id === 'rabies')
      });
    }

    if (answers.work === 'education') {
      recommendations.push({
        vaccine: 'Корь, краснуха, паротит',
        priority: 'medium',
        reason: 'Убедитесь, что вы привиты, работая с детьми',
        match: vaccines.find(v => v.id === 'mmr')
      });
    }

    // Убираем дубликаты
    const unique = recommendations.filter((rec, idx, arr) =>
      arr.findIndex(r => r.vaccine === rec.vaccine) === idx
    );

    return unique.sort((a, b) => {
      const priority = { high: 0, medium: 1, low: 2 };
      return priority[a.priority] - priority[b.priority];
    });
  };

  const currentQuestion = QUESTIONS[currentStep];
  const currentAnswer = answers[currentQuestion?.id];
  const recommendations = showResults ? getRecommendations() : [];

  if (showResults) {
    return (
      <div className="vaccine-quiz">
        <div className="section">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
            <h2 className="section-title" style={{ justifyContent: 'center' }}>
              Ваши рекомендации
            </h2>
            <p className="section-subtitle">
              На основе ваших ответов мы подобрали список рекомендуемых вакцин
            </p>
          </div>

          {recommendations.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="card"
                  onClick={() => rec.match && onVaccineClick(rec.match)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    borderColor: rec.priority === 'high' ? 'var(--danger)' :
                                rec.priority === 'medium' ? 'var(--warning)' : 'var(--border)'
                  }}
                >
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: rec.priority === 'high' ? 'var(--danger-light)' :
                               rec.priority === 'medium' ? 'var(--warning-light)' : 'var(--bg-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    flexShrink: 0
                  }}>
                    💉
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.25rem'
                    }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {rec.vaccine}
                      </span>
                      <span className={`badge ${
                        rec.priority === 'high' ? 'badge-danger' :
                        rec.priority === 'medium' ? 'badge-warning' : 'badge-primary'
                      }`}>
                        {rec.priority === 'high' ? 'Важно' :
                         rec.priority === 'medium' ? 'Рекомендуется' : 'Опционально'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      {rec.reason}
                    </p>
                  </div>
                  {rec.match && (
                    <span style={{ color: 'var(--primary)', fontSize: '1.25rem' }}>→</span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>Нет специфических рекомендаций на основе ваших ответов</p>
            </div>
          )}

          <div className="info-box warning" style={{ marginTop: '2rem' }}>
            <span className="info-box-icon">⚠️</span>
            <div className="info-box-content">
              <div className="info-box-title">Важно</div>
              <div className="info-box-text">
                Это общие рекомендации. Окончательное решение о вакцинации должен принимать врач
                с учётом вашего состояния здоровья и противопоказаний.
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <button className="btn btn-secondary" onClick={handleRestart}>
              Пройти тест заново
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="vaccine-quiz">
      <div className="section">
        <h2 className="section-title">
          <span className="icon">✅</span>
          Подбор вакцин
        </h2>
        <p className="section-subtitle">
          Ответьте на несколько вопросов, чтобы получить персональные рекомендации
        </p>

        {/* Progress */}
        <div className="quiz-progress" style={{ marginTop: '2rem' }}>
          {QUESTIONS.map((_, idx) => (
            <div
              key={idx}
              className={`quiz-step ${
                idx < currentStep ? 'completed' :
                idx === currentStep ? 'active' : ''
              }`}
            />
          ))}
        </div>

        <p style={{
          textAlign: 'center',
          fontSize: '0.9rem',
          color: 'var(--text-muted)',
          marginBottom: '1.5rem'
        }}>
          Вопрос {currentStep + 1} из {QUESTIONS.length}
        </p>

        {/* Question */}
        <h3 className="quiz-question">{currentQuestion.question}</h3>

        {/* Options */}
        <div className="quiz-options">
          {currentQuestion.options.map(option => (
            <div
              key={option.value}
              className={`quiz-option ${currentAnswer === option.value ? 'selected' : ''}`}
              onClick={() => handleAnswer(currentQuestion.id, option.value)}
            >
              <div className="quiz-option-title">{option.title}</div>
              <div className="quiz-option-desc">{option.desc}</div>
            </div>
          ))}
        </div>

        {/* Navigation */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '2rem',
          gap: '1rem'
        }}>
          <button
            className="btn btn-secondary"
            onClick={handleBack}
            disabled={currentStep === 0}
            style={{ visibility: currentStep === 0 ? 'hidden' : 'visible' }}
          >
            ← Назад
          </button>
          <button
            className="btn btn-primary"
            onClick={handleNext}
            disabled={!currentAnswer}
          >
            {currentStep === QUESTIONS.length - 1 ? 'Получить рекомендации' : 'Далее →'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default VaccineQuiz;
