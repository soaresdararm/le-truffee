import { Client } from "pg";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

async function setup() {
  const env = process.env;
  if (
    env.VERCEL_ENV !== "production" ||
    env.VERCEL_PROJECT_ID !== "prj_9oqpjSmBgRSZ4IFjXUQcQf4c7tD7"
  )
    throw Error("wrong-target");
  const config = new URL(env.POSTGRES_URL);
  config.search = "";
  const client = new Client({
    connectionString: config.toString(),
    ssl: {
      rejectUnauthorized: true,
      ca: readFileSync("scripts/supabase-ca.crt", "utf8"),
    },
    connectionTimeoutMillis: 12000,
  });
  await client.connect();
  try {
    const existing = await client.query(
      "select tablename from pg_tables where schemaname='public'",
    );
    if (!existing.rowCount) {
      for (const file of ["001_catalog", "002_drafts"])
        await client.query(
          readFileSync("supabase/migrations/" + file + ".sql", "utf8"),
        );
    }
    const stats = await client.query(
      "select count(*) as products,count(*) filter(where is_published) as published from public.products",
    );
    console.log("Catalog:", stats.rows[0]);
    const settings = await fetch(env.SUPABASE_URL + "/auth/v1/settings", {
      headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY },
    });
    console.log("Signup disabled:", (await settings.json()).disable_signup);
    const db = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await db.auth.admin.listUsers();
    if (error) throw error;
    console.log("Auth users:", data.users.length);
    const installed = await client.query(
      "select 1 from pg_trigger where tgname='store_invitation_required' and tgrelid='auth.users'::regclass",
    );
    if (!installed.rowCount)
      await client.query(
        readFileSync("supabase/migrations/003_invites.sql", "utf8"),
      );
    console.log("Invitation policy ready");
    const email = env.INVITE_STORE_ADMIN;
    if (email) {
      const existing = data.users.find((user) => user.email === email);
      if (existing) throw Error("Existing user");
      const result = await db.auth.admin.inviteUserByEmail(email, {
        redirectTo: "https://le-truffee.vercel.app/admin/convite",
      });
      if (result.error) throw result.error;
      await client.query(
        "insert into public.store_admins(user_id) values($1)",
        [result.data.user.id],
      );
      console.log("Invitation accepted by provider");
    }
  } finally {
    await client.end();
  }
}
if (process.env.SETUP_STORE === "yes")
  setup().catch((e) => {
    console.error(
      "Setup failed",
      e.code,
      e.name,
      e.message === "wrong-target" ? "project mismatch" : "",
      e.routine,
    );
    process.exitCode = 1;
  });
