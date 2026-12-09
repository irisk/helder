import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { SessieProvider } from "./login/Sessie";
import { Bevestig } from "./pages/Bevestig";
import { Dekkingskaart } from "./pages/Dekkingskaart";
import { Inloggen } from "./pages/Inloggen";
import { Lagen } from "./pages/Lagen";
import { Over } from "./pages/Over";
import { Privacy } from "./pages/Privacy";
import { Product } from "./pages/Product";
import { School } from "./pages/School";

// SPA routing keeps no scroll position of its own; reset on navigation.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <SessieProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Over />} />
        <Route path="/over" element={<Over />} />
        {/* Each demo school has its own address (9 Dec). The bare one is in mails and links, so it keeps working. */}
        <Route path="/dekkingskaart" element={<Navigate to="/dekkingskaart/voorbeeldcollege" replace />} />
        <Route path="/dekkingskaart/:schoolId" element={<Dekkingskaart />} />
        {/* old address, went out by email on 22 Sept, so it has to keep working */}
        <Route path="/dekkingsscan" element={<Navigate to="/dekkingskaart/voorbeeldcollege" replace />} />
        <Route path="/lagen" element={<Lagen />} />
        <Route path="/product" element={<Product />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/inloggen" element={<Inloggen />} />
        <Route path="/inloggen/bevestig" element={<Bevestig />} />
        <Route path="/school/:schoolId?" element={<School />} />
        <Route path="*" element={<Over />} />
      </Routes>
    </SessieProvider>
  );
}
