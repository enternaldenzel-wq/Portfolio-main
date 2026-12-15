import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { PROJECTS, ProjectItem } from "@/data/projects";
import {
  ActivePage,
  SiteChrome,
  WorkViewMode,
} from "@/components/SiteChrome";
import { WorkSlider } from "@/components/WorkSlider";
import { WorkGallery } from "@/components/WorkGallery";
import { WorkDetail } from "@/components/WorkDetail";
import { ProfileView } from "@/components/ProfileView";
import { ConnectView } from "@/components/ConnectView";

const BASE_TITLE = "Denzel Nwankwo — Digital Designer & Engineer";

const Index = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { slug } = useParams<{ slug?: string }>();

  const [viewMode, setViewMode] = useState<WorkViewMode>("slider");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [cursorVisible, setCursorVisible] = useState(false);

  const activePage: ActivePage = useMemo(() => {
    if (location.pathname === "/profile") return "profile";
    if (location.pathname === "/connect") return "connect";
    return "work";
  }, [location.pathname]);

  const openProject: ProjectItem | null = useMemo(() => {
    if (!slug) return null;
    return PROJECTS.find((p) => p.id === slug) ?? null;
  }, [slug]);

  // If someone visits an unknown /work/<bad-slug>, redirect cleanly to /
  useEffect(() => {
    if (slug && !openProject) {
      navigate("/", { replace: true });
    }
  }, [slug, openProject, navigate]);

  // Keep slider synced to the currently opened project
  useEffect(() => {
    if (openProject) {
      const idx = PROJECTS.findIndex((p) => p.id === openProject.id);
      if (idx >= 0) setActiveSlideIndex(idx);
    }
  }, [openProject]);

  // Update browser tab title per page / project
  useEffect(() => {
    if (openProject) {
      document.title = `${openProject.title} — Denzel Nwankwo`;
    } else if (activePage === "profile") {
      document.title = "Profile — Denzel Nwankwo";
    } else if (activePage === "connect") {
      document.title = "Connect — Denzel Nwankwo";
    } else {
      document.title = BASE_TITLE;
    }
  }, [openProject, activePage]);

  const handleOpenProject = (project: ProjectItem) => {
    setCursorVisible(false);
    navigate(`/work/${project.id}`);
  };

  const handleCloseProject = () => {
    setCursorVisible(false);
    navigate("/");
  };

  const handleNavigate = (page: ActivePage) => {
    setCursorVisible(false);
    if (page === "profile") navigate("/profile");
    else if (page === "connect") navigate("/connect");
    else navigate("/");
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b0b0b] text-[#ed1d30]">
      {/* Persistent Difference-Blend Chrome (Corners, Pill Menu, Switcher, Clock, Cursor) */}
      <SiteChrome
        activePage={activePage}
        viewMode={viewMode}
        hasOpenCase={Boolean(openProject)}
        cursorVisible={cursorVisible && !openProject && activePage === "work"}
        onNavigate={handleNavigate}
        onSwitchView={(mode) => {
          setCursorVisible(false);
          setViewMode(mode);
        }}
        onCloseCase={handleCloseProject}
      />

      {/* Primary Stage */}
      <AnimatePresence mode="wait">
        {activePage === "work" && !openProject && viewMode === "slider" && (
          <WorkSlider
            key="work-slider"
            activeIndex={activeSlideIndex}
            onChangeIndex={setActiveSlideIndex}
            onOpenProject={handleOpenProject}
            onHoverCard={setCursorVisible}
          />
        )}

        {activePage === "work" && !openProject && viewMode === "gallery" && (
          <WorkGallery
            key="work-gallery"
            onOpenProject={handleOpenProject}
            onHoverCard={setCursorVisible}
          />
        )}

        {activePage === "profile" && <ProfileView key="profile" />}
        {activePage === "connect" && <ConnectView key="connect" />}
      </AnimatePresence>

      {/* Case Study Detail Overlay */}
      <WorkDetail
        project={openProject}
        onSelectProject={handleOpenProject}
        onClose={handleCloseProject}
      />
    </div>
  );
};

export default Index;
