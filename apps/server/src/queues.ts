import { Queue } from "bullmq";
import { getConfig } from "config";

const connection = getConfig().db.redis;

export const documentQueue = new Queue("document", { connection });
export const alertQueue = new Queue("alert", { connection });
export const sourceMapQueue = new Queue("sourceMap", { connection });
