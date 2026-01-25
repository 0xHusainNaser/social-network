interface Props {
  type: string; // what to look for in the errors array
  errors: string[]; // the errors array, that has all the errors names
  heading?: string; // what to display next to "Invalid {}." | default is the type
  message?:string; // to display a whole new message, with out the word Invalid
  addClasses?:string; // to add some classes to the default
  replaceClasses?:string; // to replace the default classes
}

const FormError = ({ errors, type, heading=type, addClasses="", message, replaceClasses }: Props) => {
  const classes = "text-xs border pb-0.5 border-red-600 text-red-500 ".concat(addClasses)
  const output = message ? message : `Invalid ${heading}.`
  const ele = (
    <>
      <div className={replaceClasses ? replaceClasses : classes}>
        {output}
      </div>
    </>
  );

  return <>{errors.includes(type) ? ele : null}</>;
};

export default FormError;
