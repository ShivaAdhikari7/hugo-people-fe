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
  Partnere: { height: 600, width: 400, x: 10, y: 50 },
  Nøkkelaktiviteter: { height: 300, width: 400, x: 410, y: 50 },
  Nøkkelressurser: { height: 300, width: 400, x: 410, y: 350 },
  Verdiforslag: { height: 350, width: 400, x: 810, y: 50 },
  "Bærekraftig effekt": { height: 250, width: 400, x: 810, y: 400 },
  Kunderelasjoner: { height: 300, width: 400, x: 1210, y: 50 },
  Kanaler: { height: 300, width: 400, x: 1210, y: 350 },
  Kundesegmenter: { height: 900, width: 400, x: 1610, y: 50 },

  Kostnadsstruktur: { height: 300, width: 800, x: 10, y: 650 },
  Inntektsstrømmer: { height: 300, width: 800, x: 810, y: 650 },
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
      920 + 100 * generatedItems,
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
      w: 2068,
      h: 1028,
      geo: "rectangle",
      fill: "solid",
      color: "white",
      dash: "solid",
      size: "s",
    },
  };

  const titleShape: TLShape = {
    id: createShapeId(),
    type: "text",
    x: 920 + 100 * generatedItems,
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
      richText: toRichText("Business Model Canvas"),
    },
    meta: {},
  };
  shapesArray.push(titleShape);

  const dateText: TLShape = {
    id: createShapeId(),
    type: "text",
    x: 10 + 100 * generatedItems,
    y: 960 - 100 * generatedItems,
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
        size: "s",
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
        if (data?.data?.business_canvas && editorRef.current) {
          const generatedShapes = bmcShapeGenerator(
            editorRef.current,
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
