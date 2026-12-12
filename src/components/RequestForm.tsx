"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { MAX_IMAGES, MAX_IMAGE_BYTES, requestCategories, type RequestCategory } from "@/data/requestData";

const MAX_SIDE = 2400;

const placeholders: Record<RequestCategory, string> = {
  NEWS: "お知らせの本文をそのまま貼り付けてください",
  公演: "あらすじ、脚本、演出、出演、スタッフ、会場、日程、料金、ご予約URLなど",
  メンバー: "どなたの、どの部分を、どう変えるかをご記入ください",
  その他: "変更したいページと内容をご記入ください",
};

const inputClass =
  "w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent font-body-ja";
const labelClass = "block text-sm sm:text-base font-bold mb-2 text-gray-800 font-subheading-ja";

function createId(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${day}-${time}-${Math.random().toString(36).slice(2, 8).padEnd(6, "0")}`;
}

// 長辺を縮小し、サイトで使うWebPに変換する（WebPを書き出せないブラウザではJPEG）
async function convertImage(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`「${file.name}」を読み込めませんでした。JPEGかPNGに変換してお試しください。`);
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("画像を変換できませんでした");

  const encode = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const webp = await encode("image/webp", 0.88);
  if (webp?.type === "image/webp" && webp.size <= MAX_IMAGE_BYTES) return webp;

  // JPEGは透過できないので、背景を白にする
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.88, 0.75, 0.6]) {
    const jpeg = await encode("image/jpeg", quality);
    if (jpeg && jpeg.size <= MAX_IMAGE_BYTES) return jpeg;
  }
  throw new Error(`「${file.name}」のサイズが大きすぎます`);
}

async function post(url: string, passphrase: string, body: BodyInit, type: string) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": type, "x-request-passphrase": encodeURIComponent(passphrase) },
    body,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? "送信に失敗しました");
  return result;
}

export default function RequestForm() {
  const [passphrase, setPassphrase] = useState("");
  const [category, setCategory] = useState<RequestCategory>("NEWS");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [receiptId, setReceiptId] = useState("");

  const addFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const added = Array.from(e.target.files ?? []);
    e.target.value = "";
    setError(files.length + added.length > MAX_IMAGES ? `画像は${MAX_IMAGES}枚までです` : "");
    setFiles([...files, ...added].slice(0, MAX_IMAGES));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setReceiptId("");
    try {
      const id = createId();
      const images: string[] = [];
      // 同じ保存先への書き込みがぶつからないよう、1枚ずつ送る
      for (const [i, file] of files.entries()) {
        setProgress(`画像を送信中（${i + 1}/${files.length}）`);
        const image = await convertImage(file);
        const { path } = await post(`/api/request/image?id=${id}&index=${i + 1}`, passphrase, image, image.type);
        images.push(path);
      }
      setProgress("送信中...");
      await post(
        "/api/request",
        passphrase,
        JSON.stringify({ id, category, title, date: category === "NEWS" ? date : "", message, link, images }),
        "application/json"
      );
      setReceiptId(id);
      setTitle("");
      setDate("");
      setMessage("");
      setLink("");
      setFiles([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "送信に失敗しました");
    } finally {
      setProgress("");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 sm:p-8 md:p-10 rounded-lg max-w-4xl mx-auto shadow-lg space-y-6"
    >
      <p className="text-sm sm:text-base leading-relaxed text-gray-700 font-body-ja">
        サイトに載せたい内容と画像をお送りください。1つのお知らせにつき1回ずつの送信をお願いいたします。
        反映後、確認用ページをお送りします。
      </p>

      <div>
        <label htmlFor="passphrase" className={labelClass}>合言葉 <span className="text-red-500">*</span></label>
        <input id="passphrase" type="password" autoComplete="current-password" required value={passphrase}
          onChange={(e) => setPassphrase(e.target.value)} className={inputClass} />
      </div>

      <div>
        <label htmlFor="category" className={labelClass}>種類 <span className="text-red-500">*</span></label>
        <select id="category" value={category}
          onChange={(e) => setCategory(e.target.value as RequestCategory)} className={inputClass}>
          {requestCategories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="title" className={labelClass}>
          {category === "NEWS" ? "お知らせのタイトル" : "件名"} <span className="text-red-500">*</span>
        </label>
        <input id="title" type="text" required maxLength={150} value={title}
          onChange={(e) => setTitle(e.target.value)} className={inputClass} />
      </div>

      {category === "NEWS" && (
        <div>
          <label htmlFor="date" className={labelClass}>掲載する日付 <span className="text-red-500">*</span></label>
          <input id="date" type="date" required value={date}
            onChange={(e) => setDate(e.target.value)} className={inputClass} />
        </div>
      )}

      <div>
        <label htmlFor="message" className={labelClass}>内容 <span className="text-red-500">*</span></label>
        <textarea id="message" required rows={12} maxLength={30000} value={message}
          placeholder={placeholders[category]}
          onChange={(e) => setMessage(e.target.value)} className={`${inputClass} resize-y`} />
      </div>

      <div>
        <label htmlFor="link" className={labelClass}>詳細ページなどのリンク先（あれば）</label>
        <input id="link" type="url" placeholder="https://" value={link}
          onChange={(e) => setLink(e.target.value)} className={inputClass} />
      </div>

      <div>
        <label htmlFor="images" className={labelClass}>画像（{MAX_IMAGES}枚まで）</label>
        <p className="text-xs sm:text-sm text-gray-600 mb-2 font-body-ja">
          大きさの調整は不要です。複数ある場合は、使う場所（チラシ表・裏など）を「内容」にお書きください。
        </p>
        <input id="images" type="file" accept="image/*" multiple onChange={addFiles}
          className="block w-full text-sm text-gray-700 font-body-ja" />
        {files.length > 0 && (
          <ol className="mt-3 space-y-2">
            {files.map((file, i) => (
              <li key={i} className="flex items-center justify-between gap-3 bg-gray-50 px-4 py-2 rounded text-sm text-gray-700 font-body-ja">
                <span className="break-all">{i + 1}. {file.name}</span>
                <button type="button" onClick={() => setFiles(files.filter((_, n) => n !== i))}
                  aria-label={`${file.name}を外す`} className="text-red-600 shrink-0">外す</button>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div aria-live="polite">
        {error && (
          <p className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded font-body-ja">{error}</p>
        )}
        {receiptId && (
          <p className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded font-body-ja">
            依頼を受け付けました。ありがとうございます。（受付番号：{receiptId}）
          </p>
        )}
      </div>

      <div className="text-center">
        <button type="submit" disabled={progress !== ""}
          className="px-8 py-3 rounded-md text-white font-bold text-base sm:text-lg font-body-ja bg-primary hover:bg-opacity-90 disabled:bg-gray-400">
          {progress || "送信する"}
        </button>
      </div>
    </form>
  );
}
