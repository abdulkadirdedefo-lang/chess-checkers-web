import Navbar from "@/components/ui/Navbar";
import ChessBoard from "@/components/board/ChessBoard";

export default function ChessLocalPage() {
  return (
    <main className="min-h-screen pb-16">
      <Navbar title="Chess" subtitle="Local · pass and play" />
      <div className="flex justify-center px-4 mt-6">
        <ChessBoard mode="local" />
      </div>
    </main>
  );
}
