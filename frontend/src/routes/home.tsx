import { useEffect, useRef, useState } from "react";
import { ProfileReq } from "../api/profile";
import NavRibbon from "../components/navRibbon";
import InformationTable from "../components/informationTable";
import UserProfileContext from "../contexts/UserProfileContext";

const Home = () => {
  const [request] = useState(false);
  const [data, setData] = useState<Record<string, string>>({});
  // const first = useRef(true);
  const [guest, setGuest] = useState(false);

  useEffect(() => {
    // if (first.current) {
    //   first.current = false;
    //   return;
    // }
    if (Object.keys(data).length != 0) {
      return;
    }
    ProfileReq().then((data) => {
      console.log(data);
      if (data["Profile"] && data["Profile"] == "Cannot Get User Cookie") {
        setGuest(true);
      }
      if (data.Profile && data.Profile == "Cannot Get User Cookie") {
        setData({ Profile: "Guest" });
        return;
      }
      setData(data);
    });
  }, [request]);

  return (
    <>
      <UserProfileContext.Provider value={{ data, setData, guest, setGuest }}>
        <NavRibbon />
        {/* <div className="mt-5 font-bold text-4xl">Home</div> */}
        <InformationTable data={data} />
      </UserProfileContext.Provider>
    </>
  );
};

export default Home;
