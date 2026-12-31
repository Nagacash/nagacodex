/** A slow scrolling band that names the section coming next, so the page reads in chapters. */
export default function Ticker({ label }: { label: string }) {
  // Two identical halves: the track slides by one half and loops without a seam.
  const half = Array.from({ length: 6 }, (_, i) => (
    <span key={i} className="flex items-center gap-10 pr-10">
      {label}
      <span className="h-2 w-2 rounded-full bg-cyber" />
    </span>
  ));

  return (
    <div aria-hidden="true" className="w-full overflow-hidden border-y border-white/10 py-8">
      <div className="flex w-max animate-[ticker_40s_linear_infinite] whitespace-nowrap font-display text-3xl font-black uppercase text-white/25 motion-reduce:animate-none md:text-5xl">
        <div className="flex">{half}</div>
        <div className="flex">{half}</div>
      </div>
    </div>
  );
}
