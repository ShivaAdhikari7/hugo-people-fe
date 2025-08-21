import { useSync } from "@tldraw/sync";
import { useEffect, useRef, useState } from "react";
import {
  createShapeId,
  Editor,
  type TLArrowBinding,
  type TLArrowShape,
  type TLCameraOptions,
  Tldraw,
  type TLShapeId,
  type TLUserPreferences,
  toRichText,
  useTldrawUser,
  Vec,
} from "tldraw";
import "tldraw/tldraw.css";
import { multiplayerAssetStore } from "./multiplayerAssetStore";
import { getBookmarkPreview } from "./getBookmarkPreview";
import { getCookie } from "@/utils/cookieUtils";
import { Button } from "../ui/button";

const roomId = "test-room";

const bmcData = {
  business_canvas: {
    Nøkkelpartnere: [
      "Forslag: Lokale transporttjenester for henting og levering av sko",
      "Forslag: Vaskemiddelprodusenter for kvalitetsprodukter",
      "Forslag: Lokale vaskerier som underleverandører",
      "Forslag: Digital plattform for kundekommunikasjon og bestilling",
      "Forslag: Markedsføringsbyråer for lokal promotering",
    ],
    Verdiløfte: [
      "Tidsbesparelse for kunder som ønsker å unngå sko-vask",
      "Praktisk hente- og leveransemodell for sko",
      "Kvalitetsvask som forlenger levetiden til sko",
      "Fleksibel service med mulighet for faste og enkeltbestillinger",
      "Forslag: Økt hygiene og komfort i skoene",
    ],
    Kundesegmenter: [
      "Travle privatpersoner med lite tid til sko-vask",
      "Forslag: Småbarnsfamilier med mange sko som trenger vask",
      "Forslag: Små og mellomstore bedriftseiere som ønsker en ansattfordel",
      "Forslag: Lokale skobutikker som ønsker å tilby tilleggstjenester",
      "Forslag: Arrangementer eller festivaler med behov for renhold av deltakeres sko",
    ],
    Nøkkelaktiviteter: [
      "Henting og levering av kundesko",
      "Vask og pleieprosesser for ulike skotyper",
      "Kundekommunikasjon og bestillingshåndtering",
      "Reklamekampanjer for å tiltrekke nye kunder",
      "Forslag: Utvikle partnerskap for utvidet tjenestespekter",
    ],
    "Bærekraftig påvirkning": [
      "Forslag: Bruke miljøvennlige vaskemidler",
      "Forslag: Effektiv logistikk for å minimere karbonfotavtrykk",
      "Forslag: Redusere vannforbruk ved bruk av moderne vasketeknologier",
      "Forslag: Gjenbruk og gjenvinning av materialer fra utrangerte sko",
      "Forslag: Samarbeide med lokale veldedige organisasjoner for å gi bort brukbare, men uønskede sko",
    ],
    Kanaler: [
      "Forslag: Nettsted og mobilapp for bestilling",
      "Forslag: Sosiale medier for markedsføring og kundeengasjement",
      "Forslag: Lokal annonsering i aviser og magasiner",
      "Forslag: Partnerskap med lokale forhandlere for synlighet",
    ],
    Kostnadsstruktur: [
      "Forslag: Lønn til transportører og vaskeassistenter",
      "Forslag: Innkjøp av vaskemidler og nødvendige verktøy",
      "Forslag: Markedsføringskostnader",
      "Forslag: Utvikling og vedlikehold av digital plattform",
    ],
    Inntektsstrømmer: [
      "Betaling for individuelle vaskoppdrag",
      "Forslag: Abonnementsmodeller for regelmessige vasker",
      "Forslag: Tilleggstjenester som reparasjon eller spesialvask",
      "Forslag: Samarbeid med bedrifter for rabattordninger",
      "Forslag: Premium-tjenester for hurtigvask",
    ],
    Kunderelasjoner: [
      "Personlig oppfølging ved henting og levering",
      "Kundeservice via telefon og digitale kanaler",
      "Forslag: Selvhjelpsportal for spørsmål og bestillingsstatus",
      "Forslag: Nyhetsbrev og lojalitetsprogrammer",
    ],
    Nøkkelressurser: [
      "Forslag: Transportkjøretøy for henting og levering",
      "Forslag: Kvalifisert arbeidskraft for vask og logistikk",
      "Forslag: Vaskemaskiner og tilbehør",
      "Forslag: Programvare for bestillingssystemet",
      "Forslag: Databasen over kundepreferanser og -historikk",
    ],
  },
};

