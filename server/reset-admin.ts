// Lost the phone or the password? In Coolify's terminal: node server/reset-admin.ts, then restart the app.
// Listings stay. The next start prints a new setup code to the log.
import { db, log } from "./db.ts";
db.exec("DELETE FROM admin; DELETE FROM sessions;");
log("Admin hesabı serverdən sıfırlandı");
console.log("Done. Restart the app and look for ADMIN SETUP CODE in its log.");
