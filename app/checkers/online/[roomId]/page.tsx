import Navbar from "@/components/ui/Navbar";
import CheckersBoard from "@/components/board/CheckersBoard";

export default function CheckersOnlineRoomPage({ params }: { params: { roomId: string } }) {
  return (
    <main className="min-h-screen pb-16">
      <Navbar title="Checkers" subtitle={`Room ${params.roomId}`} />
      <div className="flex justify-center px-4 mt-6">
        <CheckersBoard mode="online" roomId={params.roomId} />
      </div>
    </main>
  );
}
