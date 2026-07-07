import Navbar from "@/components/ui/Navbar";
import RoomGate from "@/components/ui/RoomGate";

export default function CheckersOnlineLobby() {
  return (
    <main className="min-h-screen flex flex-col items-center pb-16">
      <Navbar title="Checkers" subtitle="Online" />
      <div className="flex justify-center px-4 mt-10 w-full">
        <RoomGate game="checkers" />
      </div>
    </main>
  );
}