const CAMERA_OPTIONS: TLCameraOptions = {
  isLocked: false,
  wheelBehavior: "pan",
  panSpeed: 1,
  zoomSpeed: 1,
  zoomSteps: [0.1, 0.25, 0.5, 1, 2, 4, 0.9],
  constraints: {
    initialZoom: "fit-max",
    baseZoom: "fit-max",
    bounds: {
      x: 0,
      y: 0,
      w: 1600,
      h: 900,
    },
    behavior: { x: "free", y: "free" },
    padding: { x: 100, y: 100 },
    origin: { x: 0, y: 0 },
  },
};

const dataStructure = {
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

function shapeAtPosition(shapes: any[], x: number, y: number) {
  return shapes.find((s) => {
    if (s.type === "geo" || s.type === "text") {
      const w = s.props.w ?? 0;
      const h = s.props.h ?? 0;
      return x >= s.x && x <= s.x + w && y >= s.y && y <= s.y + h;
    }
    return false;
  });
}

const bmcShapeGenerator = (editor: Editor) => {
  const shapes = editor.getCurrentPageShapes();

  const shapesArray: any[] = [];
  const entries = Object.entries(dataStructure);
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

  const titleShape = {
    id: createShapeId(),
    type: "text",
    x: 920 + 100 * generatedItems,
    y: 0 - 100 * generatedItems,
    props: {
      font: "sans",
      size: "l",
      richText: toRichText("Business Model Canvas"),
    },
  };
  shapesArray.push(titleShape);

  const dateText = {
    id: createShapeId(),
    type: "text",
    x: 10 + 100 * generatedItems,
    y: 960 - 100 * generatedItems,
    props: {
      font: "sans",
      size: "m",
      richText: toRichText(new Date().toString()),
    },
  };
  shapesArray.push(dateText);

  entries.forEach(([title]) => {
    const richText = {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 3 },
          content: [{ type: "text", text: title }],
        },
        toBulletList((bmcData.business_canvas[title] || []) as string[]),
      ],
    };

    shapesArray.push({
      id: createShapeId(),
      type: "geo",
      x: dataStructure[title].x + 100 * generatedItems,
      y: dataStructure[title].y - 100 * generatedItems,
      props: {
        font: "sans",
        size: "s",
        w: dataStructure[title].width,
        h: dataStructure[title].height,
        richText,
        align: "start",
        verticalAlign: "start",
      },
    });
  });

  const backgroundId = createShapeId();
  const backgroundRect = {
    id: backgroundId,
    type: "geo",
    x: -24 + 100 * generatedItems,
    y: -24 - 100 * generatedItems,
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

  const allShapes = [backgroundRect, ...shapesArray];
  const groupId = createShapeId();
  const grouped = [
    {
      id: groupId,
      type: "group",
    },
    ...allShapes.map((s) => ({
      ...s,
      parentId: groupId,
    })),
  ];

  return grouped;
};

function Canvas() {
  const editorRef = useRef<Editor | null>(null);
  const didInit = useRef(false);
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
  const user = useTldrawUser({ userPreferences, setUserPreferences });

  const store = useSync({
    uri: `http://localhost:5173/api/connect/${roomId}`,
    assets: multiplayerAssetStore,
    userInfo: userPreferences,
  });

  const handleShapeMap = (editor: Editor | null) => {
    if (!editor) {
      return;
    }
    const getGenerated = bmcShapeGenerator(editor);
    editor.createShapes(getGenerated);
  };

  return (
    <div className="relative">
      <Button
        className="absolute top-0 left-77 z-10 h-[40px] rounded-tl-none rounded-tr-none"
        onClick={() => handleShapeMap(editorRef.current)}
      >
        Generate New BMC
      </Button>

      <div style={{ position: "absolute", height: "93vh", width: "100%" }}>
        <Tldraw
          // cameraOptions={CAMERA_OPTIONS}
          user={user}
          store={store}
          onMount={(editor) => {
            editorRef.current = editor;
            editor.registerExternalAssetHandler("url", getBookmarkPreview);
          }}
        />
      </div>
    </div>
  );
}

