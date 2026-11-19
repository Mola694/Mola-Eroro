
import { createClient } from "@/lib/supabase/server";

export default async function Footer() {
  const supabase = await createClient();

  const { data: socialLinks } = await supabase
    .from("social_links")
    .select("platform, url")
    .order("created_at", { ascending: true });

  return (
    <footer className="bg-[#171717] px-6 pb-8 text-white md:px-16">
      <div className="flex flex-col justify-between gap-10 border-t border-neutral-700 py-12 md:flex-row md:items-end">
        <div>
          <a href="#" className="text-4xl font-black tracking-[-0.08em]">
            ME<span className="text-neutral-500">.</span>
          </a>
          <p className="mt-3 text-sm text-neutral-500">
            Software. Design. Sound.
          </p>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-neutral-400">
          <a href="#about" className="transition-colors hover:text-white">
            About
          </a>
          <a href="#work" className="transition-colors hover:text-white">
            Work
          </a>
          <a href="#contact" className="transition-colors hover:text-white">
            Contact
          </a>
        </div>

        <div className="flex flex-wrap gap-5 text-sm text-neutral-400">
          {socialLinks?.map((link) => (
            <a
              key={`${link.platform}-${link.url}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              {link.platform} ↗
            </a>
          ))}
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 border-t border-neutral-800 pt-6 text-xs text-neutral-500 md:flex-row">
        <p>© 2027 Mola Eroro. All rights reserved.</p>
        <a href="#" className="transition-colors hover:text-white">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
