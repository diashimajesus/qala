'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const DemoContext = createContext(null);

const initialRequests = [
  { id: 8912, source: 'Instagram', problem: 'Порыв трубы', address: 'ул. Кенесары, 34', priority: 'Критический', status: 'Новая', assignee: '—', received: '3 мин назад', linked: 12, district: 'Сарыарка', text: 'Возле дома уже минут 20 огромный поток воды, начинает заливать дорогу.', confidence: 91, incidentId: 1842 },
  { id: 8911, source: '109 iKomek', problem: 'Нет воды', address: 'ЖК GreenLine', priority: 'Средний', status: 'В работе', assignee: 'А. Сериков', received: '11 мин назад', linked: 4, district: 'Есиль', text: 'В жилом комплексе нет воды уже второй день. Когда восстановят подачу?', confidence: 84 },
  { id: 8910, source: 'e-Otinish', problem: 'Низкое давление', address: 'ул. Сыганак, 18', priority: 'Обычный', status: 'Назначена', assignee: 'Экипаж A-07', received: '26 мин назад', linked: 2, district: 'Есиль', text: 'Слабый напор воды, особенно на верхних этажах.', confidence: 79 },
  { id: 8909, source: 'Instagram', problem: 'Затопление', address: 'ул. Тәуелсіздік, 15/1', priority: 'Высокий', status: 'На проверке', assignee: 'М. Алимов', received: '32 мин назад', linked: 5, district: 'Алматы', text: 'Опять затопило двор, вода не уходит.', confidence: 88 },
  { id: 8908, source: '109 iKomek', problem: 'Жалоба на давление', address: 'р-н Есиль', priority: 'Средний', status: 'Подтверждена', assignee: 'Диспетчер Н.', received: '41 мин назад', linked: 3, district: 'Есиль', text: 'Низкое давление воды в нескольких домах района.', confidence: 82 }
];

const initialIncidents = [
  { id: 1842, title: 'Порыв трубопровода', address: 'ул. Кенесары, 34', severity: 'Критический', status: 'В работе', crew: 'A-07', eta: '8 мин', x: 63, y: 37, coords: { lat: 51.1642, lng: 71.4206 } },
  { id: 1839, title: 'Затопление подвала', address: 'ул. Кенесары, 34', severity: 'Средний', status: 'В работе', crew: 'A-12', eta: 'На объекте', x: 36, y: 52, coords: { lat: 51.1556, lng: 71.4384 } },
  { id: 1836, title: 'Низкое давление', address: 'ул. Б. Момышулы, 17', severity: 'Средний', status: 'Новая', crew: null, eta: null, x: 47, y: 64, coords: { lat: 51.1238, lng: 71.4438 } },
  { id: 1830, title: 'Неисправность', address: 'пр. Тәуелсіздік, 12', severity: 'Решён', status: 'Решена', crew: 'A-04', eta: null, x: 72, y: 72, coords: { lat: 51.1095, lng: 71.4272 } }
];

const initialCrews = [
  { id: 'A-07', name: 'Бригада Ахметова', status: 'На линии', task: 'Порыв трубопровода', eta: '8 мин', distance: '1,4 км', x: 55, y: 31, route: true, coords: { lat: 51.1514, lng: 71.3992 } },
  { id: 'A-12', name: 'Бригада Садыкова', status: 'На объекте', task: 'Затопление', eta: '43 мин на объекте', distance: '3,1 км', x: 34, y: 54, coords: { lat: 51.1318, lng: 71.3757 } },
  { id: 'A-04', name: 'Бригада Омарова', status: 'Свободен', task: 'Можно назначить задачу', eta: '19 мин', distance: '4,7 км', x: 69, y: 67, coords: { lat: 51.1125, lng: 71.4598 } }
];

const initialMonitoringPosts = [
  { id: 1, source: 'Instagram', account: '@astana_live', time: '14:32', text: 'На пересечении Сарыарка и Богенбай из-под асфальта течёт вода, сильный напор уже 30 минут!', address: 'ул. Сарыарка / ул. Богенбай', problem: 'Порыв трубопровода', severity: 'Критический', similar: 7, confidence: 91 },
  { id: 2, source: 'Facebook', account: 'Жители Есиля', time: '13:05', text: 'Нет воды в ЖК Северное Сияние уже второй день. Когда дадут воду?', address: 'ЖК Северное Сияние, ул. Кенесары, 42', problem: 'Отсутствие воды', severity: 'Средний', similar: 3, confidence: 85 },
  { id: 3, source: 'Instagram', account: '@aigerim_78', time: '12:47', text: 'Опять затопило двор на Тәуелсіздік 15/1, вода не уходит!', address: 'ул. Тәуелсіздік, 15/1', problem: 'Утечка / затопление', severity: 'Средний', similar: 5, confidence: 88 },
  { id: 4, source: 'Facebook', account: 'Астана Сегодня', time: '11:28', text: 'Слабый напор воды в районе Байконыр, еле течёт.', address: 'р-н Байконыр', problem: 'Низкое давление', severity: 'Низкий', similar: 2, confidence: 73, linkedIncident: 1842 }
];

