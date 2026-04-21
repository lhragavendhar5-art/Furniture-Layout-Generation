import React, { createContext, useContext, useMemo, useState } from "react";

const defaultRoom = {
  length: "",
  width: "",
  height: "",
  shape: "rectangle",
};

const defaultConfig = { orientation: "north" };

const WizardContext = createContext(null);

export function WizardProvider({ children }) {
  const [room, setRoom] = useState(defaultRoom);
  const [roomConfig, setRoomConfig] = useState(defaultConfig);
  const [furniture, setFurniture] = useState([]);
  const [generatedOptions, setGeneratedOptions] = useState([]);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(0);
  const [freeSpace, setFreeSpace] = useState(0);
  const [savedLayoutId, setSavedLayoutId] = useState(null);

  const resetWizard = () => {
    setRoom(defaultRoom);
    setRoomConfig(defaultConfig);
    setFurniture([]);
    setGeneratedOptions([]);
    setSelectedOptionIndex(0);
    setFreeSpace(0);
    setSavedLayoutId(null);
  };

  const value = useMemo(
    () => ({
      room,
      setRoom,
      roomConfig,
      setRoomConfig,
      furniture,
      setFurniture,
      generatedOptions,
      setGeneratedOptions,
      selectedOptionIndex,
      setSelectedOptionIndex,
      freeSpace,
      setFreeSpace,
      savedLayoutId,
      setSavedLayoutId,
      resetWizard,
    }),
    [
      room,
      roomConfig,
      furniture,
      generatedOptions,
      selectedOptionIndex,
      freeSpace,
      savedLayoutId,
    ]
  );

  return (
    <WizardContext.Provider value={value}>{children}</WizardContext.Provider>
  );
}

export function useWizard() {
  const ctx = useContext(WizardContext);
  if (!ctx) throw new Error("useWizard outside WizardProvider");
  return ctx;
}
