import React, { useContext, useEffect, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import { API, FormAPI } from "../api/general";
import { enrichGroupMessages } from "../utils/helpers";
import { ImageFromBytes } from "./ImageFromBytes";
import defaultPfp from "../assets/images/default_pfp.jpg";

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
      const enriched = await enrichGroupMessages(prevChat);
      setMessages(enriched);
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
    const enrichedSent = await enrichGroupMessages([sent]);
    setCurrentChat((prev) => ({
      ...prev,
      messages: [...(prev.messages || []), enrichedSent[0]],
    }));
    setInput("");
    setImage(null);
  };

  return (
    <>
      <div>
        {messages.map((message) => {
          const sender = message.user.username;
          return (
            <div key={message.messageId}>
              {message.user.avatar ? (
                <ImageFromBytes bytes={message.user.avatar} cName="main-pfp" />
              ) : (
                <img src={defaultPfp} className="main-pfp" />
              )}
              <p>
                {sender}: {message.body}
              </p>
            </div>
          );
        })}
        {currentChat.messages?.map((msg) => {
          const sender = msg.user?.username;
          return (
            <div key={msg.messageId}>
              {msg.user?.avatar ? (
                <ImageFromBytes bytes={msg.user.avatar} cName="main-pfp" />
              ) : (
                <img src={defaultPfp} className="main-pfp" />
              )}
              <p>
                {sender}: {msg.body}
              </p>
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
