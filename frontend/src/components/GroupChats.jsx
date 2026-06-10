import React, { useContext, useEffect, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import { API, FormAPI } from "../api/general";

const GroupChats = ({ groupId }) => {
  const { currentChat, setCurrentChat } = useContext(GlobalContext);
  const [messages, setMessages] = useState([]);
  const [inputted, setInput] = useState("");
  const [image, setImage] = useState(null);

  useEffect(() => {
    setCurrentChat({ type: "group", id: groupId, messages: [] });
    if (!groupId) return;
    const asyncEffect = async () => {
      const prevChat = (await API("/chats", "PUT", { groupId })).GroupChats;
      setMessages(prevChat);
    };
    asyncEffect();
    return () => {
      setCurrentChat({});
    };
  }, [groupId]);

  const sendMessage = async (imageFile = image?.file || undefined) => {
    if (!inputted) return;
    const formData = new FormData();
    formData.append("groupId", groupId.toString());
    formData.append("body", inputted || "");
    if (imageFile) {
      formData.append("image", imageFile);
    }
    const messageId = (await FormAPI("/chats", formData)).GroupChats;
    // console.log("msgID:", messageId);

    const sent = (await API("/chats", "PUT", { messageId })).GroupChats;
    setCurrentChat((prev) => ({
      ...prev,
      messages: [...(prev.messages || []), sent],
    }));
    setInput("");
    setImage(null);
  };
  // console.log("msg:", messages);
  // console.log("currentChat:", currentChat);

  return (
    <>
      <div>
        {messages.map((message) => {
          return (
            <div key={message.messageId}>
              <p>{message.body}</p>
            </div>
          );
        })}
        {currentChat.messages?.map((msg) => {
          return (
            <div key={msg.messageId}>
              <p>{msg.body}</p>
            </div>
          );
        })}
      </div>
      <input
        type="text"
        placeholder="Type a message..."
        value={inputted}
        onChange={(e) => {
          setInput(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            sendMessage();
          }
        }}
      />
      <button onClick={sendMessage}>Send</button>
    </>
  );
};
export default GroupChats;
