import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/database.types";

// Runs before /admin and /api/admin requests:
//  1. refreshes the Supabase session cookie so owners stay signed in;
//  2. optimistic redirect to /admin/login when there is no session.
// Real authorization happens on the server in requireOwner() and in RLS — this is only a fast path.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  // getUser() validates the token with Supabase Auth (getSession() would trust the cookie).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isPublic = pathname === "/admin/login" || pathname === "/admin/setup";

  if (!user && pathname.startsWith("/api/admin")) {
    return NextResponse.json({ ok: false, error: "Sign in again." }, { status: 401 });
  }
  if (!user && pathname.startsWith("/admin") && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  // No "signed in → leave /admin/login" redirect here: a signed-in user who is NOT the owner
  // is sent to the login page by requireOwner(), and redirecting back would loop.

  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
