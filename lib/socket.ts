import { io, Socket } from "socket.io-client";

const SERVER_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000";

let socket: Socket | null = null;

/**
 * Lazily creates (and reuses) a single Socket.io connection for the whole app.
 * The server is the authority for game state — the client only ever emits
 * intended moves and reacts to broadcasts, never mutates board state itself
 * in online mode.
 */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(SERVER_URL, {
      transports: ["websocket"],
      autoConnect: true,
    });
  }
  return socket;
}

export type ClientToServerEvents = {
  "room:join": (payload: { roomId: string; game: "chess" | "checkers" }) => void;
  "move:make": (payload: { roomId: string; move: unknown }) => void;
  "room:leave": (payload: { roomId: string }) => void;
};

export type ServerToClientEvents = {
  "room:state": (payload: { fen?: string; board?: unknown; turn: string; players: number }) => void;
  "room:full": () => void;
  "room:opponent-joined": () => void;
  "room:opponent-left": () => void;
  "move:applied": (payload: { move: unknown; state: unknown }) => void;
  "error": (payload: { message: string }) => void;
};
