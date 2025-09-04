import { type NextRequest, NextResponse } from "next/server";
import "../../../../../envConfig";
import { cookies } from "next/headers";

const BACKEND_API_URL = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
    try {
        const cookieStore = await cookies();
        const jsessionId = cookieStore.get('JSESSIONID')?.value;
        const response = await fetch(`${BACKEND_API_URL}/api/auth/sign-out/`, {
            method: "POST",
            credentials: 'include',
            headers: jsessionId ? { Cookie: `JSESSIONID=${jsessionId}` } : undefined,
        });

        if (!response.ok) {
            const error = await response.json();
            return NextResponse.json(
                { message: error.message || "Failed to sign out" },
                { status: response.status }
            );
        }

        // Explicitly delete the session cookie on the client domain
        const res = NextResponse.json({ message: "Successfully signed out" });
        res.cookies.delete('JSESSIONID');
        return res;
    } catch (error) {
        console.error("Sign out error:", error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
