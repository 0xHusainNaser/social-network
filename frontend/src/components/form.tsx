import { useState } from "react";

interface Props {
  heading: string;
  inputs: string[];
  callback: (feilds: string[]) => void;
}

const TextForm = ({ heading, inputs, callback }: Props) => {
  const [feilds, setFeilds] = useState({});

  const updateFeild = (key: string, value: string) => {
    setFeilds((prev) => ({ ...prev, [key]: value }));
  };
  return (
    <>
      <div className="border-2 p-6 rounded-xl text-3xl">
        <div className=" mb-3">{heading}</div>
        <hr />
        {inputs.map((input) => {
          return (
            <>
              <label htmlFor={input}>{input}:</label>
              <input
                type={
                  input.toLocaleLowerCase() === "password" ? "password" : "text"
                }
                id={input}
                onChange={(e) => updateFeild(input, e.target.value)}
                className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
              />
              <hr />
            </>
          );
        })}
        <button
          onClick={() => callback(Object.values(feilds))}
          className="mt-3 active:scale-95 hover:opacity-80 transition duration-1000"
        >
          Submit
        </button>
      </div>
    </>
  );
};

export default TextForm;
