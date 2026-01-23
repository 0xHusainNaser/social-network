interface Props {
  data: Record<string, string>;
}

const InformationTable = ({ data }: Props) => {
  const keys = Object.keys(data);

  const items = keys.map((key) => {
    return (
      <>
        <hr />
        <div className="flex items-center justify-between">
          <div>{key}:</div>
          <div className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none proper-width">{data[key]}</div>
        </div>
      </>
    );
  });

  return (
    <>
      <div className="border-2 p-6 rounded-xl text-3xl form-proper-height max-w-159 m-8">
        <div className=" mb-3">Profile</div>
        {/* <FormError type="Invalid credentials" errors={result} className="border-3 mb-1 rounded-sm" /> */}
        {items}
      </div>
    </>
  );
};

export default InformationTable;
