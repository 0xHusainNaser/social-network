import React, { useContext, useEffect, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import { API } from "../api/general";
import { useParams } from "react-router-dom";

const DirectMessages = () => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupid} .messages{[] pending messages}
  const { currentChat, setCurrentChat } = useContext(GlobalContext);
  const [messages, setMessages] = useState([]);
  const messagedId = Number(useParams().id) || 0;
  useEffect(() => {
    setCurrentChat({ type: "direct", id: 2, messages: [] });
    const asyncEffect = async () => {
      const prevChat = (await API("/dms", "PUT", { userId: messagedId }))
        .DirectMessages;
      setMessages(prevChat.reverse());
    };
    asyncEffect();
  }, []);

  return (
    <>
      <div>DirectMessages</div>
      {messages.map((message) => (
        <p key={message.messageId}>
          {message.sender.username}: {message.body}
        </p>
      ))}
      {currentChat?.messages &&
        currentChat.messages.map((message) => (
            <p key={message.messageId}>
              {message.sender.username}: {message.body}
            </p>
        ))}
    </>
  );
};

export default DirectMessages;
