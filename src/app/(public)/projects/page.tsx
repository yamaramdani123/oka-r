import type { Metadata } from "next";
import { FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/public/PageHeader";
import { ProjectCard } from "@/components/public/ProjectCard";
import { EmptyPublicState } from "@/components/public/EmptyPublicState";
import { MotionReveal } from "@/components/shared/MotionReveal";
import { getPublicProjects } from "@/lib/supabase/data";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected projects and case studies by Oka R.",
};

export default async function ProjectsPage() {
  const projects = await getPublicProjects();

  return (
    <>
      <PageHeader
        index="03"
        eyebrow="Projects"
        title="Work in the wild."
        description="A curated collection of published projects. Explore the process, stack and outcomes behind each build."
      />

      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
        {projects.length === 0 ? (
          <EmptyPublicState
            icon={<FolderKanban className="h-5 w-5" />}
            title="No projects published yet"
            description="Add your first project in the Admin Panel and set its status to Published. It will show up here automatically."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((project, index) => (
              <MotionReveal
                key={project.id}
                delay={Math.min(index * 0.06, 0.3)}
                className={
                  project.is_featured && index === 0 ? "md:col-span-2" : ""
                }
              >
                <ProjectCard
                  project={project}
                  featured={project.is_featured && index === 0}
                />
              </MotionReveal>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
