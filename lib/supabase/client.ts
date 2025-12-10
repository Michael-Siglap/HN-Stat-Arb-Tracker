import { createBrowserClient } from "@supabase/ssr";

let client: ReturnType<typeof createBrowserClient> | null = null;

export function getSupabaseBrowserClient() {
  if (client) {
    return client;
  }

  try {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            try {
              return document.cookie
                .split(";")
                .map((cookie) => cookie.trim())
                .filter((cookie) => cookie.length > 0)
                .map((cookie) => {
                  const [name, ...valueParts] = cookie.split("=");
                  const value = valueParts.join("=");
                  return { name: name.trim(), value: value.trim() };
                });
            } catch (error) {
              console.warn("Error reading cookies:", error);
              return [];
            }
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => {
                try {
                  let cookieString = `${name}=${value}`;
                  if (options?.maxAge)
                    cookieString += `; max-age=${options.maxAge}`;
                  if (options?.path) cookieString += `; path=${options.path}`;
                  if (options?.domain)
                    cookieString += `; domain=${options.domain}`;
                  if (options?.secure) cookieString += "; secure";
                  if (options?.httpOnly) cookieString += "; httponly";
                  if (options?.sameSite)
                    cookieString += `; samesite=${options.sameSite}`;
                  document.cookie = cookieString;
                } catch (error) {
                  console.warn(`Error setting cookie ${name}:`, error);
                }
              });
            } catch (error) {
              console.warn("Error setting cookies:", error);
            }
          },
        },
      }
    );
  } catch (error) {
    console.error("Error creating Supabase client:", error);
    // Create a minimal client without cookies if there's an error
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }

  return client;
}
