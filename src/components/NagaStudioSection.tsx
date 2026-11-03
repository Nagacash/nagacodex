import sessionShot from '../assets/images/naga-studio/session.jpg';
import consoleShot from '../assets/images/naga-studio/console.jpg';
import sound from '../lib/sound';

const DOWNLOAD_URL = 'https://github.com/Nagacash/NAGA-STUDIO-Daw';

export default function NagaStudioSection() {
  return (
    <section
      id="studio"
      data-section="none"
      className="relative w-full h-full min-h-0 overflow-y-auto bg-[#070605] text-[#E8EDF5] px-4 sm:px-6 md:px-12 py-8 sm:py-10"
    >
      <div className="mx-auto flex h-full max-w-6xl flex-col justify-center gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] tracking-[0.32em] uppercase text-culture">
              New · Naga Studio
            </p>
            <h2 className="mt-2 font-display font-extrabold text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[0.95]">
              A desk you can mix on.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#C5CEDC] leading-relaxed max-w-lg">
              Naga Studio is a DAW. Record, write MIDI, arrange, mix, bounce.
              The mixer is the console. Mac, Apple silicon.
            </p>
          </div>
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sound.playClick()}
            className="inline-flex shrink-0 items-center justify-center min-h-12 px-6 rounded-lg bg-culture text-[#120f07] font-display font-extrabold text-[12px] tracking-[0.18em] uppercase hover:bg-[#e6c56a] transition-colors"
          >
            Download
          </a>
        </div>

        <figure className="overflow-hidden rounded-xl border border-culture/40 shadow-[0_0_48px_-18px_rgba(212,168,67,0.7)]">
          <img
            src={sessionShot}
            alt="Naga Studio session: cobra mark beside the mixer"
            className="block w-full h-auto"
            width={1024}
            height={432}
          />
        </figure>

        <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-4 items-center">
          <img
            src={consoleShot}
            alt="Naga Studio console: five channel strips under the mark"
            className="w-full max-w-[180px] mx-auto rounded-lg border border-white/10"
            width={771}
            height={1024}
          />
          <p className="font-mono text-[11px] sm:text-[12px] leading-relaxed text-[#8B9BB4]">
            Community preview. The installer lives on GitHub.
            Bring your own VST3, VST2, or CLAP. Apple silicon only.
          </p>
        </div>
      </div>
    </section>
  );
}
