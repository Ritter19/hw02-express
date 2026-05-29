const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

(async () => {
  try {
    // login
    const loginRes = await fetch("http://localhost:3001/users/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "me@example.com", password: "pass123" }),
    });
    const loginJson = await loginRes.json();
    if (!loginJson.token) {
      console.error("Login failed", loginJson);
      process.exit(1);
    }

    const form = new FormData();
    // write a small PNG to tmp and upload it via stream
    const pngBase64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=";
    const tmpPath = path.join(process.cwd(), 'tmp', 'upload.png');
    fs.writeFileSync(tmpPath, Buffer.from(pngBase64, 'base64'));
    form.append('avatar', fs.createReadStream(tmpPath));

    try {
      // use fetch to send the form stream which works reliably with FormData
      const uploadRes = await fetch("http://localhost:3001/users/avatars", {
        method: "PATCH",
        headers: Object.assign({ Authorization: "Bearer " + loginJson.token }, form.getHeaders()),
        body: form,
      });

      const uploadJson = await uploadRes.json().catch(() => null);
      if (!uploadRes.ok) {
        console.error("UPLOAD_FAIL_STATUS", uploadRes.status);
        console.error("UPLOAD_FAIL_BODY", JSON.stringify(uploadJson));
      } else {
        console.log("UPLOAD_STATUS", uploadRes.status);
        console.log("UPLOAD_BODY", JSON.stringify(uploadJson));
      }
    } catch (err) {
      console.error("UPLOAD_ERROR", err.message);
    }
  } catch (err) {
    console.error("ERROR", err);
    process.exit(1);
  }
})();
