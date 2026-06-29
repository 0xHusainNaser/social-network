import React, { useContext, useEffect, useState } from "react";
import { GlobalContext } from "../components/GlobalContext";
import imgUp from "../assets/icons/img-upload2.svg";
import { API, FormAPI } from "../api/general";
import { Link, useNavigate, useParams } from "react-router-dom";
import { enrichDirectMessage, getUserAndAvatar } from "../utils/helpers";
import { applyTheme, themes } from "../utils/themes";
import { ImageFromBytes } from "../components/ImageFromBytes";
import "./css/DirectMessages.css";
import DmsUsersList from "../components/DmsUsersList";
import {X} from 'lucide-react';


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

const DirectMessages = ({ user }) => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupid} .messages{[] pending messages}
  const { currentChat, setCurrentChat } = useContext(GlobalContext);
  const [messages, setMessages] = useState([]);
  const messagedId = Number(useParams().id) || 0;
  const [inputted, setInput] = useState("");
  const [image, setImage] = useState(null);
  const [receivedUser, setReceivedUser] = useState(null);
  const [selectedTheme, setSelectedTheme] = useState("defaultBlue");
  useEffect(() => {
    const saved = localStorage.getItem("dmTheme") || "defaultBlue";
    setSelectedTheme(saved);
    applyTheme(themes[saved]);
  }, []);
  const [open, setOpen] = useState(user ? true : false);
  const[close,setClose] = useState(false);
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
  }, [messages, currentChat?.messages]);

  useEffect(() => {
    const asyncEffect = async () => {
      await enrichMessages(messages, setMessages);
      await enrichLiveMessages(currentChat, setCurrentChat);
    };
    asyncEffect();
  }, [messages.length, currentChat.messages?.length]);

  useEffect(() => {
    setCurrentChat({ type: "direct", id: messagedId, messages: [] });
        if (!messagedId) return;
    const asyncEffect = async () => {
      const prevChat = (await API("/dms", "PUT", { userId: messagedId }))
        .DirectMessages;

      setMessages(prevChat.reverse());
    };
    asyncEffect();
    return () => {
      setCurrentChat({});
    };
  }, [messagedId]);

  const sendMessage = async (
    e,
    text = inputted,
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
    // console.log("image:", imageFile);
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
//   return (
//     <>
//       <div className="dm-page-layout">
//         <DmsUsersList open={open} setOpen={setOpen} />

//         <div className="dm-container" {...(!messagedId ? { style: { display: "none" } } : {})}>
//             <>
//             <div className={`dm-close-btn ${open ? "open" : ""}`}>
//             <button 
//                   type="button"
//                   className="close-dm"
//                   onClick={() => {setOpen(false), navigate("/dms")}}
//                 >
//                   x
//                 </button>
//             </div>

//               <div className="dm-header">
//                 <div className="dm-received-info">
//                   {receivedUser?.HasAvatar ? (
//                     <ImageFromBytes
//                       cName="main-pfp"
//                       bytes={receivedUser?.avatar}
//                     />
//                   ) : (
//                     <img
//                       loading="lazy"
//                       className="main-pfp"
//                       src={user?.avatar}
//                       alt=""
//                     />
//                   )}
//                   <h2>
//                     <Link to={`/profile/${receivedUser?.ID}`}>
//                       {receivedUser?.Username}
//                     </Link>
//                   </h2>
//                 </div>
//                 <div className="theme-switcher hover-only">
//                   <select
//                     value={selectedTheme}
//                     onChange={(e) => changeTheme(e.target.value)}
//                     className="theme-select"
//                   >
//                     {Object.keys(themes).map((key) => (
//                       <option key={key} value={key}>
//                         {themes[key].name}
//                       </option>
//                     ))}
//                   </select>
                  
                 
//                 </div>
               
//               </div>

//               <div className="chat-dm" id="messages">
//                 {messages.map((message) => {
//                   const isMine = message.sender.userId == user?.ID;
//                   return (
//                     <div
//                       className={isMine ? "sent-dm" : "received-dm"}
//                       key={message.messageId}
//                     >
//                       <div className="message-content">
//                         {message.body && <p>{message.body}</p>}
//                         {message.hasImage && (
//                           <ImageFromBytes
//                             cName="img-dm"
//                             bytes={message.image}
//                             onLoad={scrollBottom}
//                           />
//                         )}
//                         <span className="dm-time">
//                           {message.createdAt?.slice(0, 16)}
//                         </span>
//                       </div>
//                     </div>
//                   );
//                 })}
//                 {currentChat.messages?.map((message) => {
//                   const isMine = message.sender?.userId === user?.ID;
//                   return (
//                     <div
//                       className={isMine ? "sent-dm" : "received-dm"}
//                       key={message.messageId}
//                     >
//                       <div className="message-content">
//                         {message.body && <p>{message.body}</p>}
//                         {message.hasImage && (
//                           <ImageFromBytes
//                             cName="img-dm"
//                             bytes={message.image}
//                             onLoad={scrollBottom}
//                           />
//                         )}
//                         <span className="dm-time">
//                           {message.createdAt?.slice(0, 16)}
//                         </span>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               {image && (
//                 <div className="image-preview">
//                   <div className="image-box">
//                     <img
//                       className="img-preview"
//                       loading="lazy"
//                       src={image.url}
//                       alt="preview"
//                     />

//                     <button
//                       type="button"
//                       className="remove-image-btn"
//                       onClick={removeImage}
//                     >
//                       ✕
//                     </button>
//                   </div>
//                 </div>
//               )}

//               <div className="dm-input-area">
//                 <label htmlFor="imgUp" className="upload-icon-dm">
//                   <img loading="lazy" src={imgUp} alt="upload" />
//                 </label>

//                 <input
//                   type="file"
//                   id="imgUp"
//                   hidden
//                   accept="image/*"
//                   name="image"
//                   onChange={(e) => {
//                     handleImageChange(e);
//                   }}
//                 />

//                 <input
//                   type="text"
//                   name="myMessage"
//                   id="myMessage"
//                   placeholder="Type a message..."
//                   value={inputted}
//                   onChange={(e) => {
//                     setInput(e.target.value);
//                   }}
//                   onKeyDown={(e) => {
//                     if (e.key === "Enter") {
//                       sendMessage();
//                     }
//                   }}
//                 />

//                 <button id="submit-btn" type="button" onClick={sendMessage}>
//                   Send
//                 </button>
//               </div>
//             </>
//         </div>
//       </div>
//     </>
//   );
// };
return (
  <>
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

          <div className="chat-dm" id="messages">
            {messages.map((message) => {
              const isMine = message.sender.userId == user?.ID;

              return (
                <div
                  className={isMine ? "sent-dm" : "received-dm"}
                  key={message.messageId}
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

            {currentChat.messages?.map((message) => {
              const isMine = message.sender?.userId === user?.ID;

              return (
                <div
                  className={isMine ? "sent-dm" : "received-dm"}
                  key={message.messageId}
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

            <button id="submit-btn" type="button" onClick={sendMessage}>
              Send
            </button>
          </div>
        </>
      </div>
    </div>
  </>
);
}
export default DirectMessages;
