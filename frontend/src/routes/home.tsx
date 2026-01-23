import { useEffect, useRef, useState } from "react";
import { ProfileReq } from "../api/profile";
import NavRibbon from "../components/navRibbon";
import InformationTable from "../components/informationTable";

const Home = () => {
  const [request, ] = useState(false);
  // const first = useRef(true);

  const [data, setData] = useState({});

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
      setData(data);
    });
  }, [request]);

  return (
    <>
      <NavRibbon />
      {/* <div className="mt-5 font-bold text-4xl">Home</div> */}
      <InformationTable data={data} />
    </>
  );
};

export default Home;
