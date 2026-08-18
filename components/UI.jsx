'use client';

import { Icon } from './Icon';

export function PageHeader({ title, subtitle, actions }) {
  return <div className="page-header"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{actions && <div className="page-actions">{actions}</div>}</div>;
}

export function Button({ children, icon, variant='primary', size='md', className='', ...props }) {
  return <button className={`btn btn-${variant} btn-${size} ${className}`} {...props}>{icon && <Icon name={icon} size={17}/>}<span>{children}</span></button>;
}

export function Card({ children, className='', ...props }) { return <section className={`card ${className}`} {...props}>{children}</section>; }

export function Badge({ children, tone='blue', className='' }) { return <span className={`badge badge-${tone} ${className}`}>{children}</span>; }

export function StatCard({ icon, number, label, tone='blue', onClick }) {
  const Comp = onClick ? 'button' : 'div';
  return <Comp className={`stat-card ${onClick ? 'clickable' : ''}`} onClick={onClick}><span className={`stat-icon tone-${tone}`}><Icon name={icon}/></span><div><strong>{number}</strong><span>{label}</span></div>{onClick && <Icon name="chevronRight" size={18}/>}</Comp>;
}

export function SearchField({ value, onChange, placeholder, className='' }) {
  return <label className={`search-field ${className}`}><Icon name="search" size={18}/><input value={value} onChange={e=>onChange?.(e.target.value)} placeholder={placeholder}/></label>;
}

export function FilterButton({ children, icon, active=false, onClick }) {
  return <button className={`filter-btn ${active?'active':''}`} onClick={onClick}>{icon && <Icon name={icon} size={16}/>}<span>{children}</span><Icon name="chevronDown" size={14}/></button>;
}

export function Toggle({ checked, onChange, label }) {
  return <label className="toggle-wrap"><span>{label}</span><input type="checkbox" checked={checked} onChange={e=>onChange?.(e.target.checked)}/><span className="toggle-ui"/></label>;
}

export function Modal({ open, title, onClose, children, footer, width='560px' }) {
  if (!open) return null;
  return <div className="modal-layer"><button className="modal-backdrop" onClick={onClose} aria-label="Закрыть"/><div className="modal-card" style={{maxWidth: width}} role="dialog" aria-modal="true"><div className="modal-head"><h3>{title}</h3><button className="icon-button" onClick={onClose}><Icon name="close"/></button></div><div className="modal-body">{children}</div>{footer && <div className="modal-footer">{footer}</div>}</div></div>;
}

export function Avatar({ initials='АА', tone='blue', size='md' }) { return <span className={`avatar avatar-${tone} avatar-${size}`}>{initials}</span>; }

export function EmptyState({ icon='inbox', title, text }) { return <div className="empty-state"><span><Icon name={icon} size={30}/></span><h3>{title}</h3><p>{text}</p></div>; }

export const toneForPriority = p => p === 'Критический' ? 'red' : p === 'Высокий' ? 'red' : p === 'Средний' ? 'orange' : p === 'Низкий' ? 'green' : 'gray';
export const toneForStatus = s => s === 'Новая' ? 'blue' : s === 'В работе' ? 'blue' : s === 'Назначена' ? 'green' : s === 'Подтверждена' ? 'teal' : s === 'Завершено' || s === 'Решена' ? 'green' : s === 'На проверке' ? 'purple' : s === 'Ожидает подписи' ? 'orange' : 'gray';
