
export default function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-28 pt-20 md:px-16 md:pb-36 md:pt-28">

      {/* Top Label */}
      <div className="mb-16 flex items-center gap-3">
        <span className="h-2 w-2 rounded-full bg-black" />
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
          Independent Creative Professional
        </p>
      </div>

      {/* Main Heading */}
      <div className="relative">
        <h1 className="text-[18vw] font-semibold leading-[0.78] tracking-[-0.09em] md:text-[15vw]">
          MOLA
        </h1>

        <div className="flex items-end justify-between">
          <h1 className="text-[18vw] font-semibold leading-[0.85] tracking-[-0.09em] md:text-[15vw]">
            ERORO<span className="text-neutral-400">.</span>
          </h1>

          {/* Monogram */}
          <div className="mb-3 hidden h-28 w-28 items-center justify-center rounded-full border border-neutral-300 md:flex">
            <span className="text-4xl font-light tracking-[-0.1em]">
              M<span className="text-neutral-400">E</span>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Information */}
      <div className="mt-16 flex flex-col justify-between gap-10 border-t border-neutral-300 pt-8 md:flex-row md:items-end">

        <div>
          <p className="mb-4 text-xs uppercase tracking-[0.25em] text-neutral-400">
            A multidisciplinary creative
          </p>

          <p className="max-w-xl text-lg leading-relaxed text-neutral-600 md:text-2xl">
            Building digital experiences, crafting visual identities
            and creating sounds that connect ideas with people.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm text-neutral-500">
          <span>01 / Development</span>
          <span>02 / Design</span>
          <span>03 / Production</span>
          <span>04 / Creativity</span>
        </div>
      </div>

      {/* Scroll Indicator */}
      <a
        href="#about"
        className="mt-16 inline-flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-neutral-400 transition-colors hover:text-black"
      >
        Explore my world
        <span className="text-lg">↓</span>
      </a>
    </section>
  );
}
