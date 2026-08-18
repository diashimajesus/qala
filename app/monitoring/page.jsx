'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '../../components/AppShell';
import { Badge, Button, Card, FilterButton, PageHeader, SearchField, Toggle, toneForPriority } from '../../components/UI';
import { Icon } from '../../components/Icon';
import { useDemo } from '../../components/DemoProvider';
import SourceLogo from '../../components/SourceLogo';

export default function MonitoringPage(){
  const router=useRouter();
  const { monitoringPosts, createRequestFromPost }=useDemo();
  const [selected,setSelected]=useState(monitoringPosts[0].id);
  const [query,setQuery]=useState('');
  const [source,setSource]=useState('all');
  const [onlyNew,setOnlyNew]=useState(true);
  const current=monitoringPosts.find(p=>p.id===selected)||monitoringPosts[0];
  const filtered=useMemo(()=>monitoringPosts.filter(p=>(source==='all'||p.source===source)&&(`${p.text} ${p.problem} ${p.address}`.toLowerCase().includes(query.toLowerCase()))),[monitoringPosts,source,query]);

  function createRequest(){const id=createRequestFromPost(current);router.push(`/requests?request=${id}`)}

  return <AppShell>
    <PageHeader title="Мониторинг соцсетей" subtitle="Поиск и анализ обращений жителей по авариям и проблемам водоснабжения." />
    <div className="monitoring-controls">
      <SearchField value={query} onChange={setQuery} placeholder="Поиск по ключевым словам: порыв, затопление, нет воды..."/>
      <div className="filter-row">
        <button className={`filter-btn ${source==='Instagram'?'active':''}`} onClick={()=>setSource(source==='Instagram'?'all':'Instagram')}><SourceLogo source="Instagram" size={17}/>Instagram</button>
        <button className={`filter-btn ${source==='Facebook'?'active':''}`} onClick={()=>setSource(source==='Facebook'?'all':'Facebook')}><SourceLogo source="Facebook" size={17}/>Facebook</button>
        <FilterButton icon="calendar">Сегодня</FilterButton><FilterButton icon="mapPin">Район</FilterButton><FilterButton icon="filter">Сложность</FilterButton>
        <Toggle checked={onlyNew} onChange={setOnlyNew} label="Только новые"/>
      </div>
    </div>
    <div className="monitoring-grid">
      <div className="side-stack">
        <Card className="filter-card"><h3>Категории</h3><div className="category-list">{[['Все обращения',127,'message'],['Аварии',12,'alert'],['Утечки',34,'route'],['Нет воды',26,'close'],['Давление',18,'clock'],['Прочее',37,'more']].map(([name,count,icon],i)=><button key={name} className={`category-row ${i===0?'active':''}`}><span style={{display:'flex',alignItems:'center',gap:8}}><Icon name={icon} size={16}/>{name}</span><b style={{color:i===1?'#e84148':'#3677e8'}}>{count}</b></button>)}</div></Card>
        <Card className="filter-card"><h3>Ключевые слова</h3><div className="keyword-cloud">{['затопило','прорвало трубу','порыв','нет воды','течёт вода','фонтан'].map(k=><button className="keyword" key={k} onClick={()=>setQuery(k)}>{k}</button>)}</div><button className="btn btn-ghost btn-sm" style={{marginTop:8}}><Icon name="plus" size={14}/>Добавить</button></Card>
        <Card className="filter-card sources"><h3>Источники</h3><div className="donut-wrap"><div className="donut-box"><div className="donut"/><div className="donut-center" style={{inset:'34px 0 0'}}>127<br/><small style={{fontWeight:400}}>всего</small></div></div><div className="source-legend"><span>Instagram <b>64 (50%)</b></span><span>Facebook <b>38 (30%)</b></span><span>iKomek <b>25 (20%)</b></span></div></div></Card>
      </div>
      <Card className="feed-card">
        <div className="card-head"><h3 className="section-title">Обнаруженные сообщения</h3><button className="btn btn-ghost btn-sm">Сортировка: <b>Новые сначала</b><Icon name="filter" size={14}/></button></div>
        <div className="feed-list">{filtered.map(p=><article key={p.id} className={`post-card ${selected===p.id?'selected':''}`} onClick={()=>setSelected(p.id)}><div className="post-top"><span className="source-icon"><SourceLogo source={p.source} size={28}/></span><span className="post-account">{p.account}</span><span className="post-time">{p.time}</span><Badge tone="blue" className="post-new">Новый</Badge></div><p className="post-text">“{p.text}”</p><div className="post-meta"><span><Icon name="mapPin" size={13}/>Обнаружено: {p.address}</span><span><Icon name="route" size={13}/>Проблема: {p.problem}</span></div><div className="post-bottom"><span className="similar-pill">{p.similar} похожих сообщений</span><span style={{display:'flex',gap:8,alignItems:'center'}}><Badge tone={toneForPriority(p.severity)}>{p.severity}</Badge><Button variant="secondary" size="sm" onClick={(e)=>{e.stopPropagation();setSelected(p.id)}}>{p.linkedIncident?'Связан с инцидентом':'Открыть'}</Button></span></div></article>)}</div>
      </Card>
      <div className="side-stack">
        <Card className="analysis-panel"><div className="analysis-head"><h2>{current.problem==='Порыв трубопровода'?'Возможный порыв':current.problem}</h2><Badge tone={toneForPriority(current.severity)}>{current.severity}</Badge></div><div className="analysis-fields"><div className="analysis-field"><span>Адрес:</span><b>{current.address}</b></div><div className="analysis-field"><span>Обнаружено:</span><b>17 августа 2026, {current.time}</b></div><div className="analysis-field"><span>Источник:</span><b>{current.source} • {current.account}</b></div></div><div className="analysis-summary"><b style={{display:'block',color:'var(--text)',marginBottom:6}}>Аналитический вывод:</b>Система обнаружила признаки аварии на основе текста, частоты похожих сообщений и географической близости публикаций.</div><div className="analysis-fields"><div className="analysis-field"><span>Связанных публикаций:</span><b style={{color:'var(--blue)'}}>{current.similar+1}</b></div><div className="analysis-field"><span>Предполагаемая проблема:</span><b>{current.problem}</b></div><div className="analysis-field"><span>Уверенность:</span><div className="confidence"><div className="progress"><i style={{width:`${current.confidence}%`}}/></div><b>{current.confidence}%</b></div></div></div><div className="analysis-actions"><Button onClick={createRequest}>Создать заявку</Button><Button variant="secondary" onClick={()=>router.push('/requests')}>Отправить диспетчеру</Button></div></Card>
        <Card className="dedup-card"><h3 className="section-title">Дедупликация</h3><div className="dedup-big"><strong>16</strong> сообщений → <b>1</b> инцидент</div><div className="dedup-sources"><div className="dedup-source">Instagram<b>8</b></div><div className="dedup-source">Facebook<b>3</b></div><div className="dedup-source">iKomek<b>5</b></div></div><div style={{marginTop:10,padding:8,borderRadius:8,background:'#ecfaf4',color:'#198a5a',fontSize:9,display:'flex',gap:6}}><Icon name="check" size={13}/>Сообщения объединены по времени, адресу и содержанию</div></Card>
      </div>
    </div>
  </AppShell>
}
