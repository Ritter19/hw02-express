const fs = require("fs");
const path = require("path");
const b64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAn8B9p1KTQAAAABJRU5ErkJggg==";
const out = path.join(process.cwd(), "public", "avatars", "sample.png");
fs.writeFileSync(out, Buffer.from(b64, "base64"));
console.log("WROTE", out);
