import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

function getS3Client() {
    const region = process.env.MY_AWS_REGION;
    const accessKeyId = process.env.MY_AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.MY_AWS_SECRET_ACCESS_KEY;

    if (!region || !accessKeyId || !secretAccessKey) {
        throw new Error("Missing required AWS environment variables");
    }

    return new S3Client({
        region,
        credentials: {
            accessKeyId,
            secretAccessKey,
        },
    });
}

export async function POST(request: Request) {
    try {
        const s3Client = getS3Client();
        const formData = await request.formData();
        const file = formData.get("file") as File | null;
        const fileName = formData.get("fileName") as string | null;
        const oldFileName = formData.get("oldFileName") as string | null;

        if (!file || !fileName) {
            return NextResponse.json({ error: "Missing file or fileName" }, { status: 400 });
        }

        if (oldFileName && oldFileName.trim() !== "") {
            await s3Client.send(
                new DeleteObjectCommand({
                    Bucket: "sidegig-images",
                    Key: oldFileName,
                })
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        await s3Client.send(
            new PutObjectCommand({
                Bucket: "sidegig-images",
                Key: fileName,
                Body: buffer,
                ContentType: file.type || "image/jpeg",
            })
        );

        return NextResponse.json({ success: true, fileName });
    } catch (error) {
        return NextResponse.json({ error: "Failed to upload image" }, { status: 500 });
    }
}
