'use client';

import { useEffect, useMemo, useState } from 'react';
import AppShell from '../../components/AppShell';
import { Badge, Button, Card, PageHeader, StatCard, toneForPriority } from '../../components/UI';
import { Icon } from '../../components/Icon';
import { useDemo } from '../../components/DemoProvider';
import MapLibreMap from '../../components/MapLibreMap';

const modeTabs = [
  ['incidents','Инциденты','alert'],
  ['crews','Экипажи','truck'],
  ['shifts','Смены','users']
];

export default function SituationPage(){
  const { incidents, crews, workflow } = useDemo();
  const [mode,setMode] = useState('incidents');
  const [selectedIncident,setSelectedIncident] = useState(incidents[0]?.id);
  const [selectedCrew,setSelectedCrew] = useState('A-07');
  const [tasks,setTasks] = useState([
    {id:1,name:'Проверка тепловой камеры',time:'07:45',state:'done'},
    {id:2,name:'Осмотр участка трубопровода',time:'08:20',state:'done'},
    {id:3,name:'Порыв трубопровода',time:'10:18',state:'active'},
    {id:4,name:'Профилактический обход',time:'13:30',state:'planned'}
  ]);

  useEffect(()=>{
    const p = new URLSearchParams(window.location.search);
    const i = Number(p.get('incident'));
    const c = p.get('crew');
    const m = p.get('mode');
    if(i && incidents.some(x=>x.id===i)) setSelectedIncident(i);
    if(c && crews.some(x=>x.id===c)) setSelectedCrew(c);
    if(['incidents','crews','shifts'].includes(m)) setMode(m);
  },[incidents,crews]);

  const incident = incidents.find(i=>i.id===selectedIncident) || incidents[0];
  const crew = crews.find(c=>c.id===selectedCrew) || crews[0];
  const critical = incidents.filter(i=>i.severity==='Критический').length;

  function cycleTask(id){setTasks(ts=>ts.map(t=>t.id===id?{...t,state:t.state==='planned'?'active':t.state==='active'?'done':'planned'}:t))}
  function selectIncident(id){setSelectedIncident(id);setMode('incidents')}
  function selectCrew(id){setSelectedCrew(id);setMode('crews')}

  return <AppShell>
    <PageHeader title="Ситуационный центр" subtitle="Единая карта инцидентов, бригад и оперативных задач" actions={<div className="ops-live-status"><span/>Данные обновляются <b>30 сек</b></div>}/>

    <div className="stats-grid ops-stats">
      <StatCard icon="alert" number={critical+3} label="критических аварий" tone="red"/>
      <StatCard icon="activity" number="8" label="инцидентов в работе" tone="orange"/>
      <StatCard icon="truck" number="11" label="экипажей на линии" tone="blue"/>
      <StatCard icon="clock" number="3" label="ждут назначения" tone="purple"/>
    </div>

    <div className="ops-mode-tabs">
      {modeTabs.map(([id,label,icon])=><button key={id} className={mode===id?'active':''} onClick={()=>setMode(id)}><Icon name={icon} size={16}/>{label}</button>)}
      <div className="ops-color-key"><span><i className="critical"/>Критический</span><span><i className="warning"/>Средний</span><span><i className="resolved"/>Решён</span><span><i className="crew"/>Экипаж</span><span><i className="route"/>Маршрут</span></div>
    </div>

    <div className="situation-v2-grid">
      <Card className="ops-map-card-v2">
        <div className="map-header-v2">
          <div><span className="eyebrow">Карта Астаны</span><h3>{incident?.title || 'Оперативная обстановка'}</h3><p>{incident?.address || 'Все активные объекты'}</p></div>
          {workflow.active && workflow.crewId && <div className="route-status-card"><span className="route-pulse"><Icon name="truck" size={16}/></span><div><b>{workflow.crewId} в пути</b><small>маршрут построен • ETA 8 мин</small></div></div>}
        </div>
        <div className="ops-map-live-v2">
          <MapLibreMap
            dark
            incidents={incidents}
            crews={crews}
            selectedIncident={selectedIncident}
            selectedCrew={mode==='crews'?selectedCrew:null}
            onSelectIncident={selectIncident}
            onSelectCrew={selectCrew}
          />
        </div>
      </Card>

      <div className="ops-panel-v2">
        {mode==='incidents' && <IncidentPanel incidents={incidents} selected={selectedIncident} onSelect={setSelectedIncident} incident={incident}/>} 
        {mode==='crews' && <CrewPanel crews={crews} selected={selectedCrew} onSelect={setSelectedCrew} crew={crew} tasks={tasks} onTask={cycleTask}/>} 
        {mode==='shifts' && <ShiftPanel crews={crews}/>} 
      </div>
    </div>
  </AppShell>;
}

