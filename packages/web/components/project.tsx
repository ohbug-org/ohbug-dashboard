"use client";

import { type User } from "@prisma/client";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next-intl/client";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover";
import { Separator } from "~/components/ui/separator";
import { useQuery } from "~/hooks/use-query";
import { cn } from "~/libs/utils";
import { serviceGetProjectsWithEventCount } from "~/services/projects";
import { useStore } from "~/store";

import Loading from "./loading";

export default function ProjectComponent() {
  const router = useRouter();
  const pathname = usePathname();
  const session = useSession();
  const { data: projects } = useQuery(
    () => serviceGetProjectsWithEventCount(session.data?.user as User),
    { enabled: session.status === "authenticated" },
  );
  const currentProject = useStore((state) => state.project);
  const setCurrentProject = useStore((state) => state.setProject);
  const loading = useMemo(() => !projects, [projects]);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const target = projects?.find((project) => project.default) ?? projects?.[0];
    if (target) setCurrentProject(target);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (!projects) return [];
    if (!search) return projects;
    return projects.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  }, [projects, search]);

  const handleSelectProject = useCallback(
    (value: string) => {
      const project = projects?.find((v) => v.id.toString() === value);
      if (project) {
        setCurrentProject(project);
        router.replace(`${pathname}?projectId=${project.id}`);
        setOpen(false);
      }
    },
    [projects, pathname],
  );
  const handleCreateProject = useCallback(() => {
    router.push("/create-project");
  }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            aria-expanded={open}
            aria-label="Select a team"
            className="w-[200px] justify-between"
            role="combobox"
            variant="outline"
          />
        }
      >
        <Avatar className="mr-2 h-5 w-5">
          <AvatarImage alt={currentProject?.name} src={currentProject?.image ?? ""} />
          <AvatarFallback>{currentProject?.name}</AvatarFallback>
        </Avatar>
        {currentProject?.name}
        <i className="i-ri-expand-up-down-line ml-auto h-4 w-4 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0">
        <div className="flex flex-col">
          <div className="p-2">
            <Input
              placeholder="Search team..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="max-h-64 overflow-y-auto px-1 pb-1">
            {filteredProjects.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">No team found.</div>
            ) : (
              filteredProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  className="flex w-full items-center rounded-sm px-2 py-1.5 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground"
                  onClick={() => handleSelectProject(project.id.toString())}
                >
                  <Avatar className="mr-2 h-5 w-5">
                    <AvatarImage alt={project.name} src={project.image ?? ""} />
                    <AvatarFallback>{project.name}</AvatarFallback>
                  </Avatar>
                  {project.name}
                  <i
                    className={cn(
                      "i-ri-check-line ml-auto h-4 w-4",
                      project.id.toString() === currentProject?.id.toString()
                        ? "opacity-100"
                        : "opacity-0",
                    )}
                  />
                </button>
              ))
            )}
          </div>
          <Separator />
          <div className="p-1">
            <button
              type="button"
              className="flex w-full items-center rounded-sm px-2 py-1.5 text-sm cursor-pointer hover:bg-accent hover:text-accent-foreground"
              onClick={handleCreateProject}
            >
              <i className="i-ri-add-line mr-2" />
              Create Project
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
