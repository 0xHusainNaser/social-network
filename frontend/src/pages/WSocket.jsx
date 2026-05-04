import React, { useEffect, useState } from "react";
import Notify from "../components/notify";
import './css/WSocket.css'

const WSocket = () => {
  const [messages, setMessages] = useState([]);
  const [ws, setWs] = useState(null);

  useEffect(() => {
    const websocket = new WebSocket("http://localhost:9090/api/ws");
    setWs(websocket);

    websocket.onopen = () => console.log("Connected to the WebSocket!");
    websocket.onmessage = (event) => {
      console.log("NEW MESSAGE:", event.data);
      setMessages((oldMessages) => [JSON.parse(event.data), ...oldMessages]);
    };
    websocket.onclose = () => console.log("Disconnected from the WebSocket!");
  }, []);
  useEffect(() => {
    console.log("messages");
    console.log(messages);
  }, [messages]);

  return (
    <>
      <div className="inbox">
        {messages.map((message) => {
          return (
            <Notify
              key={`${message.category}_${message.objectId}`}
              message={message}
              setter={setMessages}
            />
          );
        })}
      </div>
    </>
  );
};

export default WSocket;
