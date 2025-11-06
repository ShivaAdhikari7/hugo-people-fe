import React, { useEffect, useRef, useState } from "react";
import { generateBusinessCanvas } from "../api/generateBusinessCanvas";
import DigitalBoard from "@/components/digital-board";
import { useMutation } from "@tanstack/react-query";
import { BusinessCanvas, BusinessCanvasType } from "@/types";
import { toast } from "sonner";
import {
  createShapeId,
  Editor,
  IndexKey,
  TLShape,
  TLUserPreferences,
  toRichText,
} from "tldraw";
import { getCookie } from "@/utils/cookieUtils";

const bmcTemplateConstraints = {
  Partnere: { height: 800, width: 500, x: 10, y: 50 },
  Nøkkelaktiviteter: { height: 400, width: 500, x: 510, y: 50 },
  Nøkkelressurser: { height: 400, width: 500, x: 510, y: 450 },
  Verdiforslag: { height: 450, width: 500, x: 1010, y: 50 },
  "Bærekraftig effekt": { height: 350, width: 500, x: 1010, y: 500 },
  Kunderelasjoner: { height: 400, width: 500, x: 1510, y: 50 },
  Kanaler: { height: 400, width: 500, x: 1510, y: 450 },
  Kundesegmenter: { height: 1200, width: 500, x: 2010, y: 50 },
  Kostnadsstruktur: { height: 400, width: 1000, x: 10, y: 850 },
  Inntektsstrømmer: { height: 400, width: 1000, x: 1010, y: 850 },
};

const toBulletList = (items: string[]) => ({
  type: "bulletList",
  content: items.map((t) => ({
    type: "listItem",
    content: [{ type: "paragraph", content: [{ type: "text", text: t }] }],
  })),
});

function shapeAtPosition(shapes: TLShape[], x: number, y: number) {
  return shapes.find((s) => {
    if (s.type === "geo" || s.type === "text") {
      return x >= s.x && x <= s.x && y >= s.y && y <= s.y;
    }
    return false;
  });
}

const bmcShapeGenerator = (
  editor: Editor,
  useCaseName: string,
  bmcData: BusinessCanvas
): TLShape[] => {
  const shapes = editor.getCurrentPageShapes();

  const shapesArray: TLShape[] = [];
  const entries = Object.entries(bmcTemplateConstraints) as [
    keyof typeof bmcTemplateConstraints,
    { height: number; width: number; x: number; y: number }
  ][];
  let generatedItems = 0;

  while (
    shapeAtPosition(
      shapes,
      1120 + 100 * generatedItems,
      0 - 100 * generatedItems
    )
  ) {
    generatedItems++;
  }

  const groupId = createShapeId();

  const backgroundId = createShapeId();
  const backgroundRect = {
    id: backgroundId,
    type: "geo",
    x: -24 + 100 * generatedItems,
    y: -24 - 100 * generatedItems,
    rotation: 0,
    typeName: "shape",
    index: "" as IndexKey,
    parentId: groupId,
    opacity: 1,
    isLocked: false,
    props: {
      w: 2568,
      h: 1328,
      geo: "rectangle",
      fill: "solid",
      color: "white",
      dash: "solid",
      size: "m",
    },
  };

  const titleShape: TLShape = {
    id: createShapeId(),
    type: "text",
    x: 1120 + 100 * generatedItems,
    y: 0 - 100 * generatedItems,
    rotation: 0,
    typeName: "shape",
    index: "" as IndexKey,
    parentId: groupId,
    opacity: 1,
    isLocked: false,
    props: {
      font: "sans",
      size: "l",
      richText: toRichText(useCaseName),
    },
    meta: {},
  };
  shapesArray.push(titleShape);

  const dateText: TLShape = {
    id: createShapeId(),
    type: "text",
    x: 10 + 100 * generatedItems,
    y: 1260 - 100 * generatedItems,
    rotation: 0,
    typeName: "shape",
    index: "" as IndexKey,
    parentId: groupId,
    opacity: 1,
    isLocked: false,
    props: {
      font: "sans",
      size: "m",
      richText: toRichText(new Date().toString()),
    },
    meta: {},
  };
  shapesArray.push(dateText);

  entries.forEach(([title]) => {
    const titleparser = () => {
      switch (title) {
        case "Partnere":
          return "Nøkkelpartnere"
        case "Verdiforslag":
          return "Verdiløfte"
        case "Bærekraftig effekt":
          return "Bærekraftig påvirkning"
        default:
          return title

      }
    }
    const richText = {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 3 },
          content: [{ type: "text", text: title }],
        },
        toBulletList((bmcData?.[titleparser()] || []) as string[]),
      ],
    };
    const card: TLShape = {
      id: createShapeId(),
      type: "geo",
      x: bmcTemplateConstraints[title].x + 100 * generatedItems,
      y: bmcTemplateConstraints[title].y - 100 * generatedItems,
      parentId: groupId,
      typeName: "shape",
      rotation: 0,
      index: "" as IndexKey,
      opacity: 1,
      isLocked: false,
      props: {
        font: "sans",
        size: "m",
        w: bmcTemplateConstraints[title].width,
        h: bmcTemplateConstraints[title].height,
        richText,
        align: "start",
        verticalAlign: "start",
        geo: "rectangle",
      },
      meta: {},
    };

    shapesArray.push(card);
  });
  const grouped = [
    {
      id: groupId,
      type: "group",
    },
    backgroundRect,
    ...shapesArray,
  ];
  return grouped as TLShape[];
};

const CanvasComponent = ({
  caseId,
  caseName,
}: {
  caseId: number;
  caseName: string;
}) => {
  const [userPreferences, setUserPreferences] = useState<TLUserPreferences>({
    id: "user-" + Math.random(),
    name: "Guest",
    color: "palevioletred",
  });

  useEffect(() => {
    const userEmail = getCookie("user_email");
    if (userEmail) {
      setUserPreferences({ id: userEmail, name: userEmail });
    }
  }, []);

  const editorRef = useRef<Editor | null>(null);
  const { mutate: generateBmcMutation, isPending: isBmcGenerating } =
    useMutation<BusinessCanvasType | null>({
      mutationFn: () => generateBusinessCanvas(Number(caseId)),
      onSuccess: (data) => {
        const useCaseName = getCookie("ongoingUseCase") || "Business Model Canvas"
        if (data?.data?.business_canvas && editorRef.current) {
          const generatedShapes = bmcShapeGenerator(
            editorRef.current,
            useCaseName,
            data?.data?.business_canvas
          );
          editorRef.current.createShapes(generatedShapes);
        }
      },
      onError: (error: Error) => {
        toast.error("Failed to generate BMC");
        console.error("Mutation error:", error);
      },
    });

  return (
    <>
      <DigitalBoard
        roomId={caseId.toString() + caseName.split(" ").join("")}
        editorRef={editorRef}
        userPreferences={userPreferences}
        setUserPreferences={setUserPreferences}
        handleGenerateBMC={generateBmcMutation}
        isBmcGenerating={isBmcGenerating}
      />
    </>
  );
};

export default CanvasComponent;
