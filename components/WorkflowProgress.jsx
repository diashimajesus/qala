'use client';

import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { useDemo } from './DemoProvider';

const steps = [
  { id: 'signal', label: 'Сигнал', icon: 'signal' },
  { id: 'request', label: 'Заявка', icon: 'inbox' },
  { id: 'incident', label: 'Инцидент', icon: 'alert' },
  { id: 'task', label: 'Задача', icon: 'route' },
  { id: 'crew', label: 'Бригада', icon: 'truck' }
];

export default function WorkflowProgress() {
  const { workflow, dismissWorkflow } = useDemo();
  const [flashKey, setFlashKey] = useState(0);
  const index = Math.max(0, steps.findIndex(s => s.id === workflow.stage));

  useEffect(() => {
    if (!workflow.active) return;
    setFlashKey(workflow.updatedAt || Date.now());
  }, [workflow.active, workflow.stage, workflow.updatedAt]);

  if (!workflow.active) return null;

  return (
    <div className="workflow-floating" key={flashKey}>
      <div className="workflow-floating-head">
        <div>
          <span className="workflow-eyebrow">Операционный процесс</span>
          <strong>{workflow.label || 'Обработка обращения'}</strong>
        </div>
        <button className="workflow-close" onClick={dismissWorkflow} aria-label="Скрыть процесс"><Icon name="close" size={15}/></button>
      </div>
      <div className="workflow-track" style={{'--workflow-index': index}}>
        {steps.map((step, i) => {
          const state = i < index ? 'done' : i === index ? 'active' : 'future';
          return (
            <div className={`workflow-step ${state}`} key={step.id}>
              <span className="workflow-step-icon">{state === 'done' ? <Icon name="check" size={13}/> : <Icon name={step.icon} size={15}/>}</span>
              <span className="workflow-step-label">{step.label}</span>
              {i < steps.length - 1 && <i className="workflow-connector"/>}
            </div>
          );
        })}
      </div>
      <div className="workflow-meta">
        {workflow.requestId && <span>Заявка <b>#{workflow.requestId}</b></span>}
        {workflow.incidentId && <span>Инцидент <b>#{workflow.incidentId}</b></span>}
        {workflow.crewId && <span>Экипаж <b>{workflow.crewId}</b></span>}
      </div>
    </div>
  );
}
