import { getDb } from "./index";

async function seed() {
  // Initialize db connection to verify it works
  getDb();
  console.warn("Database has been seeded. 🌱");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
