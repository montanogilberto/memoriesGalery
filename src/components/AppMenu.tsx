import { IonContent, IonHeader, IonIcon, IonItem, IonLabel, IonList, IonMenu, IonMenuToggle, IonTitle, IonToolbar } from '@ionic/react';
import { documentTextOutline, homeOutline, peopleOutline, pricetagsOutline, receiptOutline } from 'ionicons/icons';
import { useLocation } from 'react-router-dom';

export const MAIN_CONTENT_ID = 'main';

const SECTIONS = [
  { path: '/dashboard', label: 'Inicio', icon: homeOutline },
  { path: '/customers', label: 'Clientes', icon: peopleOutline },
  { path: '/quotations', label: 'Cotizaciones', icon: documentTextOutline },
  { path: '/receipts', label: 'Recibos de pago', icon: receiptOutline },
  { path: '/products', label: 'Productos y servicios', icon: pricetagsOutline },
];

/** En teléfono se abre con el botón de menú; desde 992px queda fijo a la izquierda. */
export function AppMenu() {
  const { pathname } = useLocation();
  return (
    <IonMenu contentId={MAIN_CONTENT_ID} className="app-menu">
      <IonHeader><IonToolbar className="app-toolbar"><IonTitle>Memories Gallery</IonTitle></IonToolbar></IonHeader>
      <IonContent>
        <IonList lines="none">
          {SECTIONS.map(({ path, label, icon }) => (
            <IonMenuToggle key={path} autoHide={false}>
              <IonItem routerLink={path} routerDirection="root" detail={false} className={pathname.startsWith(path) ? 'app-menu-current' : undefined}>
                <IonIcon slot="start" icon={icon} aria-hidden="true" /><IonLabel>{label}</IonLabel>
              </IonItem>
            </IonMenuToggle>
          ))}
        </IonList>
      </IonContent>
    </IonMenu>
  );
}
