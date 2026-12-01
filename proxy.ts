import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const pathname = request.nextUrl.pathname;

  const isBusinessRegistration = pathname === "/business/register";
  const isSuperAdminRoute = pathname.startsWith("/super-admin");
  const isBusinessRoute =
    pathname.startsWith("/business") && !isBusinessRegistration;
  const isRiderRoute = pathname.startsWith("/rider");
  const isProtectedRoute =
    isSuperAdminRoute || isBusinessRoute || isRiderRoute;

  const isLoginPage = pathname === "/login";

  if (!isProtectedRoute && !isLoginPage) {
    return response;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    if (!isProtectedRoute) return response;

    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";

    const redirectResponse = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    return redirectResponse;
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    if (!isProtectedRoute) return response;

    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";

    const redirectResponse = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    return redirectResponse;
  }

  const role = profile.role;

  if (isSuperAdminRoute && role !== "super_admin") {
    return redirectToRole(request, response, role);
  }

  if (
    isBusinessRoute &&
    role !== "business_owner" &&
    role !== "super_admin"
  ) {
    return redirectToRole(request, response, role);
  }

  if (isRiderRoute && role !== "rider") {
    return redirectToRole(request, response, role);
  }

  if (isLoginPage) {
    return redirectToRole(request, response, role);
  }

  return response;
}

function redirectToRole(
  request: NextRequest,
  response: NextResponse,
  role: string
) {
  const destinations: Record<string, string> = {
    super_admin: "/super-admin/dashboard",
    business_owner: "/business/dashboard",
    rider: "/rider/dashboard",
    customer: "/",
  };

  const destination = destinations[role];

  if (!destination) {
    return response;
  }

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = destination;
  redirectUrl.search = "";

  const redirectResponse = NextResponse.redirect(redirectUrl);

  response.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });

  return redirectResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};