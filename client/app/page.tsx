import About from "@/components/about";
import ChooseUs from "@/components/choose-us";
import Contact from "@/components/contact";
import CoreValues from "@/components/core-values";
import Hero from "@/components/hero";
import Mission from "@/components/mission";
import Navbar from "@/components/navbar";
import Services from "@/components/services";
import ThankYou from "@/components/thank-you";
import Vision from "@/components/vision";
import Reveal from "@/components/reveal";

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
