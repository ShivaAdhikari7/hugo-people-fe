"use client";
import DigitalBoard from "@/components/digital-board";
import { useSearchParams } from "next/navigation";
import React, { useRef, useState } from "react";
import { Editor, TLUserPreferences } from "tldraw";

const CanvasPage = () => {
  const searchParams = useSearchParams();
  const caseId = searchParams.get("case");
  const editorRef = useRef<Editor | null>(null);
  const [userPreferences, setUserPreferences] = useState<TLUserPreferences>({
    id: "user-" + Math.random(),
    name: "Guest",
    color: "palevioletred",
  });
  return (
    <DigitalBoard
      roomId={caseId?.toString() || ""}
      editorRef={editorRef}
      userPreferences={userPreferences}
      setUserPreferences={setUserPreferences}
    />
  );
};

export default CanvasPage;
