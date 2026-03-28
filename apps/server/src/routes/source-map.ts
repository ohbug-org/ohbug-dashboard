import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { cwd } from "node:process";

import { Hono } from "hono";

import { sourceMapQueue } from "../queues";

const UPLOAD_DEST = join(cwd(), "../../.uploads");

export const sourceMapRoute = new Hono();

sourceMapRoute.post("/upload", async (c) => {
  try {
    const formData = await c.req.formData();
    const file = formData.get("file") as File | null;
    const apiKey = formData.get("apiKey") as string;
    const appVersion = formData.get("appVersion") as string;
    const appType = (formData.get("appType") as string) ?? undefined;

    if (!file || !apiKey || !appVersion) {
      return c.json({ error: "Missing required fields: file, apiKey, appVersion" }, 400);
    }

    // Save file to disk
    await mkdir(UPLOAD_DEST, { recursive: true });
    const filename = `${Date.now()}-${file.name}`;
    const filepath = join(UPLOAD_DEST, filename);
    const buffer = Buffer.from(await file.arrayBuffer());
    const { writeFile } = await import("node:fs/promises");
    await writeFile(filepath, buffer);

    const sourceMapFile = {
      fieldname: "file",
      originalname: file.name,
      encoding: "7bit",
      mimetype: file.type,
      destination: UPLOAD_DEST,
      filename,
      path: filepath,
      size: buffer.length,
    };

    await sourceMapQueue.add(
      "file",
      {
        sourceMapFile,
        body: { apiKey, appVersion, appType },
      },
      {
        delay: 3000,
        removeOnComplete: true,
        removeOnFail: true,
      },
    );

    return c.json({ success: true });
  } catch (error) {
    console.error("SourceMap upload error:", error);
    return c.json({ error: "Failed to process source map" }, 500);
  }
});
