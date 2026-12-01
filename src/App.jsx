import { useEffect, useRef } from "react";
import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import About from "./components/About/About";
import Skills from "./components/Skills/Skills";
import Projects from "./components/Projects/Projects";
import Education from "./components/Education/Education";
import Certifications from "./components/Certifications/Certifications";
import Contact from "./components/Contact/Contact";
import Footer from "./components/Footer/Footer";

function VisitorTracker() {
  const sent = useRef(false);

  useEffect(() => {
    // React StrictMode replays effects in development. This ref prevents
    // duplicate notifications from that replay while still tracking
    // each actual page load, including refreshes and new tabs.
    if (sent.current) return;
    sent.current = true;

    const payload = {
      page: window.location.pathname + window.location.search,
      referrer: document.referrer || "Direct / Unknown",
    };

    fetch("/api/visitor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Analytics/notifications must never interrupt portfolio browsing.
    });
  }, []);

  return null;
}

function App() {
  return (
    <>
      <VisitorTracker />
      <Navbar />
      <Hero />
      <About />
      <Skills />
      <Projects />
      <Education />
      <Certifications />
      <Contact />
      <Footer />
    </>
  );
}

export default App;
