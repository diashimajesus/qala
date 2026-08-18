'use client';

import { useState } from 'react';
import AppShell from '../../components/AppShell';
import { Avatar, Badge, Button, Card, Modal, PageHeader, SearchField, toneForStatus } from '../../components/UI';
import { Icon } from '../../components/Icon';

const initialProcesses = [
  { id:1, name:'Айбек Сарсенов', role:'Инженер ПТО', process:'Трудоустройство', responsible:'Жанар К.', stage:'Подписание', due:'Сегодня', status:'В работе', tone:'blue' },
  { id:2, name:'Диана Муратова', role:'Бухгалтер', process:'Отпуск', responsible:'Алия Т.', stage:'Согласование', due:'18 авг', status:'Ожидает подписи', tone:'orange' },
  { id:3, name:'Нурлан Ашимов', role:'Ведущий специалист', process:'Перевод', responsible:'Жанар К.', stage:'Приказ создан', due:'20 авг', status:'В процессе', tone:'purple' },
  { id:4, name:'Айгуль Ораз', role:'Менеджер проектов', process:'Больничный', responsible:'Дина С.', stage:'Завершено', due:'15 авг', status:'Завершено', tone:'green' },
  { id:5, name:'Марат Садыков', role:'Аналитик', process:'Командировка', responsible:'Алия Т.', stage:'Согласование', due:'21 авг', status:'Ожидает подписи', tone:'orange' }
];

