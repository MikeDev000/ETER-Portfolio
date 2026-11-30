import { SceneContainer } from "@/components/canvas/SceneContainer";
import { WelcomeOverlay } from "@/components/hud/WelcomeOverlay";

export default function HomePage() {
  return (
    <main className="relative min-h-screen w-full bg-bg-alabaster text-ink-obsidian overflow-hidden">
      <SceneContainer />
      <WelcomeOverlay />
    </main>
  );
}
