import { createContext, useContext } from "react";

type UserProfileContextProps = {
  data: Record<string, string>;
  setData: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  guest: boolean;
  setGuest: React.Dispatch<React.SetStateAction<boolean>>;
};

const UserProfileContext = createContext<UserProfileContextProps | null>(null);

export default UserProfileContext;

export const useUserProfileContext = () => {
  const ctx = useContext(UserProfileContext);
  if (!ctx)
    throw new Error(
      "useHomeContext must be used within UserProfileContext.Provider which is the HomeRoute",
    );
  return ctx;
};
