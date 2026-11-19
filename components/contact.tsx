
import { createClient } from "@/lib/supabase/server";

export default async function Contact() {
  const supabase = await createClient();

  const [{ data: socials }, { data: profile }] = await Promise.all([
    supabase
      .from("social_links")
      .select("id, platform, url")
      .order("created_at", { ascending: true }),

    supabase
      .from("profile")
      .select("email")
      .limit(1)
      .maybeSingle(),
  ]);

  const email = profile?.email || "hello@molaeroro.com";

  return (
    <section
      id="contact"
      className="bg-[#171717] px-6 py-24 text-white md:px-16 md:py-36"
    >
      <div className="mb-20">
        <p className="mb-8 text-xs uppercase tracking-[0.3em] text-neutral-400">
          03 / Get in touch
        </p>

        <h2 className="max-w-5xl text-5xl font-medium leading-[1.05] tracking-[-0.06em] md:text-8xl">
          Have an idea?
          <br />
          Let's make it
          <span className="text-neutral-500"> happen.</span>
        </h2>

        <p className="mt-8 max-w-lg text-base leading-relaxed text-neutral-400 md:text-lg">
          Whether it's a digital project, a creative collaboration,
          or just an interesting conversation, my inbox is open.
        </p>
      </div>

      <div className="grid gap-16 border-t border-neutral-700 pt-12 md:grid-cols-2">
        {/* Dynamic Email */}
        <div>
          <p className="mb-6 text-xs uppercase tracking-[0.25em] text-neutral-500">
            Send me an email
          </p>

          <a
            href={`mailto:${email}`}
            className="inline-block break-all border-b border-neutral-600 pb-3 text-xl transition-colors hover:border-white md:text-3xl"
          >
            {email} ↗
          </a>
        </div>

        {/* Dynamic Social Links */}
        <div>
          <p className="mb-6 text-xs uppercase tracking-[0.25em] text-neutral-500">
            Find me elsewhere
          </p>

          <div>
            {socials?.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border-b border-neutral-800 py-4 transition-colors hover:text-neutral-400"
              >
                <span>{social.platform}</span>
                <span className="text-sm text-neutral-500">↗</span>
              </a>
            ))}

            {(!socials || socials.length === 0) && (
              <p className="py-4 text-sm text-neutral-500">
                Social links will appear here soon.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
