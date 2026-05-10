import React, { useContext, useEffect, useRef, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import imgUp from "../assets/icons/img-upload2.svg";
import { API, FormAPI } from "../api/general";
import { useParams } from "react-router-dom";
import { enrichDirectMessage, formatTimeAgo } from "../utils/helpers";
import { ImageFromBytes } from "../components/ImageFromBytes";

const enrichMessages = async (messages, setMessage) => {
  console.log("msgs:", messages);
  const m = await Promise.all(
    messages.map(async (msg) => await enrichDirectMessage(msg)),
  );

  console.log(m);
  setMessage(m)

  // setMessage(await enrichDirectMessage(messages));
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
          setImage(null);
          setInput("");
        }
      });
      listing.current = true;
    }
    asyncEffect();
  }, []);

  useEffect(() => {
    const assyncEffect = async () => {
      await enrichMessages(messages, setMessages);
    };
    assyncEffect();
  }, [messages.length]);

  const sendMessage = async (text) => {
    if (!inputted && !text) return;
    const formData = new FormData();
    formData.append("userId", messagedId);
    formData.append("body", inputted || text);
    if (image) {
      formData.append("image", image.file);
    }
    console.log("image:", image);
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
          {messages.map((message) => (
            <div key={message.messageId}>
              <p>
                {message.sender.username}: {message.body}
              </p>
              <p>{message.createdAt}</p>
              {message.image && <ImageFromBytes bytes={message.image} />}
            </div>
          ))}
          {currentChat?.messages &&
            currentChat.messages.map((message) => (
              <div key={message.messageId}>
                <p>
                  {message.sender.username}: {message.body}
                </p>
                <p>{message.createdAt}</p>
                {message.image && <ImageFromBytes bytes={message.image} />}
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
