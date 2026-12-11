import Image from "next/image"

export default function Mission() {
  return (
    <section id="mission" className="bg-white text-black border-b-16 border-b-black min-h-screen flex flex-col md:flex-row sect-container">

      {/* Left: Text */}
      <div className="w-full md:w-5/12 flex flex-col justify-between px-8 md:px-14 lg:px-20 py-16 pt-60 border-r border-gray-200 relative">
        
        <div className="border-b-3 border-b-black p-10 pl-20 mb-20 absolute top-0 left-0 w-full">
          <Image src="/logo.png" alt="Logo" width={256} height={256} />
        </div>

        <div>
          {/* <div className="w-full h-px bg-black mb-10" /> */}
          <h2
            className="font-black mb-8 leading-tight"
            style={{ fontSize: "clamp(2.5rem, 7vw, 96px)" }}
          >
            Our Mission
          </h2>
          <p className="text-gray-700 text-lg leading-relaxed max-w-2xl">
            To simplify property ownership through transparency, technology, and exceptional
            service delivery by leveraging innovative systems, clear communication, and
            professional expertise to make property management efficient, reliable, and
            stress-free.
          </p>
        </div>

        
      </div>

      {/* Right: Image */}
      <div className="w-full md:w-7/12 px-8 md:px-0">
        <div className="relative min-h-80 md:min-h-screen">
          <Image
            src="/images/mission.png"
            alt="PropEase team on site"
            fill
            sizes="(min-width: 768px) 58vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>

    </section>
  )
}