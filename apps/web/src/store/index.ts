import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProjectState {
  currentProject?: {
    id: number;
    apiKey: string;
    name: string;
    type: string;
  };
  setCurrentProject: (project: ProjectState["currentProject"]) => void;
}

interface IssueState {
  issueSortOrder: "updatedAt" | "createdAt" | "events" | "users";
  setIssueSortOrder: (order: IssueState["issueSortOrder"]) => void;
}

interface InviteState {
  invite: { projectId: number; userId: string } | null;
  setInvite: (invite: InviteState["invite"]) => void;
}

type StoreState = ProjectState & IssueState & InviteState;

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      // Project
      currentProject: undefined,
      setCurrentProject: (project) => set({ currentProject: project }),

      // Issue sort (was Jotai atom)
      issueSortOrder: "updatedAt",
      setIssueSortOrder: (order) => set({ issueSortOrder: order }),

      // Invite (was Jotai atom)
      invite: null,
      setInvite: (invite) => set({ invite }),
    }),
    {
      name: "ohbug-dashboard-store",
      partialize: (state) => ({
        issueSortOrder: state.issueSortOrder,
        invite: state.invite,
      }),
    },
  ),
);
