import { type NextRequest, NextResponse } from "next/server";
import "../../../../../../envConfig";
import { cookies } from "next/headers";

const BACKEND_API_URL = process.env.BACKEND_URL;

export async function GET(_req: NextRequest, { params }: { params: { folderId: string } }) {
    const cookieStore = await cookies();
    const jsessionId = cookieStore.get("JSESSIONID")?.value;
    try {
        const res = await fetch(`${BACKEND_API_URL}/api/v1/folders/${params.folderId}/files/`, {
            credentials: "include",
            headers: jsessionId ? { Cookie: `JSESSIONID=${jsessionId}` } : undefined,
            cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
            return NextResponse.json({ message: data?.message || "Failed to fetch files" }, { status: res.status });
        }
        return NextResponse.json(data);
    } catch (error) {
        console.error("Get folder files error:", error);
        return NextResponse.json({ message: "Unexpected error" }, { status: 500 });
    }
}

export async function POST(request: NextRequest, { params }: { params: { folderId: string } }) {
    const cookieStore = await cookies();
    const jsessionId = cookieStore.get("JSESSIONID")?.value;
    try {
        const formData = await request.formData();
        const res = await fetch(`${BACKEND_API_URL}/api/v1/folders/${params.folderId}/files/`, {
            method: "POST",
            credentials: "include",
            headers: jsessionId ? { Cookie: `JSESSIONID=${jsessionId}` } : undefined,
            body: formData,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
            return NextResponse.json({ message: (data as any)?.message || "Failed to upload files" }, { status: res.status });
        }
        return NextResponse.json(data ?? {}, { status: 200 });
    } catch (error) {
        console.error("Upload files error:", error);
        return NextResponse.json({ message: "Unexpected error" }, { status: 500 });
    }
}


