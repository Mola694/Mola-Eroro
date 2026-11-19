
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  year: string | number | null;
};

export default function Work() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProjects() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Could not load projects:", error.message);
      } else {
        setProjects(data ?? []);
      }

      setLoading(false);
    }

    loadProjects();
  }, []);

  return (
    <section
      id="work"
      className="border-t border-neutral-200 px-6 py-24 md:px-16"
    >
      <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-neutral-500">
            02 / Selected work
          </p>

          <h2 className="text-4xl font-medium tracking-tight md:text-6xl">
            Things I've created.
          </h2>
        </div>

        <p className="max-w-sm text-sm leading-6 text-neutral-500">
          A collection of ideas, experiments and creative projects
          across technology, design and sound.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-500">Loading projects...</p>
      ) : projects.length === 0 ? (
        <p className="text-sm text-neutral-500">
          Projects will appear here soon.
        </p>
      ) : (
        <div className="grid gap-10 md:grid-cols-2">
          {projects.map((project, index) => (
            <article key={project.id} className="group">
              <div className="aspect-[4/3] overflow-hidden bg-neutral-200">
                {project.project_url ? (
                  <a
                    href={project.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${project.title}`}
                    className="block h-full w-full"
                  >
                    {project.image_url ? (
                      <img
                        src={project.image_url}
                        alt={project.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-neutral-500">
                        No project image
                      </div>
                    )}
                  </a>
                ) : project.image_url ? (
                  <img
                    src={project.image_url}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-neutral-500">
                    No project image
                  </div>
                )}
              </div>

              <div className="flex items-start justify-between pt-5">
                <div>
                  <p className="mb-2 text-xs uppercase tracking-widest text-neutral-400">
                    {project.category}
                  </p>

                  <h3 className="text-2xl font-medium tracking-tight">
                    {project.title}
                  </h3>

                  {project.description && (
                    <p className="mt-2 text-sm leading-6 text-neutral-500">
                      {project.description}
                    </p>
                  )}

                  {project.project_url && (
                    <a
                      href={project.project_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block text-sm underline underline-offset-4 hover:text-neutral-500"
                    >
                      Visit project ↗
                    </a>
                  )}
                </div>

                <span className="text-sm text-neutral-400">
                  {project.year || ""}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
