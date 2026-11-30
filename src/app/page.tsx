import { SceneContainer } from "@/components/canvas/SceneContainer";
import { CustomCursor } from "@/components/hud/CustomCursor";
import { GalleryHud } from "@/components/hud/GalleryHud";
import { ProjectDetailModal } from "@/components/hud/ProjectDetailModal";
import { WelcomeOverlay } from "@/components/hud/WelcomeOverlay";

export default function HomePage() {
  return (
    <main className="relative min-h-screen w-full bg-bg-alabaster text-ink-obsidian overflow-hidden">
      <CustomCursor />
      <SceneContainer />
      <WelcomeOverlay />
      <GalleryHud />
      <ProjectDetailModal />
    </main>
  );
}
