import Navbar from "@/components/ui/Navbar";
import ChessBoard from "@/components/board/ChessBoard";

export default function ChessOnlineRoomPage({ params }: { params: { roomId: string } }) {
  return (
    <main className="min-h-screen pb-16">
      <Navbar title="Chess" subtitle={`Room ${params.roomId}`} />
      <div className="flex justify-center px-4 mt-6">
        <ChessBoard mode="online" roomId={params.roomId} />
      </div>
    </main>
  );
}
