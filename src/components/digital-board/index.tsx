import { useSync } from "@tldraw/sync";
import { RefObject, SetStateAction } from "react";
import { Editor, Tldraw, type TLUserPreferences, useTldrawUser } from "tldraw";
import "tldraw/tldraw.css";
import { multiplayerAssetStore } from "./multiplayerAssetStore";
import { getBookmarkPreview } from "./getBookmarkPreview";
import { Button } from "../ui/button";
import { motion } from "framer-motion";
import { LoaderCircleIcon } from "lucide-react";

interface DigitalBoardProps {
  roomId: string;
  editorRef: RefObject<Editor | null>;
  userPreferences: TLUserPreferences;
  setUserPreferences: React.Dispatch<SetStateAction<TLUserPreferences>>;
  handleGenerateBMC?: () => void;
  isBmcGenerating?: boolean;
}

function DigitalBoard({
  editorRef,
  userPreferences,
  setUserPreferences,
  handleGenerateBMC,
  isBmcGenerating,
  roomId,
}: DigitalBoardProps) {
  const user = useTldrawUser({
    userPreferences,
    setUserPreferences,
  });
  console.log("room", roomId);
  const store = useSync({
    uri: `https://hugo-tldraw-collaboration.animesh-f43.workers.dev/api/connect/${roomId}`,

    assets: multiplayerAssetStore,
    userInfo: userPreferences,
  });
  console.log(editorRef?.current?.getCamera());

  return (
    <div className="relative">
      {handleGenerateBMC && (
        <Button
          className="absolute top-0 left-77 z-10 w-[160] h-[40px] rounded-tl-none rounded-tr-none transition-all transition-slowest ease"
          // onClick={() => handleShapeMap(editorRef.current)}
          onClick={() => handleGenerateBMC()}
          disabled={isBmcGenerating}
        >
          {isBmcGenerating ? (
            <div className="flex gap-1">
              Generating BMC
              <motion.div
                key="loading"
                animate={{ rotate: 360 }}
                transition={{
                  repeat: Infinity,
                  duration: 1.2,
                  ease: "linear",
                }}
                className=" flex items-center justify-center"
              >
                <LoaderCircleIcon className="h-5 w-5" />
              </motion.div>
            </div>
          ) : (
            <>Generate New BMC</>
          )}
        </Button>
      )}
      <div style={{ position: "absolute", height: "93vh", width: "100%" }}>
        <Tldraw
          user={user}
          store={store}
          onMount={(editor) => {
            editor.setCamera({
              ...editor.getCamera(),
              x: 500,
              y: 500,
              z: 0.5,
            });
            editorRef.current = editor;
            editor.registerExternalAssetHandler("url", getBookmarkPreview);
          }}
        />
      </div>
    </div>
  );
}

export default DigitalBoard;
