import { writeFile } from "fs/promises";
import fs from "fs/promises";
import path from "path";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth/actions";

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;
        if (!file) return new Response("No file provided", { status: 400 });

        const user = await getCurrentUser();
        if (!user) return new Response("Unauthorized", { status: 401 });

        const bytes = Buffer.from(await file.arrayBuffer());
        const fileName = `${Date.now()}-${file.name}`;

        // ✅ Use correct upload directory
        const uploadDir = path.join(process.cwd(), "public/uploads/profiles");
        const filePath = path.join(uploadDir, fileName);

        // ✅ Auto-create folders if missing
        await fs.mkdir(uploadDir, { recursive: true });
        await writeFile(filePath, bytes);

        const imagePath = `/uploads/profiles/${fileName}`;

        await db
            .update(users)
            .set({ image: imagePath })
            .where(eq(users.id, user.id));

        return Response.json({ success: true, path: imagePath });
    } catch (err: any) {
        console.error("🔥 Upload route error:", err);
        return new Response(err.message || "Upload failed", { status: 500 });
    }
}
