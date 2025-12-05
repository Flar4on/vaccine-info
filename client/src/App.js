import React, { useState, useEffect } from 'react';
import VaccinesList from './components/VaccinesList';
import VaccineModal from './components/VaccineModal';
import VaccineCalendar from './components/VaccineCalendar';
import VaccineQuiz from './components/VaccineQuiz';
import MythsFacts from './components/MythsFacts';
import Glossary from './components/Glossary';
import ClinicFinder from './components/ClinicFinder';
import HomePage from './components/HomePage';
import EpidemicSimulator from './components/EpidemicSimulator';
import FamilyAccount from './components/FamilyAccount';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [vaccines, setVaccines] = useState([]);
  const [selectedVaccine, setSelectedVaccine] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVaccines();
  }, []);

  const loadVaccines = async () => {
    try {
      const data = await import('./data/vaccines.json');
      setVaccines(data.default || []);
    } catch (err) {
      console.error('Ошибка загрузки данных:', err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'home', label: 'Главная', icon: '🏠' },
    { id: 'calendar', label: 'Календарь прививок', icon: '📅' },
    { id: 'quiz', label: 'Подбор вакцин', icon: '✅' },
    { id: 'vaccines', label: 'Справочник', icon: '💊' },
    { id: 'simulator', label: 'Симулятор', icon: '🦠' },
    { id: 'family', label: 'Семейный кабинет', icon: '👨‍👩‍👧‍👦' },
    { id: 'myths', label: 'Мифы и факты', icon: '🔍' },
    { id: 'clinics', label: 'Где привиться (Якутск)', icon: '🏥' },
    { id: 'glossary', label: 'Глоссарий', icon: '📖' },
  ];

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo" onClick={() => setActiveTab('home')} style={{ cursor: 'pointer' }}>
            <div className="logo-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" fill="white" fillOpacity="0.2"/>
                <path d="M20 8v24M14 14l12 12M26 14l-12 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="20" cy="20" r="4" fill="white"/>
              </svg>
            </div>
            <div>
              <h1>ВакцинаИнфо</h1>
              <p>Всё о вакцинации простым языком</p>
            </div>
          </div>
        </div>
      </header>

      <nav className="main-nav">
        <div className="nav-container">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="nav-icon">{tab.icon}</span>
              <span className="nav-label">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <main className="main-content">
        {activeTab === 'home' && (
          <HomePage
            onNavigate={setActiveTab}
            vaccines={vaccines}
          />
        )}

        {activeTab === 'calendar' && (
          <VaccineCalendar vaccines={vaccines} />
        )}

        {activeTab === 'quiz' && (
          <VaccineQuiz
            vaccines={vaccines}
            onVaccineClick={setSelectedVaccine}
          />
        )}

        {activeTab === 'vaccines' && (
          <VaccinesList
            vaccines={vaccines}
            loading={loading}
            onVaccineClick={setSelectedVaccine}
          />
        )}

        {activeTab === 'simulator' && (
          <EpidemicSimulator />
        )}

        {activeTab === 'family' && (
          <FamilyAccount vaccines={vaccines} />
        )}

        {activeTab === 'myths' && (
          <MythsFacts />
        )}

        {activeTab === 'clinics' && (
          <ClinicFinder />
        )}

        {activeTab === 'glossary' && (
          <Glossary />
        )}
      </main>

      <footer className="footer">
        <div className="footer-content">
          <p>Информация носит справочный характер. Перед вакцинацией проконсультируйтесь с врачом.</p>
          <p className="footer-copy">© 2024 ВакцинаИнфо — некоммерческий информационный проект</p>
        </div>
      </footer>

      {selectedVaccine && (
        <VaccineModal
          vaccine={selectedVaccine}
          onClose={() => setSelectedVaccine(null)}
        />
      )}
    </div>
  );
}

export default App;
