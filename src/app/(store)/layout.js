import "../assest/css/style.css";
import MainLayout from "./MainLayout";
import Watermark from "../components/Watermark";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
          <MainLayout>
            {children}
          </MainLayout>
          <Watermark />
      </body>
    </html>
  );
}