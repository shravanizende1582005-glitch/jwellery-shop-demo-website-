
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Collections from "./pages/Collections";
import GoldRates from "./pages/GoldRates";
import Contact from "./pages/Contact";
import Feedback from "./pages/Feedback";
import Enquire from "./pages/Enquire";
import Admin from "./pages/Admin";
import UserAuthProvider from "./components/UserAuth";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <UserAuthProvider>
        <AppContent />
      </UserAuthProvider>
    </BrowserRouter>
  );
}

function AppContent() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <>
      {!isAdmin && <Navbar />}

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/gold-rates" element={<GoldRates />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/enquire" element={<Enquire />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/*" element={<Admin />} />
        </Routes>
      </main>

      {!isAdmin && <Footer />}
    </>
  );
}

export default App;
