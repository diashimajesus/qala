'use client';

import { useEffect, useMemo, useState } from 'react';
import AppShell from '../../components/AppShell';
import { Badge, Card, PageHeader, StatCard, toneForPriority } from '../../components/UI';
import { Icon } from '../../components/Icon';
import { useDemo } from '../../components/DemoProvider';
import MapLibreMap from '../../components/MapLibreMap';


export default function SituationPage(){
  const { incidents, crews }=useDemo();
  const [selectedIncident,setSelectedIncident]=useState(incidents[0]?.id);
  const [selectedCrew,setSelectedCrew]=useState('A-07');
  const [tasks,setTasks]=useState([
    {id:1,name:'Проверка тепловой камеры',time:'07:45',state:'done'},
    {id:2,name:'Осмотр участка трубопровода',time:'08:20',state:'done'},
    {id:3,name:'Порыв трубопровода',time:'10:18',state:'active'},
    {id:4,name:'Профилактический обход',time:'13:30',state:'planned'}
  ]);
  useEffect(()=>{const p=new URLSearchParams(window.location.search);const i=Number(p.get('incident'));const c=p.get('crew');if(i&&incidents.some(x=>x.id===i))setSelectedIncident(i);if(c&&crews.some(x=>x.id===c))setSelectedCrew(c)},[incidents,crews]);
  const incident=incidents.find(i=>i.id===selectedIncident)||incidents[0];
  const crew=crews.find(c=>c.id===selectedCrew)||crews[0];
  const critical=incidents.filter(i=>i.severity==='Критический').length;

  function cycleTask(id){setTasks(ts=>ts.map(t=>t.id===id?{...t,state:t.state==='planned'?'active':t.state==='active'?'done':'planned'}:t))}
  return <AppShell dark>
    <PageHeader title="Ситуационный центр" subtitle="Мониторинг инцидентов, экипажей и задач в режиме реального времени" />
    <div className="stats-grid">
      <StatCard icon="users" number="11" label="экипажей на линии" tone="green"/><StatCard icon="siren" number={critical+3} label="аварии" tone="red"/><StatCard icon="file" number="8" label="заявок в работе" tone="orange"/><StatCard icon="users" number="3" label="ожидают назначения" tone="blue"/>
    </div>
    <div className="situation-grid">
      <Card className="ops-map-card">
        <div className="ops-map-live">
          <MapLibreMap
            dark
            incidents={incidents}
            crews={crews}
            selectedIncident={selectedIncident}
            selectedCrew={selectedCrew}
            onSelectIncident={setSelectedIncident}
            onSelectCrew={setSelectedCrew}
          />
          <div className="incident-overlay map-overlay"><h3>Активные инциденты</h3>{incidents.map(i=><button key={i.id} className={`overlay-incident overlay-incident-button ${selectedIncident===i.id?'selected':''}`} onClick={()=>setSelectedIncident(i.id)}><strong>{i.title}</strong><span>{i.address}</span><Badge tone={toneForPriority(i.severity)}>{i.severity}</Badge></button>)}</div>
          {crew?.route && <div className="map-eta-chip"><Icon name="truck" size={15}/><span><b>{crew.id}</b><small>ETA 12 мин</small></span></div>}
        </div>
      </Card>
      <div className="ops-side" id="crews">
        <Card><div className="card-head"><h3 className="section-title">Экипажи</h3><button className="btn btn-ghost btn-sm">Все экипажи <Icon name="chevronRight" size={13}/></button></div><div className="crew-list">{crews.map((c,index)=><button className={`crew-row ${selectedCrew===c.id?'selected':''}`} key={c.id} onClick={()=>setSelectedCrew(c.id)}><span className={`vehicle-icon crew-color-${index}`}><Icon name="truck" size={22}/></span><div className="crew-main"><div className="crew-title"><strong>{c.id}</strong><Badge tone={c.status==='Свободен'?'gray':c.status==='На объекте'?'blue':'green'}>{c.status}</Badge></div><span>{c.name}</span></div><div className="right"><strong>{c.task}</strong><span className={`crew-eta crew-eta-${index}`}>{c.eta}</span></div></button>)}</div></Card>
        <Card><div className="card-head"><h3 className="section-title">Экипаж {crew.id}</h3><Badge tone="green">{crew.status==='Свободен'?'Свободен':'В пути'}</Badge></div><div className="crew-detail-dark"><div className="vehicle-line"><div className="vehicle-box"><span className="vehicle-icon crew-vehicle-highlight"><Icon name="truck" size={23}/></span><div><b>Toyota Hilux • 812 AB 01</b><div className="section-subtitle">{crew.name}</div></div></div><div style={{textAlign:'right'}}><small style={{color:'var(--muted)'}}>ETA</small><strong style={{display:'block',fontSize:20,color:'#4ed77d'}}>{crew.id==='A-07'?'12 мин':crew.eta}</strong></div></div><div className="crew-avatars"><span className="avatar avatar-sm avatar-blue">АА</span><span className="avatar avatar-sm avatar-orange">РЕ</span><span className="avatar avatar-sm avatar-green">ДК</span><span className="avatar avatar-sm avatar-purple">+2</span></div><div className="dark-divider"/><div style={{display:'flex',justifyContent:'space-between',marginBottom:10}}><b style={{fontSize:11}}>Задачи сегодня</b><small style={{color:'var(--muted)'}}>{tasks.filter(t=>t.state==='done').length} / {tasks.length}</small></div><div className="task-list">{tasks.map(t=><button key={t.id} className={`task-row task-${t.state}`} onClick={()=>cycleTask(t.id)}><span className={`task-check ${t.state}`} >{t.state==='done'&&<Icon name="check" size={9}/>}</span><span>{t.name} {t.state==='active'&&<Badge tone="blue">В работе</Badge>} {t.state==='planned'&&<Badge tone="gray">Запланировано</Badge>}</span><time style={{color:'#8799ab'}}>{t.time}</time></button>)}</div></div></Card>
        <Card className="shift-card" id="shifts"><div className="card-head"><h3 className="section-title">Дежурная смена сегодня</h3></div><div className="shift-metrics"><div className="shift-box"><strong style={{color:'#4bd17a'}}>26</strong><span>сотрудников<br/>работают</span></div><div className="shift-box"><strong style={{color:'#5b8ee8'}}>8</strong><span>отдыхают</span></div><div className="shift-box"><strong style={{color:'#e49b32'}}>3</strong><span>на больничном</span></div><div className="shift-box"><strong style={{color:'#a875e4'}}>2</strong><span>в отпуске</span></div></div></Card>
        {incident && <Card><div className="card-head"><h3 className="section-title">Инцидент #{incident.id}</h3><Badge tone={toneForPriority(incident.severity)}>{incident.severity}</Badge></div><div className="card-body"><b>{incident.title}</b><div className="section-subtitle" style={{marginTop:6}}>{incident.address}</div><div style={{display:'flex',gap:8,alignItems:'center',marginTop:12,fontSize:11}}><Icon name="truck" size={16}/>{incident.crew?`Экипаж ${incident.crew}`:'Экипаж не назначен'} {incident.eta&&<Badge tone="green">ETA {incident.eta}</Badge>}</div></div></Card>}
      </div>
    </div>
  </AppShell>
}
