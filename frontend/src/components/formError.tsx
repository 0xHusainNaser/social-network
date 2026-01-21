interface Props {
  type: string;
  errors: string[];
  heading?: string;
}

const FormError = ({ errors, type, heading=type }: Props) => {
  const ele = (
    <>
      <div className="text-xs border pb-0.5 border-red-600 text-red-500">
        Invalid {heading}.
      </div>
    </>
  );

  return <>{errors.includes(type) ? ele : null}</>;
};

export default FormError;
