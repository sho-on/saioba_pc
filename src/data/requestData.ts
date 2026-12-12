// 更新依頼フォームの、画面とサーバーで共通の決まりごと
export const requestCategories = ["NEWS", "公演", "メンバー", "その他"] as const;
export type RequestCategory = (typeof requestCategories)[number];

export const MAX_IMAGES = 8;
// Vercelが1回に受け取れるのは4.5MBまで
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
