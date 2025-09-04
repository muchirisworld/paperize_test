import { type NextRequest, NextResponse } from "next/server";
import "../../../../../envConfig";

const BACKEND_API_URL = process.env.BACKEND_URL;

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Forward the request to your backend
        const response = await fetch(`${BACKEND_API_URL}/api/auth/sign-up/`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });

        // Get the response data
        const data = await response.json();

        // If the backend response wasn't successful, forward the error
        if (!response.ok) {
            return NextResponse.json(
                { message: data.message || "Registration failed" },
                { status: response.status }
            );
        }

        // Return the successful response from your backend and forward session cookie
        const clientResponse = NextResponse.json(data);
        const sessionCookie = response.headers.get('set-cookie');
        if (sessionCookie) {
            clientResponse.headers.set('set-cookie', sessionCookie);
        }
        return clientResponse;
    } catch (error) {
        console.error("Sign up error:", error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
