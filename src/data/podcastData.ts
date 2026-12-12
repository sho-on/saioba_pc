export interface PodcastLinks {
  youtube: string;
  spotify: string;
  applePodcast: string;
  amazonMusic: string;
}

// 番組ページ（エピソード一覧）のURL
// 最新回は src/lib/latestPodcast.ts が自動で取得する。取得できない配信先はここのURLを使う
export const podcastShowLinks: PodcastLinks = {
  youtube: "https://www.youtube.com/playlist?list=PLW6lpu5b7DhM",
  spotify: "https://open.spotify.com/show/7aT9dB4AkeZsbMVdj6raAd",
  applePodcast: "https://podcasts.apple.com/jp/podcast/%E3%81%BB%E3%82%89%E3%81%B5%E3%81%8D%E3%81%95%E3%81%84%E3%81%8A%E3%81%86%E3%81%B0/id6805816464",
  amazonMusic: "https://music.amazon.co.jp/podcasts/095e2c54-95fa-4fa5-b8ee-66ef5958dd8c/%E3%81%BB%E3%82%89%E3%81%B5%E3%81%8D%E3%81%95%E3%81%84%E3%81%8A%E3%81%86%E3%81%B0",
};

// どの配信先からも配信日時を取得できなかったときに使う日時
export const podcastFallbackUpdate = "2026-12-03T18:00:00+09:00";
