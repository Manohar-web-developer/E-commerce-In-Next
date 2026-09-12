
import '../../assest/css/style.css';
import MainLayout from "./MainLayout";
import ParentRoot from './ParentRoot';
import Watermark from "../../components/Watermark";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
          <ParentRoot>
            {children}
          </ParentRoot>
          <Watermark />
      </body>
    </html>
  );
}
