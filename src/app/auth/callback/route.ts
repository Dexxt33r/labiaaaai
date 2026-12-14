import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const rawNext = url.searchParams.get("next") ?? "/conta";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/conta";

  if (!code) return NextResponse.redirect(new URL("/login?erro=link", url.origin));

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Email magic-link callback failed:", error.message);
    return NextResponse.redirect(new URL("/login?erro=link", url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
