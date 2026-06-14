import React, { useContext, useEffect, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import { API, FormAPI } from "../api/general";
import { enrichGroupMessages } from "../utils/helpers";
import { ImageFromBytes } from "./ImageFromBytes";
import defaultPfp from "../assets/images/default_pfp.jpg";
import imgUp from "../assets/icons/img-upload2.svg";
import "./css/GroupChat.css"

const GroupChats = ({ groupId, user }) => {
  const { currentChat, setCurrentChat } = useContext(GlobalContext);
  const [messages, setMessages] = useState([]);
  const [inputted, setInput] = useState("");
  const [image, setImage] = useState(null);
  const [sending, setSending] = useState(false)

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
  if (sending) return

  if (!inputted && !imageFile) return // prevent empty send early

  setSending(true)

  try {
    const formData = new FormData()
    formData.append('groupId', groupId.toString())
    formData.append('body', inputted || '')

    if (imageFile) {
      formData.append('image', imageFile)
    }

    const messageId = (await FormAPI('/chats', formData)).GroupChats
    const sent = (await API('/chats', 'PUT', { messageId })).GroupChats

    const enrichedSent = await enrichGroupMessages([sent])

    setCurrentChat((prev) => ({
      ...prev,
      messages: [...(prev.messages || []), enrichedSent[0]]
    }))

    setInput('')
    setImage(null)

  } catch (err) {
    console.error(err)
  } finally {
    setSending(false)
  }
}
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setImage({
        file,
        url: URL.createObjectURL(file),
      });
    }
  };
  const removeImage = () => {
    setImage(null);
  };

  return (
    <>
      <div className="group-chat-container">
        {messages.map((message) => {
          const sender = message.user.username;
          return (
            <div className={`group-chat-bubble ${message.userId === user.ID ? "sent" : "received"}`} key={message.messageId}>
              {messages.userId !== user.ID && message.user.avatar ? (
                <ImageFromBytes bytes={message.user.avatar} cName="main-pfp" />
              ) : (
                <img src={defaultPfp} className="main-pfp" />
              )}
              <p>
                {sender}: {message.body}
              </p>
              <p>
                {message.timestamp}
              </p>
              {message.hasImage && (
                <ImageFromBytes cName="img-dm" bytes={message.image} />
              )}
            </div>
          );
        })}
        {currentChat.messages?.map((msg) => {
          const sender = msg.user?.username;
          return (
            <div className={`group-chat-bubble ${msg.userId === user.ID ? "sent" : "received"}`} key={msg.messageId}>
              {msg.user?.avatar && msg.userId !== user.ID ? (
                <ImageFromBytes bytes={msg.user.avatar} cName="main-pfp" />
              ) : (
                <img src={defaultPfp} className="main-pfp" />
              )}
              <p>
                {sender}: {msg.body}
              </p>
              <p>
                {msg.timestamp}
              </p>
              {msg.hasImage && (
                <ImageFromBytes cName="img-dm" bytes={msg.image} />
              )}
            </div>
          );
        })}
      </div>
      {image && (
        <div className="image-preview">
          <div className="image-box">
            <img
              className="img-preview"
              loading="lazy"
              src={image.url}
              alt="preview"
            />

            <button
              type="button"
              className="remove-image-btn"
              onClick={removeImage}
            >
              ✕
            </button>
          </div>
        </div>
      )}
      <div>
        <label htmlFor="imgUp" className="upload-icon-dm">
          <img loading="lazy" src={imgUp} alt="upload" />
        </label>
        <input
          type="file"
          id="imgUp"
          hidden
          accept="image/*"
          name="image"
          onChange={(e) => {
            handleImageChange(e);
          }}
        />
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
      </div>
    </>
  );
};
export default GroupChats;
