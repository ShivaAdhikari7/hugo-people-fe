import { useSync } from "@tldraw/sync";
import { RefObject, SetStateAction, useState } from "react";
import { Editor, Tldraw, type TLUserPreferences, useTldrawUser } from "tldraw";
import "tldraw/tldraw.css";
import { multiplayerAssetStore } from "./multiplayerAssetStore";
import { getBookmarkPreview } from "./getBookmarkPreview";
import { Button } from "../ui/button";
import { motion } from "framer-motion";
import { ClipboardCheck, LoaderCircleIcon, Share2 } from "lucide-react";
import { toast } from "sonner";

interface DigitalBoardProps {
  roomId: string;
  editorRef: RefObject<Editor | null>;
  userPreferences: TLUserPreferences;
  setUserPreferences: React.Dispatch<SetStateAction<TLUserPreferences>>;
  handleGenerateBMC?: () => void;
  isBmcGenerating?: boolean;
  isGuest?: boolean;
}

function DigitalBoard({
  editorRef,
  userPreferences,
  setUserPreferences,
  handleGenerateBMC,
  isBmcGenerating,
  roomId,
  isGuest,
}: DigitalBoardProps) {
  const user = useTldrawUser({
    userPreferences,
    setUserPreferences,
  });
  const [copied, setCopied] = useState(false);
  console.log("roomID", roomId);
  const store = useSync({
    uri: `https://hugo-tldraw-collaboration.animesh-f43.workers.dev/api/connect/${roomId}`,

    assets: multiplayerAssetStore,
    userInfo: userPreferences,
  });
  console.log(editorRef?.current?.getCamera());

  const handleCopy = async () => {
    const link = `${window.location.origin}/canvas?case=${roomId}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success("Link Copied to clipboard.");
      setTimeout(() => setCopied(false), 1000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  return (
    <div className="relative">
      {handleGenerateBMC && (
        <>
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
          <Button
            className="absolute top-0 left-119 z-10  w-[100px] h-[40px] rounded-tl-none rounded-tr-none transition-all transition-slowest ease"
            onClick={() => handleCopy()}
            disabled={isBmcGenerating}
          >
            {copied ? (
              <div className="flex gap-1 items-center">
                <ClipboardCheck className="w-5" /> Copied
              </div>
            ) : (
              <div className="flex gap-1 items-center">
                <Share2 className="h-4 w-4" /> Share Link
              </div>
            )}
          </Button>
        </>
      )}
      <div
        style={{
          position: "absolute",
          height: isGuest ? "100vh" : "93vh",
          width: "100%",
        }}
      >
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
