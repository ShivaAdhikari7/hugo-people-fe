"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import { ClipboardList, Loader2 } from "lucide-react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "./ui/tooltip";

export const GenerateBusinessModelButton = ({
  loginToken,
  ongoingCaseName,
  buttonSize = "default",
}: {
  loginToken: string;
  ongoingCaseName: string;
  buttonSize: "default" | "small";
}) => {
  //  -- • -- bullet icon for pasting
  const [isGenerating, setIsGenerating] = useState(false);

  async function generateBusinessModelTableOnMiro() {
    setIsGenerating(true);
    const url = process.env.NEXT_PUBLIC_BACKEND_URL;
    let business_canvas;
    try {
      const response = await fetch(`${url}/api/start_talking/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${loginToken}`,
        },
        body: JSON.stringify({
          case_name: ongoingCaseName,
          business_canvas_question:
            "Can you generate a simple business model canvas for me?",
        }),
      });

      if (response.status === 200) {
        const responseData = await response.json();
        business_canvas = responseData.business_canvas;
      } else {
        const responseData = await response.json();
        throw new Error(
          responseData.error || responseData.name || "Failed to create use case"
        );
      }

      const cellWidth = 650;
      const cellHeight = 100;
      const verticalPadding = 100;
      const horizontalPadding = 100;
      const paddingLeft = 50;

      const tableX = -2200;
      const tableY = -600;

      const tableHeaders = Object.keys(business_canvas);
      const maxColumns = 4;
      const maxRows = 3;

      console.log("business_canvas", business_canvas);

      // Define styles
      const titleStyle = {
        fontSize: 48,
        textAlign: "center",
        fillColor: "transparent",
        color: "#F2594B",
        fontFamily: "Open Sans",
      };

      const headerStyle = {
        fontSize: 32,
        textAlign: "left",
        color: "#F2594B",
        fontFamily: "Open Sans",
      };

      const contentStyle = {
        fontSize: 21,
        textAlign: "left",
        color: "#26383E",
        fillColor: "transparent",
        fontFamily: "Open Sans",
      };

      // Create the title
      await miro.board.createText({
        content: "<p>Forretningsmodell Canvas</p>",
        x: tableX + (maxColumns * cellWidth) / 2 - 300,
        y: tableY - 400,
        width: 800,
        style: titleStyle,
      });

      // Create the headers and content
      let currentX = tableX;
      let currentY = tableY;
      let colCount = 0;
      for (let i = 0; i < tableHeaders.length; i++) {
        const header = tableHeaders[i];
        const contentArray = business_canvas[header];

        // Create header
        await miro.board.createText({
          content: `<p>${header}</p>`,
          x: currentX + paddingLeft,
          y: currentY,
          width: cellWidth,
          style: headerStyle,
        });

        const contentString = contentArray
          .map((item) => `<li>${item}</li>`)
          .join("");

        // Create content as a single text field
        await miro.board.createText({
          content: `<ul>${contentString}</ul>`,
          x: currentX + paddingLeft,
          y: currentY + cellHeight / 2, // Adjusted position
          width: cellWidth,
          style: contentStyle,
        });

        colCount++;
        if (colCount >= maxColumns) {
          colCount = 0;
          currentX = tableX;
          currentY += cellHeight * maxRows + verticalPadding;
        } else {
          currentX += cellWidth + horizontalPadding;
        }
      }
    } catch (error) {
      console.error("Error creating table on Miro board:", error);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            className={buttonSize === "small" ? "" : "w-full rounded-xl gap-2"}
            onClick={generateBusinessModelTableOnMiro}
            disabled={isGenerating}
            size={buttonSize === "small" ? "icon" : "default"}
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ClipboardList className="w-4 h-4" />
            )}
            {buttonSize !== "small" &&
              (isGenerating
                ? "Genererer..."
                : "Genererer Forretningsmodell Canvas")}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isGenerating
            ? "Genererer Forretningsmodell Canvas..."
            : "Klikk for å generere en Forretningsmodell Canvas"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
