// Copies the content in src/data into the database. Run once after creating the TiDB instance:
//   npm run cms:seed            fills an empty database
//   npm run cms:seed -- --force deletes everything in the database and refills it from src/data (careful: loses every admin edit)
import { seedDocs } from "../src/lib/cms/seed.js";
import { writeDoc, countDocs, clearDocs, closeDb } from "../src/lib/cms/db.js";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}
const force = process.argv.includes("--force");
try {
  const existing = await countDocs();
  if (existing && !force) {
    console.log(`The database already has ${existing} documents, so nothing was changed.`);
    console.log("To replace them with the content in src/data, run: npm run cms:seed -- --force");
  } else {
    if (existing) await clearDocs();
    const docs = seedDocs();
    for (const d of docs) await writeDoc(d.kind, d.id, d.data);
    console.log(`Wrote ${docs.length} documents (pages, projects, services, case studies, testimonials, settings).`);
  }
} finally {
  await closeDb();
}
