import FormError from "../formError";

interface Props {
    type: string;
    heading: string;
    hook: (value: React.SetStateAction<File | undefined>) => void;
    errors: string[];
    required?:boolean
    size?:number
}

const ImageInput = ({type, heading, hook, errors, required} : Props) => {
  return (
    <>
      <div className="flex items-center justify-between">
        <label htmlFor={type}>
          {heading}
          {required ? <span className="text-red-600"> *</span> : " "}:
          <FormError errors={errors} type={type} heading={heading} />
        </label>
        <input
          type="file"
          id={type}
          onChange={(e) => hook(e.target.files?.[0])}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none proper-width hover:cursor-pointer"
          required={required}
          accept="image/*"
        />
      </div>
    </>
  )
}

export default ImageInput