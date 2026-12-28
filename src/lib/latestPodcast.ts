import { unstable_cache } from "next/cache";
import { podcastFallbackUpdate, podcastShowLinks, type PodcastLinks } from "../data/podcastData";

interface Episode {
  url: string;
  publishedAt: string;
}

export interface LatestPodcast {
  links: PodcastLinks;
  // 最新回の配信日時（ISO 8601形式）
  lastUpdate: string;
}

// 最新回を確認しに行く間隔（秒）
const REVALIDATE_SECONDS = 1800;

const YOUTUBE_FEED = "https://www.youtube.com/feeds/videos.xml?playlist_id=PLW6lpu5b7DhM";
const APPLE_LOOKUP = "https://itunes.apple.com/lookup?id=6805816464&country=jp&entity=podcastEpisode&limit=5";
const SPOTIFY_EMBED = "https://open.spotify.com/embed/show/7aT9dB4AkeZsbMVdj6raAd";

// 配信先が一時的に落ちている（5xx・タイムアウト）ときに、少し待って取り直す回数
const RETRIES = 1;

async function request(url: string): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    let response: Response | null = null;
    try {
      // キャッシュは下の unstable_cache に任せるため、ここでは毎回取りに行く
      response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    } catch (error) {
      // 通信エラー・タイムアウトは取り直す
      if (attempt >= RETRIES) throw error;
    }
    if (response?.ok) {
      return response;
    }
    // 4xx は取り直しても変わらないのですぐ諦める。5xx は取り直す
    if (response && (response.status < 500 || attempt >= RETRIES)) {
      throw new Error(`${url}: HTTP ${response.status}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

function newest(episodes: Episode[]): Episode {
  const valid = episodes.filter((e) => e.url && !Number.isNaN(Date.parse(e.publishedAt)));
  if (valid.length === 0) {
    throw new Error("エピソードが見つかりません");
  }
  return valid.reduce((a, b) => (Date.parse(b.publishedAt) > Date.parse(a.publishedAt) ? b : a));
}

async function fetchYouTube(): Promise<Episode> {
  const xml = await (await request(YOUTUBE_FEED)).text();
  const entries = xml.split("<entry>").slice(1);
  return newest(
    entries.map((entry) => {
      const id = entry.match(/<yt:videoId>([\w-]+)<\/yt:videoId>/)?.[1];
      return {
        url: id ? `https://youtu.be/${id}` : "",
        publishedAt: entry.match(/<published>([^<]+)<\/published>/)?.[1] ?? "",
      };
    })
  );
}

async function fetchApple(): Promise<Episode> {
  const data: { results: { wrapperType: string; trackViewUrl?: string; releaseDate?: string }[] } =
    await (await request(APPLE_LOOKUP)).json();
  return newest(
    data.results
      .filter((item) => item.wrapperType === "podcastEpisode")
      .map((item) => ({ url: item.trackViewUrl ?? "", publishedAt: item.releaseDate ?? "" }))
  );
}

// Spotifyの公開APIは認証が必要なため、番組の埋め込みページから最新回を読み取る
async function fetchSpotify(): Promise<Episode> {
  const html = await (await request(SPOTIFY_EMBED)).text();
  const id = html.match(/"uri":"spotify:episode:(\w+)"/)?.[1];
  return newest([
    {
      url: id ? `https://open.spotify.com/episode/${id}` : "",
      publishedAt: html.match(/"releaseDate":\{"isoString":"([^"]+)"/)?.[1] ?? "",
    },
  ]);
}

// 取得できた最新回を保存しておき、30分ごとに取り直す。
// 取り直しに失敗したときは、Next.jsが前回取得できた最新回をそのまま使い続ける
// （エラーは捨てられ、保存済みの値が返る）。一度も取得できていないときだけエラーになる。
function keepLastGood(name: string, url: string, fetcher: () => Promise<Episode>): () => Promise<Episode> {
  return unstable_cache(fetcher, ["latest-podcast", name, url], { revalidate: REVALIDATE_SECONDS });
}

const cachedYouTube = keepLastGood("youtube", YOUTUBE_FEED, fetchYouTube);
const cachedApple = keepLastGood("apple", APPLE_LOOKUP, fetchApple);
const cachedSpotify = keepLastGood("spotify", SPOTIFY_EMBED, fetchSpotify);

async function orNull(name: string, episode: Promise<Episode>): Promise<Episode | null> {
  try {
    return await episode;
  } catch (error) {
    console.error(`ポッドキャスト最新回の取得に失敗（${name}）:`, error);
    return null;
  }
}

export async function getLatestPodcast(): Promise<LatestPodcast> {
  const [youtube, apple, spotify] = await Promise.all([
    orNull("YouTube", cachedYouTube()),
    orNull("Apple Podcast", cachedApple()),
    orNull("Spotify", cachedSpotify()),
  ]);

  const times = [youtube, apple, spotify].flatMap((e) => (e ? [Date.parse(e.publishedAt)] : []));

  return {
    links: {
      youtube: youtube?.url ?? podcastShowLinks.youtube,
      spotify: spotify?.url ?? podcastShowLinks.spotify,
      applePodcast: apple?.url ?? podcastShowLinks.applePodcast,
      // Amazon Musicは最新回を取得する手段がないため、番組ページへリンクする
      amazonMusic: podcastShowLinks.amazonMusic,
    },
    lastUpdate: times.length > 0 ? new Date(Math.max(...times)).toISOString() : podcastFallbackUpdate,
  };
}
