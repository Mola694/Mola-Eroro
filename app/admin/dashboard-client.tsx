
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  full_name: string | null;
  title: string | null;
  email: string | null;
  bio: string | null;
  location: string | null;
  portrait_url: string | null;
};

type Project = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  image_url: string | null;
  project_url: string | null;
  year: number | null;
};

type SocialLink = {
  id: string;
  platform: string;
  url: string;
};

const emptyProject = {
  title: "",
  category: "",
  description: "",
  image_url: "",
  project_url: "",
  year: "2026",
};

const emptySocial = {
  platform: "",
  url: "",
};

export default function DashboardClient() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  const [projectForm, setProjectForm] = useState(emptyProject);
  const [socialForm, setSocialForm] = useState(emptySocial);
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const supabase = createClient();

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase
        .from("profile")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error) {
        setStatus(error.message);
      } else {
        setProfile(data);
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  async function loadProjects() {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setStatus(error.message);
      return;
    }

    setProjects(data ?? []);
  }

  async function loadSocialLinks() {
    const { data, error } = await supabase
      .from("social_links")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      setStatus(error.message);
      return;
    }

    setSocialLinks(data ?? []);
  }

  useEffect(() => {
    if (activeTab === "Projects") loadProjects();
    if (activeTab === "Socials") loadSocialLinks();
  }, [activeTab]);

  async function saveProfile() {
    if (!profile) return;

    setSaving(true);
    setStatus("");

    const { error } = await supabase
      .from("profile")
      .update({
        full_name: profile.full_name,
        title: profile.title,
        email: profile.email,
        bio: profile.bio,
        location: profile.location,
        portrait_url: profile.portrait_url,
      })
      .eq("id", profile.id);

    setStatus(error ? error.message : "Profile saved successfully.");
    setSaving(false);
  }

  async function addProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setStatus("");

    const { error } = await supabase.from("projects").insert({
      title: projectForm.title,
      category: projectForm.category,
      description: projectForm.description || null,
      image_url: projectForm.image_url || null,
      project_url: projectForm.project_url || null,
      year: projectForm.year ? Number(projectForm.year) : null,
    });

    if (error) {
      setStatus(error.message);
    } else {
      setStatus("Project added successfully.");
      setProjectForm(emptyProject);
      setShowProjectForm(false);
      await loadProjects();
    }

    setSaving(false);
  }

  async function deleteProject(id: string) {
    if (!confirm("Are you sure you want to delete this project?")) return;

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);

    setStatus(error ? error.message : "Project deleted.");
    if (!error) await loadProjects();
  }

  async function saveSocialLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setStatus("");

    const values = {
      platform: socialForm.platform.trim(),
      url: socialForm.url.trim(),
    };

    const result = editingSocialId
      ? await supabase
          .from("social_links")
          .update(values)
          .eq("id", editingSocialId)
      : await supabase.from("social_links").insert(values);

    if (result.error) {
      setStatus(result.error.message);
    } else {
      setStatus(editingSocialId ? "Social link updated." : "Social link added.");
      setSocialForm(emptySocial);
      setEditingSocialId(null);
      await loadSocialLinks();
    }

    setSaving(false);
  }

  function editSocialLink(link: SocialLink) {
    setEditingSocialId(link.id);
    setSocialForm({
      platform: link.platform,
      url: link.url,
    });
    setStatus("");
  }

  async function deleteSocialLink(id: string) {
    if (!confirm("Delete this social link?")) return;

    const { error } = await supabase
      .from("social_links")
      .delete()
      .eq("id", id);

    setStatus(error ? error.message : "Social link deleted.");

    if (!error) {
      if (editingSocialId === id) {
        setEditingSocialId(null);
        setSocialForm(emptySocial);
      }
      await loadSocialLinks();
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  }

  const tabs = ["Overview", "Profile", "Projects", "Socials", "Settings"];

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f7f7f5]">
        <p className="text-sm text-neutral-500">Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#171717]">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              Mola Eroro
            </p>
            <h1 className="mt-2 text-3xl font-semibold">Admin Dashboard</h1>
          </div>

          <button
            onClick={logout}
            className="border border-neutral-300 px-5 py-2 text-sm hover:bg-black hover:text-white"
          >
            Sign out
          </button>
        </header>

        <nav className="mb-8 flex flex-wrap gap-2 border-b border-neutral-200 pb-4">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setStatus("");
              }}
              className={`px-4 py-2 text-sm transition ${
                activeTab === tab
                  ? "bg-black text-white"
                  : "text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {status && (
          <p className="mb-6 border border-neutral-200 bg-white p-4 text-sm">
            {status}
          </p>
        )}

        {activeTab === "Overview" && (
          <section>
            <h2 className="text-2xl font-medium">Welcome back.</h2>
            <p className="mt-2 text-neutral-500">
              Manage your portfolio content from here.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ["Profile", "Update your personal information"],
                ["Projects", "Add and manage portfolio projects"],
                ["Socials", "Manage your social media links"],
              ].map(([title, description]) => (
                <button
                  key={title}
                  onClick={() => setActiveTab(title)}
                  className="border border-neutral-200 bg-white p-6 text-left hover:border-black"
                >
                  <h3 className="font-medium">{title}</h3>
                  <p className="mt-2 text-sm text-neutral-500">
                    {description}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {activeTab === "Profile" && (
          <section className="max-w-2xl">
            <h2 className="mb-6 text-2xl font-medium">Profile information</h2>

            {profile ? (
              <div className="space-y-5">
                {(
                  [
                    ["full_name", "Full name"],
                    ["title", "Professional title"],
                    ["email", "Email"],
                    ["location", "Location"],
                    ["portrait_url", "Portrait image URL"],
                  ] as const
                ).map(([field, label]) => (
                  <label key={field} className="block">
                    <span className="mb-2 block text-sm">{label}</span>
                    <input
                      value={profile[field] ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, [field]: e.target.value })
                      }
                      className="w-full border border-neutral-300 bg-white p-3 outline-none focus:border-black"
                    />
                  </label>
                ))}

                <label className="block">
                  <span className="mb-2 block text-sm">Bio</span>
                  <textarea
                    rows={6}
                    value={profile.bio ?? ""}
                    onChange={(e) =>
                      setProfile({ ...profile, bio: e.target.value })
                    }
                    className="w-full border border-neutral-300 bg-white p-3 outline-none focus:border-black"
                  />
                </label>

                <button
                  onClick={saveProfile}
                  disabled={saving}
                  className="bg-black px-6 py-3 text-sm text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save profile"}
                </button>
              </div>
            ) : (
              <p>No profile record found in Supabase.</p>
            )}
          </section>
        )}

        {activeTab === "Projects" && (
          <section>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-medium">Projects</h2>
              <button
                onClick={() => setShowProjectForm(!showProjectForm)}
                className="bg-black px-5 py-3 text-sm text-white"
              >
                {showProjectForm ? "Close form" : "Add project"}
              </button>
            </div>

            {showProjectForm && (
              <form
                onSubmit={addProject}
                className="mb-8 grid max-w-2xl gap-4 border border-neutral-200 bg-white p-6"
              >
                <input
                  required
                  placeholder="Project title"
                  value={projectForm.title}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, title: e.target.value })
                  }
                  className="border border-neutral-300 p-3"
                />
                <input
                  required
                  placeholder="Category"
                  value={projectForm.category}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, category: e.target.value })
                  }
                  className="border border-neutral-300 p-3"
                />
                <textarea
                  placeholder="Description"
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      description: e.target.value,
                    })
                  }
                  className="border border-neutral-300 p-3"
                />
                <input
                  placeholder="Image URL"
                  value={projectForm.image_url}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      image_url: e.target.value,
                    })
                  }
                  className="border border-neutral-300 p-3"
                />
                <input
                  placeholder="Project website URL"
                  value={projectForm.project_url}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      project_url: e.target.value,
                    })
                  }
                  className="border border-neutral-300 p-3"
                />
                <input
                  placeholder="Year"
                  value={projectForm.year}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, year: e.target.value })
                  }
                  className="border border-neutral-300 p-3"
                />
                <button
                  disabled={saving}
                  className="bg-black px-6 py-3 text-sm text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save project"}
                </button>
              </form>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="border border-neutral-200 bg-white p-5"
                >
                  <h3 className="font-medium">{project.title}</h3>
                  <p className="mt-1 text-sm text-neutral-500">
                    {project.category} · {project.year}
                  </p>
                  {project.description && (
                    <p className="mt-3 text-sm">{project.description}</p>
                  )}
                  <button
                    onClick={() => deleteProject(project.id)}
                    className="mt-5 text-sm text-red-600"
                  >
                    Delete project
                  </button>
                </article>
              ))}
            </div>

            {projects.length === 0 && (
              <p className="text-sm text-neutral-500">No projects added yet.</p>
            )}
          </section>
        )}

        {activeTab === "Socials" && (
          <section className="max-w-3xl">
            <h2 className="mb-2 text-2xl font-medium">Social Links</h2>
            <p className="mb-6 text-sm text-neutral-500">
              Add your social media profiles and website links.
            </p>

            <form
              onSubmit={saveSocialLink}
              className="mb-8 grid gap-4 border border-neutral-200 bg-white p-6"
            >
              <label className="block">
                <span className="mb-2 block text-sm">Platform</span>
                <input
                  required
                  placeholder="Instagram, LinkedIn, Behance, X..."
                  value={socialForm.platform}
                  onChange={(e) =>
                    setSocialForm({
                      ...socialForm,
                      platform: e.target.value,
                    })
                  }
                  className="w-full border border-neutral-300 p-3 outline-none focus:border-black"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm">Profile URL</span>
                <input
                  required
                  type="url"
                  placeholder="https://..."
                  value={socialForm.url}
                  onChange={(e) =>
                    setSocialForm({ ...socialForm, url: e.target.value })
                  }
                  className="w-full border border-neutral-300 p-3 outline-none focus:border-black"
                />
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  disabled={saving}
                  className="bg-black px-6 py-3 text-sm text-white disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingSocialId
                      ? "Update link"
                      : "Add social link"}
                </button>

                {editingSocialId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSocialId(null);
                      setSocialForm(emptySocial);
                    }}
                    className="border border-neutral-300 px-6 py-3 text-sm"
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>

            <h3 className="mb-4 text-lg font-medium">Saved links</h3>

            <div className="space-y-3">
              {socialLinks.map((link) => (
                <article
                  key={link.id}
                  className="flex flex-wrap items-center justify-between gap-4 border border-neutral-200 bg-white p-5"
                >
                  <div>
                    <h4 className="font-medium">{link.platform}</h4>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 block break-all text-sm text-neutral-500 underline"
                    >
                      {link.url}
                    </a>
                  </div>

                  <div className="flex gap-4 text-sm">
                    <button
                      onClick={() => editSocialLink(link)}
                      className="underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteSocialLink(link.id)}
                      className="text-red-600 underline"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}

              {socialLinks.length === 0 && (
                <p className="text-sm text-neutral-500">
                  No social links added yet.
                </p>
              )}
            </div>
          </section>
        )}

        {activeTab === "Settings" && (
          <section>
            <h2 className="text-2xl font-medium">Settings</h2>
            <p className="mt-2 text-sm text-neutral-500">
              More settings can be added here later.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
