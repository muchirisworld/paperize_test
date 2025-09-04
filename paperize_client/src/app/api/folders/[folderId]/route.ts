import { type NextRequest, NextResponse } from "next/server";
import "../../../../../envConfig";
import { cookies } from "next/headers";

const BACKEND_API_URL = process.env.BACKEND_URL;

export async function GET(_req: NextRequest, { params }: { params: { folderId: string } }) {
    const cookieStore = await cookies();
    const jsessionId = cookieStore.get("JSESSIONID")?.value;
    try {
        const res = await fetch(`${BACKEND_API_URL}/api/v1/folders/${params.folderId}/`, {
            credentials: "include",
            headers: jsessionId ? { Cookie: `JSESSIONID=${jsessionId}` } : undefined,
            cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) {
            return NextResponse.json({ message: data?.message || "Failed to fetch folder" }, { status: res.status });
        }
        return NextResponse.json(data);
    } catch (error) {
        console.error("Get folder error:", error);
        return NextResponse.json({ message: "Unexpected error" }, { status: 500 });
    }
}

export async function DELETE(_req: NextRequest, { params }: { params: { folderId: string } }) {
    const cookieStore = await cookies();
    const jsessionId = cookieStore.get("JSESSIONID")?.value;
    try {
        const res = await fetch(`${BACKEND_API_URL}/api/v1/folders/${params.folderId}/`, {
            method: "DELETE",
            credentials: "include",
            headers: jsessionId ? { Cookie: `JSESSIONID=${jsessionId}` } : undefined,
        });
        if (!res.ok) {
            let data: any = null;
            try { data = await res.json(); } catch { }
            return NextResponse.json({ message: data?.message || "Failed to delete folder" }, { status: res.status });
        }
        return NextResponse.json({}, { status: 200 });
    } catch (error) {
        console.error("Delete folder error:", error);
        return NextResponse.json({ message: "Unexpected error" }, { status: 500 });
    }
}


