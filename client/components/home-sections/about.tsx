import Image from 'next/image'

function About() {
  return (
    <div id="about" className="sect-container overflow-hidden">

      {/* Header bar */}
      <div className="border-b-3 border-b-yellow-400 p-6 sm:p-8 md:p-10 md:pl-20">
        <Image src="/logo.png" alt="Logo" width={180} height={180} className="w-32 sm:w-40 md:w-56 h-auto" />
      </div>

      {/* Main content */}
      <section className="flex flex-col-reverse md:flex-row p-6 sm:p-10 gap-10 md:gap-0 mb-10 md:mb-20">

        {/* Left: stacked images — constrained so bleed never reaches text */}
        <div className="w-full md:w-1/2 relative min-h-72 sm:min-h-96 md:min-h-175 md:mr-16 lg:mr-24">
          {/* Grey backdrop block */}
          <div className="absolute top-0 left-0 w-4/5 h-full bg-gray-400" />

          {/* Overlapping man — bleeds right but stays within the gap */}
          <div className="absolute top-0 right-0 w-4/5 h-full">
            <Image
              src="/images/man-with-key.png"
              alt="About Us"
              fill
              sizes="(min-width: 768px) 40vw, 80vw"
              className="object-cover object-top"
            />
          </div>
        </div>

        {/* Right: text */}
        <div className="w-full md:w-1/2 flex flex-col justify-center md:pl-6 md:pr-10 lg:pr-20 xl:pr-32 relative z-10">
          <p className="text-5xl sm:text-6xl md:text-7xl lg:text-[80px] font-black text-yellow-400 leading-none">
            "
          </p>
          <h2
            className="font-black pl-4 sm:pl-10 md:pl-12 lg:pl-16 xl:pl-20 leading-none mb-6"
            style={{ fontSize: "clamp(2.5rem, 6vw, 100px)" }}
          >
            About Us
          </h2>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl pl-4 sm:pl-10 md:pl-12 lg:pl-16 xl:pl-20 leading-relaxed">
            PropEase is a modern, tech-enabled property management firm
            dedicated to making property ownership effortless and profitable. We
            combine professional management practices with smart tools to help
            landlords, investors, and developers reduce stress, maximize returns,
            and keep their properties running smoothly.
          </p>
        </div>

      </section>
    </div>
  )
}

export default About