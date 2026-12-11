export interface PodcastUpdate {
  // 最終更新日時（ISO 8601形式）
  // 新しいエピソードを追加したら、この値を更新してください
  lastUpdate: string;
  // 最新エピソードのURL
  latestEpisode: {
    youtube: string;
    spotify: string;
    applePodcast: string;
    amazonMusic: string;
  };
}

export const podcastData: PodcastUpdate = {
  // 最新回: #8「コードネームは『狐』『狸』『天麩羅』」（2026/12/03配信）
  lastUpdate: "2026-12-03T18:00:00+09:00",
  // 最新エピソードのURL（新しいエピソードを追加したら、これらのURLを更新してください）
  latestEpisode: {
    youtube: "https://youtu.be/iyAlOyFDluU",
    spotify: "https://open.spotify.com/episode/6a4YFCznf59XbalTXwtiYv",
    applePodcast: "https://podcasts.apple.com/jp/podcast/id6805816464?i=1000805437741",
    // 番組ページ（エピソード一覧）へのリンク。最新回の個別URLが分かれば差し替えてください
    amazonMusic: "https://music.amazon.co.jp/podcasts/095e2c54-95fa-4fa5-b8ee-66ef5958dd8c/%E3%81%BB%E3%82%89%E3%81%B5%E3%81%8D%E3%81%95%E3%81%84%E3%81%8A%E3%81%86%E3%81%B0",
  },
};
