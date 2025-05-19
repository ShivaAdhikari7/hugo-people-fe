import lightbulb from "@/assets/lightbulb.png";
import Image from "next/image";
import { BusinessCanvas as BusinessCanvasData } from "@/types";

export default function BusinessCanvas({
  businessCanvas,
}: {
  businessCanvas: BusinessCanvasData;
}) {
  console.log(businessCanvas, "businessCanvas");
  if (!businessCanvas) {
    return (
      <div>
        <h2 className="text-3xl text-title mb-6 font-bold">
          Business Model Canvas
        </h2>
        <div className="text-gray-500">
          Ingen forretningsmodell-data tilgjengelig
        </div>
      </div>
    );
  }

  const entries = Object.entries(businessCanvas);
  const totalGridItems = Math.ceil((entries.length + 1) / 3) * 3;
  const emptyGridItems = totalGridItems - entries.length - 1;

  return (
    <div>
      <h2 className="text-3xl text-title mb-6 font-bold">
        Business Model Canvas
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
        {entries.map(([key, value]) => (
          <div key={key} className="mb-8">
            <h3 className="font-bold text-title mb-4">{key}</h3>
            {Array.isArray(value) && value.length > 0 ? (
              <ul className="list-disc pl-4 text-sm">
                {value.map((item, index) => (
                  <li key={index} className="mb-2">
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500 pl-4">
                Ingen data tilgjengelig
              </p>
            )}
          </div>
        ))}
        {/* Add empty grid items */}
        {[...Array(emptyGridItems)].map((_, i) => (
          <div key={`empty-${i}`} className="mb-8" />
        ))}
        {/* Lightbulb always at the end */}
        <div className="mb-8 flex justify-center items-center">
          <Image src={lightbulb} alt="lightbulb" width={180} height={180} />
        </div>
      </div>
    </div>
  );
}
