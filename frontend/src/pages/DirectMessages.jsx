import React, { useContext, useEffect, useRef, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import { API, FormAPI } from "../api/general";
import { useParams } from "react-router-dom";
import { formatTimeAgo } from "../utils/helpers";

const DirectMessages = () => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupid} .messages{[] pending messages}
  const { currentChat, setCurrentChat } = useContext(GlobalContext);
  const [messages, setMessages] = useState([]);
  const messagedId = Number(useParams().id) || 0;
  const [inputted, setInput] = useState("");
  const listing = useRef(false);
  useEffect(() => {
    const div = document.getElementById("messages");
    div.scrollTo({
      top: div.scrollHeight,
      behavior: "smooth",
    });
  }, [currentChat.messages, messages]);
  useEffect(() => {
    setCurrentChat({ type: "direct", id: messagedId, messages: [] });
    const asyncEffect = async () => {
      const prevChat = (await API("/dms", "PUT", { userId: messagedId }))
        .DirectMessages;

      setMessages(prevChat.reverse());
    };
    if (!listing.current) {
      window.addEventListener("keypress", (e) => {
        const message = document.getElementById("myMessage").value;
        if (e.key === "Enter") {
          sendMessage(message);
          setInput("");
        }
      });
      listing.current = true;
    }
    asyncEffect();
  }, []);

  const sendMessage = async (text) => {
    if (!inputted && !text) return;
    const formData = new FormData();
    formData.append("userId", messagedId);
    formData.append("body", inputted || text);
    const id = (await FormAPI("/dms", formData)).DirectMessages;

    const sent = (await API("/dms", "PUT", { messageId: id })).DirectMessages;
    setCurrentChat((prev) => ({ ...prev, messages: [...prev.messages, sent] }));
    setInput("");
  };

  return (
    <>
      <div>DirectMessages</div>
      <div className="red-box">
        <div className="blue-box orange-box" id="messages">
          {messages.map((message) => (
            <div key={message.messageId}>
              <p>
                {message.sender.username}: {message.body}
              </p>
              <p>{message.createdAt}</p>
            </div>
          ))}
          {currentChat?.messages &&
            currentChat.messages.map((message) => (
              <div key={message.messageId}>
                <p>
                  {message.sender.username}: {message.body}
                </p>
                <p>{message.createdAt}</p>
              </div>
            ))}
        </div>
        <input
          type="text"
          name="myMessage"
          id="myMessage"
          value={inputted}
          onChange={(e) => {
            setInput(e.target.value);
          }}
        />
        <button id="submit-btn" type="button" onClick={sendMessage}>
          Send
        </button>
      </div>
    </>
  );
};

export default DirectMessages;
