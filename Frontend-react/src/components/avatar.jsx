import { useState } from "react";
import { appUrl } from "../api";

const sizes = {
  sm: "w-8 h-8 text-sm",
  md: "w-12 h-12 text-xl",
  lg: "w-20 h-20 text-3xl",
};

function Avatar({ name, avatar, size = "md" }) {
  const [failedAvatar, setFailedAvatar] = useState(null);
  const sizeClass = sizes[size] ?? sizes.md;

  const failed = failedAvatar === avatar;

  if (avatar && !failed) {
    return (
      <img
        src={`${appUrl}/storage/${avatar}`}
        alt={name}
        onError={() => setFailedAvatar(avatar)}
        className={`object-cover rounded-full ${sizeClass}`}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center font-bold text-white bg-blue-600 rounded-full ${sizeClass}`}
    >
      {name?.charAt(0).toUpperCase()}
    </div>
  );
}

export default Avatar;
