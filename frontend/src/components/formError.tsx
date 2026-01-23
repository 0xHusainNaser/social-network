interface Props {
  type: string;
  errors: string[];
  heading?: string;
  className?:string;
}

const FormError = ({ errors, type, heading=type, className="" }: Props) => {
  const classes = "text-xs border pb-0.5 border-red-600 text-red-500 ".concat(className)
  const ele = (
    <>
      <div className={classes}>
        Invalid {heading}.
      </div>
    </>
  );

  return <>{errors.includes(type) ? ele : null}</>;
};

export default FormError;
