import '@fontsource-variable/inter';
import '@fontsource-variable/lora';
import '@fontsource/felipa';
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/text-transformation.css';
import './theme/variables.css';
import './theme/toast.css';
import './theme/page.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AuthProvider } from './contexts/AuthContext';

// Sin StrictMode a propósito: su doble montaje choca con las transiciones de IonRouterOutlet.
createRoot(document.getElementById('root')!).render(<AuthProvider><App /></AuthProvider>);
