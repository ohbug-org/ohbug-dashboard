import { type OmitAlert } from "common";

import { serviceGetAlert } from "~/services/alerts";

import Edit from "./edit";

export default async function EditPage({ params }: { params: { alertId: string } }) {
  const alertId = Number.parseInt(params.alertId);
  const alert = (await serviceGetAlert({ id: alertId })) as unknown as OmitAlert;

  return <Edit alert={alert} />;
}
