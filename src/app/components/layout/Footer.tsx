import Link from "next/link";
import Image from "next/image";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function Footer() {
  return (
    <footer className="bg-[#201f31] mt-16">
      <div className="max-w-[1800px] mx-auto px-4 py-10">
        {/* Top: Logo + Social Icons */}
        <div className="flex items-center gap-0 mb-8 pb-8 border-b border-white/[0.08]">
          <Link href="/" className="flex items-center gap-2 mr-8 shrink-0">
            <Image
              src="/logo.png"
              alt="AnimeMira Logo"
              width={36}
              height={36}
              className="rounded"
            />
            <span className="text-white font-semibold text-lg hidden sm:block">
              AnimeMira
            </span>
          </Link>
          <div className="flex items-center gap-3 pl-8 border-l border-white/[0.12]">
            <a
              href="https://discord.gg/xr5bqRNydm"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-[#ffbade] flex items-center justify-center text-white/60 hover:text-[#111] transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
              </svg>
            </a>
          </div>
        </div>

        {/* A-Z List */}
        <div className="mb-8">
          <div className="flex items-baseline gap-3 mb-4 flex-wrap">
            <span className="text-[#ffbade] font-semibold text-sm uppercase tracking-wide">
              A-Z List
            </span>
            <span className="text-white/40 text-sm">
              Searching anime order by alphabet name A to Z.
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Link
              href="/az-list"
              className="px-3 py-1.5 text-xs font-medium bg-white/[0.06] text-white/70 hover:bg-[#ffbade] hover:text-[#111] rounded transition-colors"
            >
              All
            </Link>
            <Link
              href="/az-list/0-9"
              className="px-3 py-1.5 text-xs font-medium bg-white/[0.06] text-white/70 hover:bg-[#ffbade] hover:text-[#111] rounded transition-colors"
            >
              0-9
            </Link>
            {ALPHABET.map((letter) => (
              <Link
                key={letter}
                href={`/az-list/${letter}`}
                className="px-3 py-1.5 text-xs font-medium bg-white/[0.06] text-white/70 hover:bg-[#ffbade] hover:text-[#111] rounded transition-colors"
              >
                {letter}
              </Link>
            ))}
          </div>
        </div>

        {/* Footer Links */}
        <div className="flex flex-wrap gap-6 mb-6 text-sm">
          <Link
            href="/terms"
            className="text-white/50 hover:text-[#ffbade] transition-colors"
          >
            Terms of Service
          </Link>
          <Link
            href="/dmca"
            className="text-white/50 hover:text-[#ffbade] transition-colors"
          >
            DMCA
          </Link>
          <a
            href="https://discord.gg/xr5bqRNydm"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/50 hover:text-[#ffbade] transition-colors"
          >
            Join Discord
          </a>
        </div>

        {/* Disclaimer + Copyright */}
        <p className="text-white/30 text-xs leading-relaxed mb-2">
          AnimeMira does not store any files on our server, we only link to the
          media which is hosted on 3rd party services.
        </p>
        <p className="text-white/30 text-xs">
          &copy; {new Date().getFullYear()} AnimeMira. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
