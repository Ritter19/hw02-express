const fetch = globalThis.fetch || require("node-fetch");
const connectDB = require("../db/connection");
const { User } = require("../models/user");

(async () => {
  try {
    // Login
    const loginRes = await fetch("http://localhost:3001/users/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "me@example.com", password: "pass123" }),
    });
    const loginJson = await loginRes.json();
    console.log("LOGIN_STATUS", loginRes.status);
    console.log("LOGIN_BODY", JSON.stringify(loginJson));

    if (!loginJson.token) {
      console.error("No token returned; aborting current/user DB checks.");
      process.exit(1);
    }

    // Current
    const currentRes = await fetch("http://localhost:3001/users/current", {
      headers: { Authorization: "Bearer " + loginJson.token },
    });
    const currentJson = await currentRes.json();
    console.log("CURRENT_STATUS", currentRes.status);
    console.log("CURRENT_BODY", JSON.stringify(currentJson));

    // DB check
    await connectDB();
    const user = await User.findOne({ email: "me@example.com" }).lean();
    if (!user) {
      console.error("User not found in DB");
      process.exit(1);
    }
    console.log(
      "DB_USER",
      JSON.stringify({
        email: user.email,
        subscription: user.subscription,
        avatarURL: user.avatarURL,
      }),
    );

    process.exit(0);
  } catch (err) {
    console.error("ERROR", err);
    process.exit(1);
  }
})();
