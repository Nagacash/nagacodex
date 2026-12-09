import { useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { findService, services } from '../content/services';
import { contactEmail } from '../lib/seo';
import { BookingCta } from '../components/BookingCta';
import sound from '../lib/sound';

export default function ServicePage() {
  const { slug } = useParams();
  const service = findService(slug);

  useEffect(() => {
    if (service) {
      document.title = `${service.title} — Naga Codex | Maurice Holda`;
      window.scrollTo(0, 0);
    }
  }, [service]);

  if (!service) return <Navigate to="/" replace />;

  const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(service.mailSubject)}`;

  return (
    <div className="relative min-h-dvh bg-bg-dark text-text-main selection:bg-cyber/20 selection:text-cyber">
      <header className="sticky top-0 z-fixed border-b border-white/10 bg-[#070D1A]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-4">
          <Link
            to="/"
            onClick={() => sound.playClick()}
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-neutral-400 hover:text-white transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
          <span className="font-display font-bold text-sm tracking-wide text-white">NAGA CODEX</span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-cyber min-h-[44px] flex items-center">
            {service.label}
          </span>
        </div>
      </header>

      <main className="relative z-10">
        <section className="pt-20 md:pt-28 pb-12 px-4 md:px-6">
          <div className="max-w-5xl mx-auto">
            <p className="text-culture font-mono text-[9px] tracking-[0.3em] uppercase mb-4">
              Services
            </p>
            <h1 className="font-display font-black text-4xl md:text-6xl text-white tracking-tight max-w-3xl leading-[1.05]">
              {service.title}
            </h1>
            <p className="mt-6 max-w-2xl font-sans text-base md:text-lg text-text-muted leading-relaxed">
              {service.summary}
            </p>
          </div>
        </section>

        <section className="pb-12 px-4 md:px-6">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
              <p className="font-mono text-[10px] uppercase tracking-widest text-cyber mb-3">
                Entry offer
              </p>
              <h2 className="font-display font-bold text-xl text-white">{service.entryTitle}</h2>
              <p className="mt-3 font-sans text-sm text-text-muted leading-relaxed">{service.entryText}</p>
              {service.entryPriceEur != null && (
                <p className="mt-4 font-mono text-sm text-white">From EUR {service.entryPriceEur}</p>
              )}
              <div className="mt-6">
                {service.bookingUrl ? (
                  <BookingCta fullWidth />
                ) : (
                  <a
                    href={mailto}
                    onClick={() => sound.playClick()}
                    className="inline-flex w-full items-center justify-center min-h-11 px-5 py-3 rounded-lg font-display font-extrabold text-[11px] tracking-widest uppercase bg-cyber text-[#050C17] hover:bg-[#00DD77] transition-colors"
                  >
                    Email to book a scoping call
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6">
              <p className="font-mono text-[10px] uppercase tracking-widest text-cyber mb-3">Who it is for</p>
              <p className="font-sans text-sm text-text-muted leading-relaxed">{service.whoFor}</p>
              <p className="mt-6 font-mono text-[10px] uppercase tracking-widest text-cyber mb-3">How it works</p>
              <ol className="space-y-2 font-sans text-sm text-text-muted leading-relaxed list-decimal list-inside">
                {service.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="pb-20 px-4 md:px-6">
          <div className="max-w-5xl mx-auto flex flex-wrap gap-4 font-mono text-[10px] uppercase tracking-widest">
            {services
              .filter((other) => other.slug !== service.slug)
              .map((other) => (
                <Link
                  key={other.slug}
                  to={`/services/${other.slug}`}
                  onClick={() => sound.playClick()}
                  className="text-neutral-400 hover:text-white transition-colors min-h-[44px] flex items-center"
                >
                  {other.label} →
                </Link>
              ))}
          </div>
        </section>
      </main>
    </div>
  );
}
