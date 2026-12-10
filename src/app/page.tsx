import { Film } from "@/components/shared/Film";
import { Hero } from "@/components/sections/Hero";
import { Designs } from "@/components/sections/Designs";
import { Reels } from "@/components/sections/Reels";
import { Commercial } from "@/components/sections/Commercial";
import { Cta } from "@/components/sections/Cta";

/** The reel, scene by scene (reference/SPEC.md). Later scenes paint on top. */
export default function HomePage() {
  return (
    <Film>
      <Hero />
      <Designs />
      <Reels />
      <Commercial />
      <Cta />
    </Film>
  );
}
