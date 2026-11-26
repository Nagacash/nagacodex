import sound from '../lib/sound';

const RADIO_URL = 'https://nagaradio.com/';

export default function NagaRadioSection() {
  return (
    <section
      id="radio"
      data-section="none"
      className="relative w-full h-full min-h-0 overflow-y-auto bg-[#FAF5E8] text-[#121316] px-4 sm:px-6 md:px-12 py-8 sm:py-10"
    >
      <div className="mx-auto flex h-full max-w-6xl flex-col justify-center gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] tracking-[0.32em] uppercase text-[#8a6d1f]">
              Listen · Naga Radio Hub
            </p>
            <h2 className="mt-2 font-display font-extrabold text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[0.95]">
              Hand-picked DJ mixes.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#3d4350] leading-relaxed max-w-lg">
              Roots reggae, dub, amapiano, shatta, salsa, cumbia, soulful house
              and hip-hop. Streamed from Mixcloud and SoundCloud. Press play and
              tune in.
            </p>
          </div>
          <a
            href={RADIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sound.playClick()}
            className="inline-flex shrink-0 items-center justify-center min-h-12 px-6 rounded-lg bg-[#121316] text-[#FAF5E8] font-display font-extrabold text-[12px] tracking-[0.18em] uppercase hover:bg-[#2a2d34] transition-colors"
          >
            Open Naga Radio
          </a>
        </div>

        <p className="font-mono text-[11px] sm:text-[12px] leading-relaxed text-[#6b7280]">
          nagaradio.com · Curated rotation. DJs can submit mixes for curator approval.
        </p>
      </div>
    </section>
  );
}
