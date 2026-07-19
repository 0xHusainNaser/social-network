import { Routes, Route, useNavigate } from "react-router-dom";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { useContext, useEffect, useState } from "react";
import { VerifyEmail } from "./pages/VerifyEmail";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { Layout } from "./components/Layout";
import { LoginIntra } from "./pages/LoginIntra.jsx";
import ErrorNotFound from "./pages/errors.jsx";
import Notifications from "./pages/Notifications.jsx";
import { getUserAndAvatar } from "./utils/helpers.js";
import Profile from "./pages/Profile.jsx";
import Post from "./pages/Post.jsx";
import WSocket from "./pages/WSocket.jsx";
import Admin from "./pages/Admin.jsx";
import DirectMessages from "./pages/DirectMessages.jsx";
import Groups from "./pages/Groups.jsx";
import Group from "./pages/Group.jsx";
import { middleWareContext } from "./components/Middleware.jsx";

function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const { permit } = useContext(middleWareContext);
  useEffect(() => {
    const asyncEffect = async () => {
      try {
        const res = await getUserAndAvatar(0);
        setUser(res);
      } catch (error) {}
    };
    asyncEffect();
  }, []);

  return (
    <Routes>
      {/* ❌ No sidebar */}
      <Route path="/login" element={<Login setUser={setUser} />} />
      <Route path="/login/intra" element={<LoginIntra setUser={setUser} />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify" element={<VerifyEmail />} />

      <Route
        path="/error/maintenance"
        element={
          <ErrorNotFound
            statusCode={503}
            message={"Under Maintenance."}
            canReturn={false}
            user={{ set: setUser, get: user }}
          />
        }
      />
      {/* ✅ With sidebar */}
      {permit && (
        <>
          <Route path="/" element={<Layout user={user} setUser={setUser} />}>
            <Route index element={<Home user={user} setUser={setUser} />} />
            <Route
              path="/profile/:id"
              element={<Profile me={user} setUser={setUser} />}
            />
            <Route
              path="/profile/"
              element={<Profile me={user} setUser={setUser} />}
            />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/groups" element={<Groups />} />
            <Route path="/group/:id" element={<Group user={user} />} />
            <Route path="/notifications/:id" element={<Notifications />} />
            <Route path="/post/:id" element={<Post user={user} />} />
            <Route path="/dms/" element={<DirectMessages user={user} />} />
            <Route path="/dms/:id" element={<DirectMessages user={user} />} />
            <Route path="/admin" element={<Admin me={user} />} />
          </Route>
          <Route
            path="*"
            element={
              <ErrorNotFound statusCode={404} message={"Page Not Found."} />
            }
          />
        </>
      )}
    </Routes>
  );
}

export default App;
