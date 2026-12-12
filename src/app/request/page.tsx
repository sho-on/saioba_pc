import type { Metadata } from "next";
import RequestForm from "@/components/RequestForm";

export const metadata: Metadata = {
  title: "サイト更新の依頼 | 劇団さいおうば公式サイト",
  robots: { index: false, follow: false },
};

export default function RequestPage() {
  return (
    <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-6 sm:mb-8 text-white font-subheading-ja">
        サイト更新の依頼
      </h1>
      <RequestForm />
    </div>
  );
}
