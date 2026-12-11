import Image from "next/image";

function Contact() {
  return (
    <section id="contact" className="flex flex-col md:flex-row border-b-16 border-b-black min-h-120 md:min-h-180 xl:min-h-250 overflow-hidden sect-container">
      <div className="bg-yellow-400 w-full md:w-1/2 py-20 px-20 text-black">
        <Image
          src="/logo.png"
          alt="Logo"
          width={256}
          height={256}
          className="mb-20"
        />

        {/* <h2 className="text-8xl font-black mb-40">
          Contact <br /> Information
        </h2> */}
        <h2
            className="font-black lg:pl-16 xl:pl-20 leading-none mb-6"
            style={{ fontSize: "clamp(2.5rem, 6vw, 100px)" }}
          >
            Contact Information
          </h2>

        <div className="flex flex-col lg:flex-row font-bold md:text-2xl gap-10">
          <div className="w-full lg:w-1/2">
            <p className="mb-4">Location:</p>
            <p>Hall 4,Oyekola plaza, <br /> Jakande gate, Isolo</p>
          </div>
          <div className="w-full lg:w-1/2">
            <p className="mb-4">Phone:</p>
            <p>+234 903 684 9518</p>
          </div>
        </div>
      </div>

      <div className="bg-white w-full md:w-1/2 min-h-140 md:min-h-full relative">
        <div className="absolute top-40 w-full aspect-square">
          <Image
            src="/images/man-with-key.png"
            alt="Logo"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover object-center transform scale-155"
          />
        </div>
      </div>
    </section>
  );
}

export default Contact;
