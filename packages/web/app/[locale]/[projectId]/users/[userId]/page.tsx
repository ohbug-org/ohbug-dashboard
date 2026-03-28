import { serviceGetEventUser } from "~/services/event-users";

import UserId from "./user-id";

export default async function UserIdPage({ params }: { params: { userId: string } }) {
  const userId = params.userId;
  const user = await serviceGetEventUser({ id: userId });

  return <UserId user={user} />;
}
