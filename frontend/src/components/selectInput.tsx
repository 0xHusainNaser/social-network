import FormError from "../components/formError";

interface Props {
  type: string;
  heading: string;
  hook: (value: React.SetStateAction<string>) => void;
  errors: string[];
  items: Record<string, string>; // {Male<heading>:"male<value>"}
  required?: boolean;
}

const SelectInput = ({
  type,
  heading,
  hook,
  errors,
  items,
  required = false,
}: Props) => {
  return (
    <>
      <div className="flex items-center justify-between">
        <label htmlFor={type}>
          {heading} <span className="text-red-600">*</span>:
          <FormError errors={errors} type={type} heading={heading} />
        </label>
        <select
          name={type}
          id={type}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none proper-width"
          onChange={(e) => {
            hook(e.target.value);
          }}
          required={required}
        >
          {Object.keys(items).map((k) => (
            <option value={items[k]}>{k}</option>
          ))}
        </select>
      </div>
    </>
  );
};

export default SelectInput;
