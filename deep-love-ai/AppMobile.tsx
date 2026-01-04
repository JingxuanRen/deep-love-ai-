import { useState } from "react";
import { GlassButtonMobile } from "./components/mobile/GlassButtonMobile";
import { ChatInterfaceMobile } from "./components/mobile/ChatInterfaceMobile";

export default function AppMobile() {
  const [showChat, setShowChat] = useState(false);

  return (
    <div className="w-full h-screen overflow-hidden">
      {!showChat ? (
        <GlassButtonMobile onClick={() => setShowChat(true)} />
      ) : (
        <ChatInterfaceMobile onBack={() => setShowChat(false)} />
      )}
    </div>
  );
}
