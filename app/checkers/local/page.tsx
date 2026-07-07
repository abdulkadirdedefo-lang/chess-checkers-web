import Navbar from "@/components/ui/Navbar";
import CheckersBoard from "@/components/board/CheckersBoard";

export default function CheckersLocalPage() {
  return (
    <main className="min-h-screen pb-16">
      <Navbar title="Checkers" subtitle="Local · pass and play" />
      <div className="flex justify-center px-4 mt-6">
        <CheckersBoard mode="local" />
      </div>
    </main>
  );
}
