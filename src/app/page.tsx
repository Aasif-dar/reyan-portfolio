import { Film } from "@/components/shared/Film";
import { Hero } from "@/components/sections/Hero";
import { Featured } from "@/components/sections/Featured";
import { Reels } from "@/components/sections/Reels";
import { Commercial } from "@/components/sections/Commercial";
import { Services } from "@/components/sections/Services";
import { Experience } from "@/components/sections/Experience";
import { Cta } from "@/components/sections/Cta";

/**
 * The reel's scroll film (reference/SPEC.md) runs from the hero to the
 * commercial scene; later scenes paint on top. Below it the page scrolls
 * freely: services, experience, then the closing call to action.
 */
export default function HomePage() {
  return (
    <>
      <Film>
        <Hero />
        <Featured />
        <Reels />
        <Commercial />
      </Film>
      <Services />
      <Experience />
      <Cta />
    </>
  );
}
