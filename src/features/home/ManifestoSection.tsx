const invariants = [
  {
    code: "00 BDT",
    label: "Surprise Workshop Charges",
    detail: "Servicing stays locked on the server until you approve the active quote.",
  },
  {
    code: "06",
    label: "Roadside Disciplines",
    detail: "Electrical, puncture, engine overheating, fuel, towing, and mechanical faults.",
  },
  {
    code: "100%",
    label: "Operations-Vetted Partners",
    detail: "Every mechanic profile is audited by an administrator before going online.",
  },
];

export function ManifestoSection() {
  return (
    <section
      id="mission"
      className="border-b border-border bg-white px-5 py-20 sm:px-10 lg:px-14 lg:py-28"
    >
      {/* Viewfinder L-Bracket Editorial Container */}
      <div className="relative border border-border/70 bg-white p-6 sm:p-10 lg:p-14">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -left-px h-5 w-5 border-t-2 border-l-2 border-roadix-red"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -right-px h-5 w-5 border-t-2 border-r-2 border-roadix-navy"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px -left-px h-5 w-5 border-b-2 border-l-2 border-roadix-navy"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-px -bottom-px h-5 w-5 border-r-2 border-b-2 border-roadix-red"
        />

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.12em] text-roadix-navy uppercase">
              <span className="h-2 w-2 bg-roadix-red" aria-hidden="true" />
              <span>[ 02 {"//"} WHAT WE DO ]</span>
            </div>
            <p className="mt-4 text-[15px] leading-[1.68] tracking-[-0.005em] text-muted-foreground">
              Built for urban bottlenecks, late-night highway breakdowns, and
              accountable roadside pricing in Bangladesh.
            </p>
          </div>

          <div className="lg:col-span-8">
            <h2 className="font-display text-2xl leading-[1.16] font-medium tracking-[-0.025em] text-roadix-navy-deep sm:text-[2.2rem] lg:text-[2.55rem]">
              We replace roadside guesswork with verified dispatch, exact map
              pinning, and{" "}
              <span className="text-roadix-red">
                itemized price certainty
              </span>{" "}
              before a single wrench turns.
            </h2>
          </div>
        </div>

        {/* Hairline 3-column architectural invariant strip */}
        <div className="mt-12 grid divide-y divide-border border-t border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {invariants.map((item) => (
            <div key={item.label} className="py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
              <p className="font-display text-3xl font-semibold tracking-[-0.02em] text-roadix-navy">
                {item.code}
              </p>
              <p className="mt-1.5 font-mono text-[11px] font-medium tracking-[0.1em] text-roadix-red uppercase">
                {item.label}
              </p>
              <p className="mt-2.5 text-[15px] leading-[1.65] tracking-[-0.005em] text-muted-foreground">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
