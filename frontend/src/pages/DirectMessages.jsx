import React, { useContext, useEffect, useRef, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import imgUp from "../assets/icons/img-upload2.svg";
import { API, FormAPI } from "../api/general";
import { Link, useParams } from "react-router-dom";
import {
  enrichDirectMessage,
  formatTimeAgo,
  getUserAndAvatar,
  ObjEqual,
  Sleep,
} from "../utils/helpers";
import { applyTheme, themes } from "../utils/themes";
import { ImageFromBytes } from "../components/ImageFromBytes";
import "./css/DirectMessages.css";
import InlineLoadingCircle from "../components/InlineLoadingCircle";

const cleanDuplicates = (m) => {
  const seen = {};
  const final = m.filter((item) => {
    seen[item.messageId] = (seen[item.messageId] + 1) | 1;
    return seen[item.messageId] <= 1;
  });
  return final;
};

const enrichMessages = async (messages, setMessage) => {
  if (!messages) return;
  if (!messages) return;
  const m = await Promise.all(
    messages.map(async (msg) => await enrichDirectMessage(msg)),
  );
  setMessage(cleanDuplicates(m));

  // setMessage(await enrichDirectMessage(messages));
};
};

const enrichLiveMessages = async (currentChat, setCurrentChat) => {
  if (!currentChat.messages) return;
  // console.log(
  //   "PART OF PROOF",
  //   currentChat.messages.map((m) => ({ ...m })),
  // );

  const enriched = await Promise.all(
    currentChat.messages.map(async (msg) => await enrichDirectMessage(msg)),
  );
  setCurrentChat((prev) => {
    // if (
    //   ObjEqual(
    //     prev.messages.map((m) => ({ ...m })),
    //     enriched.map((m) => ({ ...m })),
    //   )
    // ) {
    //   console.log("FOUND TO BE TRUE <<<<<<>>>>>>");
    //   console.log("PROOF:", prev.messages, enriched);

    //   return prev;
    // }
    // console.log(">>>>>><<<<<< FALSE!!!!");

    return { ...prev, messages: enriched };
  });
};

const scrollBottom = (timeout = 20) => {
  const div = document.getElementById("messages");
  if (!div) return;
  div.scrollTop = div.scrollHeight;
  setTimeout(() => {
    div.scrollTop = div.scrollHeight;
  }, timeout);
};

const scrollToElement = (id, timeout = 0) => {
  const div = document.getElementById(id);
  console.log("SCROLL ELEMENT", div, id);

  if (!div) return;
  setTimeout(() => {
    div.scrollIntoView();
  }, timeout);
};

const messagesPerBatch = 20;

