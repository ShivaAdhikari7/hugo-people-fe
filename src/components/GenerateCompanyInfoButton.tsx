"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import { Info, Loader2 } from "lucide-react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "./ui/tooltip";

export const GenerateCompanyInfoButton = ({
  loginToken,
  ongoingCaseName,
  buttonSize = "default",
}: {
  loginToken: string;
  ongoingCaseName: string;
  buttonSize: "default" | "small";
}) => {
  const [isShowing, setIsShowing] = useState(false);

  async function generateCompanyInfo() {
    setIsShowing(true);
    const url = process.env.NEXT_PUBLIC_BACKEND_URL;
    let company_info;
    try {
      const response = await fetch(
        `${url}/api/company_info/?case_name=${ongoingCaseName}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${loginToken}`,
          },
        }
      );

      if (response.status === 200) {
        const responseData = await response.json();
        company_info = responseData.data;
      } else {
        const responseData = await response.json();
        throw new Error(
          responseData.error || responseData.name || "Failed to create use case"
        );
      }

      console.log("company_info", company_info);

      // Calculate the maximum number of items in any array
      const maxItems = Math.max(
        ...Object.values(company_info).map((items) => items.length)
      );

      // Adjust cellHeight based on the maximum number of items
      const baseCellHeight = 100; // Base height for one item
      const cellHeight = baseCellHeight * (maxItems - 1);

      const cellWidth = 650;
      const verticalPadding = 100; // Adjusted for reduced gap
      const horizontalPadding = 100;

      const tableX = 1000;
      const tableY = -600;

      const tableHeaders = Object.keys(company_info);
      const maxColumns = 4;
      const maxRows = 3;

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
        content: "<p>Firmainformasjon</p>",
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
        const contentArray = company_info[header];

        // Create header
        await miro.board.createText({
          content: `<p>${header}</p>`,
          x: currentX,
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
          x: currentX,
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
      setIsShowing(false);
    }
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            className={buttonSize === "small" ? "" : "w-full rounded-xl gap-2"}
            onClick={generateCompanyInfo}
            disabled={isShowing}
            size={buttonSize === "small" ? "icon" : "default"}
          >
            {isShowing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Info className="w-4 h-4" />
            )}
            {buttonSize !== "small" &&
              (isShowing ? "Genererer..." : "Vis min firmainformasjon")}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isShowing
            ? "Genererer Firmainformasjon..."
            : "Klikk for å vise firmainformasjon"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
