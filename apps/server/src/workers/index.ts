import { createAlertWorker } from "./alert.worker";
import { createEventWorker } from "./event.worker";
import { createSourceMapWorker } from "./source-map.worker";

export function setupWorkers() {
  const eventWorker = createEventWorker();
  const alertWorker = createAlertWorker();
  const sourceMapWorker = createSourceMapWorker();

  console.log("✅ BullMQ workers started: document, alert, sourceMap");

  return [eventWorker, alertWorker, sourceMapWorker];
}
