import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

// 依頼ごとの保存先フォルダー名（例: 20261212-183005-a1b2c3）
export const REQUEST_ID_PATTERN = /^\d{8}-\d{6}-[a-z0-9]{6}$/;

const MIN_PASSPHRASE_LENGTH = 12;

// 合言葉を確認し、使えない場合は返すべきエラーを返す
export async function checkAccess(request: Request): Promise<NextResponse | null> {
  const expected = process.env.REQUEST_PASSPHRASE ?? "";
  if (
    expected.length < MIN_PASSPHRASE_LENGTH ||
    !process.env.REQUEST_GITHUB_REPO ||
    !process.env.REQUEST_GITHUB_TOKEN
  ) {
    console.error("更新依頼フォームの環境変数が設定されていないか、合言葉が短すぎます");
    return NextResponse.json({ error: "フォームの準備中です。制作担当者にご連絡ください。" }, { status: 503 });
  }

  const hash = (value: string) => createHash("sha256").update(value).digest();
  let given = "";
  try {
    given = decodeURIComponent(request.headers.get("x-request-passphrase") ?? "");
  } catch {
    // 不正な形式は、合言葉の誤りとして扱う
  }
  if (!timingSafeEqual(hash(given), hash(expected))) {
    // 総当たりを遅らせる
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return NextResponse.json({ error: "合言葉が違います" }, { status: 401 });
  }
  return null;
}

// 依頼を保存する非公開リポジトリのAPIを呼ぶ
export async function github<T>(method: "POST" | "PUT", path: string, body: unknown): Promise<T> {
  const base = process.env.GITHUB_API_URL || "https://api.github.com";
  const response = await fetch(`${base}/repos/${process.env.REQUEST_GITHUB_REPO}${path}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.REQUEST_GITHUB_TOKEN}`,
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`GitHub ${method} ${path}: HTTP ${response.status} ${(await response.text()).slice(0, 300)}`);
  }
  return response.json();
}
