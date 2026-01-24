import Cookies from "js-cookie";
import { useUserProfileContext } from "../contexts/UserProfileContext";
import LinkButton from "./buttons/linkButton";
import OnClickBtn from "./buttons/onClickButton";

const NavRibbon = () => {
  const { guest, data, setData, setGuest } = useUserProfileContext();

  const loginBtn = <LinkButton heading="login" path="/login" />;
  const logoutBtn = (
    <OnClickBtn
      heading="logout"
      func={() => {
        // this is a temporary solution
        Cookies.remove("session")
        console.log("Cookie Logs: Removed Cookie (session)");
        setData({"Profile" : "Guest"}); // meaning guest
        setGuest(true);

        // the real solution should do:
        // reach backend and request to logout, and the backend and the frontend try to remove the session, but the back first
        // the use setData() to update the userprofile to a guest
      }}
    />
  );

  return (
    <>
      <div className="nav-ribbon flex justify-between border border-red-800">
        <div className="nav-ribbon-left flex justify-center items-center">
          <div className="nav-ribbon-logo border-red-800 border rounded-xl p-5 flex items-center just h-12 ml-3">
            <span className="font-bold">SOCIAL-NETWORK LOGO</span>
          </div>
          <div className="nav-ribbon-btns flex">
            <OnClickBtn heading="home" />
            <OnClickBtn heading="something" />
            <OnClickBtn heading="else" />
          </div>
        </div>
        <div className="nav-ribbon-right flex justify-center items-center">
          <div className="ribbon-username border border-red-800 rounded-xl p-5 flex items-center just h-12">
            {guest || !data.Username ? "guest" : data.Username}
          </div>
          {guest ? loginBtn : logoutBtn}
        </div>
      </div>
    </>
  );
};

export default NavRibbon;