function createArrowBetweenShapes(
  editor: Editor,
  startShapeId: TLShapeId,
  endShapeId: TLShapeId,
  options = {} as {
    parentId?: TLShapeId;
    start?: Partial<Omit<TLArrowBinding["props"], "terminal">>;
    end?: Partial<Omit<TLArrowBinding["props"], "terminal">>;
  }
) {
  const { start = {}, end = {}, parentId } = options;

  // [1]
  const {
    normalizedAnchor: startNormalizedAnchor = { x: 0.5, y: 0.5 },
    isExact: startIsExact = false,
    isPrecise: startIsPrecise = false,
  } = start;
  const {
    normalizedAnchor: endNormalizedAnchor = { x: 0.5, y: 0.5 },
    isExact: endIsExact = false,
    isPrecise: endIsPrecise = false,
  } = end;

  const startTerminalNormalizedPosition = Vec.From(startNormalizedAnchor);
  const endTerminalNormalizedPosition = Vec.From(endNormalizedAnchor);

  const parent = parentId ? editor.getShape(parentId) : undefined;
  if (parentId && !parent)
    throw Error(`Parent shape with id ${parentId} not found`);

  const startShapePageBounds = editor.getShapePageBounds(startShapeId);
  const endShapePageBounds = editor.getShapePageBounds(endShapeId);

  const startShapePageRotation = editor
    .getShapePageTransform(startShapeId)
    .rotation();
  const endShapePageRotation = editor
    .getShapePageTransform(endShapeId)
    .rotation();

  if (!startShapePageBounds || !endShapePageBounds) return;

  const startTerminalPagePosition = Vec.Add(
    startShapePageBounds.point,
    Vec.MulV(
      startShapePageBounds.size,
      Vec.Rot(startTerminalNormalizedPosition, startShapePageRotation)
    )
  );
  const endTerminalPagePosition = Vec.Add(
    endShapePageBounds.point,
    Vec.MulV(
      startShapePageBounds.size,
      Vec.Rot(endTerminalNormalizedPosition, endShapePageRotation)
    )
  );

  const arrowPointInParentSpace = Vec.Min(
    startTerminalPagePosition,
    endTerminalPagePosition
  );
  if (parent) {
    arrowPointInParentSpace.setTo(
      editor
        .getShapePageTransform(parent.id)!
        .applyToPoint(arrowPointInParentSpace)
    );
  }

  const arrowId = createShapeId();
  editor.run(() => {
    editor.markHistoryStoppingPoint("creating_arrow");
    editor.createShape<TLArrowShape>({
      id: arrowId,
      type: "arrow",
      // [2]
      x: arrowPointInParentSpace.x,
      y: arrowPointInParentSpace.y,
      props: {
        // [3]
        start: {
          x: arrowPointInParentSpace.x - startTerminalPagePosition.x,
          y: arrowPointInParentSpace.x - startTerminalPagePosition.x,
        },
        end: {
          x: arrowPointInParentSpace.x - endTerminalPagePosition.x,
          y: arrowPointInParentSpace.x - endTerminalPagePosition.x,
        },
      },
    });

    editor.createBindings<TLArrowBinding>([
      {
        fromId: arrowId,
        toId: startShapeId,
        type: "arrow",
        props: {
          terminal: "start",
          normalizedAnchor: startNormalizedAnchor,
          isExact: startIsExact,
          isPrecise: startIsPrecise,
        },
      },
      {
        fromId: arrowId,
        toId: endShapeId,
        type: "arrow",
        props: {
          terminal: "end",
          normalizedAnchor: endNormalizedAnchor,
          isExact: endIsExact,
          isPrecise: endIsPrecise,
        },
      },
    ]);
  });
}
export default Canvas;
