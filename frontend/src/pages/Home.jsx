import { use, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PagePosts } from "../components/PagePosts.jsx";
import "./css/Home.css";
import { User } from "lucide-react";
import Users from "../components/Users.jsx";

export const Home = ({ user, setUser }) => {
  return (
    <>
      <div className="home-layout">
        <div id="home">
          <PagePosts user={user} />
        </div>
        <div className="users-list">
          <Users />
        </div>
      </div>
    </>
  );
};
