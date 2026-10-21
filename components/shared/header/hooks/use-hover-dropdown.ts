import { useRef, useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getSnapShot = () => true;
const getServerSnapShot = () => false;

const useHoverDropdown = (delay = 200) => {
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setOpen(false);
    }, delay);
  };

  const mounted = useSyncExternalStore(
    subscribe,
    getSnapShot,
    getServerSnapShot,
  );

  return { open, setOpen, handleMouseEnter, handleMouseLeave, mounted };
};

export default useHoverDropdown;
