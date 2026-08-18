import 'maplibre-gl/dist/maplibre-gl.css';
import './globals.css';
import { DemoProvider } from '../components/DemoProvider';

export const metadata = {
  title: 'QALA — Единая цифровая среда',
  description: 'Интерактивный прототип городской операционной платформы QALA'
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
