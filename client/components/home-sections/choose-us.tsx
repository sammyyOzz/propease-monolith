import Image from "next/image";

const LIST = [
  { label: "Fast response times", icon: "-" },
  { label: "Tech-powered monitoring and reporting", icon: "-" },
  { label: "Trusted, vetted contractors", icon: "-" },
  { label: "Transparent pricing", icon: "-" },
  { label: "24/7 property oversight", icon: "-" },
];

function ChooseUs() {
  return (
    <section id="why-choose-us" className="flex flex-col md:flex-row gap-4 border-b-16 border-b-black min-h-200 sect-container">
      <div className="bg-black w-full md:w-3/5 p-5 md:p-20">
        <Image src="/logo.png" alt="Logo" width={256} height={256} className="mb-10 md:mb-20" />

        <h2 className="text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl font-black text-white mb-4">
          Why Choose Us
        </h2>

        <div className="py-10">
          <div className="">
            {LIST.map((item) => (
              <div key={item.label} className="flex items-center gap-4 mb-4">
                <div className="w-12 h-6 flex items-center justify-center text-white">
                  {item.icon}
                </div>
                <span className="md:text-2xl text-white">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex md:hidden justify-center items-center p-10 bg-yellow-400">
        <Image
            src="/images/choose.png"
            alt=""
            width={400}              
            height={400}
          />
      </div>

      <div className="hidden md:block bg-yellow-400 w-full md:w-2/5 relative">
        <div className="absolute top-20 -left-15 w-full aspect-square">
          <Image
            src="/images/choose.png"
            alt="Logo"
            fill
            sizes="40vw"
            className="object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}

export default ChooseUs;
