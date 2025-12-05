const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const Parser = require('rss-parser');
const vaccinesData = require('../data/vaccines.json');
const regionsData = require('../data/regions.json');

const app = express();
const parser = new Parser();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Хранилище новостей об эпидемиях
let epidemicNews = [];

// RSS источники для парсинга новостей об эпидемиях
const RSS_SOURCES = [
  {
    url: 'https://rospotrebnadzor.ru/rss/',
    name: 'Роспотребнадзор'
  },
  {
    url: 'https://www.rbc.ru/v10/rss/tags/teg/zdorove/',
    name: 'РБК Здоровье'
  },
  {
    url: 'https://ria.ru/export/rss2/archive/index.xml',
    name: 'РИА Новости'
  }
];

// Ключевые слова для фильтрации новостей об эпидемиях
const EPIDEMIC_KEYWORDS = [
  'эпидемия', 'вспышка', 'заболевание', 'вирус', 'грипп', 'орви',
  'ковид', 'covid', 'корь', 'краснуха', 'гепатит', 'полиомиелит',
  'дифтерия', 'столбняк', 'коклюш', 'ветрянка', 'менингит',
  'туберкулез', 'пневмония', 'инфекция', 'карантин', 'вакцинация',
  'прививка', 'иммунизация', 'заболеваемость', 'эпидемиологическая'
];

// Регионы России для определения местоположения новости
const REGION_KEYWORDS = regionsData;

// Функция определения региона из текста новости
function detectRegion(text) {
  const lowerText = text.toLowerCase();
  for (const region of REGION_KEYWORDS) {
    for (const keyword of region.keywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        return region;
      }
    }
  }
  return null;
}

// Функция определения типа заболевания
function detectDiseaseType(text) {
  const lowerText = text.toLowerCase();
  const diseases = {
    'грипп': ['грипп', 'гриппа', 'гриппом'],
    'ковид': ['ковид', 'covid', 'коронавирус', 'sars-cov'],
    'корь': ['корь', 'кори', 'корью'],
    'орви': ['орви', 'орз', 'простуд'],
    'гепатит': ['гепатит'],
    'менингит': ['менингит'],
    'туберкулез': ['туберкулез', 'тубер'],
    'ветрянка': ['ветрянка', 'ветряная оспа', 'ветряной оспы'],
    'краснуха': ['краснуха', 'краснухи'],
    'дифтерия': ['дифтерия', 'дифтерии'],
    'коклюш': ['коклюш', 'коклюша']
  };

  for (const [disease, keywords] of Object.entries(diseases)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        return disease;
      }
    }
  }
  return 'инфекция';
}

// Функция парсинга RSS лент
async function fetchEpidemicNews() {
  console.log('Обновление новостей об эпидемиях...');
  const allNews = [];

  for (const source of RSS_SOURCES) {
    try {
      const feed = await parser.parseURL(source.url);

      for (const item of feed.items) {
        const fullText = `${item.title} ${item.contentSnippet || item.content || ''}`;
        const lowerText = fullText.toLowerCase();

        // Проверяем, содержит ли новость ключевые слова об эпидемиях
        const isEpidemicRelated = EPIDEMIC_KEYWORDS.some(keyword =>
          lowerText.includes(keyword)
        );

        if (isEpidemicRelated) {
          const region = detectRegion(fullText);
          const diseaseType = detectDiseaseType(fullText);

          allNews.push({
            id: Buffer.from(item.link || item.guid || item.title).toString('base64').slice(0, 20),
            title: item.title,
            description: item.contentSnippet || item.content || '',
            link: item.link,
            pubDate: item.pubDate || item.isoDate,
            source: source.name,
            region: region,
            diseaseType: diseaseType,
            severity: detectSeverity(fullText)
          });
        }
      }
    } catch (error) {
      console.error(`Ошибка при парсинге ${source.name}:`, error.message);
    }
  }

  // Сортируем по дате и оставляем последние 100 новостей
  epidemicNews = allNews
    .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))
    .slice(0, 100);

  console.log(`Загружено ${epidemicNews.length} новостей об эпидемиях`);
}

// Функция определения серьёзности угрозы
function detectSeverity(text) {
  const lowerText = text.toLowerCase();
  if (lowerText.includes('эпидемия') || lowerText.includes('карантин') || lowerText.includes('массов')) {
    return 'high';
  }
  if (lowerText.includes('вспышка') || lowerText.includes('рост заболеваемости')) {
    return 'medium';
  }
  return 'low';
}

// API endpoints

// Получение всех новостей об эпидемиях
app.get('/api/news', (req, res) => {
  res.json(epidemicNews);
});

// Получение новостей по региону
app.get('/api/news/region/:regionId', (req, res) => {
  const { regionId } = req.params;
  const regionNews = epidemicNews.filter(news =>
    news.region && news.region.id === regionId
  );
  res.json(regionNews);
});

// Получение агрегированных данных для карты
app.get('/api/map-data', (req, res) => {
  const regionStats = {};

  for (const news of epidemicNews) {
    if (news.region) {
      if (!regionStats[news.region.id]) {
        regionStats[news.region.id] = {
          regionId: news.region.id,
          regionName: news.region.name,
          newsCount: 0,
          latestNews: null,
          diseases: [],
          maxSeverity: 'low'
        };
      }

      regionStats[news.region.id].newsCount++;

      if (!regionStats[news.region.id].latestNews ||
          new Date(news.pubDate) > new Date(regionStats[news.region.id].latestNews.pubDate)) {
        regionStats[news.region.id].latestNews = news;
      }

      if (!regionStats[news.region.id].diseases.includes(news.diseaseType)) {
        regionStats[news.region.id].diseases.push(news.diseaseType);
      }

      if (news.severity === 'high') {
        regionStats[news.region.id].maxSeverity = 'high';
      } else if (news.severity === 'medium' && regionStats[news.region.id].maxSeverity !== 'high') {
        regionStats[news.region.id].maxSeverity = 'medium';
      }
    }
  }

  res.json(Object.values(regionStats));
});

// Получение списка всех вакцин
app.get('/api/vaccines', (req, res) => {
  res.json(vaccinesData);
});

// Получение вакцины по ID
app.get('/api/vaccines/:id', (req, res) => {
  const vaccine = vaccinesData.find(v => v.id === req.params.id);
  if (vaccine) {
    res.json(vaccine);
  } else {
    res.status(404).json({ error: 'Вакцина не найдена' });
  }
});

// Получение вакцин по заболеванию
app.get('/api/vaccines/disease/:disease', (req, res) => {
  const vaccines = vaccinesData.filter(v =>
    v.diseases.some(d => d.toLowerCase().includes(req.params.disease.toLowerCase()))
  );
  res.json(vaccines);
});

// Информация о регионах
app.get('/api/regions', (req, res) => {
  res.json(regionsData);
});

// Запуск сервера
app.listen(PORT, async () => {
  console.log(`Сервер запущен на порту ${PORT}`);

  // Первоначальная загрузка новостей
  await fetchEpidemicNews();

  // Обновление новостей каждые 15 минут
  cron.schedule('*/15 * * * *', fetchEpidemicNews);
});