const DirectMessages = ({ user }) => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupId} .messages{[] pending messages}
  const { currentChat, setCurrentChat } = useContext(GlobalContext);
  const [messages, setMessages] = useState([]);
  const messagedId = Number(useParams().id) || 0;
  const [inputted, setInput] = useState("");
  const [image, setImage] = useState(null);
  const listening = useRef(false);
  const [receivedUser, setReceivedUser] = useState(null);
  const [selectedTheme, setSelectedTheme] = useState("defaultBlue");
  const msgsRef = useRef(null);
  const [loading, setLoading] = useState(false);
  // shitty refs:
  const messagesRef = useRef(messages);
  const firstBatch = useRef(true);

  useEffect(() => {
    const saved = localStorage.getItem("dmTheme") || "defaultBlue";
    setSelectedTheme(saved);
    applyTheme(themes[saved]);
  }, []);
    const saved = localStorage.getItem("dmTheme") || "defaultBlue";
    setSelectedTheme(saved);
    applyTheme(themes[saved]);
  }, []);

  useEffect(() => {
    const asyncEffect = async () => {
      const res = await getUserAndAvatar(messagedId);
      setReceivedUser(res);
    };
    asyncEffect();
  }, [messagedId]);
      const res = await getUserAndAvatar(messagedId);
      setReceivedUser(res);
    };
    asyncEffect();
  }, [messagedId]);

  // useEffect(() => {
  // }, [currentChat?.messages]);

  useEffect(() => {
    const asyncEffect = async () => {
      await enrichMessages(messages, setMessages);
      messagesRef.current = messages;
    };
    asyncEffect();
  }, [messages.length]);
  useEffect(() => {
    enrichLiveMessages(currentChat, setCurrentChat);
    scrollBottom();
  }, [currentChat.messages?.length]);

  useEffect(() => {
    setCurrentChat({ type: "direct", id: messagedId, messages: [] });
    if (!listening.current) {
      msgsRef.current?.addEventListener("scroll", scrollHandler);

      window.addEventListener("keypress", (e) => {
        const imageFile =
          document.getElementById("imgUp")?.files[0] || undefined;
        const message = document.getElementById("myMessage").value;
        if (e.key === "Enter") {
          sendMessage(undefined, message, imageFile);
        }
      });
      asyncMessageFetch();
      listening.current = true;
    }
    return () => {
      setCurrentChat({});
      console.log("CLEARING", msgsRef.current);
    };
  }, []);

  const scrollHandler = (e) => {
    if (e.target.scrollTop == 0) {
      asyncMessageFetch().then((targetId) => {
        scrollToElement(`dm-${targetId}`);
      });
    }
  };

  const asyncMessageFetch = async () => {
    setLoading(true);
    const targetId =
      messagesRef.current.length != 0 ? messagesRef.current[0].messageId : 0;
    console.log("{2313443}", targetId);
    console.log("{2313443}", messagesRef.current);
    const data = {
      userId: messagedId,
      targetId,
      steps: -messagesPerBatch,
    };
    const prevChat = (await API("/dms", "PUT", data)).DirectMessages;
    console.log("==PREV==", data, prevChat.reverse());

    // await Sleep(1000)
    setMessages((prev) => {
      const m = [...prevChat.reverse(), ...prev];
      return cleanDuplicates(m);
    });
    setLoading(false);
    return targetId;
  };

  console.log("VIEW POINT", messagesRef.current);

  const sendMessage = async (
    e,
    text = inputted,
    imageFile = image?.file || undefined,
    imageFile = image?.file || undefined,
  ) => {
    // console.log(typeof text, typeof inputted);
    if (!text) return;
    const formData = new FormData();
    formData.append("userId", messagedId.toString());
    formData.append("body", inputted || text || "");
    if (imageFile) {
      formData.append("image", imageFile);
    }
    console.log("image:", imageFile);
    const id = (await FormAPI("/dms", formData)).DirectMessages;

    const sent = (await API("/dms", "PUT", { messageId: id })).DirectMessages;
    setCurrentChat((prev) => ({ ...prev, messages: [...prev.messages, sent] }));
    console.log("*************** SETTING NULL ************");
    setInput("");
    setImage(null);
    const imageEle = document.getElementById("imgUp");
    if (imageEle) imageEle.value = "";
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
  const changeTheme = (themeName) => {
    if (!themes[themeName]) themeName = "defaultBlue";
    applyTheme(themes[themeName]);
    setSelectedTheme(themeName);
    localStorage.setItem("dmTheme", themeName);
  };
  return (
    <>
      <div className="dm-page-layout">
        <DmsUsersList />

        <div className="dm-container">
          {!messagedId ? (
            <>
              <p>Choose the user for the chat</p>
            </>
          ) : (
            <>
              <div className="dm-header">
                <div className="dm-received-info">
                  {receivedUser?.HasAvatar ? (
                    <ImageFromBytes
                      cName="main-pfp"
                      bytes={receivedUser?.avatar}
                    />
                  ) : (
                    <img
                      loading="lazy"
                      className="main-pfp"
                      src={user?.avatar}
                      alt=""
                    />
                  )}
                  <h2>
                    <Link to={`/profile/${receivedUser?.ID}`}>
                      {receivedUser?.Username}
                    </Link>
                  </h2>
                </div>
                <div className="theme-switcher hover-only">
                  <select
                    value={selectedTheme}
                    onChange={(e) => changeTheme(e.target.value)}
                    className="theme-select"
                  >
                    {Object.keys(themes).map((key) => (
                      <option key={key} value={key}>
                        {themes[key].name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

      <div className="chat-dm" id="messages" ref={msgsRef}>
        <InlineLoadingCircle trigger={loading} />
        {messages.map((message) => {
          const isMine = message.sender.userId == user?.ID;
          return (
            <div
              className={isMine ? "sent-dm" : "received-dm"}
              key={message.messageId}
              id={"dm-" + message.messageId.toString()}
            >
              <div className="message-content">
                {message.body && <p>{message.body}</p>}
                {message.image && (
                  <ImageFromBytes cName="img-dm" bytes={message.image} />
                )}
                <span className="dm-time">
                  {message.createdAt.slice(0, 16)}
                </span>
              </div>
            </div>
          );
        })}
        {currentChat.messages?.map((message) => {
          const isMine = message.sender.userId === user?.ID;
          return (
            <div
              className={isMine ? "sent-dm" : "received-dm"}
              key={message.messageId}
            >
              <div className="message-content">
                {message.body && <p>{message.body}</p>}
                {message.image && (
                  <ImageFromBytes cName="img-dm" bytes={message.image} />
                )}
                <span className="dm-time">
                  {message.createdAt.slice(0, 16)}
                </span>
              </div>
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

              <div className="dm-input-area">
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
                  name="myMessage"
                  id="myMessage"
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

                <button id="submit-btn" type="button" onClick={sendMessage}>
                  Send
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};
export default DirectMessages;
