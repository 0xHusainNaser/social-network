import FormError from "../formError";

interface Props {
  type: string;
  heading: string;
  hook: (value: React.SetStateAction<string>) => void;
  errors?: string[];
  required?: boolean;
}

const TextInput = ({
  type,
  heading,
  hook,
  errors = [],
  required = false,
}: Props) => {
  return (
    <>
      <div className="flex items-center justify-between">
        <label htmlFor={type}>
          {heading}
          {required ? <span className="text-red-600"> *</span> : " "}:
          <FormError errors={errors} type={type} heading={heading} />
        </label>
        <input
          type={
            type === "password"
              ? "password"
              : type === "email"
                ? "email"
                : type === "date" || type === "dateOfBirth"
                  ? "date"
                  : "text"
          }
          id={type}
          onChange={(e) => hook(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none proper-width"
          required={required}
        />
      </div>
    </>
  );
};

export default TextInput;
