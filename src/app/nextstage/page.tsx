import Image from "next/image";
import { stagesData } from "@/data/stagesData";
import TicketLink from "@/components/TicketLink";

export const metadata = {
  title: "NextStage | 劇団さいおうば公式サイト",
  description: "劇団さいおうばの次回公演情報",
};

export default function NextStage() {
  // 最新の公演情報を取得（IDが最大のもの）
  const latestStage = stagesData.reduce((prev, current) =>
    (prev.id > current.id) ? prev : current
  );

  return (
    <div>
      {/* ヘッダー */}
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-6 sm:mb-8 text-white font-heading-en">NEXTSTAGE</h1>
        <div className="h-4 sm:h-6"></div>
        <hr className="mb-6 sm:mb-8 bg-white" />
      </div>

      {/* コンテンツエリア */}
      <div className="container mx-auto px-4 sm:px-6 pb-6 sm:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white p-6 sm:p-8 rounded-lg mb-6 sm:mb-8 shadow-lg">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-4 sm:mb-6 text-gray-800 font-subheading-ja whitespace-pre-line">
              {latestStage.title}
            </h1>

            {/* サムネイル画像をタイトルの下に配置 */}
            {latestStage.thumbnailImages && latestStage.thumbnailImages.length > 0 && (
              <>
                <div className="h-4 sm:h-6"></div>
                <div className="flex justify-center mb-6 sm:mb-8">
                  <div className="max-w-2xl w-full">
                    {latestStage.thumbnailImages.map((img, index) => (
                      <Image
                        key={index}
                        src={img}
                        alt={`Thumbnail ${index + 1}`}
                        width={800}
                        height={450}
                        className="w-full h-auto rounded shadow-md"
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            <p className="text-lg sm:text-xl font-bold mb-4 text-left text-gray-700 font-body-ja">{latestStage.subtitle}</p>
            <div className="h-4 sm:h-6"></div>

            <div className="text-xl sm:text-2xl font-bold mb-4 text-gray-800 font-subheading-ja">あらすじ</div>
            <div className="h-2 sm:h-3"></div>
            <p className="text-sm sm:text-base md:text-lg mb-6 whitespace-pre-line leading-relaxed text-gray-700 font-body-ja">
              {latestStage.synopsis}
            </p>

            <div className="h-6 sm:h-8 md:h-10"></div>
            {latestStage.playwright ? (
              <>
                <div className="text-lg sm:text-xl font-bold mb-2 text-gray-800 font-subheading-ja">【脚本】</div>
                <div className="text-sm sm:text-base md:text-lg mb-4 text-gray-700 font-body-ja">{latestStage.playwright}</div>
                <div className="h-2 sm:h-3"></div>
                <div className="text-lg sm:text-xl font-bold mb-2 text-gray-800 font-subheading-ja">【演出】</div>
                <div className="text-sm sm:text-base md:text-lg mb-4 text-gray-700 font-body-ja">{latestStage.director}</div>
              </>
            ) : (
              <>
                <div className="text-lg sm:text-xl font-bold mb-2 text-gray-800 font-subheading-ja">【作・演出】</div>
                <div className="text-sm sm:text-base md:text-lg mb-4 text-gray-700 font-body-ja">{latestStage.director}</div>
              </>
            )}

            <div className="h-2 sm:h-3"></div>
            <div className="text-lg sm:text-xl font-bold mb-2 text-gray-800 font-subheading-ja">【出演】</div>
            <div className="h-2 sm:h-3"></div>
            <div className="text-sm sm:text-base md:text-lg mb-4 text-gray-700 font-body-ja">
              {latestStage.cast.map((actor, index) => (
                <div key={index}>{actor}</div>
              ))}
            </div>

            <div className="h-2 sm:h-3"></div>
            <div className="text-lg sm:text-xl font-bold mb-2 text-gray-800 font-subheading-ja">【スタッフ】</div>
            {latestStage.staff.map((staff, index) => (
              <div key={index} className="mb-2 text-sm sm:text-base md:text-lg text-gray-700 font-body-ja">
                <span className="font-bold">{staff.role}: </span>
                <span>{staff.names}</span>
              </div>
            ))}

            <div className="h-2 sm:h-3"></div>
            <div className="text-lg sm:text-xl font-bold mb-2 text-gray-800 font-subheading-ja">【会場】</div>
            <div className="text-sm sm:text-base md:text-lg mb-4 text-gray-700 font-body-ja">{latestStage.venue}</div>

            <div className="h-2 sm:h-3"></div>
            <div className="text-lg sm:text-xl font-bold mb-2 text-gray-800 font-subheading-ja">【公演日程】</div>
            <div className="text-sm sm:text-base md:text-lg mb-3 text-gray-700 font-body-ja">
              <div className="space-y-2">
                <p>1月23日(土) 14:30開演<span className="inline-block">(同時上演：芝居紳士)</span></p>
                <p>1月26日(火) 15:00開演<span className="inline-block">(同時上演：譜面絵画)</span></p>
                <p>1月29日(金) 18:30開演<span className="inline-block">(同時上演：オパンポン創造社)</span></p>
              </div>
              <div className="h-3"></div>
              <p className="text-xs sm:text-sm text-gray-600">※開場は開演の30分前</p>
              <p className="text-xs sm:text-sm text-gray-600">※上演時間は1団体につき45分程度</p>
              <p className="text-xs sm:text-sm text-gray-600">※公演は2団体・休憩併せて140分程度</p>
            </div>

            <div className="h-2 sm:h-3"></div>
            <div className="text-lg sm:text-xl font-bold mb-2 text-gray-800 font-subheading-ja">【料金】</div>
            <div className="text-sm sm:text-base md:text-lg mb-4 text-gray-700 font-body-ja">
              <p>一般:3000円</p>
              <p>U-25:1500円</p>
              <p>高校生以下:1000円</p>
              <div className="h-3"></div>
              <p className="text-xs sm:text-sm text-gray-600">※前売・当日共／税込／自由席</p>
              <p className="text-xs sm:text-sm text-gray-600">※「U-25」チケットは、公演観劇日時点で25歳以下の方が対象</p>
              <p className="text-xs sm:text-sm text-gray-600">※「高校生以下」チケットは、小学生・中学生・高校生の方が対象</p>
            </div>
            {/* フライヤー画像を料金の下に配置 */}
            {latestStage.flyerImages && latestStage.flyerImages.length > 0 && (
              <>
                <div className="h-4 sm:h-6"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {latestStage.flyerImages.map((img, index) => (
                    <Image
                      key={index}
                      src={img}
                      alt={`Flyer ${index + 1}`}
                      width={600}
                      height={800}
                      className="w-full h-auto rounded shadow-md"
                    />
                  ))}
                </div>
              </>
            )}

            {/* 予約リンク */}
            <div className="h-4 sm:h-6"></div>
            <TicketLink />
            <div className="mt-4 text-xs sm:text-sm text-gray-600 font-body-ja space-y-1">
              <p>※「劇団さいおうば」扱いをご選択いただくと、当劇団にチケットバックが発生します。(お支払い料金は変わりません)</p>
              <p>※購入にはFANY IDの登録が必要です。新規登録後は、再度上記リンクよりお申し込みください。</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
