import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { MAX_IMAGES, requestCategories } from "@/data/requestData";
import { REQUEST_ID_PATTERN, checkAccess, github } from "@/lib/updateRequest";

const IMAGE_PATH_PATTERN = /^requests\/(\d{8}-\d{6}-[a-z0-9]{6})\/\d{2}\.(webp|jpg)$/;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// 書かれたとおりに残すため、本文中の ``` より長い囲みで包む
function fence(value: string): string {
  const longest = Math.max(2, ...(value.match(/`+/g) ?? []).map((run) => run.length));
  const mark = "`".repeat(longest + 1);
  return `${mark}text\n${value}\n${mark}`;
}

async function notify(subject: string, body: string) {
  const { EMAIL_USER, EMAIL_PASS, REQUEST_NOTIFY_EMAIL } = process.env;
  if (!EMAIL_USER || !EMAIL_PASS || !REQUEST_NOTIFY_EMAIL) {
    console.warn("REQUEST_NOTIFY_EMAIL などが未設定のため、依頼の通知メールを送りませんでした");
    return;
  }
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: EMAIL_USER, pass: EMAIL_PASS },
  });
  await transporter.sendMail({ from: EMAIL_USER, to: REQUEST_NOTIFY_EMAIL, subject, text: body });
}

export async function POST(request: NextRequest) {
  const denied = await checkAccess(request);
  if (denied) return denied;

  let input: Record<string, unknown>;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "送信内容が正しくありません" }, { status: 400 });
  }

  const id = text(input?.id, 40);
  const category = requestCategories.find((c) => c === input?.category);
  const title = text(input?.title, 150).replace(/\s+/g, " ");
  const message = text(input?.message, 30000);
  const date = text(input?.date, 10);
  const link = text(input?.link, 2000);
  const images = Array.isArray(input?.images) ? input.images : [];
  const validImages = images.every(
    (path): path is string => typeof path === "string" && IMAGE_PATH_PATTERN.exec(path)?.[1] === id
  );

  if (!REQUEST_ID_PATTERN.test(id) || !category || !validImages || images.length > MAX_IMAGES) {
    return NextResponse.json({ error: "送信内容が正しくありません" }, { status: 400 });
  }
  if (!title || !message) {
    return NextResponse.json({ error: "件名と内容を入力してください" }, { status: 400 });
  }

  const repo = process.env.REQUEST_GITHUB_REPO;
  const body = [
    `受付番号: ${id}`,
    `種類: ${category}`,
    date && `掲載日:\n${fence(date)}`,
    link && `リンク先:\n${fence(link)}`,
    `## 内容\n${fence(message)}`,
    images.length > 0 &&
      `## 画像\n${images.map((path) => `- [${path}](https://github.com/${repo}/blob/HEAD/${path})`).join("\n")}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  let issue: { html_url: string };
  try {
    issue = await github("POST", "/issues", { title: `【${category}】${title}`, body });
  } catch (error) {
    console.error("依頼の登録に失敗:", error);
    return NextResponse.json({ error: "依頼を登録できませんでした" }, { status: 502 });
  }

  // 依頼は登録済みなので、通知に失敗しても受付は成功とする
  try {
    await notify(
      `【サイト更新依頼】${category} - ${title}`,
      `サイトの更新依頼が届きました。\n\n種類: ${category}\n件名: ${title}\n画像: ${images.length}枚\n\n${issue.html_url}\n`
    );
  } catch (error) {
    console.error("依頼の通知メールに失敗:", error);
  }

  return NextResponse.json({ id });
}
