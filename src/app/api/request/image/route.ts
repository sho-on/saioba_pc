import { NextRequest, NextResponse } from "next/server";
import { MAX_IMAGE_BYTES, MAX_IMAGES } from "@/data/requestData";
import { REQUEST_ID_PATTERN, checkAccess, github } from "@/lib/updateRequest";

// 画像を1枚ずつ受け取り、依頼ごとのフォルダーに保存する
export async function POST(request: NextRequest) {
  const denied = await checkAccess(request);
  if (denied) return denied;

  const id = request.nextUrl.searchParams.get("id") ?? "";
  const index = Number(request.nextUrl.searchParams.get("index"));
  if (!REQUEST_ID_PATTERN.test(id) || !Number.isInteger(index) || index < 1 || index > MAX_IMAGES) {
    return NextResponse.json({ error: "送信内容が正しくありません" }, { status: 400 });
  }

  const image = Buffer.from(await request.arrayBuffer());
  if (image.length > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "画像のサイズが大きすぎます" }, { status: 413 });
  }
  const isWebp = image.toString("latin1", 0, 4) === "RIFF" && image.toString("latin1", 8, 12) === "WEBP";
  const isJpeg = image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff;
  if (!isWebp && !isJpeg) {
    return NextResponse.json({ error: "対応していない画像形式です" }, { status: 400 });
  }

  const path = `requests/${id}/${String(index).padStart(2, "0")}.${isWebp ? "webp" : "jpg"}`;
  try {
    await github("PUT", `/contents/${path}`, {
      message: `画像を追加: ${path}`,
      content: image.toString("base64"),
    });
    return NextResponse.json({ path });
  } catch (error) {
    console.error("依頼画像の保存に失敗:", error);
    return NextResponse.json({ error: "画像を保存できませんでした" }, { status: 502 });
  }
}
