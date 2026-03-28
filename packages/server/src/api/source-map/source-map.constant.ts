import { join } from "node:path";
import { cwd } from "node:process";

export const UPLOAD_DEST = join(cwd(), "../../.uploads");

export const maxSourceMap = 5000;
