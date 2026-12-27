import { IonSearchbar, IonToggle } from '@ionic/react';
import type { ListFilter } from '../../api/customersApi';

interface Props { placeholder: string; filter: ListFilter; onChange: (change: Partial<ListFilter>) => void }

export function ListTools({ placeholder, filter, onChange }: Props) {
  return (
    <div className="app-tools">
      <IonSearchbar
        placeholder={placeholder} aria-label={placeholder} debounce={300} maxlength={80}
        value={filter.search} onIonInput={e => onChange({ search: e.detail.value ?? '' })}
      />
      <IonToggle checked={filter.includeInactive} onIonChange={e => onChange({ includeInactive: e.detail.checked })}>
        Mostrar inactivos
      </IonToggle>
    </div>
  );
}
