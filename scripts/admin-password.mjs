// Prints the two environment variables the admin login needs.
//   npm run admin:password -- "your password"
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Give a password of at least 10 characters: npm run admin:password -- "your password"');
  process.exit(1);
}
const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");
console.log("Add these to .env.local (and to Vercel → Settings → Environment Variables):\n");
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt}:${hash}`);
console.log(`AUTH_SECRET=${randomBytes(32).toString("hex")}`);