export function DemoProvider({ children }) {
  const [requests, setRequests] = useState(initialRequests);
  const [incidents, setIncidents] = useState(initialIncidents);
  const [crews, setCrews] = useState(initialCrews);
  const [monitoringPosts] = useState(initialMonitoringPosts);
  const [activity, setActivity] = useState([
    { time: '10:08', person: 'Алишер Т.', text: 'Создал инцидент «Порыв водопровода»', type: 'alert' },
    { time: '09:52', person: 'Мадина К.', text: 'Назначила экипаж №7 на инцидент', type: 'truck' },
    { time: '09:41', person: 'Серик Б.', text: 'Подписал документ «Приказ на отпуск»', type: 'file' },
    { time: '09:28', person: 'Айжан Р.', text: 'Объединила 6 сообщений в тему', type: 'message' }
  ]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('qala-demo-state') || 'null');
      if (saved) {
        if (saved.requests) setRequests(saved.requests);
        if (saved.incidents) setIncidents(saved.incidents);
        if (saved.crews) setCrews(saved.crews);
        if (saved.activity) setActivity(saved.activity);
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem('qala-demo-state', JSON.stringify({ requests, incidents, crews, activity }));
  }, [requests, incidents, crews, activity, hydrated]);

  function addActivity(text, type = 'file', person = 'Вы') {
    const now = new Date();
    const time = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    setActivity(prev => [{ time, person, text, type }, ...prev].slice(0, 8));
  }

  function createRequestFromPost(post) {
    const existing = requests.find(r => r.source === post.source && r.address === post.address);
    if (existing) return existing.id;
    const nextId = Math.max(...requests.map(r => r.id)) + 1;
    const request = {
      id: nextId,
      source: post.source,
      problem: post.problem,
      address: post.address,
      priority: post.severity === 'Критический' ? 'Критический' : 'Средний',
      status: 'Новая', assignee: '—', received: 'только что', linked: post.similar + 1,
      district: 'Сарыарка', text: post.text, confidence: post.confidence
    };
    setRequests(prev => [request, ...prev]);
    addActivity(`Создана заявка #${nextId} из ${post.source}`, 'inbox');
    return nextId;
  }

  function createManualRequest(data) {
    const nextId = Math.max(...requests.map(r => r.id)) + 1;
    const request = { id: nextId, linked: 1, received: 'только что', confidence: 95, status: 'Новая', assignee: '—', district: data.district || 'Есиль', ...data };
    setRequests(prev => [request, ...prev]);
    addActivity(`Создана заявка #${nextId}`, 'inbox');
    return nextId;
  }

  function mergeIntoIncident(requestId) {
    const req = requests.find(r => r.id === requestId);
    if (!req) return null;
    if (req.incidentId) return req.incidentId;
    const nextId = Math.max(...incidents.map(i => i.id)) + 1;
    const incident = { id: nextId, title: req.problem, address: req.address, severity: req.priority, status: 'Ожидает назначения', crew: null, eta: null, x: 60, y: 40, coords: { lat: 51.1404, lng: 71.4146 } };
    setIncidents(prev => [incident, ...prev]);
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, incidentId: nextId, status: 'Подтверждена' } : r));
    addActivity(`Заявка #${requestId} объединена в инцидент #${nextId}`, 'alert');
    return nextId;
  }

  function assignCrew(incidentId, crewId) {
    const crew = crews.find(c => c.id === crewId);
    setIncidents(prev => prev.map(i => i.id === incidentId ? { ...i, crew: crewId, eta: crew?.eta || '12 мин', status: 'В работе' } : i));
    setCrews(prev => prev.map(c => c.id === crewId ? { ...c, status: 'На линии', task: incidents.find(i => i.id === incidentId)?.title || 'Аварийная заявка', route: true } : c));
    setRequests(prev => prev.map(r => r.incidentId === incidentId ? { ...r, status: 'В работе', assignee: `Экипаж ${crewId}` } : r));
    addActivity(`Экипаж ${crewId} назначен на инцидент #${incidentId}`, 'truck');
  }

  function updateRequestStatus(id, status) {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    addActivity(`Статус заявки #${id}: ${status}`, 'file');
  }

  function resetDemo() {
    setRequests(initialRequests);
    setIncidents(initialIncidents);
    setCrews(initialCrews);
    setActivity([
      { time: '10:08', person: 'Алишер Т.', text: 'Создал инцидент «Порыв водопровода»', type: 'alert' },
      { time: '09:52', person: 'Мадина К.', text: 'Назначила экипаж №7 на инцидент', type: 'truck' },
      { time: '09:41', person: 'Серик Б.', text: 'Подписал документ «Приказ на отпуск»', type: 'file' },
      { time: '09:28', person: 'Айжан Р.', text: 'Объединила 6 сообщений в тему', type: 'message' }
    ]);
    localStorage.removeItem('qala-demo-state');
  }

  const value = useMemo(() => ({ requests, incidents, crews, monitoringPosts, activity, createRequestFromPost, createManualRequest, mergeIntoIncident, assignCrew, updateRequestStatus, resetDemo }), [requests, incidents, crews, monitoringPosts, activity]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be inside DemoProvider');
  return ctx;
}
