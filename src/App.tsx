import { IonApp, IonRouterOutlet, IonSplitPane, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { useEffect } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { AppMenu, MAIN_CONTENT_ID } from './components/AppMenu';
import { PageLoader } from './components/ui/PageLoader';
import { useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/authentication/LoginPage';
import { CatalogFormPage } from './pages/catalog/CatalogFormPage';
import { CatalogPage } from './pages/catalog/CatalogPage';
import { CustomerDetailPage } from './pages/customers/CustomerDetailPage';
import { CustomerFormPage } from './pages/customers/CustomerFormPage';
import { CustomersPage } from './pages/customers/CustomersPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { QuotationDetailPage } from './pages/quotations/QuotationDetailPage';
import { QuotationFormPage } from './pages/quotations/QuotationFormPage';
import { QuotationsPage } from './pages/quotations/QuotationsPage';
import { ReceiptDetailPage } from './pages/receipts/ReceiptDetailPage';
import { ReceiptFormPage } from './pages/receipts/ReceiptFormPage';
import { ReceiptsPage } from './pages/receipts/ReceiptsPage';
import { notifyDataChanged } from './utils/refreshBus';
import { toastEnterAnimation } from './utils/toastEnterAnimation';

// Un solo modo: la misma apariencia de marca en iPhone, Android y escritorio.
setupIonicReact({ mode: 'md', toastEnter: toastEnterAnimation });

export function App() {
  const { user, restoring } = useAuth();

  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible') notifyDataChanged(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  if (restoring) return <IonApp><PageLoader text="Abriendo MEMORIES GALLERY…" /></IonApp>;

  // Un outlet por estado de sesión: al salir se desmontan todas las páginas privadas.
  return (
    <IonApp>
      <IonReactRouter>
        {user ? (
          <IonSplitPane key="private" contentId={MAIN_CONTENT_ID}>
            <AppMenu />
            <IonRouterOutlet id={MAIN_CONTENT_ID}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/receipts" element={<ReceiptsPage />} />
              <Route path="/receipts/new" element={<ReceiptFormPage />} />
              <Route path="/receipts/:receiptId/edit" element={<ReceiptFormPage />} />
              <Route path="/quotations/:quotationId/payment" element={<ReceiptFormPage />} />
              <Route path="/receipts/:receiptId" element={<ReceiptDetailPage />} />
              <Route path="/quotations" element={<QuotationsPage />} />
              <Route path="/quotations/new" element={<QuotationFormPage />} />
              <Route path="/quotations/:quotationId" element={<QuotationDetailPage />} />
              <Route path="/quotations/:quotationId/edit" element={<QuotationFormPage />} />
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/customers/new" element={<CustomerFormPage />} />
              <Route path="/customers/:customerId" element={<CustomerDetailPage />} />
              <Route path="/customers/:customerId/edit" element={<CustomerFormPage />} />
              <Route path="/products" element={<CatalogPage />} />
              <Route path="/products/new" element={<CatalogFormPage />} />
              <Route path="/products/:itemId/edit" element={<CatalogFormPage />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </IonRouterOutlet>
          </IonSplitPane>
        ) : (
          <IonRouterOutlet key="public">
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </IonRouterOutlet>
        )}
      </IonReactRouter>
    </IonApp>
  );
}
