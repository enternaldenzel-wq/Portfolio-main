import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ProjectItem } from "@/data/projects";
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

const Index = () => {
  const [activePage, setActivePage] = useState<ActivePage>("work");
  const [viewMode, setViewMode] = useState<WorkViewMode>("slider");
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [openProject, setOpenProject] = useState<ProjectItem | null>(null);
  const [cursorVisible, setCursorVisible] = useState(false);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b0b0b] text-[#ed1d30]">
      {/* Persistent Difference-Blend Chrome (Corners, Pill Menu, Switcher, Clock, Cursor) */}
      <SiteChrome
        activePage={activePage}
        viewMode={viewMode}
        hasOpenCase={Boolean(openProject)}
        cursorVisible={cursorVisible && !openProject && activePage === "work"}
        onNavigate={(page) => {
          setCursorVisible(false);
          setActivePage(page);
        }}
        onSwitchView={(mode) => {
          setCursorVisible(false);
          setViewMode(mode);
        }}
        onCloseCase={() => setOpenProject(null)}
      />

      {/* Primary Stage */}
      <AnimatePresence mode="wait">
        {activePage === "work" && !openProject && viewMode === "slider" && (
          <WorkSlider
            key="work-slider"
            activeIndex={activeSlideIndex}
            onChangeIndex={setActiveSlideIndex}
            onOpenProject={(project) => setOpenProject(project)}
            onHoverCard={setCursorVisible}
          />
        )}

        {activePage === "work" && !openProject && viewMode === "gallery" && (
          <WorkGallery
            key="work-gallery"
            onOpenProject={(project) => setOpenProject(project)}
            onHoverCard={setCursorVisible}
          />
        )}

        {activePage === "profile" && <ProfileView key="profile" />}
        {activePage === "connect" && <ConnectView key="connect" />}
      </AnimatePresence>

      {/* Case Study Detail Overlay */}
      <WorkDetail
        project={openProject}
        onSelectProject={(project) => setOpenProject(project)}
        onClose={() => setOpenProject(null)}
      />
    </div>
  );
};

export default Index;
