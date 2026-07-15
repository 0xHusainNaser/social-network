import React, { useContext, useEffect, useRef, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import imgUp from "../assets/icons/img-upload2.svg";
import { API, FormAPI } from "../api/general";
import { Link, useNavigate, useParams } from "react-router-dom";
import { enrichDirectMessage, getUserAndAvatar } from "../utils/helpers";
import { applyTheme, themes } from "../utils/themes";
import { ImageFromBytes } from "../components/ImageFromBytes";
import "./css/DirectMessages.css";
import DmsUsersList from "../components/DmsUsersList";
import defaultPfp from "../assets/images/default_pfp.jpg";

import { X } from "lucide-react";
import { GetCurrentDateTime } from "../utils/administrator/funcs";import Loading from "../components/Loading";

const MessagesPerBatch = 10;

const scrollToElement = (id, timeout = 0) => {
  const div = document.getElementById(id);
  console.log("SCROLL ELEMENT", div, id);

  if (!div) return;
  setTimeout(() => {
    div.scrollIntoView();
  }, timeout);
};


const enrichMessages = async (messages, setMessage) => {
  if (!messages) return;
  const m = await Promise.all(
    messages?.map(async (msg) => await enrichDirectMessage(msg)),
  );
  setMessage(m);

  // setMessage(await enrichDirectMessage(messages));
};

const enrichLiveMessages = async (currentChat, setCurrentChat) => {
  if (!currentChat.messages) return;
  const enriched = await Promise.all(
    currentChat.messages?.map(async (msg) => await enrichDirectMessage(msg)),
  );
  setCurrentChat((prev) => ({ ...prev, messages: enriched }));
};

const scrollBottom = (timeout=20) => {
  const div = document.getElementById("messages");
  if (!div) return;
  setTimeout(() => {
    div.scrollTop = div.scrollHeight;
  }, timeout);
};

const deleteMsg = async (message) => {
  await API("/dms", "DELETE", { messageId: message.messageId });
};

const EditMsg = async (messageId) => {};

const DirectMessages = ({ user }) => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupid} .messages{[] pending messages}
  const { currentChat, setCurrentChat } = useContext(GlobalContext);
  const [messages, setMessages] = useState([]);
  const messagedId = Number(useParams().id) || 0;
  const messagedIdRef = useRef(messagedId)
  const [inputted, setInput] = useState("");
  const [image, setImage] = useState(null);
  const [receivedUser, setReceivedUser] = useState(null);
  const [selectedTheme, setSelectedTheme] = useState("defaultBlue");
  const [menu, setMenu] = useState(null);
  const [isEdit, setIsEdit] = useState(false);
  const [editingMessage, setEditingMessage] = useState(null);
  const chatBoxEle = useRef(null);
  const listening = useRef(false);
  const messagesRef = useRef(messages)
  const [loading, setLoading] = useState(false)
  const loadingRef = useRef(loading)
  useEffect(() => {
    messagesRef.current = messages
    messagedIdRef.current = messagedId
  }, [messages])
  useEffect(() => {
    loadingRef.current = loading
  }, [loading])
  useEffect(() => {
    const saved = localStorage.getItem("dmTheme") || "defaultBlue";
    setSelectedTheme(saved);
    applyTheme(themes[saved]);
  }, []);

  const [open, setOpen] = useState(messagedId ? true : false);

  const navigate = useNavigate();

  useEffect(() => {
    const asyncEffect = async () => {
      const res = await getUserAndAvatar(messagedId);
      setReceivedUser(res);
    };
    asyncEffect();
  }, [messagedId]);

  useEffect(() => {
    scrollBottom();
  }, [currentChat?.messages?.length]);

  useEffect(() => {
    if (messages?.length > MessagesPerBatch) return
    scrollBottom();
  }, [messages]);

  useEffect(() => {
    const asyncEffect = async () => {
      await enrichMessages(messages, setMessages);
      await enrichLiveMessages(currentChat, setCurrentChat);
    };
    asyncEffect();
  }, [messages?.length, currentChat.messages?.length]);

  useEffect(() => {
    setCurrentChat({ type: "direct", id: messagedId, messages: [] });
    if (!messagedId) return;
    const asyncEffect = async () => {
      setLoading(true)
      const prevChat = (
        await API("/dms", "PUT", {
          userId: messagedId,
          steps: -MessagesPerBatch,
        })
      ).DirectMessages;

      setMessages(prevChat.reverse());
      setLoading(false)
    };
    asyncEffect();
    return () => {
      setCurrentChat({});
    };
  }, [messagedId]);

  const asyncMessageFetch = async () => {
    
    if (!messagedIdRef.current || messagesRef.current.length == 0 || loadingRef.current) return;
    setLoading(true)
    const targetId = messagesRef.current[0].messageId
    const prevChat = (
      await API("/dms", "PUT", {
        userId: messagedIdRef.current,
        steps: -MessagesPerBatch,
        targetId
      })
    ).DirectMessages.reverse();
    
    if (prevChat.length != 0) setMessages((prev) => [...prevChat, ...prev]);
    setLoading(false)
    return targetId
  };

  const scrollHandler = (e) => {
    if (e.target.scrollTop == 0) {
      asyncMessageFetch().then((targetId) => {
        scrollToElement(`dm-${targetId}`);
      });
    }
  };
  // now we add messages every reload
  useEffect(() => {
    if (listening.current || !chatBoxEle.current) return;
    chatBoxEle.current?.addEventListener("scroll", scrollHandler);

    listening.current = true;
    return () => {
      chatBoxEle.current?.removeEventListener("scroll", scrollHandler);
      listening.current = false;
    }
  }, [listening.current, chatBoxEle.current]);

  useEffect(() => {
    const closeMenu = () => setMenu(null);

    window.addEventListener("click", closeMenu);

    return () => window.removeEventListener("click", closeMenu);
  }, []);

  const sendMessage = async (
    e,
    text = inputted,
    imageFile = image?.file || undefined,
  ) => {
    const formData = new FormData();
    formData.append("body", inputted || text || "");
    if (!text) return;
    if (isEdit && editingMessage) {
      formData.append("messageId", editingMessage.messageId);
      await FormAPI("/dms", formData, "PATCH");

      setCurrentChat((prev) => ({
        ...prev,
        messages: prev.messages?.map((m) =>
          m.messageId === editingMessage.messageId
            ? { ...m, body: inputted }
            : m,
        ),
      }));

      setIsEdit(false);
      setEditingMessage(null);
      setInput("");
      return;
    }
    formData.append("userId", messagedId.toString());
    if (imageFile) {
      formData.append("image", imageFile);
    }
    const messageId = (await FormAPI("/dms", formData)).DirectMessages;

    const sent = (await API("/dms", "PUT", { messageId })).DirectMessages;
    setCurrentChat((prev) => ({
      ...prev,
      messages: [...(prev.messages || []), sent],
    }));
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
  const changeTheme = (themeName) => {
    if (!themes[themeName]) themeName = "defaultBlue";
    applyTheme(themes[themeName]);
    setSelectedTheme(themeName);
    localStorage.setItem("dmTheme", themeName);
  };

  const handleRightClick = (e, message) => {
    e.preventDefault();
    setMenu({
      x: e.clientX - 180,
      y: e.clientY,
      message,
    });
  };

  return (
    <div className="dm-page-layout">
      <DmsUsersList open={open} setOpen={setOpen} />

      <div className={`dm-close-btn ${open && messagedId ? "open" : ""}`}>
        <button
          type="button"
          className="close-dm"
          onClick={() => {
            setOpen(false);
            navigate("/dms");
          }}
        >
          <X />
        </button>
      </div>

      <div
        className="dm-container"
        {...(!messagedId ? { style: { display: "none" } } : {})}
      >
        <>
          <div className="dm-header">
            <div className="dm-received-info">
              {receivedUser?.HasAvatar ? (
                <ImageFromBytes cName="main-pfp" bytes={receivedUser?.avatar} />
              ) : (
                <img
                  loading="lazy"
                  className="main-pfp"
                  src={defaultPfp}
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
                {Object.keys(themes)?.map((key) => (
                  <option key={key} value={key}>
                    {themes[key].name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="chat-dm" id="messages" ref={chatBoxEle}>
            {loading && <Loading />}
            {messages?.map((message) => {
              const isMine = message.sender.userId == user?.ID;

              return (
                <div
                  className={isMine ? "sent-dm" : "received-dm"}
                  key={message.messageId}
                  onContextMenu={
                    isMine ? (e) => handleRightClick(e, message) : undefined
                  }
                  id={`dm-${message.messageId}`}
                >
                  <div className="message-content">
                    {message.body && <p>{message.body}</p>}

                    {message.hasImage && (
                      <ImageFromBytes
                        cName="img-dm"
                        bytes={message.image}
                        // onLoad={()=>{if(messages?.length != MessagesPerBatch)scrollBottom()}}
                      />
                    )}

                    <span className="dm-time">
                      {message.createdAt?.slice(0, 16)}
                    </span>
                  </div>
                </div>
              );
            })}

            {currentChat.messages?.map((message) => {
              const isMine = message.sender?.userId === user?.ID;

              return (
                <div
                  className={isMine ? "sent-dm" : "received-dm"}
                  key={message.messageId}
                  onContextMenu={
                    isMine ? (e) => handleRightClick(e, message) : undefined
                  }
                >
                  <div className="message-content">
                    {message.body && <p>{message.body}</p>}

                    {message.hasImage && (
                      <ImageFromBytes
                        cName="img-dm"
                        bytes={message.image}
                        onLoad={scrollBottom}
                      />
                    )}

                    <span className="dm-time">
                      {message.createdAt?.slice(0, 16)}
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
              onChange={handleImageChange}
            />

            <input
              type="text"
              name="myMessage"
              id="myMessage"
              placeholder="Type a message..."
              value={inputted}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage(e);
                }
              }}
            />
            {isEdit && (
              <X
                onClick={() => {
                  setIsEdit(false);
                  setEditingMessage(null);
                  setInput("");
                }}
              ></X>
            )}
            <button id="submit-btn" type="button" onClick={sendMessage}>
              {isEdit ? "Update" : "Send"}
            </button>
          </div>
        </>
      </div>
      {menu && (
        <div
          className="context-menu"
          style={{
            top: menu.y,
            left: menu.x,
          }}
        >
          <button
            disabled={
              new Date(GetCurrentDateTime().replace(" ", "T") + "Z") >
              new Date(menu.message.TimeToEdit.replace(" ", "T") + "Z")
            }
            onClick={() => {
              setIsEdit(true);
              setEditingMessage(menu.message);
              setInput(menu.message.body);
            }}
          >
            Edit
          </button>
          <button
            disabled={
              new Date(GetCurrentDateTime().replace(" ", "T") + "Z") >
              new Date(menu.message.TimeToEdit.replace(" ", "T") + "Z")
            }
            className="danger"
            onClick={async () => {
              try {
                await deleteMsg(menu.message);

                setMessages((prev) =>
                  prev.filter(
                    (msg) => msg.messageId !== menu.message.messageId,
                  ),
                );

                setCurrentChat((prev) => ({
                  ...prev,
                  messages: prev.messages?.filter(
                    (msg) => msg.messageId !== menu.message.messageId,
                  ),
                }));

                setMenu(null);
              } catch (error) {}
            }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
};
export default DirectMessages;
