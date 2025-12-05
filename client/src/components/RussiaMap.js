import React, { useState } from 'react';

// Упрощённые контуры регионов России для SVG карты
const REGIONS = [
  { id: 'RU-MOW', name: 'Москва', d: 'M 245,180 l 5,0 3,4 -2,5 -6,0 -3,-4 z' },
  { id: 'RU-SPE', name: 'Санкт-Петербург', d: 'M 220,120 l 6,0 3,5 -3,5 -6,0 -3,-5 z' },
  { id: 'RU-MOS', name: 'Московская область', d: 'M 230,165 l 20,0 10,10 5,20 -5,20 -20,5 -15,-10 -10,-20 5,-15 z' },
  { id: 'RU-LEN', name: 'Ленинградская область', d: 'M 200,100 l 30,0 15,15 0,30 -20,10 -25,-5 -10,-25 z' },
  { id: 'RU-KDA', name: 'Краснодарский край', d: 'M 200,320 l 40,0 15,20 -10,25 -35,5 -20,-20 z' },
  { id: 'RU-SVE', name: 'Свердловская область', d: 'M 340,150 l 30,0 10,25 -5,30 -25,10 -20,-15 -5,-35 z' },
  { id: 'RU-TAT', name: 'Татарстан', d: 'M 300,200 l 25,0 10,15 -5,20 -25,5 -15,-15 z' },
  { id: 'RU-BA', name: 'Башкортостан', d: 'M 320,180 l 25,5 10,25 -10,20 -25,0 -10,-25 z' },
  { id: 'RU-NIZ', name: 'Нижегородская область', d: 'M 275,175 l 20,0 8,15 -5,15 -20,0 -8,-15 z' },
  { id: 'RU-SAM', name: 'Самарская область', d: 'M 310,220 l 20,0 8,15 -5,15 -20,0 -8,-15 z' },
  { id: 'RU-ROS', name: 'Ростовская область', d: 'M 215,280 l 35,0 10,20 -5,20 -35,0 -15,-20 z' },
  { id: 'RU-CHE', name: 'Челябинская область', d: 'M 355,185 l 25,0 8,20 -8,20 -25,0 -8,-20 z' },
  { id: 'RU-PER', name: 'Пермский край', d: 'M 335,130 l 20,5 10,25 -10,20 -20,0 -10,-25 z' },
  { id: 'RU-VOR', name: 'Воронежская область', d: 'M 240,240 l 20,0 10,15 -5,15 -20,0 -10,-15 z' },
  { id: 'RU-VGG', name: 'Волгоградская область', d: 'M 260,260 l 25,0 10,25 -10,25 -25,0 -10,-25 z' },
  { id: 'RU-KRS', name: 'Красноярский край', d: 'M 450,50 l 80,0 20,100 -10,100 -60,20 -40,-50 -20,-100 z' },
  { id: 'RU-NVS', name: 'Новосибирская область', d: 'M 420,200 l 40,0 15,25 -10,25 -40,0 -15,-25 z' },
  { id: 'RU-OMS', name: 'Омская область', d: 'M 390,190 l 30,0 10,30 -10,25 -30,0 -10,-30 z' },
  { id: 'RU-TYU', name: 'Тюменская область', d: 'M 360,100 l 40,10 15,50 -10,40 -40,0 -15,-50 z' },
  { id: 'RU-IRK', name: 'Иркутская область', d: 'M 510,180 l 50,0 15,50 -20,40 -45,0 -15,-50 z' },
  { id: 'RU-KEM', name: 'Кемеровская область', d: 'M 440,220 l 25,0 10,20 -10,20 -25,0 -10,-20 z' },
  { id: 'RU-PRI', name: 'Приморский край', d: 'M 680,250 l 25,10 10,30 -15,25 -25,0 -10,-35 z' },
  { id: 'RU-KHA', name: 'Хабаровский край', d: 'M 640,150 l 40,20 15,80 -20,50 -35,-20 -15,-80 z' },
  { id: 'RU-SAK', name: 'Сахалинская область', d: 'M 710,180 l 15,0 8,60 -8,40 -15,0 -8,-60 z' },
  { id: 'RU-AMU', name: 'Амурская область', d: 'M 600,200 l 40,10 15,40 -20,30 -35,-10 -10,-40 z' },
  { id: 'RU-SA', name: 'Якутия', d: 'M 500,20 l 120,0 40,80 -20,120 -100,20 -60,-80 z' },
  { id: 'RU-MAG', name: 'Магаданская область', d: 'M 640,80 l 50,0 20,50 -30,40 -40,-20 z' },
  { id: 'RU-KAM', name: 'Камчатский край', d: 'M 700,100 l 25,20 10,80 -20,60 -25,-20 -5,-100 z' },
  { id: 'RU-CHU', name: 'Чукотский АО', d: 'M 680,20 l 60,0 20,50 -30,40 -50,-20 z' },
  { id: 'RU-YAN', name: 'Ямало-Ненецкий АО', d: 'M 350,30 l 50,0 20,50 -15,40 -45,0 -20,-50 z' },
  { id: 'RU-KHM', name: 'Ханты-Мансийский АО', d: 'M 360,80 l 50,10 15,40 -20,30 -45,-10 -10,-40 z' },
  { id: 'RU-KGD', name: 'Калининградская область', d: 'M 160,150 l 15,0 5,10 -5,10 -15,0 -5,-10 z' },
  { id: 'RU-ARK', name: 'Архангельская область', d: 'M 260,50 l 60,0 20,50 -20,40 -50,0 -20,-50 z' },
  { id: 'RU-MUR', name: 'Мурманская область', d: 'M 230,30 l 30,0 15,30 -15,20 -30,0 -10,-30 z' },
  { id: 'RU-KR', name: 'Карелия', d: 'M 220,60 l 25,0 15,40 -15,35 -25,0 -10,-40 z' },
  { id: 'RU-KO', name: 'Коми', d: 'M 300,60 l 40,0 20,60 -15,50 -40,0 -15,-60 z' },
  { id: 'RU-STA', name: 'Ставропольский край', d: 'M 225,310 l 25,0 10,15 -10,15 -25,0 -10,-15 z' },
  { id: 'RU-DA', name: 'Дагестан', d: 'M 280,330 l 20,0 10,20 -15,15 -20,0 -5,-20 z' },
  { id: 'RU-CE', name: 'Чечня', d: 'M 270,340 l 15,0 5,10 -10,10 -15,0 z' },
  { id: 'RU-AST', name: 'Астраханская область', d: 'M 295,290 l 20,0 10,25 -15,20 -20,0 -5,-25 z' }
];

