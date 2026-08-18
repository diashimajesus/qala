'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppShell from '../../components/AppShell';
import { Badge, Button, Card, Modal, PageHeader, SearchField, StatCard, Toggle, toneForPriority } from '../../components/UI';
import { Icon } from '../../components/Icon';
import { useDemo } from '../../components/DemoProvider';
import SourceLogo from '../../components/SourceLogo';

const tabs = [
  ['feed', 'Лента', 'signal'],
  ['clusters', 'Кластеры', 'layers'],
  ['rules', 'Правила', 'sliders'],
  ['sources', 'Источники', 'globe'],
  ['analytics', 'Статистика', 'activity']
];

export default function MonitoringPage(){
  const router = useRouter();
  const { monitoringPosts, clusters, ignoredPosts, beginWorkflow, createRequestFromPost, createRequestFromCluster, ignorePost, restorePost } = useDemo();
  const [tab, setTab] = useState('feed');
  const [selected, setSelected] = useState(monitoringPosts[0].id);
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('all');
  const [onlyNew, setOnlyNew] = useState(true);
  const [ignoreTarget, setIgnoreTarget] = useState(null);
  const [ruleState, setRuleState] = useState({ leak: true, noWater: true, pressure: true, sewage: false });
  const [threshold, setThreshold] = useState(65);
  const [refreshing, setRefreshing] = useState(false);

  const visiblePosts = monitoringPosts.filter(p => !ignoredPosts.includes(p.id));
  const current = visiblePosts.find(p => p.id === selected) || visiblePosts[0] || monitoringPosts[0];
  const filtered = useMemo(() => visiblePosts.filter(p =>
    (source === 'all' || p.source === source) &&
    (`${p.text} ${p.problem} ${p.address}`.toLowerCase().includes(query.toLowerCase()))
  ), [visiblePosts, source, query]);

  function createRequest(post = current){
    beginWorkflow(post);
    window.setTimeout(() => {
      const id = createRequestFromPost(post);
      window.setTimeout(() => router.push(`/requests?request=${id}`), 520);
    }, 380);
  }

  function createClusterRequest(cluster){
    beginWorkflow({ problem: cluster.title });
    window.setTimeout(() => {
      const id = createRequestFromCluster(cluster);
      window.setTimeout(() => router.push(`/requests?request=${id}`), 520);
    }, 380);
  }

  function doRefresh(){
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 900);
  }

  return <AppShell>
    <PageHeader
      title="Мониторинг"
      subtitle="Автоматическое обнаружение и объединение проблем по открытым источникам"
      actions={<div className="monitor-live"><span className="live-dot"/>Мониторинг активен <small>проверка 1 мин назад</small></div>}
    />

    <div className="monitor-kpis">
      <StatCard icon="signal" number="127" label="сигналов обработано" tone="blue"/>
      <StatCard icon="check" number="34" label="релевантных" tone="teal"/>
      <StatCard icon="alert" number="8" label="новых проблем" tone="red"/>
      <StatCard icon="layers" number="73%" label="дубликатов объединено" tone="purple"/>
      <StatCard icon="eyeOff" number="4" label="требуют проверки" tone="orange"/>
    </div>

    <div className="module-tabs">
      {tabs.map(([id,label,icon]) => <button key={id} className={`module-tab ${tab===id?'active':''}`} onClick={()=>setTab(id)}><Icon name={icon} size={16}/>{label}</button>)}
    </div>

    {tab === 'feed' && <FeedView
      filtered={filtered} current={current} selected={selected} setSelected={setSelected}
      query={query} setQuery={setQuery} source={source} setSource={setSource}
      onlyNew={onlyNew} setOnlyNew={setOnlyNew} createRequest={createRequest}
      onIgnore={setIgnoreTarget} ignoredCount={ignoredPosts.length} restorePost={restorePost}
    />}

    {tab === 'clusters' && <ClustersView clusters={clusters} onCreate={createClusterRequest}/>} 
    {tab === 'rules' && <RulesView state={ruleState} setState={setRuleState} threshold={threshold} setThreshold={setThreshold}/>} 
    {tab === 'sources' && <SourcesView refreshing={refreshing} onRefresh={doRefresh}/>} 
    {tab === 'analytics' && <AnalyticsView/>}

    <Modal
      open={!!ignoreTarget}
      title="Почему сигнал не относится к аварии?"
      onClose={()=>setIgnoreTarget(null)}
    >
      <div className="reason-list">
        {['Ложное срабатывание','Не тот город','Реклама','Старая публикация','Не связано с водой','Другое'].map(reason => <button key={reason} onClick={()=>{ignorePost(ignoreTarget?.id,reason);setIgnoreTarget(null)}}><span>{reason}</span><Icon name="chevronRight" size={15}/></button>)}
      </div>
    </Modal>
  </AppShell>;
}

