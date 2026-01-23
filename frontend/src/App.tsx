import "./styles/temp.css";
import { Routes, Route } from "react-router-dom"
import Login from "./routes/login.tsx";
import Register from "./routes/register.tsx";
import Verify from "./routes/verify.tsx";
import Home from "./routes/home.tsx";
// import TextForm from "./components/form.tsx";
// import App from './App.tsx'

const App = () => {
  // const log = (results: string[]) => {
  //   results.forEach((item) => console.log(item));
  // };

  return (
    <Routes>
      <Route path="/" element={<Home />}></Route>
      <Route path="/login" element={<Login />}></Route>
      <Route path="/register" element={<Register />}></Route>
      <Route path="/verify" element={<Verify />}></Route> {/*maybe we can make this not in a route?*/}
      <Route path="*" element={<div>404 - page not found</div>} />
    </Routes>

// <div>
//   <Login />

    //   {/* <Verify></Verify> */}
    //   <br></br>
    //   {/* I just learned how to make a proper component */}
    //   {/* <TextForm heading="something" inputs={["username", "password"]} callback={log}></TextForm> */}
    //   {/* <FormError /> */}
    // </div>
  );
};

export default App;
