import React, { useEffect, useMemo } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "../components/SmoothScroll";
import { useProjects } from "../hooks/useProjects";
import ProjectCard from "../components/ProjectCard";
import TaglineStrip from "../components/TaglineStrip";

gsap.registerPlugin(ScrollTrigger);

export default function Projects() {
  const { projects, loading, source } = useProjects();
  const lenis = useLenis();

  // Group projects with AI/ML first; omit empty categories (no placeholder card)
  const projectGroups = useMemo(() => {
    const aiMl = [];
    const webAndSoftware = [];

    projects.forEach((p) => {
      if (p.category === "AI/ML") {
        aiMl.push(p);
      } else {
        webAndSoftware.push(p);
      }
    });

    const groups = [];
    if (aiMl.length > 0) {
      groups.push({ key: "ai-ml", label: "AI/ML Projects", items: aiMl });
    }
    if (webAndSoftware.length > 0) {
      groups.push({
        key: "web-software",
        label: "Web & Software Projects",
        items: webAndSoftware,
      });
    }
    return groups;
  }, [projects]);

  // Recalculate ScrollTrigger markers and smooth-scroll bounds when projects load or change
  useEffect(() => {
    if (!loading && projects.length > 0) {
      const timer = setTimeout(() => {
        lenis?.resize();
        ScrollTrigger.refresh();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [loading, projects.length, lenis]);

  return (
    <section
      id="projects"
      className="relative min-h-screen w-full flex flex-col justify-center px-6 pt-12 pb-12 max-w-6xl mx-auto"
    >
      {/* Background Ambient Glows */}
      <div className="absolute top-1/4 -right-36 w-96 h-96 bg-[#F79F15]/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Section Header */}
      <div className="flex flex-col gap-3 mb-14">
        <div className="flex items-center justify-between">
          <div className="section-label">// 03. PROJECTS</div>

          {/* Subtle Live/Cached Source Pill (Development Only) */}
          {!loading && import.meta.env.DEV && (
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-[#9F9B90]/30 bg-[#F8F5EE] text-[#6F6B60]">
              {source === "api" ? "● Live Data" : "● Local Store"}
            </span>
          )}
        </div>

        <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold font-heading tracking-tight text-[#1A110A]">
          Stuff I Built.
        </h2>

        <p className="text-sm md:text-base text-[#6F6B60] max-w-xl">
          AI/ML, web, and software projects built with practical engineering and real-world utility.
        </p>
      </div>

      {/* Categorized Sticky Stacking Projects List */}
      <div className="relative flex flex-col w-full gap-12">
        {loading ? (
          // Loading Skeletons
          <div className="flex flex-col gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-[#FFFFFF] rounded-3xl p-8 sm:p-10 border border-[#9F9B90]/20 animate-pulse flex flex-col lg:flex-row gap-8 shadow-sm"
              >
                <div className="lg:w-7/12 aspect-video bg-[#F8F5EE] rounded-2xl" />
                <div className="lg:w-5/12 flex flex-col gap-4 justify-center">
                  <div className="h-4 w-24 bg-[#F8F5EE] rounded" />
                  <div className="h-8 w-3/4 bg-[#F8F5EE] rounded" />
                  <div className="h-4 w-full bg-[#F8F5EE] rounded" />
                  <div className="h-4 w-5/6 bg-[#F8F5EE] rounded" />
                  <div className="flex gap-2 pt-4">
                    <div className="h-10 w-28 bg-[#F8F5EE] rounded-full" />
                    <div className="h-10 w-28 bg-[#F8F5EE] rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          projectGroups.map((group) => (
            <div key={group.key} className="flex flex-col w-full">
              <div className="flex items-center justify-between gap-3 mb-6 pb-3 border-b border-[#1A110A]/12">
                <h3 className="text-xl sm:text-2xl font-bold font-heading text-[#1A110A] flex items-center gap-2.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      group.key === "ai-ml" ? "bg-[#F79F15]" : "bg-[#1A110A]"
                    }`}
                  />
                  <span>{group.label}</span>
                </h3>
                <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-[#FFFFFF] border border-[#1A110A]/15 text-[#6F6B60] shrink-0">
                  {group.items.length}
                </span>
              </div>

              <div className="relative flex flex-col w-full">
                {group.items.map((project, index) => (
                  <ProjectCard
                    key={project._id || project.slug || `${group.key}-${index}`}
                    project={project}
                    index={index}
                    total={group.items.length}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Post-Projects Tagline Strip */}
      <TaglineStrip />
    </section>
  );
}
