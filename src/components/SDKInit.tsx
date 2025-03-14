"use client";

import { useEffect, useState } from "react";

export const MiroSDKInit = () => {
  const [isMiroInitialized, setIsMiroInitialized] = useState(false);

  useEffect(() => {
    try {
      miro.board.ui.on("icon:click", async () => {
        await miro.board.ui.openPanel({ url: "/" });
      });
      setIsMiroInitialized(true);
    } catch (error) {
      setIsMiroInitialized(false);
    }
  }, []);
  return null;
};
// export const useMiroInitialized = () => {
//   const [isMiroInitialized, setIsMiroInitialized] = useState(false);

//   useEffect(() => {
//     const checkMiroInitialization = () => {
//       try {
//         // Check if miro object exists and has required methods
//         if (typeof miro !== "undefined" && miro.board) {
//           setIsMiroInitialized(true);
//         }
//       } catch (error) {
//         setIsMiroInitialized(false);
//       }
//     };

//     checkMiroInitialization();
//   }, []);

//   return isMiroInitialized;
// }; 
// Export a hook to check Miro initialization status
export const useMiroInitialized = () => {
  const [isMiroInitialized, setIsMiroInitialized] = useState(false);

  useEffect(() => {
    const initializeMiro = async () => {
      try {
        console.log("useMiroInitialized useEffect initializeMiro -----", miro);
        const response = await miro.board.ui.on("icon:click", async () => {
          await miro.board.ui.openPanel({ url: "/" });
        });

        setIsMiroInitialized(true);
      } catch (error) {
        setIsMiroInitialized(false);
      }
    };

    initializeMiro();
  }, []);

  return isMiroInitialized;
};
