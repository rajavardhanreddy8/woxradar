import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
export async function GET(request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get("code");
    const isGoogle = requestUrl.pathname === "/auth/callback/google";
    const requestedNext = requestUrl.searchParams.get("next") || "/?setup=1";
    const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//") && !requestedNext.includes("\\") ? requestedNext : "/?setup=1";
    const redirectUrl = new URL(isGoogle ? "/" : next, requestUrl.origin);
    const response = NextResponse.redirect(redirectUrl);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!code || !url || !key) {
        redirectUrl.searchParams.set(isGoogle ? "google_failed" : "confirmation_failed", "1");
        return NextResponse.redirect(redirectUrl);
    }
    const supabase = createServerClient(url, key, {
        cookies: {
            getAll: () => request.cookies.getAll(),
            setAll(cookiesToSet) {
                cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
            },
        },
    });
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (isGoogle) {
        const user = data?.user;
        if (error || !user) {
            redirectUrl.searchParams.set("google_failed", "1");
        } else if (!user.email?.toLowerCase().endsWith("@woxsen.edu.in") || !user.email_confirmed_at) {
            // Keep any prior browser session intact and discard the ineligible session cookies.
            redirectUrl.searchParams.set("google_campus_email", "1");
            return NextResponse.redirect(redirectUrl);
        }
        const googleResponse = NextResponse.redirect(redirectUrl);
        response.cookies.getAll().forEach((cookie) => googleResponse.cookies.set(cookie));
        return googleResponse;
    }
    if (error) {
        // The email may already be confirmed even if this one-time code was opened twice.
        // Send the student back to sign in rather than leaving them on a cryptic callback page.
        redirectUrl.searchParams.set("confirmed", "1");
        return NextResponse.redirect(redirectUrl);
    }
    redirectUrl.searchParams.set("confirmed", "1");
    const confirmedResponse = NextResponse.redirect(redirectUrl);
    response.cookies.getAll().forEach((cookie) => confirmedResponse.cookies.set(cookie));
    return confirmedResponse;
}
