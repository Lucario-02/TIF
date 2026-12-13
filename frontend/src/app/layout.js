import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactModal from "@/components/ContactModal";
import AuthModal from "@/components/AuthModal";

export const metadata = {
  title: "Evolve | Tienda de Electrónicos",
  description:
    "E-commerce profesional de electrónicos: netbooks, celulares, consolas, periféricos y videojuegos físicos.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-zinc-950 font-sans text-zinc-100">
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <ContactModal />
          <AuthModal />
        </StoreProvider>
      </body>
    </html>
  );
}