function FeedView({filtered,current,selected,setSelected,query,setQuery,source,setSource,onlyNew,setOnlyNew,createRequest,onIgnore,ignoredCount}){
  return <>
    <Card className="monitor-toolbar">
      <SearchField value={query} onChange={setQuery} placeholder="Поиск: порыв, затопление, нет воды, адрес..."/>
      <div className="filter-row monitor-filter-row">
        {['all','Instagram','Facebook'].map(key => <button key={key} className={`filter-btn ${source===key?'active':''}`} onClick={()=>setSource(key)}>{key!=='all'&&<SourceLogo source={key} size={17}/>} {key==='all'?'Все источники':key}</button>)}
        <button className="filter-btn"><Icon name="mapPin" size={15}/>Район<Icon name="chevronDown" size={13}/></button>
        <button className="filter-btn"><Icon name="filter" size={15}/>Сложность<Icon name="chevronDown" size={13}/></button>
        <Toggle checked={onlyNew} onChange={setOnlyNew} label="Только новые"/>
        {ignoredCount>0 && <span className="ignored-counter">Скрыто: {ignoredCount}</span>}
      </div>
    </Card>

    <div className="monitoring-v2-grid">
      <Card className="feed-card-v2">
        <div className="card-head"><div><h3 className="section-title">Поток сигналов</h3><div className="section-subtitle">Отсортировано по вероятности реальной проблемы</div></div><button className="btn btn-ghost btn-sm">Новые сначала <Icon name="chevronDown" size={13}/></button></div>
        <div className="feed-list-v2">
          {filtered.map(p => <article key={p.id} className={`signal-card ${selected===p.id?'selected':''}`} onClick={()=>setSelected(p.id)}>
            <div className="signal-source"><SourceLogo source={p.source} size={28}/><div><strong>{p.account}</strong><small>{p.source} • {p.time}</small></div><Badge tone="blue">Новый</Badge></div>
            <p>“{p.text}”</p>
            <div className="signal-detected"><span><Icon name="mapPin" size={14}/><b>{p.address}</b></span><span><Icon name="alert" size={14}/>{p.problem}</span></div>
            <div className="signal-tags">{p.signals?.map(tag=><span key={tag}>{tag}</span>)}</div>
            <div className="signal-footer"><span className="cluster-link"><Icon name="layers" size={14}/>{p.similar+1} связанных сигналов</span><div><Badge tone={toneForPriority(p.severity)}>{p.severity}</Badge><strong className="confidence-mini">{p.confidence}%</strong></div></div>
          </article>)}
        </div>
      </Card>

      {current && <div className="monitor-detail-stack">
        <Card className="signal-analysis-card">
          <div className="analysis-v2-head"><div><span className="eyebrow">Qala AI</span><h2>{current.problem}</h2></div><Badge tone={toneForPriority(current.severity)}>{current.severity}</Badge></div>
          <div className="analysis-score"><div><span>Уверенность</span><strong>{current.confidence}%</strong></div><div className="progress"><i style={{width:`${current.confidence}%`}}/></div></div>
          <div className="analysis-v2-grid"><span>Адрес</span><b>{current.address}</b><span>Источник</span><b>{current.source} • {current.account}</b><span>Кластер</span><b>{current.clusterId} • {current.similar+1} сигналов</b><span>Определено</span><b>{current.time}</b></div>
          <div className="ai-explanation"><Icon name="sparkles" size={17}/><p>Высокая вероятность реальной проблемы: совпадают адрес, смысл сообщения и всплеск похожих публикаций в одном районе.</p></div>
          <div className="analysis-actions-v2"><Button onClick={()=>createRequest(current)}>Создать заявку</Button><Button variant="secondary" icon="eyeOff" onClick={()=>onIgnore(current)}>Не относится</Button></div>
        </Card>

        <Card className="cluster-preview">
          <div className="card-head"><h3 className="section-title">Связанный кластер</h3><Badge tone="purple">{current.clusterId}</Badge></div>
          <div className="card-body">
            <div className="cluster-mini-number"><strong>{current.similar+1}</strong><span>сигналов об одной проблеме</span></div>
            <div className="source-breakdown source-breakdown-grid"><span><SourceLogo source="Instagram" size={17}/>Instagram <b>4</b></span><span><SourceLogo source="109 iKomek" size={17}/>109 <b>3</b></span><span><SourceLogo source="e-Otinish" size={17}/>e-Otinish <b>1</b></span></div>
            <div className="dedup-note"><Icon name="check" size={14}/>Qala объединяет сигналы по географии, времени и смысловому сходству.</div>
          </div>
        </Card>
      </div>}
    </div>
  </>;
}

function ClustersView({clusters,onCreate}){
  return <div className="cluster-grid-v2">
    {clusters.map(cluster => <Card key={cluster.id} className="cluster-card-v2">
      <div className="cluster-card-top"><div><span className="cluster-id">{cluster.id}</span><h3>{cluster.title}</h3><p><Icon name="mapPin" size={14}/>{cluster.address}</p></div><Badge tone={toneForPriority(cluster.severity)}>{cluster.severity}</Badge></div>
      <div className="cluster-confidence"><strong>{cluster.confidence}%</strong><span>уверенность Qala</span><div className="progress"><i style={{width:`${cluster.confidence}%`}}/></div></div>
      <div className="cluster-metrics"><div><strong>{cluster.signals}</strong><span>сигналов</span></div><div><strong>{cluster.similarity}%</strong><span>сходство</span></div><div><strong>{cluster.radius}</strong><span>радиус</span></div><div><strong>{cluster.first}–{cluster.last}</strong><span>период</span></div></div>
      <div className="cluster-sources-v2">{Object.entries(cluster.sources).map(([src,count])=><span key={src}><SourceLogo source={src} size={18}/>{src}<b>{count}</b></span>)}</div>
      <div className="cluster-actions"><Button onClick={()=>onCreate(cluster)}>Создать заявку</Button><Button variant="secondary">Открыть сигналы</Button></div>
    </Card>)}
  </div>;
}

