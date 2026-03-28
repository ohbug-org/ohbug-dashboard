import { serviceGetRelease } from "~/services/releases";

import SourceMaps from "./source-maps";

export default async function SourceMapsPage({ params }: { params: { releaseId: string } }) {
  const releaseId = params.releaseId;
  const release = await serviceGetRelease({ id: Number.parseInt(releaseId) });

  return <SourceMaps release={release} />;
}
