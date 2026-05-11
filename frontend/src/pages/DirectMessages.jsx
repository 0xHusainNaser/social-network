import React, { useContext, useEffect, useRef, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import imgUp from "../assets/icons/img-upload2.svg";
import { API, FormAPI } from "../api/general";
import { useParams } from "react-router-dom";
import { enrichDirectMessage, formatTimeAgo } from "../utils/helpers";
import { ImageFromBytes } from "../components/ImageFromBytes";

const enrichMessages = async (messages, setMessage) => {
  if (!messages) return;
  const m = await Promise.all(
    messages.map(async (msg) => await enrichDirectMessage(msg)),
  );
  setMessage(m);

  // setMessage(await enrichDirectMessage(messages));
};

const enrichLiveMessages = async (currentChat, setCurrentChat) => {
  if (!currentChat.messages) return;
  const enriched = await Promise.all(
    currentChat.messages.map(async (msg) => await enrichDirectMessage(msg)),
  );
  setCurrentChat((prev) => ({ ...prev, messages: enriched }));
};

const scrollBottom = () => {
  const div = document.getElementById("messages");
  if (!div) return;
  setTimeout(() => {
    div.scrollTop = div.scrollHeight;
  }, 20);
};

const DirectMessages = () => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupid} .messages{[] pending messages}
  const { currentChat, setCurrentChat } = useContext(GlobalContext);
  const [messages, setMessages] = useState([]);
  const messagedId = Number(useParams().id) || 0;
  const [inputted, setInput] = useState("");
  const [image, setImage] = useState(null);
  const listing = useRef(false);

  useEffect(() => {
    scrollBottom();
  }, [messages, currentChat?.messages]);

  useEffect(() => {
    const assyncEffect = async () => {
      await enrichMessages(messages, setMessages);
      await enrichLiveMessages(currentChat, setCurrentChat);
    };
    assyncEffect();
  }, [messages.length, currentChat.messages?.length]);

  useEffect(() => {
    setCurrentChat({ type: "direct", id: messagedId, messages: [] });
    const asyncEffect = async () => {
      const prevChat = (await API("/dms", "PUT", { userId: messagedId }))
        .DirectMessages;

      setMessages(prevChat.reverse());
    }; 
    if (!listing.current) {
      window.addEventListener("keypress", (e) => {
        const imageFile = document.getElementById('imgUp')?.files[0] || undefined 
        const message = document.getElementById("myMessage").value;
        if (e.key === "Enter") {
          sendMessage(undefined, message, imageFile);
        }
      });
      listing.current = true;
    }
    asyncEffect();
    return ()=>{setCurrentChat({})}
  }, []);

  const sendMessage = async (e, text = inputted, imageFile= image?.file || undefined) => {
    console.log(typeof text,  typeof inputted)
    if (!text) return
    const formData = new FormData();
    formData.append("userId", messagedId);
    formData.append("body", inputted || text || '');
    if (imageFile) {
      formData.append("image", imageFile);
    }
    console.log("image:", imageFile);
    const id = (await FormAPI("/dms", formData)).DirectMessages;

    const sent = (await API("/dms", "PUT", { messageId: id })).DirectMessages;
    setCurrentChat((prev) => ({ ...prev, messages: [...prev.messages, sent] }));
    setInput("");
    setImage(null);
  };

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
      <div>DirectMessages</div>
      <div className="red-box">
        <div className="blue-box orange-box" id="messages">
          {messages.map((message) => {
            return (
              <div key={message.messageId}>
                <p>
                  {message.sender.username}: {message.body}
                </p>
                <p>{message.createdAt}</p>
                {message.image && (
                  <ImageFromBytes bytes={message.image} onLoad={scrollBottom} />
                )}
              </div>
            );
          })}
          {currentChat?.messages &&
            currentChat.messages.map((message) => {
              return (
                <div key={message.messageId}>
                  <p>
                    {message.sender.username}: {message.body}
                  </p>
                  <p>{message.createdAt}</p>
                  {message.image && (
                    <ImageFromBytes
                      bytes={message.image}
                      onLoad={scrollBottom}
                    />
                  )}
                </div>
              );
            })}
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
        {image && (
          <div className="image-preview">
            <div className="image-box">
              <img loading="lazy" src={image.url} alt="preview" />

              <button type="button" onClick={removeImage}>
                ✕
              </button>
            </div>
          </div>
        )}
        <div className="submit-post-div">
          <label htmlFor="imgUp" className="upload-icon">
            <img loading="lazy" src={imgUp} alt="upload" />
          </label>
          <input
            type="file"
            id="imgUp"
            style={{ display: "none" }}
            accept="image/*"
            name="image"
            onChange={(e) => {
              handleImageChange(e);
            }}
          />
        </div>
        <button id="submit-btn" type="button" onClick={sendMessage}>
          Send
        </button>
      </div>
    </>
  );
};

export default DirectMessages;
