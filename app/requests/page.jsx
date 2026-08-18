'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '../../components/AppShell';
import { Badge, Button, Card, Modal, PageHeader, SearchField, StatCard, Toggle, toneForPriority, toneForStatus } from '../../components/UI';
import { Icon } from '../../components/Icon';
import { useDemo } from '../../components/DemoProvider';
import SourceLogo from '../../components/SourceLogo';

const statusTabs = ['Все','Новые','В работе','На проверке','Просроченные','Завершённые'];

export default function RequestsPage(){
  const router = useRouter();
  const { requests, incidents, crews, createManualRequest, mergeIntoIncident, createTask, assignCrew, updateRequestStatus } = useDemo();
  const [selected, setSelected] = useState(requests[0]?.id);
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('all');
  const [statusTab, setStatusTab] = useState('Все');
  const [view, setView] = useState('list');
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [flowOpen, setFlowOpen] = useState(false);
  const [flowStep, setFlowStep] = useState('incident');
  const [flowIncidentId, setFlowIncidentId] = useState(null);
  const current = requests.find(r => r.id === selected) || requests[0];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get('request'));
    if(id && requests.some(r => r.id === id)) setSelected(id);
  }, [requests]);

  const filtered = useMemo(() => requests.filter(r => {
    const sourceOk = source === 'all' || r.source === source;
    const queryOk = `${r.id} ${r.problem} ${r.address} ${r.text}`.toLowerCase().includes(query.toLowerCase());
    const overdue = String(r.sla || '').includes('Просрочено');
    const overdueOk = !onlyOverdue || overdue;
    let statusOk = true;
    if (statusTab === 'Новые') statusOk = r.status === 'Новая';
    if (statusTab === 'В работе') statusOk = ['В работе','Назначена','Подтверждена'].includes(r.status);
    if (statusTab === 'На проверке') statusOk = r.status === 'На проверке';
    if (statusTab === 'Просроченные') statusOk = overdue;
    if (statusTab === 'Завершённые') statusOk = ['Решена','Завершено','Закрыта'].includes(r.status);
    return sourceOk && queryOk && overdueOk && statusOk;
  }), [requests, source, query, statusTab, onlyOverdue]);

  const linkedIncident = current?.incidentId ? incidents.find(i => i.id === current.incidentId) : null;
  const counts = {
    all: requests.length,
    Instagram: requests.filter(r=>r.source==='Instagram').length,
    '109 iKomek': requests.filter(r=>r.source==='109 iKomek').length,
    'e-Otinish': requests.filter(r=>r.source==='e-Otinish').length
  };

  function submitManual(e){
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = createManualRequest({source:fd.get('source'),problem:fd.get('problem'),address:fd.get('address'),priority:fd.get('priority'),district:fd.get('district'),text:fd.get('text')});
    setCreateOpen(false);setSelected(id);
  }

  function startIncidentFlow(){
    const id = mergeIntoIncident(current.id);
    setFlowIncidentId(id);
    setFlowStep('incident');
    setFlowOpen(true);
  }

  function makeTask(){
    const id = flowIncidentId || current.incidentId || mergeIntoIncident(current.id);
    createTask(id);
    setFlowIncidentId(id);
    setFlowStep('task');
    window.setTimeout(()=>setFlowStep('crew'), 650);
  }

  function assign(crewId){
    const incidentId = flowIncidentId || current.incidentId || mergeIntoIncident(current.id);
    assignCrew(incidentId, crewId);
    setFlowStep('assigned');
    window.setTimeout(() => {
      setFlowOpen(false);
      router.push(`/situation-center?incident=${incidentId}&crew=${crewId}&mode=crews`);
    }, 950);
  }

  return <AppShell>
    <PageHeader title="Заявки" subtitle="Единая операционная очередь обращений из всех подключённых каналов" actions={<Button icon="plus" onClick={()=>setCreateOpen(true)}>Создать заявку</Button>}/>

    <div className="stats-grid five">
      <StatCard icon="inbox" number={requests.filter(r=>r.status==='Новая').length+38} label="Новых" tone="blue"/>
      <StatCard icon="activity" number="28" label="В работе" tone="teal"/>
      <StatCard icon="alert" number="7" label="Критических" tone="red"/>
      <StatCard icon="person" number="16" label="Без исполнителя" tone="purple"/>
      <StatCard icon="clock" number="6" label="Просрочено" tone="orange"/>
    </div>

    <Card className="requests-control-card">
      <SearchField value={query} onChange={setQuery} placeholder="Поиск по адресу, номеру или тексту обращения..."/>
      <div className="request-status-tabs">{statusTabs.map(t=><button className={statusTab===t?'active':''} key={t} onClick={()=>setStatusTab(t)}>{t}</button>)}</div>
      <div className="request-filter-bottom"><div className="source-tabs compact-source-tabs">{[['all','Все'],['Instagram','Instagram'],['109 iKomek','109'],['e-Otinish','e-Otinish']].map(([key,label])=><button className={`source-tab ${source===key?'active':''}`} key={key} onClick={()=>setSource(key)}>{key!=='all'&&<SourceLogo source={key} size={17}/>} {label}<span className="source-count">{counts[key]??counts.all}</span></button>)}</div><Toggle label="Только просроченные" checked={onlyOverdue} onChange={setOnlyOverdue}/></div>
    </Card>

    <div className="requests-layout requests-layout-v2">
      <Card className="requests-table-card">
        <div className="list-card-toolbar"><div><h3 className="section-title">Текущая очередь</h3><span className="section-subtitle">Сначала критические и просроченные</span></div><div className="segmented"><button className={`segment ${view==='list'?'active':''}`} onClick={()=>setView('list')}><Icon name="list" size={15}/>Список</button><button className={`segment ${view==='incidents'?'active':''}`} onClick={()=>setView('incidents')}><Icon name="shield" size={15}/>Инциденты</button></div></div>
        {view==='list' ? <div className="table-wrap"><table className="data-table requests-table-v2"><thead><tr><th>№</th><th>Источник</th><th>Проблема</th><th>Адрес</th><th>Приоритет</th><th>Статус</th><th>SLA</th><th>Ответственный</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id} className={`clickable ${selected===r.id?'selected':''}`} onClick={()=>setSelected(r.id)}><td><b className="request-id">#{r.id}</b></td><td><span className="table-source"><SourceLogo source={r.source} size={20}/><span>{r.source}</span></span></td><td><b>{r.problem}</b><small className="row-sub">{r.linked} связанных</small></td><td>{r.address}</td><td><Badge tone={toneForPriority(r.priority)}>{r.priority}</Badge></td><td><Badge tone={toneForStatus(r.status)}>{r.status}</Badge></td><td><span className={`sla-text ${String(r.sla).includes('Просрочено')?'overdue':''}`}>{r.sla}</span></td><td>{r.assignee}</td></tr>)}</tbody></table></div> : <IncidentGroups incidents={incidents} requests={requests} onOpen={(id)=>router.push(`/situation-center?incident=${id}`)}/>} 
        <div className="table-footer"><span>Показано {filtered.length} из {requests.length} демо-заявок</span><span>Страница 1</span></div>
      </Card>

      {current && <Card className="request-detail request-detail-v2">
        <div className="request-detail-head"><div><span className="eyebrow">Заявка</span><h2>#{current.id}</h2></div><Badge tone={toneForPriority(current.priority)}>{current.priority}</Badge></div>
        <div className="request-source-line"><SourceLogo source={current.source} size={20}/><b>{current.source}</b><span>•</span><span>{current.received}</span><span className={`sla-pill ${String(current.sla).includes('Просрочено')?'overdue':''}`}><Icon name="clock" size={13}/>{current.sla}</span></div>

        <div className="detail-section"><h4>Проблема</h4><h3>{current.problem}</h3><div className="address-line"><Icon name="mapPin" size={15}/><span>{current.address}<small>район {current.district}</small></span></div><div className="quote-box">“{current.text}”</div></div>

        <div className="detail-section ai-detail-section"><div className="detail-title-row"><h4>Qala AI</h4><Badge tone="purple"><Icon name="sparkles" size={12}/>{current.confidence}%</Badge></div><div className="confidence"><div className="progress"><i style={{width:`${current.confidence}%`}}/></div></div><div className="ai-grid"><span>Категория</span><b>{current.problem}</b><span>Адрес</span><b>{current.address}</b><span>Приоритет</span><b>{current.priority}</b><span>Связано</span><b>{current.linked} обращений</b></div></div>

        <div className="detail-section"><div className="detail-title-row"><h4>Связанные обращения</h4><Badge tone="blue">{current.linked}</Badge></div><div className="source-breakdown source-breakdown-grid"><span><SourceLogo source="Instagram" size={16}/>Instagram <b>4</b></span><span><SourceLogo source="109 iKomek" size={16}/>109 <b>7</b></span><span><SourceLogo source="e-Otinish" size={16}/>e-Otinish <b>1</b></span></div><p className="detail-hint">Сообщения объединены по адресу, времени и смысловому сходству.</p><Button size="sm" onClick={startIncidentFlow}>{linkedIncident?'Продолжить обработку':'Создать инцидент'}</Button></div>

        {linkedIncident && <div className="detail-section linked-incident-section"><div className="detail-title-row"><h4>Инцидент #{linkedIncident.id}</h4><Badge tone="blue">{linkedIncident.status}</Badge></div><b>{linkedIncident.title}</b><p>{linkedIncident.address}</p><div className="linked-incident-meta"><span><Icon name="truck" size={14}/>{linkedIncident.crew?`Экипаж ${linkedIncident.crew}`:'Бригада не назначена'}</span>{linkedIncident.eta&&<span><Icon name="clock" size={14}/>{linkedIncident.eta}</span>}</div><Button variant="ghost" size="sm" icon="external" onClick={()=>router.push(`/situation-center?incident=${linkedIncident.id}`)}>Открыть</Button></div>}

        <div className="detail-section"><h4>История</h4><div className="timeline compact-timeline">{[['15:42','Получено из '+current.source],['15:42','Определён адрес'],['15:43',`Найдены связанные обращения: ${current.linked}`],['15:45','Проверено диспетчером'],['15:49',current.assignee==='—'?'Ожидает назначения':`Исполнитель: ${current.assignee}`]].map((t,i)=><div className="timeline-row" key={i}><i/><time>{t[0]}</time><span>{t[1]}</span></div>)}</div></div>
        <div className="detail-footer-actions"><Button variant="secondary" size="sm" onClick={()=>updateRequestStatus(current.id,'На проверке')}>На проверку</Button><Button variant="secondary" size="sm" onClick={()=>updateRequestStatus(current.id,'Решена')}>Закрыть</Button></div>
      </Card>}
    </div>

    <Modal open={createOpen} title="Создать заявку" onClose={()=>setCreateOpen(false)} footer={<><Button variant="secondary" onClick={()=>setCreateOpen(false)}>Отмена</Button><Button type="submit" form="manual-request">Создать</Button></>}>
      <form className="form-grid" id="manual-request" onSubmit={submitManual}><div className="input-group"><label>Источник</label><select name="source"><option>109 iKomek</option><option>e-Otinish</option><option>Instagram</option></select></div><div className="input-group"><label>Приоритет</label><select name="priority"><option>Средний</option><option>Высокий</option><option>Критический</option><option>Обычный</option></select></div><div className="input-group full"><label>Проблема</label><input name="problem" required placeholder="Например, нет воды"/></div><div className="input-group"><label>Адрес</label><input name="address" required placeholder="ул. ..."/></div><div className="input-group"><label>Район</label><select name="district"><option>Есиль</option><option>Сарыарка</option><option>Алматы</option><option>Байконыр</option></select></div><div className="input-group full"><label>Описание</label><textarea name="text" required placeholder="Текст обращения..."/></div></form>
    </Modal>

    <Modal open={flowOpen} title="Операционный переход" onClose={()=>setFlowOpen(false)} width="620px">
      <div className="incident-flow-modal">
        <div className="flow-modal-steps">
          {['Инцидент','Задача','Бригада'].map((label,i)=>{const idx=flowStep==='incident'?0:flowStep==='task'?1:flowStep==='crew'?2:3;return <div className={`${i<idx?'done':i===idx?'active':''}`} key={label}><span>{i<idx?<Icon name="check" size={13}/>:i+1}</span><b>{label}</b>{i<2&&<i/>}</div>})}
        </div>

        {flowStep==='incident' && <div className="flow-modal-stage stage-enter"><span className="big-stage-icon tone-red"><Icon name="alert" size={28}/></span><h3>Инцидент #{flowIncidentId}</h3><p>{current?.linked} обращений объединены в одну реальную проблему. Теперь создаём рабочую задачу для аварийной службы.</p><Button icon="arrowRight" onClick={makeTask}>Создать задачу</Button></div>}

        {flowStep==='task' && <div className="flow-modal-stage stage-enter"><span className="big-stage-icon tone-blue"><Icon name="route" size={28}/></span><h3>Задача создана</h3><p>Qala рассчитывает доступность и расстояние до экипажей...</p><div className="loading-line"><i/></div></div>}

        {flowStep==='crew' && <div className="flow-modal-stage stage-enter"><span className="big-stage-icon tone-teal"><Icon name="truck" size={28}/></span><h3>Выберите бригаду</h3><p>Ближайшая доступная бригада поднята наверх списка.</p><div className="crew-select-list">{[...crews].sort((a,b)=>a.id==='A-07'?-1:b.id==='A-07'?1:0).map(c=><button key={c.id} onClick={()=>assign(c.id)} className={c.id==='A-07'?'recommended':''}><span className="crew-select-icon"><Icon name="truck"/></span><span><b>{c.id} — {c.name}</b><small>{c.status} • {c.distance}</small></span><Badge tone={c.id==='A-07'?'green':'gray'}>{c.id==='A-07'?'Рекомендуем • 8 мин':c.eta}</Badge></button>)}</div></div>}

        {flowStep==='assigned' && <div className="flow-modal-stage stage-enter success"><span className="big-stage-icon tone-green"><Icon name="check" size={28}/></span><h3>Бригада назначена</h3><p>Задача передана экипажу. Открываем ситуационный центр и маршрут.</p><div className="loading-line success"><i/></div></div>}
      </div>
    </Modal>
  </AppShell>;
}

function IncidentGroups({incidents,requests,onOpen}){
  return <div className="incident-groups-v2">{incidents.map(i=>{const linked=requests.filter(r=>r.incidentId===i.id).length || ((i.id % 7) + 1);return <button key={i.id} onClick={()=>onOpen(i.id)}><span className={`incident-strip ${i.severity==='Критический'?'critical':i.severity==='Решён'?'resolved':'warning'}`}/><div><b>{i.title}</b><span>{i.address} • {linked} обращений</span></div><Badge tone={toneForPriority(i.severity)}>{i.severity}</Badge><small>{i.crew?`Экипаж ${i.crew}`:'Без бригады'}</small></button>})}</div>;
}
