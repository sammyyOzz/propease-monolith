import Image from "next/image"

function Hero() {
  return (
    <section id="home" className="h-screen flex bg-yellow-400 sect-container">

      {/* Text — hidden on mobile, visible md+ */}
      <div className="hidden md:flex flex-col justify-end w-4/7 p-10 lg:p-20 xl:p-32 2xl:p-40 2xl:py-60 text-black shrink-0">
        <h1 className="text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl font-medium leading-snug">
          <strong>Prop</strong>Ease <strong>Property Management</strong>
        </h1>
        <h2
          className="uppercase font-black leading-none mt-2"
          style={{ fontSize: "clamp(2.5rem, 7vw, 120px)" }}
        >
          company <br /> profile
        </h2>
      </div>

      {/* Image */}
      <div className="relative w-full md:w-3/7 shrink-0">
        <Image
          src="/images/home.png"
          alt="Home"
          fill
          sizes="(min-width: 768px) 43vw, 100vw"
          className="object-cover object-center"
          data-nav-edge="0.327" // the building starts ~32.7% across the picture; the navbar uses this to pick text colours
          priority
        />

        {/* Mobile overlay card */}
        <div className="absolute z-10 bottom-16 left-1/2 -translate-x-1/2 w-11/12 p-5 rounded-xl md:hidden bg-black">
          <h1 className="text-base mb-3 text-white">
            <strong>Prop</strong>Ease <strong>Property Management</strong>
          </h1>
          <h2 className="uppercase text-2xl font-black text-white">company profile</h2>
        </div>
      </div>

    </section>
  )
}

export default Hero