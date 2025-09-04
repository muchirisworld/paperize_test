import { type NextRequest, NextResponse } from "next/server";
import "../../../../../envConfig";
import { cookies } from "next/headers";

const BACKEND_API_URL = process.env.BACKEND_URL;

export async function DELETE(_req: NextRequest, { params }: { params: { fileId: string } }) {
    const cookieStore = await cookies();
    const jsessionId = cookieStore.get("JSESSIONID")?.value;
    try {
        const res = await fetch(`${BACKEND_API_URL}/api/v1/files/${params.fileId}/`, {
            method: "DELETE",
            credentials: "include",
            headers: jsessionId ? { Cookie: `JSESSIONID=${jsessionId}` } : undefined,
        });
        if (!res.ok) {
            let data: any = null;
            try { data = await res.json(); } catch { }
            return NextResponse.json({ message: data?.message || "Failed to delete file" }, { status: res.status });
        }
        return NextResponse.json({}, { status: 200 });
    } catch (error) {
        console.error("Delete file error:", error);
        return NextResponse.json({ message: "Unexpected error" }, { status: 500 });
    }
}


