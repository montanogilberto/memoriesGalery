import { IonIcon } from '@ionic/react';
import type { ReactNode } from 'react';
import './ui.css';

interface Props { icon: string; title: string; text?: string; action?: ReactNode }

export function EmptyState({ icon, title, text, action }: Props) {
  return (
    <div className="ui-empty">
      <IonIcon icon={icon} color="primary" aria-hidden="true" />
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}
