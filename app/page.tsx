import { Explore, FinalCta, Footer, Hero, ProductPreview } from "@/components/landing";

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Explore />
        <ProductPreview />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
