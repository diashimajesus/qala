'use client';

import { useRouter } from 'next/navigation';
import AppShell from '../../components/AppShell';
import { Badge, Card, PageHeader, StatCard } from '../../components/UI';
import { Icon } from '../../components/Icon';
import { useDemo } from '../../components/DemoProvider';
import MapLibreMap from '../../components/MapLibreMap';


export default function OverviewPage(){
  const router = useRouter();
  const { incidents, crews, requests, activity } = useDemo();
  const critical = incidents.filter(i=>i.severity==='Критический').length;
  const inLine = crews.filter(c=>c.status!=='Свободен').length + 8;
  return <AppShell>
    <PageHeader title="QALA" subtitle="Единая цифровая среда городских служб" />
    <div style={{marginBottom:17}}><h2 style={{fontSize:24,margin:'0 0 5px'}}>Добрый день, Ерлан</h2><p style={{margin:0,color:'var(--muted)'}}>Ситуация в городе под контролем.</p></div>
    <div className="stats-grid">
      <StatCard icon="alert" number={incidents.length+13} label="активных инцидентов" tone="red" onClick={()=>router.push('/situation-center')}/>
      <StatCard icon="siren" number={critical+3} label="аварийных" tone="red" onClick={()=>router.push('/situation-center')}/>
      <StatCard icon="users" number={inLine} label="экипажей на линии" tone="teal" onClick={()=>router.push('/situation-center?mode=crews')}/>
      <StatCard icon="file" number="26" label="документов ожидают исполнения" tone="blue" onClick={()=>router.push('/documents')}/>
    </div>
    <div className="split-grid overview-layout">
      <Card>
        <div className="card-head"><h3 className="section-title">Ситуация в городе</h3><button className="filter-btn" onClick={()=>router.push('/situation-center')}><Icon name="filter" size={15}/>Фильтры</button></div>
        <MapLibreMap
          compact
          incidents={incidents}
          crews={crews}
          onSelectIncident={(id)=>router.push(`/situation-center?incident=${id}`)}
          onSelectCrew={(id)=>router.push(`/situation-center?crew=${id}&mode=crews`)}
        />
      </Card>
      <Card>
        <div className="card-head"><h3 className="section-title">Требуют внимания</h3><button className="btn btn-ghost btn-sm" onClick={()=>router.push('/requests')}>Все ({requests.length+7}) <Icon name="chevronRight" size={14}/></button></div>
        <div className="card-body attention-list">
          <button className="attention-item" onClick={()=>router.push('/situation-center')}>
            <span className="attention-icon tone-red"><Icon name="alert"/></span><span className="attention-copy"><strong>Порыв водопровода</strong><span>ул. Кенесары, 34</span><span>Экипаж A-07 направлен</span></span><span className="attention-meta"><Badge tone="red">Критический</Badge><small>14 мин назад</small></span>
          </button>
          <button className="attention-item" onClick={()=>router.push('/monitoring')}>
            <span className="attention-icon tone-orange"><Icon name="message"/></span><span className="attention-copy"><strong>Жалобы на низкое давление</strong><span>район Есиль</span><span>6 похожих сообщений объединены</span></span><span className="attention-meta"><Badge tone="orange">Средний</Badge><small>27 мин назад</small></span>
          </button>
          <button className="attention-item" onClick={()=>router.push('/documents')}>
            <span className="attention-icon tone-blue"><Icon name="file"/></span><span className="attention-copy"><strong>Приказ на отпуск</strong><span>Ожидает подписи руководителя</span></span><span className="attention-meta"><Badge tone="green">Низкий</Badge><small>2 часа назад</small></span>
          </button>
        </div>
      </Card>
    </div>
    <div className="bottom-grid">
      <Card>
        <div className="card-head"><h3 className="section-title">Активность по модулям</h3><button className="filter-btn"><span>Сегодня</span><Icon name="calendar" size={14}/></button></div>
        <div className="card-body">
          <div className="chart"><div className="chart-line"><svg viewBox="0 0 700 210" preserveAspectRatio="none"><polyline fill="none" stroke="#367df5" strokeWidth="3" points="0,190 45,171 85,153 130,160 175,125 220,136 260,94 310,68 350,25 400,55 445,65 490,112 530,83 570,125 620,96 660,109 700,93"/><polyline fill="none" stroke="#18b9ad" strokeWidth="3" points="0,195 50,186 100,178 160,160 210,169 270,146 330,129 385,111 440,150 500,145 555,153 620,139 700,153"/><polyline fill="none" stroke="#f06a3b" strokeWidth="3" points="0,199 90,194 160,185 225,187 280,168 350,149 410,165 475,181 540,172 610,183 700,176"/></svg></div></div>
          <div className="chart-legend"><span><i className="legend-dot" style={{background:'#367df5'}}/>Документы</span><span><i className="legend-dot" style={{background:'#18b9ad'}}/>Мониторинг</span><span><i className="legend-dot" style={{background:'#f06a3b'}}/>Инциденты</span><span><i className="legend-dot" style={{background:'#8157e5'}}/>Экипажи</span></div>
        </div>
      </Card>
      <Card>
        <div className="card-head"><h3 className="section-title">Последние действия</h3></div>
        <div className="card-body activity-list">{activity.slice(0,4).map((a,i)=><div className="activity-row" key={i}><span className="activity-time">{a.time}</span><span className="avatar avatar-sm avatar-blue">{a.person.split(' ').map(x=>x[0]).join('').slice(0,2)}</span><strong className="activity-person">{a.person}</strong><span className="activity-text">{a.text}</span><span className="activity-type"><Icon name={a.type==='inbox'?'inbox':a.type} size={15}/></span></div>)}</div>
      </Card>
    </div>
  </AppShell>
}
