import { useState } from "react";
import { ProfileReq } from "../api/profile";
import NavRibbon from "../components/navRibbon";
import InformationTable from "../components/informationTable";

const Home = () => {
  const [data, setData] = useState({});

  ProfileReq().then((data) => {
    console.log(data);
    setData(data);
  });

  return (
    <>
      <NavRibbon />
      {/* <div className="mt-5 font-bold text-4xl">Home</div> */}
      <InformationTable data={data} />
    </>
  );
};

export default Home;
