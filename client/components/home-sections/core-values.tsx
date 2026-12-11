import Image from "next/image";

const VALUES = [
  { label: "Integrity", icon: "-" },
  { label: "Efficiency", icon: "-" },
  { label: "Accountability", icon: "-" },
  { label: "Innovation", icon: "-" },
  { label: "Care for Clients", icon: "-" },
];

export default function CoreValues() {
  return (
    <section id="values" className="flex flex-col-reverse md:flex-row md:gap-4 min-h-200 border-b-16 border-b-black sect-container">
      <div className="hidden md:block bg-yellow-400 min-h-200 w-full md:w-1/3 relative">
        <div className="absolute top-[50%] transform translate-y-[-50%] right-0 md:-right-4 lg:-right-10 xl:-right-20 2xl:-right-40 w-1/2 md:w-full aspect-square">
          <Image
            src="/images/values.png"
            alt=""
            fill
            sizes="33vw"
            className="object-cover object-center"
          />
        </div>
      </div>

      <div className="flex md:hidden justify-center items-center p-10 bg-yellow-400">
        <Image
            src="/images/values.png"
            alt=""
            width={400}              
            height={400}
            // fill
            // className="object-cover object-center"
          />
      </div>

      <div className="bg-white w-full md:w-2/3">
        <div className="flex justify-end p-10 pr-20">
          <Image src="/logo.png" alt="Logo" width={256} height={256} />
        </div>

        <h2 className="text-3xl xl:text-4xl 2xl:text-5xl font-black text-black mb-8 text-center">
          Our Core Values
        </h2>
        <hr className="border-3 border-black" />

        <div className="flex justify-center items-center py-20">
          <div className="lg:-ml-80">
            {VALUES.map((value) => (
              <div key={value.label} className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 flex items-center justify-center text-black">
                  {value.icon}
                </div>
                <span className="md:text-2xl text-black">{value.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