export default function DocumentsPage(){
  const [processes,setProcesses]=useState(initialProcesses);
  const [selected,setSelected]=useState(1);
  const [tab,setTab]=useState('all');
  const [query,setQuery]=useState('');
  const [modal,setModal]=useState(null);
  const [syncing,setSyncing]=useState(false);
  const current=processes.find(p=>p.id===selected)||processes[0];
  const filtered=processes.filter(p=>p.name.toLowerCase().includes(query.toLowerCase()) || p.process.toLowerCase().includes(query.toLowerCase())).filter(p=> tab==='signature'?p.status==='Ожидает подписи':true);

  function createProcess(e){e.preventDefault();const fd=new FormData(e.currentTarget);const next={id:Date.now(),name:fd.get('name'),role:fd.get('role'),process:fd.get('process'),responsible:'Жанар К.',stage:'Заявка',due:'Сегодня',status:'В работе',tone:'blue'};setProcesses(p=>[next,...p]);setSelected(next.id);setModal(null)}
  function sync1C(){setSyncing(true);setTimeout(()=>setSyncing(false),900)}

  return <AppShell>
    <PageHeader title="Сотрудники" subtitle="Кадровые процессы, документы и расчётные листы в одном разделе" />
    <div className="module-tabs employee-module-tabs"><button className="module-tab active" onClick={()=>document.getElementById('hr-processes')?.scrollIntoView({behavior:'smooth'})}><Icon name="users" size={16}/>Кадровые процессы</button><button className="module-tab" onClick={()=>document.getElementById('payroll')?.scrollIntoView({behavior:'smooth'})}><Icon name="receipt" size={16}/>Расчётные листы</button><button className="module-tab" onClick={()=>document.getElementById('integration')?.scrollIntoView({behavior:'smooth'})}><Icon name="sync" size={16}/>Интеграция 1С</button></div>
    <div className="actions-row" id="hr-processes">
      <Button icon="plus" onClick={()=>setModal('employee')}>Оформить сотрудника</Button>
      <Button variant="secondary" icon="plus" onClick={()=>setModal('vacation')}>Создать отпуск</Button>
      <Button variant="secondary" icon="plus" onClick={()=>setModal('trip')}>Командировка</Button>
      <Button variant="secondary" icon="plus" onClick={()=>setModal('transfer')}>Перевод</Button>
    </div>
    <div className="documents-grid">
      <Card className="process-card">
        <div className="tabs"><button className={`tab ${tab==='all'?'active':''}`} onClick={()=>setTab('all')}>Все процессы</button><button className={`tab ${tab==='mine'?'active':''}`} onClick={()=>setTab('mine')}>Мои задачи <span className="count">12</span></button><button className={`tab ${tab==='signature'?'active':''}`} onClick={()=>setTab('signature')}>Ожидают подписи <span className="count">18</span></button></div>
        <div className="process-toolbar"><SearchField value={query} onChange={setQuery} placeholder="Поиск процесса..."/><button className="filter-btn"><Icon name="filter" size={15}/>Фильтры</button></div>
        <div className="table-wrap"><table className="data-table"><thead><tr><th>Сотрудник</th><th>Процесс</th><th>Ответственный</th><th>Текущий этап</th><th>Срок</th><th>Статус</th></tr></thead><tbody>{filtered.map((p,i)=><tr key={p.id} className={`clickable ${selected===p.id?'selected':''}`} onClick={()=>setSelected(p.id)}><td><div className="employee-cell"><Avatar initials={p.name.split(' ').map(x=>x[0]).join('').slice(0,2)} tone={i%2?'orange':'blue'}/><div><strong>{p.name}</strong><small style={{display:'block',color:'var(--muted)',marginTop:2}}>{p.role}</small></div></div></td><td>{p.process}</td><td>{p.responsible}</td><td><span style={{display:'flex',alignItems:'center',gap:6}}><i style={{width:7,height:7,borderRadius:'50%',background:p.tone==='orange'?'#f59c23':p.tone==='purple'?'#8157e5':p.tone==='green'?'#16b66a':'#1f6fff'}}/>{p.stage}</span></td><td>{p.due}</td><td><Badge tone={toneForStatus(p.status)}>{p.status}</Badge></td></tr>)}</tbody></table></div>
        <div style={{padding:'13px 16px',fontSize:10,color:'var(--muted)'}}>Показано {filtered.length} из {processes.length} процессов</div>
      </Card>
      <Card>
        <div className="process-detail">
          <div className="detail-title"><div><h3 className="section-title">{current.process}</h3><div className="person-heading"><Avatar initials={current.name.split(' ').map(x=>x[0]).join('').slice(0,2)}/><strong>{current.name}</strong></div></div><Button variant="secondary" size="sm" onClick={()=>setModal('actions')}>Действия</Button></div>
          <div className="stepper">{['Заявка','HR','Руководитель','Документы','Подписание','1С'].map((s,i)=><div className={`step ${i<4?'done':i===4?'current':''}`} key={s}><span className="step-dot">{i<4?<Icon name="check" size={13}/>:i+1}</span><label>{s}</label><small>{i<4?`14 авг ${['09:15','10:20','11:05','12:30'][i]}`:i===4?'Текущий этап':'Ожидает'}</small></div>)}</div>
          <div className="detail-subgrid">
            <div className="subcard"><h4>Информация</h4><div className="info-list"><div className="info-row"><span>Должность</span><b>{current.role}</b></div><div className="info-row"><span>Подразделение</span><b>Управление эксплуатации</b></div><div className="info-row"><span>Дата выхода</span><b>18 августа 2026</b></div><div className="info-row"><span>Ответственный</span><b>Жанар К.</b></div><div className="info-row"><span>Исполнитель</span><b>{current.name}</b></div></div></div>
            <div className="subcard"><h4>История процесса</h4><div className="history-list">{[['Подписание документов сотрудником',current.name,'14 авг 12:45'],['Документы отправлены на подпись','Жанар К.','14 авг 12:30'],['Документы сформированы','Жанар К.','14 авг 12:25'],['Одобрено руководителем','Ерлан М.','14 авг 11:05']].map((h,i)=><div className="history-item" key={i}><i className="dot" style={{background:i>1?'#16b66a':i===1?'#f59c23':'#1f6fff'}}/><p>{h[0]}<span>{h[1]}</span></p><time>{h[2]}</time></div>)}</div></div>
          </div>
        </div>
      </Card>
    </div>
    <div className="integration-grid" id="payroll">
      <Card className="integration-card" id="integration"><div className="sync-title"><div><h3 className="section-title">Интеграция с 1С</h3><div className="section-subtitle">1С:ЗУП КОРП • версия 3.1.27</div></div><Badge tone={syncing?'orange':'green'}>{syncing?'Синхронизация...':'Синхронизация активна'}</Badge></div><div className="sync-metrics"><div className="sync-box"><strong>1С</strong><span>ЗУП КОРП</span></div><div className="sync-box"><strong>1 248</strong><span>сотрудников</span></div><div className="sync-box"><strong>98%</strong><span>успешно</span></div><div className="sync-box"><strong>12</strong><span>ошибок</span></div></div><div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',marginTop:18,fontSize:10,color:'var(--muted)'}}><span style={{display:'flex',gap:7,alignItems:'center',color:'#198653'}}><Icon name="check" size={15}/> Данные синхронизированы сегодня 08:45</span><Button variant="secondary" size="sm" icon="sync" onClick={sync1C}>Синхронизировать</Button></div></Card>
      <Card className="payroll-card"><div className="payroll-head"><div className="payroll-title"><Avatar initials="МС"/><div><h3 className="section-title">Расчётный лист</h3><span className="section-subtitle">Марат Садыков</span></div></div><button className="filter-btn">Август 2026 <Icon name="chevronDown" size={13}/></button></div><div className="payroll-metrics"><div className="payroll-metric"><strong>176 ч</strong><span>отработано</span></div><div className="payroll-metric"><strong>420 000 ₸</strong><span>начислено</span></div><div className="payroll-metric"><strong>58 240 ₸</strong><span>удержания</span></div><div className="payroll-metric"><strong>361 760 ₸</strong><span>к выплате</span></div></div><div className="payroll-breakdown"><div><div className="payroll-line"><span>Оклад</span><b>300 000 ₸</b></div><div className="payroll-line"><span>Премия</span><b>100 000 ₸</b></div><div className="payroll-line"><span>Надбавки</span><b>20 000 ₸</b></div></div><div><div className="payroll-line"><span>ИПН</span><b>39 480 ₸</b></div><div className="payroll-line"><span>Пенсионные</span><b>12 600 ₸</b></div><div className="payroll-line"><span>Соц. отчисления</span><b>6 160 ₸</b></div></div></div><div style={{display:'flex',justifyContent:'flex-end',marginTop:10}}><Button icon="download" onClick={()=>window.print()}>Скачать PDF</Button></div></Card>
    </div>

    <Modal open={!!modal && modal!=='actions'} title={modal==='employee'?'Оформить сотрудника':modal==='vacation'?'Создать отпуск':modal==='trip'?'Создать командировку':'Создать перевод'} onClose={()=>setModal(null)} footer={<><Button variant="secondary" onClick={()=>setModal(null)}>Отмена</Button><Button type="submit" form="process-form">Создать процесс</Button></>}>
      <form id="process-form" onSubmit={createProcess} className="form-grid"><div className="input-group full"><label>Сотрудник</label><input name="name" required defaultValue={modal==='employee'?'Асет Нуртаев':'Диана Муратова'}/></div><div className="input-group"><label>Должность</label><input name="role" required defaultValue="Специалист"/></div><div className="input-group"><label>Процесс</label><select name="process" defaultValue={modal==='vacation'?'Отпуск':modal==='trip'?'Командировка':modal==='transfer'?'Перевод':'Трудоустройство'}><option>Трудоустройство</option><option>Отпуск</option><option>Командировка</option><option>Перевод</option></select></div><div className="input-group full"><label>Комментарий</label><textarea placeholder="Дополнительная информация..."/></div></form>
    </Modal>
    <Modal open={modal==='actions'} title={`Действия — ${current.name}`} onClose={()=>setModal(null)} footer={<Button onClick={()=>setModal(null)}>Готово</Button>}><div style={{display:'grid',gap:8}}><Button variant="secondary" icon="file" onClick={()=>setModal(null)}>Открыть документ</Button><Button variant="secondary" icon="check" onClick={()=>{setProcesses(p=>p.map(x=>x.id===current.id?{...x,status:'Завершено',stage:'Завершено'}:x));setModal(null)}}>Завершить процесс</Button><Button variant="secondary" icon="person" onClick={()=>setModal(null)}>Сменить исполнителя</Button></div></Modal>
  </AppShell>
}
