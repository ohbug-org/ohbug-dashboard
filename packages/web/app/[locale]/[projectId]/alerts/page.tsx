"use client";

import { type Alert } from "@prisma/client";
import { useTranslations } from "next-intl";
import Link from "next/link";

import AlertsList from "~/components/alert-list";
import LoadingMoreButton from "~/components/load-more-button";
import Title from "~/components/title";
import { Button } from "~/components/ui/button";
import Wrapper from "~/components/wrapper";
import useCurrentProject from "~/hooks/use-current-project";
import { useInfinite } from "~/hooks/use-infinite";
import { serviceGetAlerts } from "~/services/alerts";

const Alerts = () => {
  const t = useTranslations("Alerts");
  const { projectId } = useCurrentProject();
  const { data, isLoading, size, setSize, isReachingEnd, mutate } = useInfinite<Alert>(
    (index) =>
      serviceGetAlerts({
        page: index + 1,
        projectId: projectId!,
      }),
    {
      enabled: projectId !== undefined,
      deps: [projectId],
    },
  );

  return (
    <div>
      <Title
        rightNodes={
          <Link href={`/${projectId}/alerts/create`}>
            <Button>{t("createAlert")}</Button>
          </Link>
        }
      >
        Alerts
      </Title>

      <Wrapper>
        {data ? <AlertsList alerts={data} mutate={mutate} /> : null}
        <LoadingMoreButton
          isLoading={isLoading}
          isReachingEnd={isReachingEnd}
          onClick={() => setSize(size + 1)}
        />
      </Wrapper>
    </div>
  );
};

export default Alerts;
