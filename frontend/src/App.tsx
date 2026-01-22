import "./styles/temp.css";
import Login from "./routes/login.tsx";
import Verify from "./routes/verify.tsx";
// import TextForm from "./components/form.tsx";
// import App from './App.tsx'

const App = () => {
  // const log = (results: string[]) => {
  //   results.forEach((item) => console.log(item));
  // };

  return (
    <div>
      <Login />

      {/* <Verify></Verify> */}
      <br></br>
      {/* I just learned how to make a proper component */}
      {/* <TextForm heading="something" inputs={["username", "password"]} callback={log}></TextForm> */}
      {/* <FormError /> */}
    </div>
  );
};

export default App;
