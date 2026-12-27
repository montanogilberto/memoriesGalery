import { IonButton, IonContent, IonIcon, IonInput, IonPage, IonSpinner, IonToast } from '@ionic/react';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';
import { IS_DEMO } from '../../../utils/appEnv';
import { useLogin } from './LoginLogic';

export function LoginView() {
  const vm = useLogin();
  return (
    <IonPage>
      <IonContent>
        <div className="login">
          <header className="login-brand">
            <p className="login-wordmark">Memories Gallery</p>
            <p className="login-tagline">Cotizaciones para eventos y decoración floral</p>
          </header>

          <form className="login-form" onSubmit={vm.submit} noValidate>
            <h1>Iniciar sesión</h1>
            {IS_DEMO && (
              <p className="login-demo">Demostración: usuario <strong>demo</strong>, contraseña <strong>demo</strong>.</p>
            )}
            <IonInput
              label="Usuario" labelPlacement="stacked" fill="outline" name="username" autocomplete="username"
              autocapitalize="none" autocorrect={false} enterkeyhint="next" disabled={vm.loading} value={vm.username}
              onIonInput={e => vm.setUsername(e.detail.value ?? '')}
            />
            <IonInput
              label="Contraseña" labelPlacement="stacked" fill="outline" name="password"
              autocomplete="current-password" enterkeyhint="go" type={vm.showPassword ? 'text' : 'password'}
              disabled={vm.loading} value={vm.password}
              onIonInput={e => vm.setPassword(e.detail.value ?? '')}
            >
              <IonButton
                slot="end" fill="clear" type="button" onClick={vm.toggleShowPassword}
                aria-label={vm.showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                <IonIcon slot="icon-only" icon={vm.showPassword ? eyeOffOutline : eyeOutline} aria-hidden="true" />
              </IonButton>
            </IonInput>
            <IonButton type="submit" expand="block" size="large" disabled={vm.loading}>
              {vm.loading ? <><IonSpinner name="crescent" /><span className="login-busy">Entrando…</span></> : 'Entrar'}
            </IonButton>
          </form>
        </div>
        <IonToast {...vm.toastProps} />
      </IonContent>
    </IonPage>
  );
}