function RulesView({state,setState,threshold,setThreshold}){
  const rules = [
    ['leak','Порыв / утечка','прорвало, порыв, течёт вода, фонтан, вода из-под земли','дождь, бассейн, аквапарк'],
    ['noWater','Нет воды','нет воды, отключили воду, когда дадут воду','график полива'],
    ['pressure','Низкое давление','слабый напор, низкое давление, еле течёт','—'],
    ['sewage','Канализация','запах канализации, люк, стоки, затопило канализацией','—']
  ];
  return <div className="rules-layout">
    <Card className="rules-main">
      <div className="card-head"><div><h3 className="section-title">Правила обнаружения</h3><div className="section-subtitle">Администратор может менять словари без изменения кода</div></div><Button size="sm" icon="plus">Добавить правило</Button></div>
      <div className="rule-list">{rules.map(([key,title,include,exclude])=><div className="rule-row" key={key}><div className="rule-switch"><Toggle checked={state[key]} onChange={v=>setState({...state,[key]:v})}/></div><div><strong>{title}</strong><small>Искать</small><p>{include}</p><small>Исключить</small><p>{exclude}</p></div><Badge tone={state[key]?'green':'gray'}>{state[key]?'Активно':'Выключено'}</Badge></div>)}</div>
    </Card>
    <Card className="rule-settings-card"><div className="card-head"><h3 className="section-title">Общие параметры</h3></div><div className="card-body rule-settings-body"><label><span>Минимальная уверенность</span><strong>{threshold}%</strong><input type="range" min="40" max="95" value={threshold} onChange={e=>setThreshold(Number(e.target.value))}/></label><div className="setting-line"><span>География</span><b>Астана</b></div><div className="setting-line"><span>Интервал проверки</span><b>5 минут</b></div><div className="setting-line"><span>Автодедупликация</span><Badge tone="green">Включена</Badge></div><div className="setting-line"><span>Макс. радиус кластера</span><b>300 м</b></div></div></Card>
  </div>;
}

function SourcesView({refreshing,onRefresh}){
  const sources = [
    ['Instagram','21 страница','1 мин назад','Работает','green'],
    ['Facebook','8 страниц','2 мин назад','Работает','green'],
    ['109 iKomek','API интеграция','сейчас','Синхронизировано','green'],
    ['e-Otinish','API интеграция','3 мин назад','Синхронизировано','green']
  ];
  return <div className="sources-grid-v2">{sources.map(([name,scope,last,status,tone])=><Card key={name} className="source-status-card"><div className="source-status-head"><SourceLogo source={name} size={34}/><div><strong>{name}</strong><span>{scope}</span></div><Badge tone={tone}>{status}</Badge></div><div className="source-health"><span className="health-line"><i/>Последняя проверка: <b>{last}</b></span><span>Ошибок за 24 ч: <b>0</b></span><span>Получено сегодня: <b>{name==='Instagram'?64:name==='Facebook'?38:name.includes('109')?61:28}</b></span></div><Button variant="secondary" size="sm" icon={refreshing?'sync':'refresh'} onClick={onRefresh}>{refreshing?'Проверяем...':'Проверить сейчас'}</Button></Card>)}</div>;
}

function AnalyticsView(){
  return <div className="analytics-monitor-grid">
    <Card><div className="card-head"><h3 className="section-title">Сигналы за 24 часа</h3><Badge tone="blue">127 всего</Badge></div><div className="card-body"><div className="bar-chart-v2">{[24,31,20,44,52,36,60,78,65,88,70,48].map((h,i)=><i key={i} style={{height:`${h}%`}}><span/></i>)}</div><div className="chart-axis-v2"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div></div></Card>
    <Card><div className="card-head"><h3 className="section-title">Качество фильтрации</h3></div><div className="card-body quality-grid"><div><strong>91%</strong><span>точность классификации</span></div><div><strong>73%</strong><span>дубликатов объединено</span></div><div><strong>6 мин</strong><span>среднее время до заявки</span></div><div><strong>4</strong><span>сигнала требуют проверки</span></div></div></Card>
    <Card className="analytics-wide"><div className="card-head"><h3 className="section-title">По категориям</h3></div><div className="card-body category-bars-v2">{[['Порыв / утечка',42],['Нет воды',31],['Низкое давление',22],['Затопление',18],['Прочее',14]].map(([name,val])=><div key={name}><span>{name}</span><div><i style={{width:`${Math.min(100,val*2)}%`}}/></div><b>{val}</b></div>)}</div></Card>
  </div>;
}
