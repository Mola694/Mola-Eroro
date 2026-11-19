
import { createClient } from "@/lib/supabase/server";

export default async function About() {
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profile")
    .select("full_name, title, bio, portrait_url")
    .limit(1)
    .maybeSingle();

  const name = profile?.full_name || "Mola Eroro";
  const title = profile?.title || "Creative Professional";
  const bio =
    profile?.bio ||
    "I'm Mola Eroro, a multidisciplinary creative passionate about technology, visual communication and sound.";

  const portrait =
    profile?.portrait_url || "/images/mola-portrait.jpg";

  return (
    <section
      id="about"
      className="border-t border-neutral-200 px-6 py-24 md:px-16 md:py-32"
    >
      <div className="mb-16">
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
          01 / About me
        </p>
      </div>

      <div className="grid gap-12 md:grid-cols-2 md:items-center md:gap-20">
        {/* Portrait */}
        <div className="relative">
          <div className="aspect-[4/5] overflow-hidden bg-neutral-200">
            <img
              src={portrait}
              alt={`Portrait of ${name}`}
              className="h-full w-full object-cover"
            />
          </div>

          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-neutral-400">
            {name} — {title}
          </p>
        </div>

        {/* Biography */}
        <div>
          <h2 className="mb-8 text-4xl font-medium leading-tight tracking-tight md:text-6xl">
            Creativity meets technology.
          </h2>

          <p className="mb-6 text-lg leading-relaxed text-neutral-600">
            {bio}
          </p>

          <div className="mb-10 text-lg leading-relaxed text-neutral-600">
            My work moves between software development, graphic artistry
            and music production. I enjoy exploring ideas, solving problems
            and transforming concepts into meaningful experiences.
          </div>

          <div className="border-t border-neutral-300 pt-6">
            <p className="mb-4 text-xs uppercase tracking-[0.2em] text-neutral-400">
              What I bring to the table
            </p>

            <div className="flex flex-wrap gap-2">
              {[
                "Development",
                "Graphic Design",
                "Music Production",
                "Creative Thinking",
              ].map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-neutral-300 px-4 py-2 text-sm text-neutral-600"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
