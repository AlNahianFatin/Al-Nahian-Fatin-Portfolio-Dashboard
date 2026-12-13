import cloudinary from "./cloudinary";

// Uploads under the file's own name. The timestamp folder keeps same-named files from overwriting each other.
export async function uploadFile(file: File, model: string) {
    const isRaw = !(file.type.startsWith("image/") || file.type === "application/pdf");
    // Cloudinary does not allow these characters in an ID.
    const safe = file.name.replace(/[?&#\\%<>/]+/g, "-").trim() || "file";
    // Cloudinary adds the extension itself, except for raw files such as .docx.
    const name = isRaw ? safe : safe.replace(/\.[^.]+$/, "");
    const buffer = Buffer.from(await file.arrayBuffer());

    return new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            { public_id: `portfolio/${model}/${Date.now()}/${name}`, resource_type: isRaw ? "raw" : "image" },
            (error, result) => (error || !result ? reject(error) : resolve(result))
        ).end(buffer);
    });
}
