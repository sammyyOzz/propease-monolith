import About from "@/components/home-sections/about";
import ChooseUs from "@/components/home-sections/choose-us";
import Contact from "@/components/home-sections/contact";
import CoreValues from "@/components/home-sections/core-values";
import Hero from "@/components/home-sections/hero";
import Mission from "@/components/home-sections/mission";
import Navbar from "@/components/navbar";
import Services from "@/components/home-sections/services";
import ThankYou from "@/components/home-sections/thank-you";
import Vision from "@/components/home-sections/vision";
import Reveal from "@/components/home-sections/reveal";

export default function Home() {
  return (
    <>
      <Navbar />
      <Reveal>
        <Hero />
      </Reveal>
      <Reveal>
        <About />
      </Reveal>
      <Reveal>
        <Vision />
      </Reveal>
      <Reveal>
        <Mission />
      </Reveal>
      <Reveal>
        <CoreValues />
      </Reveal>
      <Reveal>
        <Services />
      </Reveal>
      <Reveal>
        <ChooseUs />
      </Reveal>
      <Reveal>
        <Contact />
      </Reveal>
      <Reveal>
        <ThankYou />
      </Reveal>
    </>
  );
}
