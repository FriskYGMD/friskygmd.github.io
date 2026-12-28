const corsHeaders = (env) => ({
  "Access-Control-Allow-Origin": env.SITE_URL,
  "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Vary": "Origin",
});

function json(data, status = 200, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(env) },
  });
}
function redirect(url) { return Response.redirect(url, 302); }
function randomToken(bytes = 32) {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return [...data].map((v) => v.toString(16).padStart(2, "0")).join("");
}
function base64url(input) {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  bytes.forEach((b) => binary += String.fromCharCode(b));
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
async function sign(payload, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const body = base64url(JSON.stringify(payload));
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  const sig = [...new Uint8Array(signature)].map((v) => v.toString(16).padStart(2, "0")).join("");
  return body + "." + sig;
}
async function verify(token, secret) {
  if (!token || !token.includes(".")) return null;
  const [body, signature] = token.split(".");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const sigBytes = new Uint8Array((signature.match(/.{2}/g) || []).map((v) => parseInt(v, 16)));
  const valid = await crypto.subtle.verify("HMAC", key, sigBytes, new TextEncoder().encode(body));
  if (!valid) return null;
  try {
    const normalized = body.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
    const payload = JSON.parse(atob(padded));
    return payload.exp > Date.now() ? payload : null;
  } catch { return null; }
}
function getBearer(request) {
  const value = request.headers.get("Authorization") || "";
  return value.startsWith("Bearer ") ? value.slice(7) : "";
}
async function requireUser(request, env) {
  const session = await verify(getBearer(request), env.SESSION_SECRET);
  if (!session?.login) return null;
  const owner = session.login.toLowerCase() === env.OWNER_GITHUB_USERNAME.toLowerCase();
  const mod = owner || !!(await env.DB.prepare("SELECT 1 FROM moderators WHERE github_username = ? COLLATE NOCASE").bind(session.login).first());
  return mod ? { login: session.login, owner } : null;
}
function validEvidence(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && ["youtube.com","www.youtube.com","youtu.be","streamable.com","www.streamable.com","drive.google.com"].includes(u.hostname);
  } catch { return false; }
}
async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders(env) });

  if (path === "/auth/login" && request.method === "GET") {
    const state = randomToken();
    await env.DB.prepare("INSERT INTO oauth_states(state, expires_at) VALUES(?, ?)").bind(state, Date.now() + 10 * 60 * 1000).run();
    const target = new URL("https://github.com/login/oauth/authorize");
    target.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
    target.searchParams.set("redirect_uri", url.origin + "/auth/callback");
    target.searchParams.set("scope", "read:user");
    target.searchParams.set("state", state);
    const response = redirect(target.toString());
    response.headers.append("Set-Cookie", `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`);
    return response;
  }

  if (path === "/auth/callback" && request.method === "GET") {
    const state = url.searchParams.get("state") || "";
    const cookieState = (request.headers.get("Cookie") || "").split(";").map((part) => part.trim()).find((part) => part.startsWith("oauth_state="))?.slice("oauth_state=".length);
    const saved = cookieState === state ? await env.DB.prepare("SELECT state FROM oauth_states WHERE state = ? AND expires_at > ?").bind(state, Date.now()).first() : null;
    await env.DB.prepare("DELETE FROM oauth_states WHERE state = ?").bind(state).run();
    if (!saved || !url.searchParams.get("code")) return new Response("Login expired. Return to 101 Challenges and try again.", { status: 400 });
    const exchange = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code: url.searchParams.get("code") }),
    });
    const auth = await exchange.json();
    if (!auth.access_token) return new Response("GitHub sign-in failed.", { status: 401 });
    const profileResponse = await fetch("https://api.github.com/user", {
      headers: { "Authorization": "Bearer " + auth.access_token, "Accept": "application/vnd.github+json", "User-Agent": "101-Challenges" },
    });
    const profile = await profileResponse.json();
    // The GitHub access token is only needed to identify the user; revoke it immediately.
    await fetch("https://api.github.com/applications/" + encodeURIComponent(env.GITHUB_CLIENT_ID) + "/grant", {
      method: "DELETE",
      headers: {
        "Authorization": "Basic " + btoa(env.GITHUB_CLIENT_ID + ":" + env.GITHUB_CLIENT_SECRET),
        "Accept": "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "101-Challenges",
      },
      body: JSON.stringify({ access_token: auth.access_token }),
    });
    const login = profile.login;
    if (!login) return new Response("Could not verify your GitHub account.", { status: 401 });
    const isOwner = login.toLowerCase() === env.OWNER_GITHUB_USERNAME.toLowerCase();
    const isMod = isOwner || !!(await env.DB.prepare("SELECT 1 FROM moderators WHERE github_username = ? COLLATE NOCASE").bind(login).first());
    if (!isMod) return new Response("This GitHub account is not authorized to moderate 101 Challenges.", { status: 403 });
    const token = await sign({ login, exp: Date.now() + 12 * 60 * 60 * 1000 }, env.SESSION_SECRET);
    return redirect(env.SITE_URL + "/#/admin?session=" + encodeURIComponent(token));
  }

  if (path === "/api/records" && request.method === "POST") {
    const body = await request.json().catch(() => null);
    const player = String(body?.player || "").trim().slice(0, 40);
    const levelId = String(body?.levelId || "").trim();
    const percent = Number(body?.percent);
    const hz = Number(body?.hz || 60);
    const evidence = String(body?.evidence || "").trim();
    const mobile = !!body?.mobile;
    if (!player || !/^\d{1,12}$/.test(levelId) || !Number.isInteger(percent) || percent < 1 || percent > 100 || ![60,120,144,165,240,360].includes(hz) || !validEvidence(evidence)) {
      return json({ error: "Check the player, level, percentage, FPS, and HTTPS evidence link." }, 400, env);
    }
    const id = randomToken(12);
    await env.DB.prepare("INSERT INTO records(id, player, level_id, percent, hz, mobile, evidence_url, status, submitted_at) VALUES(?,?,?,?,?,?,?,'pending',?)")
      .bind(id, player, levelId, percent, hz, mobile ? 1 : 0, evidence, new Date().toISOString()).run();
    return json({ ok: true, message: "Your record is waiting for moderator review." }, 201, env);
  }

  if (path === "/api/approved" && request.method === "GET") {
    const rows = await env.DB.prepare("SELECT player, level_id, percent, hz, mobile, evidence_url FROM records WHERE status = 'approved' ORDER BY reviewed_at ASC").all();
    return json({ records: rows.results || [] }, 200, env);
  }

  const user = await requireUser(request, env);
  if (path.startsWith("/api/") && !user) return json({ error: "Sign in with an authorized GitHub account." }, 401, env);

  if (path === "/api/me" && request.method === "GET") return json({ login: user.login, owner: user.owner }, 200, env);

  if (path === "/api/pending" && request.method === "GET") {
    const rows = await env.DB.prepare("SELECT * FROM records WHERE status = 'pending' ORDER BY submitted_at ASC").all();
    return json({ records: rows.results || [] }, 200, env);
  }

  if (path.startsWith("/api/records/") && request.method === "POST") {
    const id = path.split("/").pop();
    const body = await request.json().catch(() => ({}));
    const decision = body.decision;
    const reason = String(body.reason || "").trim().slice(0, 300);
    if (!["approved", "denied"].includes(decision)) return json({ error: "Invalid decision." }, 400, env);
    const result = await env.DB.prepare("UPDATE records SET status = ?, reviewed_at = ?, reviewed_by = ?, denial_reason = ? WHERE id = ? AND status = 'pending'")
      .bind(decision, new Date().toISOString(), user.login, decision === "denied" ? reason : null, id).run();
    if (!result.meta.changes) return json({ error: "Record not found or already reviewed." }, 404, env);
    return json({ ok: true }, 200, env);
  }

  if (path === "/api/moderators" && request.method === "GET") {
    if (!user.owner) return json({ error: "Only the owner can manage moderators." }, 403, env);
    const rows = await env.DB.prepare("SELECT github_username, added_at, added_by FROM moderators ORDER BY github_username COLLATE NOCASE").all();
    return json({ moderators: rows.results || [] }, 200, env);
  }

  if (path === "/api/moderators" && request.method === "POST") {
    if (!user.owner) return json({ error: "Only the owner can manage moderators." }, 403, env);
    const body = await request.json().catch(() => ({}));
    const login = String(body.username || "").trim();
    if (!/^[A-Za-z0-9-]{1,39}$/.test(login) || login.toLowerCase() === env.OWNER_GITHUB_USERNAME.toLowerCase()) return json({ error: "Enter a valid GitHub username other than the owner account." }, 400, env);
    const exists = await fetch("https://api.github.com/users/" + encodeURIComponent(login), { headers: { "Accept": "application/vnd.github+json", "User-Agent": "101-Challenges" } });
    if (!exists.ok) return json({ error: "That GitHub username could not be found." }, 404, env);
    await env.DB.prepare("INSERT OR IGNORE INTO moderators(github_username, added_at, added_by) VALUES(?,?,?)").bind(login, new Date().toISOString(), user.login).run();
    return json({ ok: true }, 200, env);
  }

  if (path.startsWith("/api/moderators/") && request.method === "DELETE") {
    if (!user.owner) return json({ error: "Only the owner can manage moderators." }, 403, env);
    const login = decodeURIComponent(path.slice("/api/moderators/".length));
    await env.DB.prepare("DELETE FROM moderators WHERE github_username = ? COLLATE NOCASE").bind(login).run();
    return json({ ok: true }, 200, env);
  }

  return json({ error: "Not found." }, 404, env);
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env); }
    catch (error) {
      console.error(error);
      return json({ error: "The moderation service encountered an error." }, 500, env);
    }
  },
};
