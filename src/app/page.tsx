import { SceneContainer } from "@/components/canvas/SceneContainer";
import { AboutMeView } from "@/components/hud/AboutMeView";
import { CustomCursor } from "@/components/hud/CustomCursor";
import { DimensionalTransition } from "@/components/hud/DimensionalTransition";
import { GalleryHud } from "@/components/hud/GalleryHud";
import { ProjectDetailModal } from "@/components/hud/ProjectDetailModal";
import { WelcomeOverlay } from "@/components/hud/WelcomeOverlay";

export default function HomePage() {
  return (
    <main className="relative h-dvh w-full bg-bg-alabaster text-ink-obsidian overflow-hidden">
      <SceneContainer />
      <WelcomeOverlay />
      <GalleryHud />
      <AboutMeView />
      <ProjectDetailModal />
      <DimensionalTransition />
      <CustomCursor />
    </main>
  );
}
