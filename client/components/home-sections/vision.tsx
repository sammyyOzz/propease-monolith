import Image from "next/image"

export default function Vision() {
  return (
    <section id="vision" className="bg-black border-b-16 border-b-black text-white sect-container flex flex-col md:flex-row min-h-screen">

      {/* Left: text */}
      <div className="w-full md:w-3/5 flex flex-col">

        {/* Header bar — stays within left column only */}
        <div className="border-b-3 border-b-yellow-400 p-6 sm:p-8 md:p-10 md:pl-20 shrink-0">
          <Image src="/logo.png" alt="Logo" width={180} height={180} className="w-32 sm:w-40 md:w-56 h-auto" />
        </div>

        {/* Text content */}
        <div className="flex flex-col justify-center flex-1 px-6 sm:px-10 md:px-16 lg:px-24 py-14 md:py-20">
          <h2
            className="font-black text-white mb-8 leading-tight"
            style={{ fontSize: "clamp(2.5rem, 7vw, 96px)" }}
          >
            Our Vision
          </h2>
          <p className="text-gray-300 text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl">
            To become Africa&apos;s most trusted and effective property management partner,
            empowering property owners with reliable management solutions, enhancing tenant
            experiences, and contributing to the growth and development of thriving communities
            across Africa.
          </p>
        </div>

      </div>

      {/* Right: yellow + image */}
      <div className="w-full md:w-2/5 bg-yellow-400 min-h-72 md:min-h-0 relative overflow-hidden">
        <Image
          src="/images/vision.png"
          alt="Modern property"
          fill
          sizes="(min-width: 768px) 40vw, 100vw"
          className="object-cover"
        />
      </div>

    </section>
  )
}