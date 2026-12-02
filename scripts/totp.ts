import "dotenv/config";
import { totp } from "../lib/totp";

const secret = process.env.FOUNDER_TOTP_SECRET;
if (!secret) {
  console.error("FOUNDER_TOTP_SECRET manquant dans .env");
  process.exit(1);
}

const code = totp(secret);
const remaining = 30 - (Math.floor(Date.now() / 1000) % 30);
console.log(`Code TOTP fondateur : ${code} (valable ${remaining} s)`);
