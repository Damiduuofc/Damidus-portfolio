import "./App.css";
import { Routes, Route, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { LoadingProvider } from "./context/LoadingProvider";
import Cursor from "./components/Cursor";
import Navbar from "./components/Navbar";
import Snowfall from "./components/Snowfall";
import SocialIcons from "./components/SocialIcons";
import Landing from "./components/Landing";
import About from "./components/About";
import WhatIDo from "./components/WhatIDo";
import Work from "./components/Work";
import Publications from "./components/Publications";
import Hackathons from "./components/Hackathons";
import Volunteering from "./components/Volunteering";
import ContactPage from "./components/ContactPage";
import ProjectsPage from "./components/ProjectsPage";
//import Career from "./components/Career";
import Contact from "./components/Contact";
import NotFound from "./components/NotFound";
import { usePageMeta } from "./hooks/usePageMeta";
import { useScrollReveal } from "./hooks/useScrollReveal";

const HomePage = () => {
  usePageMeta(
    "Damidu Abeysinghe | Full-Stack Developer",
    "Explore web projects and UI/UX design by Damidu Abeysinghe, a full-stack developer in Sri Lanka who publishes AI research as DDT Abeysinghe.",
    "/"
  );
  useScrollReveal();

  return (
    <>
      <Landing />
      <About />
      <Volunteering />
      <WhatIDo />
      <Work />
      <Publications />
      <Hackathons />
      {/* <Career /> */}
    </>
  );
};

// Move focus (not just scroll) past the nav so the next Tab lands in the page
const skipToContent = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  document.getElementById("main-content")?.focus({ preventScroll: true });
};

const App = () => {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <LoadingProvider>
      <a className="skip-link" href="#main-content" onClick={skipToContent}>
        Skip to content
      </a>
      {/* Fixed UI lives outside #smooth-content: ScrollSmoother transforms that
          element, which would make position: fixed scroll with the page */}
      <Navbar />
      <Snowfall />
      {isHome && (
        <>
          <Cursor />
          <SocialIcons />
        </>
      )}
      <div id="smooth-wrapper">
        <main id="smooth-content" className="main-body">
          <div id="main-content" tabIndex={-1} />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          {["/", "/projects", "/contact"].includes(pathname) && <Contact key={pathname} />}
        </main>
      </div>
      <Analytics />
    </LoadingProvider>
  );
};

export default App;
