import Image from "next/image"

const LIST1 = [
  { label: "Tenant Sourcing & Screening" },
  { label: "Property Maintenance & Repairs" },
  { label: "Property Inspections" },
  { label: "Utility & Compliance Management" },
]

const LIST2 = [
  { label: "Rent Collection & Income Management" },
  { label: "Lease Administration" },
  { label: "Digital Reporting & Owner Dashboard" },
  { label: "Vendor Coordination" },
]

// List 1 (right-aligned): top & bottom items pull RIGHT (less mr), middle items pull LEFT (more mr)
// This makes top/bottom bow toward center image, forming the right side of a circle
const list1Arc = ["mr-2", "mr-16", "mr-16", "mr-2"]

// List 2 (left-aligned): top & bottom items pull LEFT (less ml), middle items pull RIGHT (more ml)  
// This makes top/bottom bow toward center image, forming the left side of a circle
const list2Arc = ["ml-2", "ml-16", "ml-16", "ml-2"]

function Services() {
  return (
    <section id="services" className="sect-container bg-white">

      {/* Header banner */}
      <div className="flex justify-center items-center min-h-48 md:min-h-72 lg:min-h-80 bg-black">
        <h2
          className="uppercase font-black text-white text-center"
          style={{ fontSize: "clamp(2rem, 8vw, 96px)" }}
        >
          Our Services
        </h2>
      </div>

      {/* Mobile: stacked lists then image */}
      <div className="flex flex-col md:hidden px-8 py-10 gap-6">
        <ul className="space-y-4">
          {[...LIST1, ...LIST2].map(({ label }) => (
            <li key={label} className="flex items-start gap-3 text-base font-bold text-black">
              <span className="shrink-0 font-black text-black text-lg leading-none">—</span>
              {label}
            </li>
          ))}
        </ul>
        <div className="relative w-full h-72">
          <Image
            src="/images/services.png"
            alt="PropEase service agent"
            fill
            sizes="100vw"
            className="object-contain object-bottom"
          />
        </div>
      </div>

      {/* Desktop: 3-column arc layout */}
      <div className="hidden md:flex flex-row items-stretch min-h-120 lg:min-h-140">

        {/* List 1 — right-aligned, arc bows right on top & bottom */}
        <div className="w-[32%] flex flex-col justify-center gap-6 py-12">
          {LIST1.map(({ label }, i) => (
            <div
              key={label}
              className={`flex items-start gap-2 justify-end text-right ${list1Arc[i]}`}
            >
              <span className="text-base lg:text-lg font-bold text-black">{label}</span>
              <span className="shrink-0 font-black text-black text-lg leading-tight mt-0.5">—</span>
            </div>
          ))}
        </div>

        {/* Center image */}
        <div className="w-[36%] relative self-end" style={{ minHeight: "400px" }}>
          <Image
            src="/images/services.png"
            alt="PropEase service agent"
            fill
            sizes="36vw"
            className="object-contain object-bottom"
          />
        </div>

        {/* List 2 — left-aligned, arc bows left on top & bottom */}
        <div className="w-[32%] flex flex-col justify-center gap-6 py-12">
          {LIST2.map(({ label }, i) => (
            <div
              key={label}
              className={`flex items-start gap-2 ${list2Arc[i]}`}
            >
              <span className="shrink-0 font-black text-black text-lg leading-tight mt-0.5">—</span>
              <span className="text-base lg:text-lg font-bold text-black">{label}</span>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default Services