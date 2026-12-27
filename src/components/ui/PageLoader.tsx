import { IonSpinner } from '@ionic/react';
import './ui.css';

export function PageLoader({ text }: { text: string }) {
  return (
    <div className="ui-loader" role="status">
      <IonSpinner name="crescent" color="primary" />
      <p>{text}</p>
    </div>
  );
}
