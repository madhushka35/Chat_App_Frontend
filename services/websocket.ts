
let socket: WebSocket | null = null;

type Listener = (data: any) => void;

const listeners = new Set<Listener>();

export const connectSocket = (userId: number) => {
  if (socket) {
    socket.close();
  }

  const wsURL = (process.env.EXPO_PUBLIC_API_URL as string).replace("http://", "ws://").replace(
    "https://",
    "wss://",
  );

  socket = new WebSocket(wsURL);

  socket.onopen = () => {
    console.log("✅ WebSocket Connected");

    socket?.send(
      JSON.stringify({
        type: "register",

        userId,
      }),
    );
  };

  socket.onerror = (err) => {
    console.log("Socket Error", err);
  };

  socket.onclose = () => {
    console.log("Socket Closed");
  };

  socket.onmessage = (event) => {
    let data;

    try {
      data = JSON.parse(event.data);
    } catch {
      return;
    }

    listeners.forEach((listener) => listener(data));
  };

  return socket;
};

export const getSocket = () => socket;

export const sendSocketMessage = (data: any) => {
  socket?.send(JSON.stringify(data));
};

export const addSocketListener = (listener: Listener) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};
