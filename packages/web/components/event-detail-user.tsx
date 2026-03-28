"use client";

import { type OhbugEventLike } from "common";
import dynamic from "next/dynamic";

import AccordionSection from "./accordion-section";
import Wrapper from "./wrapper";

const DynamicReactJson = dynamic(import("react-json-view"), { ssr: false });

interface Props {
  event: OhbugEventLike | any;
}

export default function EventDetailUser({ event }: Props) {
  return (
    <Wrapper>
      <AccordionSection title="Event User">
        <DynamicReactJson src={event.user} />
      </AccordionSection>
    </Wrapper>
  );
}