function RussiaMap({ mapData = [], onRegionClick, selectedRegion }) {
  const [tooltip, setTooltip] = useState(null);

  const getRegionSeverity = (regionId) => {
    const data = mapData.find(r => r.regionId === regionId);
    return data?.maxSeverity || null;
  };

  const getRegionData = (regionId) => {
    return mapData.find(r => r.regionId === regionId);
  };

  const handleMouseEnter = (e, region) => {
    const rect = e.target.getBoundingClientRect();
    const data = getRegionData(region.id);
    setTooltip({
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
      region: region.name,
      data: data
    });
  };

  const handleMouseLeave = () => {
    setTooltip(null);
  };

  return (
    <div className="map-wrapper" style={{ position: 'relative' }}>
      <svg
        className="russia-map"
        viewBox="140 0 600 400"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Фон */}
        <rect x="140" y="0" width="600" height="400" fill="#f0f7ff" />

        {/* Регионы */}
        {REGIONS.map(region => {
          const severity = getRegionSeverity(region.id);
          const isSelected = selectedRegion?.regionId === region.id;

          return (
            <path
              key={region.id}
              d={region.d}
              className={`region ${severity ? `severity-${severity}` : ''}`}
              style={{
                fill: severity === 'high' ? '#f8d7da' :
                      severity === 'medium' ? '#fef3cd' :
                      severity === 'low' ? '#ceead6' : '#e8f0fe',
                stroke: isSelected ? '#1a73e8' : '#4285f4',
                strokeWidth: isSelected ? 2 : 0.5,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => handleMouseEnter(e, region)}
              onMouseLeave={handleMouseLeave}
              onClick={() => onRegionClick(region.id)}
            />
          );
        })}

        {/* Названия крупных регионов */}
        <text x="248" y="185" fontSize="4" fill="#333" textAnchor="middle">Москва</text>
        <text x="223" y="125" fontSize="4" fill="#333" textAnchor="middle">СПб</text>
        <text x="500" y="100" fontSize="6" fill="#333" textAnchor="middle">Красноярский край</text>
        <text x="560" y="80" fontSize="6" fill="#333" textAnchor="middle">Якутия</text>
        <text x="680" y="220" fontSize="5" fill="#333" textAnchor="middle">Хабаровск</text>
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="region-tooltip"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translate(-50%, -100%)'
          }}
        >
          <h3>{tooltip.region}</h3>
          {tooltip.data ? (
            <>
              <p>Новостей: {tooltip.data.newsCount}</p>
              {tooltip.data.diseases.length > 0 && (
                <p>Заболевания: {tooltip.data.diseases.join(', ')}</p>
              )}
              <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#666' }}>
                Нажмите для подробностей
              </p>
            </>
          ) : (
            <p>Нет актуальных данных</p>
          )}
        </div>
      )}

      {/* Информация о выбранном регионе */}
      {selectedRegion && (
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          background: '#f0f7ff',
          borderRadius: '8px',
          border: '1px solid #1a73e8'
        }}>
          <h3 style={{ marginBottom: '0.5rem' }}>{selectedRegion.regionName}</h3>
          <p>Новостей об эпидемиях: {selectedRegion.newsCount}</p>
          {selectedRegion.diseases.length > 0 && (
            <p>Упоминаемые заболевания: {selectedRegion.diseases.join(', ')}</p>
          )}
          <p style={{
            marginTop: '0.5rem',
            color: selectedRegion.maxSeverity === 'high' ? '#dc2626' :
                   selectedRegion.maxSeverity === 'medium' ? '#d97706' : '#16a34a'
          }}>
            Уровень риска: {
              selectedRegion.maxSeverity === 'high' ? 'Высокий' :
              selectedRegion.maxSeverity === 'medium' ? 'Средний' : 'Низкий'
            }
          </p>
        </div>
      )}
    </div>
  );
}

export default RussiaMap;
