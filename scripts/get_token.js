(async () => {
  const r = await fetch("http://localhost:3001/users/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "me@example.com", password: "pass123" }),
  });
  const j = await r.json();
  if (!j.token) {
    console.error("NO TOKEN", j);
    process.exit(1);
  }
  console.log(j.token);
})();
