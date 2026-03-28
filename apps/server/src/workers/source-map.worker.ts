import { unlink } from "node:fs/promises";

import { eq, getDb, project as projectTable, release as releaseTable } from "@ohbug-dashboard/db";
import { Worker } from "bullmq";
import type { ReceiveSourceMapFile, SourceMapData } from "common";
import { getConfig } from "config";
import { nanoid } from "nanoid";

const connection = getConfig().db.redis;
const maxSourceMap = 5000;

interface SourceMapJobData {
  sourceMapFile: ReceiveSourceMapFile;
  body: {
    apiKey: string;
    appVersion: string;
    appType?: string;
  };
}

export function createSourceMapWorker() {
  return new Worker(
    "sourceMap",
    async (job) => {
      try {
        if (job.name !== "file") return;

        const data = job.data as SourceMapJobData;
        const db = getDb();

        const [proj] = await db
          .select()
          .from(projectTable)
          .where(eq(projectTable.apiKey, data.body.apiKey));
        if (!proj) throw new Error("Project not found");

        const releases = await db
          .select()
          .from(releaseTable)
          .where(eq(releaseTable.projectId, proj.id));

        const sourceMap = { ...data.sourceMapFile, id: nanoid() };
        const { appVersion, appType } = data.body;
        const now = new Date();

        const release = releases.find(
          (r: typeof releaseTable.$inferSelect) => r.appVersion === appVersion,
        );

        if (!release) {
          // No existing release for this version
          await db.insert(releaseTable).values({
            apiKey: data.body.apiKey,
            appVersion,
            appType,
            sourceMaps: [sourceMap],
            projectId: proj.id,
            createdAt: now,
            updatedAt: now,
          });
          return;
        }

        // Existing release
        const sourceMaps = (release.sourceMaps as unknown as SourceMapData) || [];

        if (sourceMaps.length < maxSourceMap) {
          await db
            .update(releaseTable)
            .set({
              sourceMaps: [...sourceMaps, sourceMap],
              appType,
              updatedAt: now,
            })
            .where(eq(releaseTable.id, release.id));
        } else {
          // At limit, remove oldest
          const deleteSourceMap = sourceMaps.shift();
          if (deleteSourceMap) {
            await unlink(deleteSourceMap.path).catch(() => {});
            sourceMaps.push(sourceMap);
            await db
              .update(releaseTable)
              .set({
                sourceMaps,
                appType,
                updatedAt: now,
              })
              .where(eq(releaseTable.id, release.id));
          }
        }
      } catch (error) {
        console.error("[SourceMapWorker] Error:", error);
        throw error;
      }
    },
    { connection },
  );
}
