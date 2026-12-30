import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { RouterProvider, useRouter } from "./lib/router";
import { CatalogProvider } from "./lib/store";
import { About } from "./pages/About";
import { Catalog } from "./pages/Catalog";
import { Contact } from "./pages/Contact";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";
import { PropertyPage } from "./pages/PropertyPage";

function CurrentPage() {
  const { route } = useRouter();
  switch (route.page) {
    case "home": return <Home />;
    case "properties": return <Catalog key="all" />;
    case "daily-rentals": return <Catalog key="daily" stay="daily" />;
    case "monthly-rentals": return <Catalog key="monthly" stay="monthly" />;
    case "property": return <PropertyPage key={route.slug} slug={route.slug} />;
    case "about": return <About />;
    case "contact": return <Contact />;
    default: return <NotFound />;
  }
}

export function App() {
  return (
    <RouterProvider>
      <CatalogProvider>
        <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1}><CurrentPage /></main>
        <Footer />
        <FloatingWhatsApp />
      </CatalogProvider>
    </RouterProvider>
  );
}
