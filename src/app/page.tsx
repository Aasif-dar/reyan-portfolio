import { Film } from "@/components/shared/Film";
import { Hero } from "@/components/sections/Hero";
import { Featured } from "@/components/sections/Featured";
import { Reels } from "@/components/sections/Reels";
import { Commercial } from "@/components/sections/Commercial";
import { GraphicDesign } from "@/components/sections/GraphicDesign";
import { Models } from "@/components/sections/Models";
import { Services } from "@/components/sections/Services";
import { Experience } from "@/components/sections/Experience";
import { Cta } from "@/components/sections/Cta";
import { arrangeCommercials, arrangeReels, getContent } from "@/lib/content";

/**
 * The reel's scroll film (reference/SPEC.md) runs from the hero to the
 * commercial scene; later scenes paint on top. Below it the page scrolls
 * freely: graphic design and 3D work (shown once uploaded at /admin),
 * services, experience, then the closing call to action.
 */
export default async function HomePage() {
  const { reels, commercials, clients, posters, models } = await getContent();
  const { featured, scene } = arrangeReels(reels);

  return (
    <>
      <Film>
        <Hero />
        <Featured videos={featured} />
        <Reels scene={scene} more={reels.filter((reel) => !scene.includes(reel))} />
        <Commercial commercials={arrangeCommercials(commercials)} />
      </Film>
      <GraphicDesign posters={posters} />
      <Models models={models} />
      <Services />
      <Experience clients={clients} />
      <Cta />
    </>
  );
}
