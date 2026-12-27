import { requireAdmin } from "@/lib/supabase/auth";
import { getAdminProjectImages, getAdminProjects } from "@/lib/supabase/data";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import type { ProjectImage } from "@/types";

export const instant = false;

export default async function AdminProjectsPage() {
  await requireAdmin();
  const projects = await getAdminProjects();
  const imageEntries = await Promise.all(
    projects.map(async (project) => [
      project.id,
      await getAdminProjectImages(project.id),
    ] as const),
  );
  const imagesByProject: Record<string, ProjectImage[]> = Object.fromEntries(
    imageEntries,
  );

  return (
    <>
      <AdminPageHeader
        eyebrow="Portfolio"
        title="Projects Management"
        description="Create projects, upload thumbnails and galleries, control visibility with Draft or Published."
      />
      <ProjectsManager projects={projects} imagesByProject={imagesByProject} />
    </>
  );
}
