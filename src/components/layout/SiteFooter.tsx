import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-roadix-navy-deep text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <Image
            src="/images/roadix-mark.png"
            alt="ROADIX"
            width={512}
            height={512}
            className="h-8 w-8 object-contain"
          />
          <div>
            <p className="font-display text-sm font-semibold tracking-tight text-white">
              ROADIX Web
            </p>
            <p className="text-xs text-blue-200/80">
              Help when the road doesn&apos;t. Verified roadside dispatch for Bangladesh.
            </p>
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-5 font-mono text-xs font-medium text-blue-100 uppercase"
        >
          <Link href="/#services" className="transition hover:text-white">
            Services
          </Link>
          <Link href="/login" className="transition hover:text-white">
            Sign In
          </Link>
          <Link href="/register" className="transition hover:text-white">
            Join ROADIX
          </Link>
          <Link href="/sos" className="text-red-300 transition hover:text-red-200">
            Request Emergency SOS
          </Link>
        </nav>
      </div>
    </footer>
  );
}