function IncidentPanel({incidents,selected,onSelect,incident}){
  return <>
    <Card className="ops-list-card">
      <div className="card-head"><div><h3 className="section-title">Активные инциденты</h3><span className="section-subtitle">По приоритету и времени</span></div><Badge tone="red">{incidents.filter(i=>i.status!=='Закрыт').length} активных</Badge></div>
      <div className="incident-list-v2">{incidents.map(i=><button key={i.id} className={`incident-row-v2 ${selected===i.id?'selected':''}`} onClick={()=>onSelect(i.id)}><span className={`severity-rail ${i.severity==='Критический'?'critical':i.severity==='Решён'?'resolved':'warning'}`}/><div><b>{i.title}</b><span><Icon name="mapPin" size={12}/>{i.address}</span><small>#{i.id} • {i.status}</small></div><div><Badge tone={toneForPriority(i.severity)}>{i.severity}</Badge>{i.crew&&<span className="crew-link"><Icon name="truck" size={13}/>{i.crew}</span>}</div></button>)}</div>
    </Card>

    {incident && <Card className="selected-incident-card"><div className="selected-incident-title"><span className={`incident-main-icon ${incident.severity==='Критический'?'critical':'warning'}`}><Icon name="alert" size={22}/></span><div><span className="eyebrow">Инцидент #{incident.id}</span><h3>{incident.title}</h3><p>{incident.address}</p></div></div><div className="incident-detail-grid"><div><span>Статус</span><b>{incident.status}</b></div><div><span>Приоритет</span><Badge tone={toneForPriority(incident.severity)}>{incident.severity}</Badge></div><div><span>Экипаж</span><b>{incident.crew||'Не назначен'}</b></div><div><span>ETA</span><b>{incident.eta||'—'}</b></div></div><div className="incident-actions"><Button size="sm" icon="external">Открыть карточку</Button><Button variant="secondary" size="sm">История</Button></div></Card>}
  </>;
}

function CrewPanel({crews,selected,onSelect,crew,tasks,onTask}){
  const statusTone = status => status==='На линии'?'green':status==='На объекте'?'purple':'gray';
  return <>
    <Card className="ops-list-card">
      <div className="card-head"><div><h3 className="section-title">Экипажи</h3><span className="section-subtitle">GPS и текущая задача</span></div><Badge tone="blue">{crews.length} показано</Badge></div>
      <div className="crew-list-v2">{crews.map(c=><button key={c.id} className={`crew-row-v2 ${selected===c.id?'selected':''}`} onClick={()=>onSelect(c.id)}><span className="crew-marker-ui"><Icon name="truck" size={18}/><i className={c.status==='На линии'?'online':c.status==='На объекте'?'onsite':'free'}/></span><div><div><b>{c.id}</b><Badge tone={statusTone(c.status)}>{c.status}</Badge></div><strong>{c.name}</strong><span>{c.task}</span></div><div className="crew-row-meta"><b>{c.distance}</b><span>{c.eta}</span></div></button>)}</div>
    </Card>

    {crew && <Card className="crew-detail-v2">
      <div className="crew-detail-header"><span className="crew-marker-ui large"><Icon name="truck" size={22}/><i className={crew.status==='На линии'?'online':crew.status==='На объекте'?'onsite':'free'}/></span><div><span className="eyebrow">Экипаж {crew.id}</span><h3>{crew.name}</h3><p>Toyota Hilux • 812 AB 01</p></div><Badge tone={statusTone(crew.status)}>{crew.status}</Badge></div>
      <div className="crew-quick-grid"><div><span>До объекта</span><strong>{crew.id==='A-07'?'8 мин':crew.eta}</strong></div><div><span>Расстояние</span><strong>{crew.distance}</strong></div><div><span>Сотрудников</span><strong>{crew.members}</strong></div></div>
      <div className="task-head-v2"><b>Задачи сегодня</b><span>{tasks.filter(t=>t.state==='done').length}/{tasks.length} выполнено</span></div>
      <div className="task-list-v2">{tasks.map(t=><button key={t.id} className={`task-v2 ${t.state}`} onClick={()=>onTask(t.id)}><span className="task-state-icon">{t.state==='done'?<Icon name="check" size={12}/>:t.state==='active'?<Icon name="activity" size={12}/>:<Icon name="clock" size={12}/>}</span><div><b>{t.name}</b><span>{t.state==='done'?'Завершено':t.state==='active'?'В работе':'Запланировано'}</span></div><time>{t.time}</time></button>)}</div>
    </Card>}
  </>;
}

function ShiftPanel({crews}){
  return <>
    <Card className="shift-summary-v2"><div className="card-head"><div><h3 className="section-title">Дежурная смена</h3><span className="section-subtitle">Сегодня • Смена №2</span></div><Badge tone="green">Активна</Badge></div><div className="shift-big-grid"><div><span className="shift-icon green"><Icon name="users"/></span><strong>26</strong><p>работают</p></div><div><span className="shift-icon blue"><Icon name="sun"/></span><strong>8</strong><p>отдыхают</p></div><div><span className="shift-icon orange"><Icon name="activity"/></span><strong>3</strong><p>больничный</p></div><div><span className="shift-icon purple"><Icon name="briefcase"/></span><strong>2</strong><p>отпуск</p></div></div></Card>
    <Card className="shift-teams-card"><div className="card-head"><h3 className="section-title">Бригады смены</h3></div><div className="shift-team-list">{crews.map(c=><div key={c.id}><span className="avatar avatar-sm avatar-blue">{c.id.slice(-2)}</span><div><b>{c.name}</b><span>{c.members} сотрудника • {c.task}</span></div><Badge tone={c.status==='Свободен'?'gray':c.status==='На объекте'?'purple':'green'}>{c.status}</Badge></div>)}</div></Card>
  </>;
}
