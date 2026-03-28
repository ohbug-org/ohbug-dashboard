"use client";

import { type Event } from "@prisma/client";
import { type Issue } from "common";
import { useTranslations } from "next-intl";

import AccordionSection from "~/components/accordion-section";
import EventsList from "~/components/events-list";
import { Button } from "~/components/ui/button";
import Wrapper from "~/components/wrapper";
import { useInfinite } from "~/hooks/use-infinite";
import { serviceGetEventsByIssueId } from "~/services/events";

interface Props {
  issue: Issue;
}

export default function IssueRelatedEvents({ issue }: Props) {
  const ct = useTranslations("Common");
  const {
    data: events,
    isLoading,
    size,
    setSize,
    isReachingEnd,
  } = useInfinite<Event>(
    (index) => serviceGetEventsByIssueId({ issueId: issue.id, page: index + 1 }),
    {
      enabled: issue.id !== undefined,
      deps: [issue.id],
    },
  );

  return (
    <Wrapper>
      <AccordionSection title="Events">
        <EventsList events={events} />
        <Button
          className="mt-6 w-full"
          disabled={isLoading || isReachingEnd}
          size="sm"
          variant="outline"
          onClick={() => setSize(size + 1)}
        >
          {isLoading ? `${ct("loading")}...` : isReachingEnd ? ct("noMoreData") : ct("loadMore")}
        </Button>
      </AccordionSection>
    </Wrapper>
  );
}
