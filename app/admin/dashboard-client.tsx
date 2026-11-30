"use client";

import { useEffect, useRef, useState } from "react";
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
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [socialForm, setSocialForm] = useState(emptySocial);
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingProjectImage, setUploadingProjectImage] = useState(false);
  const [status, setStatus] = useState("");

  const projectImageInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase.from("profile").select("*").limit(1).maybeSingle();
      if (error) setStatus(`Profile loading failed: ${error.message}`);
      else setProfile(data);
      setLoading(false);
    }
    loadProfile();
  }, []);

  async function loadProjects() {
    const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    if (error) {
      setStatus(error.message);
      return;
    }
    setProjects(data ?? []);
  }

  async function loadSocialLinks() {
    const { data, error } = await supabase.from("social_links").select("*").order("created_at", { ascending: true });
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
    setStatus("Saving profile...");
    try {
      const { error } = await supabase.from("profile").update({
        full_name: profile.full_name,
        title: profile.title,
        email: profile.email,
        bio: profile.bio,
        location: profile.location,
        portrait_url: profile.portrait_url,
      }).eq("id", profile.id);

      setStatus(error ? `Profile save failed: ${error.message}` : "Profile saved successfully.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadProfilePhoto(file: File) {
    if (!profile) {
      setStatus("No profile record is loaded.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setStatus("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setStatus("Image must be 5MB or smaller.");
      return;
    }

    setSaving(true);
    setStatus("Uploading profile photo...");

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `profile/${profile.id}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage.from("portfolio-images").upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

      if (uploadError) {
        setStatus(`Photo upload failed: ${uploadError.message}`);
        return;
      }

      const { data } = supabase.storage.from("portfolio-images").getPublicUrl(filePath);
      const photoUrl = data.publicUrl;

      const { error: updateError } = await supabase.from("profile").update({ portrait_url: photoUrl }).eq("id", profile.id);

      if (updateError) {
        setStatus(`Photo uploaded, but profile update failed: ${updateError.message}`);
        return;
      }

      setProfile(current => current ? { ...current, portrait_url: photoUrl } : current);
      setStatus("Profile photo updated successfully.");
    } catch (error) {
      setStatus(error instanceof Error ? `Photo upload failed: ${error.message}` : "An unexpected error occurred during photo upload.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadProjectImage(file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setStatus("Please select a JPG, PNG or WebP project image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setStatus("Project image must be 5MB or smaller.");
      return;
    }

    setUploadingProjectImage(true);
    setStatus("Uploading project thumbnail...");

    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `projects/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

      const { error: uploadError } = await supabase.storage.from("portfolio-images").upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

      if (uploadError) {
        setStatus(`Project image upload failed: ${uploadError.message}`);
        return;
      }

      const { data } = supabase.storage.from("portfolio-images").getPublicUrl(filePath);
      setProjectForm(current => ({ ...current, image_url: data.publicUrl }));
      setStatus("Project thumbnail uploaded. Save the project to publish it.");
    } catch (error) {
      setStatus(error instanceof Error ? `Project image upload failed: ${error.message}` : "An unexpected error occurred during project image upload.");
    } finally {
      setUploadingProjectImage(false);
    }
  }

  async function addProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (uploadingProjectImage) {
      setStatus("Please wait for the thumbnail upload to finish.");
      return;
    }

    setSaving(true);
    setStatus(editingProjectId ? "Updating project..." : "Adding project...");

    const values = {
      title: projectForm.title.trim(),
      category: projectForm.category.trim(),
      description: projectForm.description.trim() || null,
      image_url: projectForm.image_url || null,
      project_url: projectForm.project_url.trim() || null,
      year: projectForm.year ? Number(projectForm.year) : null,
    };

    const result = editingProjectId
      ? await supabase.from("projects").update(values).eq("id", editingProjectId)
      : await supabase.from("projects").insert(values);

    if (result.error) {
      setStatus(`Project save failed: ${result.error.message}`);
    } else {
      setStatus(editingProjectId ? "Project updated successfully." : "Project added successfully.");
      setProjectForm(emptyProject);
      setEditingProjectId(null);
      setShowProjectForm(false);
      await loadProjects();
    }

    setSaving(false);
  }

  function editProject(project: Project) {
    setEditingProjectId(project.id);
    setProjectForm({
      title: project.title,
      category: project.category,
      description: project.description ?? "",
      image_url: project.image_url ?? "",
      project_url: project.project_url ?? "",
      year: project.year ? String(project.year) : "",
    });
    setShowProjectForm(true);
    setStatus("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelProjectEdit() {
    setEditingProjectId(null);
    setProjectForm(emptyProject);
    setShowProjectForm(false);
    setStatus("");
  }

  async function deleteProject(id: string) {
    if (!confirm("Are you sure you want to delete this project?")) return;

    const { error } = await supabase.from("projects").delete().eq("id", id);
    setStatus(error ? error.message : "Project deleted.");

    if (!error) {
      if (editingProjectId === id) cancelProjectEdit();
      await loadProjects();
    }
  }

  async function saveSocialLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setStatus("Saving social link...");

    const values = {
      platform: socialForm.platform.trim(),
      url: socialForm.url.trim(),
    };

    const result = editingSocialId
      ? await supabase.from("social_links").update(values).eq("id", editingSocialId)
      : await supabase.from("social_links").insert(values);

    if (result.error) {
      setStatus(`Social link save failed: ${result.error.message}`);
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
    setSocialForm({ platform: link.platform, url: link.url });
    setStatus("");
  }

  async function deleteSocialLink(id: string) {
    if (!confirm("Delete this social link?")) return;

    const { error } = await supabase.from("social_links").delete().eq("id", id);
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
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">Mola Eroro</p>
            <h1 className="mt-2 text-3xl font-semibold">Admin Dashboard</h1>
          </div>
          <button onClick={logout} className="border border-neutral-300 px-5 py-2 text-sm hover:bg-black hover:text-white">
            Sign out
          </button>
        </header>

        <nav className="mb-8 flex flex-wrap gap-2 border-b border-neutral-200 pb-4">
          {tabs.map(tab => (
            <button key={tab} onClick={() => { setActiveTab(tab); setStatus(""); }} className={`px-4 py-2 text-sm transition ${activeTab === tab ? "bg-black text-white" : "text-neutral-600 hover:bg-neutral-200"}`}>
              {tab}
            </button>
          ))}
        </nav>

        {status && <p className="mb-6 border border-neutral-200 bg-white p-4 text-sm">{status}</p>}

        {activeTab === "Overview" && (
          <section>
            <h2 className="text-2xl font-medium">Welcome back.</h2>
            <p className="mt-2 text-neutral-500">Manage your portfolio content from here.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ["Profile", "Update your personal information"],
                ["Projects", "Add and manage portfolio projects"],
                ["Socials", "Manage your social media links"],
              ].map(([title, description]) => (
                <button key={title} onClick={() => setActiveTab(title)} className="border border-neutral-200 bg-white p-6 text-left hover:border-black">
                  <h3 className="font-medium">{title}</h3>
                  <p className="mt-2 text-sm text-neutral-500">{description}</p>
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
                {(["full_name", "title", "email", "location"] as const).map(field => (
                  <label key={field} className="block">
                    <span className="mb-2 block text-sm">{({ full_name: "Full name", title: "Professional title", email: "Email", location: "Location" })[field]}</span>
                    <input value={profile[field] ?? ""} onChange={e => setProfile({ ...profile, [field]: e.target.value })} className="w-full border border-neutral-300 bg-white p-3 text-[#171717] placeholder:text-neutral-400 outline-none focus:border-black" />
                  </label>
                ))}

                <div className="border border-neutral-200 bg-white p-5">
                  <h3 className="mb-4 text-sm font-medium">Profile photograph</h3>
                  {profile.portrait_url ? (
                    <img src={profile.portrait_url} alt="Current profile photograph" className="mb-5 h-36 w-36 rounded-full border border-neutral-200 object-cover" />
                  ) : (
                    <div className="mb-5 flex h-36 w-36 items-center justify-center rounded-full border border-dashed border-neutral-300 text-center text-xs text-neutral-500">No profile photo</div>
                  )}
                  <label className="block">
                    <span className="mb-2 block text-sm text-neutral-600">Choose a new photo</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" disabled={saving} onChange={event => {
                      const file = event.target.files?.[0];
                      if (file) void uploadProfilePhoto(file);
                      event.currentTarget.value = "";
                    }} className="block w-full text-sm text-neutral-700 file:mr-4 file:cursor-pointer file:border-0 file:bg-black file:px-4 file:py-3 file:text-white hover:file:bg-neutral-800 disabled:opacity-50" />
                  </label>
                  <p className="mt-3 text-xs text-neutral-500">JPG, PNG or WebP. Maximum file size: 5MB. Your profile photo is saved automatically after upload.</p>
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm">Bio</span>
                  <textarea rows={6} value={profile.bio ?? ""} onChange={e => setProfile({ ...profile, bio: e.target.value })} className="w-full border border-neutral-300 bg-white p-3 text-[#171717] placeholder:text-neutral-400 outline-none focus:border-black" />
                </label>

                <button onClick={saveProfile} disabled={saving} className="bg-black px-6 py-3 text-sm text-white disabled:opacity-50">
                  {saving ? "Saving..." : "Save profile"}
                </button>
              </div>
            ) : <p>No profile record found in Supabase.</p>}
          </section>
        )}

        {activeTab === "Projects" && (
          <section>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-medium">Projects</h2>
              <button onClick={() => {
                if (showProjectForm) cancelProjectEdit();
                else {
                  setEditingProjectId(null);
                  setProjectForm(emptyProject);
                  setShowProjectForm(true);
                  setStatus("");
                }
              }} className="bg-black px-5 py-3 text-sm text-white">
                {showProjectForm ? "Close form" : "Add project"}
              </button>
            </div>

            {showProjectForm && (
              <form onSubmit={addProject} className="mb-8 grid max-w-2xl gap-4 border border-neutral-200 bg-white p-6">
                <h3 className="text-lg font-medium">{editingProjectId ? "Edit project" : "New project"}</h3>

                <input required placeholder="Project title" value={projectForm.title} onChange={e => setProjectForm({ ...projectForm, title: e.target.value })} className="border border-neutral-300 p-3" />

                <input required placeholder="Category" value={projectForm.category} onChange={e => setProjectForm({ ...projectForm, category: e.target.value })} className="border border-neutral-300 p-3" />

                <textarea placeholder="Description" value={projectForm.description} onChange={e => setProjectForm({ ...projectForm, description: e.target.value })} className="border border-neutral-300 p-3" />

                <div className="border border-neutral-200 p-4">
                  <h4 className="mb-3 text-sm font-medium">Project thumbnail</h4>
                  {projectForm.image_url ? (
                    <div className="mb-4">
                      <img src={projectForm.image_url} alt="Project thumbnail preview" className="aspect-video w-full max-w-md border border-neutral-200 object-cover" />
                      <button type="button" onClick={() => setProjectForm({ ...projectForm, image_url: "" })} className="mt-2 text-xs text-red-600 underline">Remove selected image</button>
                    </div>
                  ) : (
                    <div className="mb-4 flex aspect-video max-w-md items-center justify-center border border-dashed border-neutral-300 bg-neutral-50 text-sm text-neutral-400">No thumbnail selected</div>
                  )}

                  <input ref={projectImageInputRef} type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingProjectImage || saving} onChange={event => {
                    const file = event.target.files?.[0];
                    if (file) void uploadProjectImage(file);
                    event.currentTarget.value = "";
                  }} className="hidden" />

                  <button type="button" onClick={() => projectImageInputRef.current?.click()} disabled={uploadingProjectImage || saving} className="inline-flex items-center justify-center bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50">
                    {uploadingProjectImage ? "Uploading Project Photo..." : projectForm.image_url ? "Change Project Photo" : "Upload Project Photo"}
                  </button>

                  <p className="mt-3 text-xs text-neutral-500">JPG, PNG or WebP. Maximum file size: 5MB. Your image will upload automatically after selection.</p>
                  {uploadingProjectImage && <p className="mt-3 text-sm text-neutral-600">Uploading thumbnail...</p>}
                </div>

                <input placeholder="Project website URL" value={projectForm.project_url} onChange={e => setProjectForm({ ...projectForm, project_url: e.target.value })} className="border border-neutral-300 p-3" />

                <input placeholder="Year" value={projectForm.year} onChange={e => setProjectForm({ ...projectForm, year: e.target.value })} className="border border-neutral-300 p-3" />

                <button disabled={saving || uploadingProjectImage} className="bg-black px-6 py-3 text-sm text-white disabled:opacity-50">
                  {saving ? "Saving..." : uploadingProjectImage ? "Uploading image..." : editingProjectId ? "Update project" : "Save project"}
                </button>

                {editingProjectId && (
                  <button type="button" onClick={cancelProjectEdit} className="border border-neutral-300 px-6 py-3 text-sm">Cancel edit</button>
                )}
              </form>
            )}

            <div className="grid gap-5 md:grid-cols-2">
              {projects.map(project => (
                <article key={project.id} className="overflow-hidden border border-neutral-200 bg-white">
                  {project.image_url ? (
                    <img src={project.image_url} alt={`${project.title} thumbnail`} className="aspect-video w-full object-cover" />
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center bg-neutral-100 text-sm text-neutral-400">No project thumbnail</div>
                  )}

                  <div className="p-5">
                    <h3 className="font-medium">{project.title}</h3>
                    <p className="mt-1 text-sm text-neutral-500">{project.category}{project.year ? ` · ${project.year}` : ""}</p>

                    {project.description && <p className="mt-3 text-sm text-neutral-600">{project.description}</p>}

                    {project.project_url && (
                      <a href={project.project_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm underline">View project</a>
                    )}

                    <div className="mt-5 flex gap-5 text-sm">
                      <button onClick={() => editProject(project)} className="underline">Edit</button>
                      <button onClick={() => deleteProject(project.id)} className="text-red-600 underline">Delete project</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {projects.length === 0 && <p className="text-sm text-neutral-500">No projects added yet.</p>}
          </section>
        )}

        {activeTab === "Socials" && (
          <section className="max-w-3xl">
            <h2 className="mb-2 text-2xl font-medium">Social Links</h2>
            <p className="mb-6 text-sm text-neutral-500">Add your social media profiles and website links.</p>

            <form onSubmit={saveSocialLink} className="mb-8 grid gap-4 border border-neutral-200 bg-white p-6">
              <label className="block">
                <span className="mb-2 block text-sm">Platform</span>
                <input required placeholder="Instagram, LinkedIn, Behance, X..." value={socialForm.platform} onChange={e => setSocialForm({ ...socialForm, platform: e.target.value })} className="w-full border border-neutral-300 p-3 outline-none focus:border-black" />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm">Profile URL</span>
                <input required type="url" placeholder="https://..." value={socialForm.url} onChange={e => setSocialForm({ ...socialForm, url: e.target.value })} className="w-full border border-neutral-300 p-3 outline-none focus:border-black" />
              </label>

              <div className="flex flex-wrap gap-3">
                <button disabled={saving} className="bg-black px-6 py-3 text-sm text-white disabled:opacity-50">
                  {saving ? "Saving..." : editingSocialId ? "Update link" : "Add social link"}
                </button>

                {editingSocialId && (
                  <button type="button" onClick={() => { setEditingSocialId(null); setSocialForm(emptySocial); }} className="border border-neutral-300 px-6 py-3 text-sm">Cancel edit</button>
                )}
              </div>
            </form>

            <h3 className="mb-4 text-lg font-medium">Saved links</h3>
            <div className="space-y-3">
              {socialLinks.map(link => (
                <article key={link.id} className="flex flex-wrap items-center justify-between gap-4 border border-neutral-200 bg-white p-5">
                  <div>
                    <h4 className="font-medium">{link.platform}</h4>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="mt-1 block break-all text-sm text-neutral-500 underline">{link.url}</a>
                  </div>

                  <div className="flex gap-4 text-sm">
                    <button onClick={() => editSocialLink(link)} className="underline">Edit</button>
                    <button onClick={() => deleteSocialLink(link.id)} className="text-red-600 underline">Delete</button>
                  </div>
                </article>
              ))}

              {socialLinks.length === 0 && <p className="text-sm text-neutral-500">No social links added yet.</p>}
            </div>
          </section>
        )}

        {activeTab === "Settings" && (
          <section>
            <h2 className="text-2xl font-medium">Settings</h2>
            <p className="mt-2 text-sm text-neutral-500">More settings can be added here later.</p>
          </section>
        )}
      </div>
    </main>
  );
}