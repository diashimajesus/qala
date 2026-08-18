'use client';

import { useState } from 'react';
import AppShell from '../../components/AppShell';
import { Badge, Button, Card, PageHeader, Toggle } from '../../components/UI';
import { Icon } from '../../components/Icon';
import SourceLogo from '../../components/SourceLogo';

export default function SettingsPage(){
  const [autoDedup,setAutoDedup]=useState(true);
  const [notifications,setNotifications]=useState(true);
  return <AppShell>
    <PageHeader title="Настройки" subtitle="Интеграции и параметры демонстрационной платформы QALA"/>
    <div className="settings-grid-v2">
      <Card><div className="card-head"><div><h3 className="section-title">Интеграции</h3><span className="section-subtitle">Состояние подключённых источников</span></div></div><div className="settings-integration-list">{[['Instagram','Мониторинг открытых источников'],['Facebook','Мониторинг открытых источников'],['109 iKomek','API обмен заявками'],['e-Otinish','API обмен обращениями']].map(([name,desc])=><div key={name}><SourceLogo source={name} size={30}/><div><b>{name}</b><span>{desc}</span></div><Badge tone="green">Подключено</Badge></div>)}</div></Card>
      <Card><div className="card-head"><h3 className="section-title">Автоматизация</h3></div><div className="card-body setting-stack"><div><span><b>Автодедупликация</b><small>Объединять похожие сигналы в кластеры</small></span><Toggle checked={autoDedup} onChange={setAutoDedup}/></div><div><span><b>Уведомления диспетчера</b><small>Критические заявки и просроченный SLA</small></span><Toggle checked={notifications} onChange={setNotifications}/></div><div><span><b>Интервал мониторинга</b><small>Период опроса подключённых источников</small></span><button className="filter-btn">5 минут <Icon name="chevronDown" size={13}/></button></div></div></Card>
      <Card className="settings-wide"><div className="card-head"><div><h3 className="section-title">Система</h3><span className="section-subtitle">MVP configuration</span></div><Badge tone="blue">v2.0 demo</Badge></div><div className="card-body system-info-grid"><div><span>Карта</span><b>MapLibre + OpenFreeMap</b></div><div><span>Хранилище демо</span><b>Browser localStorage</b></div><div><span>Обновление UI</span><b>30 секунд</b></div><div><span>Режим</span><b>Презентационный MVP</b></div></div><div className="settings-actions"><Button variant="secondary">Экспорт настроек</Button><Button>Сохранить</Button></div></Card>
    </div>
  </AppShell>;
}
