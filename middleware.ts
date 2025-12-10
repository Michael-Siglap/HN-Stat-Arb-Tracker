import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            try {
              return request.cookies.getAll();
            } catch (error) {
              console.warn("Error reading cookies in middleware:", error);
              return [];
            }
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                try {
                  request.cookies.set(name, value);
                  supabaseResponse.cookies.set(name, value, options);
                } catch (error) {
                  console.warn(
                    `Error setting cookie ${name} in middleware:`,
                    error
                  );
                }
              });
            } catch (error) {
              console.warn("Error setting cookies in middleware:", error);
            }
          },
        },
      }
    );

    // This will refresh session if expired - required for Server Components
    await supabase.auth.getUser();
  } catch (error) {
    console.warn("Error in middleware:", error);

    // If there's an error related to invalid UTF-8 or corrupted cookies,
    // clear all Supabase-related cookies
    if (error instanceof Error && error.message.includes("Invalid UTF-8")) {
      const response = NextResponse.next({
        request,
      });

      // Clear all Supabase cookies
      const cookiesToClear = [
        "sb-access-token",
        "sb-refresh-token",
        "supabase-auth-token",
        "supabase.auth.token",
      ];

      cookiesToClear.forEach((cookieName) => {
        response.cookies.delete(cookieName);
      });

      // Also clear any cookies that start with 'sb-'
      request.cookies.getAll().forEach((cookie) => {
        if (cookie.name.startsWith("sb-")) {
          response.cookies.delete(cookie.name);
        }
      });

      return response;
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
