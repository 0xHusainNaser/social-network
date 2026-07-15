import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { Search } from "lucide-react";
import { Link } from "react-router-dom";
import { getUserAndAvatar } from "../utils/helpers";

const Users = () => {
  const [username, setUsername] = useState("");
  const [allUsers, setAllUsers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const asyncEffect = async () => {
      try {
        const data = (await API("/users")).Users;
        setAllUsers(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    asyncEffect();
  }, []);
  const users = Object.entries(allUsers);
  const handleChange = (event) => {
    setUsername(event.target.value);
  };
  const filteredUsers = users.filter(([id, user]) =>
    user.toLowerCase().startsWith(username.toLowerCase()),
  );

  return (
    <>
      <div>
        <div className="search-box home">
          <Search className="search-icon home" />
          <input
            type="text"
            placeholder="Search users..."
            value={username}
            onChange={handleChange}
          />
        </div>
        {loading ? (
          <div className="">Loading users...</div>
        ) : username ? (
          filteredUsers.map(([id, user]) => {
            return (
              <div>
                <Link className="user-link" to={`/profile/${id}`}>
                  {user}
                </Link>
              </div>
            );
          })
        ) : (
          <></>
        )}
      </div>
    </>
  );
};

export default Users;
