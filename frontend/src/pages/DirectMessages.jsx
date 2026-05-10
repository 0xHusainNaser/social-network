import React, { useContext, useEffect, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import { API } from "../api/general";
import { useParams } from "react-router-dom";
import { formatTimeAgo } from "../utils/helpers";

const DirectMessages = () => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupid} .messages{[] pending messages}
  const { currentChat, setCurrentChat } = useContext(GlobalContext);
  const [messages, setMessages] = useState([]);
  const messagedId = Number(useParams().id) || 0;
  useEffect(() => {
    setCurrentChat({ type: "direct", id: messagedId, messages: [] });
    const asyncEffect = async () => {
      const prevChat = (await API("/dms", "PUT", { userId: messagedId }))
        .DirectMessages;
      console.log("prevMsg:", prevChat);

      setMessages(prevChat.reverse());
    };
    asyncEffect();
  }, []);

  return (
    <>
      <div>DirectMessages</div>
      <div>
        {messages.map((message) => (
          <>
            <p key={message.messageId}>
              {message.sender.username}: {message.body}
            </p>
            <p>{formatTimeAgo(message.createdAt)}</p>
          </>
        ))}
        {currentChat?.messages &&
          currentChat.messages.map((message) => (
            <p key={message.messageId}>
              {message.sender.username}: {message.body}
            </p>
          ))}
        <input type="text" name="myMessage" id="myMessage" />
      </div>
    </>
  );
};

export default DirectMessages;
