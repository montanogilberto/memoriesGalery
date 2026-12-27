import { IonBadge } from '@ionic/react';
import type { StatusMeta } from './statusMaps';

export function StatusBadge<S extends string>({ status, map }: { status: S; map: Record<S, StatusMeta> }) {
  const meta: StatusMeta = map[status] ?? { label: status, color: 'medium' };
  return <IonBadge color={meta.color}>{meta.label}</IonBadge>;
}
