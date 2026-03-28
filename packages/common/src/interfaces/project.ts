export interface ProjectBase {
  id: number;
  apiKey: string;
  name: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
  default: boolean;
  image: string | null;
}

export interface ProjectWithEventCount extends ProjectBase {
  eventCount: number;
}

export interface ProjectWithMembers extends ProjectBase {
  members?: {
    id: string;
    email: string | null;
    name: string | null;
    image: string | null;
  }[];
}
