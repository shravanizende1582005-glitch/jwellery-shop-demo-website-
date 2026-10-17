
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Collections from "./pages/Collections";
import Contact from "./pages/Contact";
import Feedback from "./pages/Feedback";
import BuyNow from "./pages/BuyNow";
import Enquire from "./pages/Enquire";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/buy-now" element={<BuyNow />} />
          <Route path="/enquire" element={<Enquire />} />
        </Routes>
      </main>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
