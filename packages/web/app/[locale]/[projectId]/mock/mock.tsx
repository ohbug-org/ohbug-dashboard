"use client";

import { type Project } from "@prisma/client";

import Wrapper from "~/components/wrapper";

import Frame from "./frame";

interface Props {
  project: Project;
}

export default function Mock({ project }: Props) {
  return (
    <div>
      <Wrapper>
        <Frame project={project} />
      </Wrapper>
    </div>
  );
}
