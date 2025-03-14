"use client";
import { Ellipsis } from "lucide-react";
import { useState, useEffect } from "react";
import hugo from "../assets/hugo.png";
import Image from "next/image";
import { Button } from "./ui/button";
import { LoginForm } from "./Login";
import { UseCaseForm } from "./UseCaseForm";
import { useRouter } from "next/navigation";

export const StartHugo = () => {
  const [loginToken, setLoginToken] = useState(null);
  const [hasLoggedIn, setHasLoggedIn] = useState(false); // Track if the user is logged in
  const [hasCreatedUseCase, setHasCreatedUseCase] = useState(false); // Track if use case is created
  const [chattingWithHugo, setChattingWithHugo] = useState(false); // Track if use case is created
  const [ongoingUseCase, setOngoingUseCase] = useState(null);
  const [showDisclaimer, setShowDisclaimer] = useState(true); // Control the visibility of the disclaimer modal
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false); // T
  const router = useRouter();
  const [hasStarted, setHasStarted] = useState(false);

  const handleLoginSuccess = (token) => {
    setLoginToken(token);
    setHasLoggedIn(true);
  };
  const handleDisclaimerAccept = () => {
    setDisclaimerAccepted(true);
    setShowDisclaimer(false);
  };

  const handleDisclaimerDecline = () => {
    setShowDisclaimer(true); // Keep showing the disclaimer until the user accepts
  };

  // Modify the setOngoingUseCase function
  const updateOngoingUseCase = (newUseCase) => {
    setOngoingUseCase(newUseCase);
    localStorage.setItem("ongoingUseCase", newUseCase);
  };

  // Function to clear all contents from the Miro board
  const clearBoard = async () => {
    const tags = await miro.board.get({
      type: "tag",
    });

    // Get all sticky notes
    const stickyNotes = await miro.board.get({
      type: "sticky_note",
    });

    for (const tag of tags) {
      if (tag.title.includes("Use Case")) {
        // Remove all sticky notes attached to the "Use Case" tag
        for (const sticky of stickyNotes) {
          if (sticky.tagIds && sticky.tagIds.includes(tag.id)) {
            await miro.board.remove(sticky); // Remove the sticky note
          }
        }

        // Remove the tag itself
        await miro.board.remove(tag);
      }
    }
    //Add more (Ask Hanne first)
  };

  const checkUseCaseExists = async () => {
    // console.log("Checking use case exists");
    const stickyNotes = await miro.board.get({
      type: "sticky_note",
    });

    // Loop through sticky notes to find "Use Case" tag
    for (const sticky of stickyNotes) {
      if (sticky.tagIds) {
        for (const tagId of sticky.tagIds) {
          const tag = await miro.board.getById(tagId);
          if (tag.title === "Use Case") {
            setOngoingUseCase(sticky.content);
            setHasCreatedUseCase(true); // If "Use Case" exists, set to true
            return; // Exit the function early since we found the Use Case
          }
        }
      }
    }

    // If no "Use Case" tag was found, ensure `hasCreatedUseCase` is false
    setHasCreatedUseCase(false);
  };
  async function chatWithHugo() {
    setChattingWithHugo(true);
    // Placeholder logic for generating output
  }
  useEffect(() => {
    // checkStickyNotesExist();
    checkUseCaseExists();
  }, []);
  useEffect(() => {
    const checkLocalStorage = () => {
      const local_token = localStorage.getItem("inputToken");
      if (local_token) {
        setLoginToken(local_token);
      }
    };

    if (typeof window !== "undefined") {
      setTimeout(() => {
        checkLocalStorage();
      }, 100); // Add a slight delay to ensure localStorage is ready
    }
  }, []);
  useEffect(() => {
    if (loginToken) {
      setHasLoggedIn(true); // Set hasLoggedIn to true if loginToken exists
    }
  }, [loginToken]);
  useEffect(() => {
    console.log("State Changes:", {
      hasLoggedIn,
      hasCreatedUseCase,
      // stickyNotesExist,
      // hasStarted,
    });
  }, [
    hasLoggedIn,
    hasCreatedUseCase,
    // stickyNotesExist,
    // hasStarted
  ]);

  useEffect(() => {
    const storedUseCase = localStorage.getItem("ongoingUseCase");
    if (storedUseCase) {
      setOngoingUseCase(storedUseCase);
      setHasCreatedUseCase(true);
    }
  }, []);

  // Function to delete existing "Use Case" tag (similar to Input/Output tags)
  const removeUseCaseTagIfExists = async () => {
    const tags = await miro.board.get({
      type: "tag",
    });

    for (const tag of tags) {
      if (tag.title.includes("Use Case")) {
        // Match all "Use Case" tags
        await miro.board.remove(tag);
      }
    }
  };

  async function restart() {
    // Get all tags
    console.log("call bhayo");
    console.log("Restarting");
    const tags = await miro.board.get({
      type: "tag",
    });

    // Get all sticky notes
    const stickyNotes = await miro.board.get({
      type: "sticky_note",
    });

    for (const tag of tags) {
      if (tag.title.includes("Use Case")) {
        // Remove all sticky notes attached to the "Use Case" tag
        for (const sticky of stickyNotes) {
          if (sticky.tagIds && sticky.tagIds.includes(tag.id)) {
            await miro.board.remove(sticky); // Remove the sticky note
          }
        }

        // Remove the tag itself
        await miro.board.remove(tag);
      }
    }
    console.log("Restarting final");
    setHasCreatedUseCase(false);
    updateOngoingUseCase(null);
    setHasLoggedIn(false);
    // Clear the ongoing use case
    localStorage.removeItem("ongoingUseCase");
    localStorage.removeItem("inputToken");
  }

  const createUseCaseFromButton = async (useCaseText) => {
    try {
      await removeUseCaseTagIfExists();

      const whiteBackground = await miro.board.createShape({
        shape: "rectangle", // Create a rectangular background
        x: 0, // Position the shape at the center of the board horizontally
        y: 0, // Position the shape at the center of the board vertically
        width: 8000, // Width of the background (adjust as needed)
        height: 3000, // Height of the background (adjust as needed)
        style: {
          fillColor: "#FFFFFF", // White background
          borderColor: "transparent", // No border
        },
      });

      // Create title text with the button text
      const titleText = await miro.board.createText({
        content: `<p>${useCaseText}</p>`, // Use the value from the input field
        style: {
          fontSize: 96, // Adjust font size as needed
          textAlign: "center", // Center align the text
          color: "#ADD8E6", // Light blue color for the text
          fillColor: "transparent", // No background color
        },
        x: 0,
        y: -1400, // Position at the top center of the whiteboard
        width: 1000, // Adjust width as needed
      });

      // Associate the tag with the text element

      // setHasCreatedUseCase(true);
      // updateOngoingUseCase(useCaseText); // Set this to true when the button is pressed
    } catch (error) {
      console.error(`Error creating ${useCaseText} title text:`, error);
    }
  };

  if (hasLoggedIn && !hasCreatedUseCase) {
    return (
      <UseCaseForm
        loginToken={loginToken}
        onUseCaseCreated={(useCase) => {
          setHasCreatedUseCase(true);
          updateOngoingUseCase(useCase);
        }}
        onBack={restart}
        createUseCaseFromButton={createUseCaseFromButton}
        setHasCreatedUseCase={setHasCreatedUseCase}
      />
    );
  }

  // if (hasLoggedIn && hasCreatedUseCase && !chattingWithHugo) {
  //   // After "Get Started", show the business model generation options
  //   return (
  //     <UserOptions
  //       ongoingUseCase={ongoingUseCase}
  //       onChatWithHugo={chatWithHugo}
  //       onRestart={restart}
  //       onClearBoard={clearBoard}
  //       onBack={() => {
  //         setHasCreatedUseCase(false);
  //         setOngoingUseCase(null);
  //         localStorage.removeItem("ongoingUseCase");
  //       }}
  //     />
  //   );
  // }

  if (hasLoggedIn && hasCreatedUseCase) {
    router.push("/chat");
  }

  if (hasStarted) {
    // Login form
    return (
      <LoginForm
        onLoginSuccess={handleLoginSuccess}
        onBack={() => {
          setHasStarted(false);
        }}
      />
    );
  } else {
    // New screen with "Get Started" button
    return (
      <div className="flex flex-col items-center max-w-md mx-auto text-center h-screen space-y-6 bg-[#E8FBFF] relative">
        {/* Main Content */}
        <div className="bg-[#E8FBFF] h-1/3 sm:h-1/2 mt-16 p-4">
          <Image
            src={hugo}
            alt="hugo logo"
            className="h-48 w-48 sm:size-full"
          />
        </div>
        <div className="flex flex-col space-y-2 h-2/3 sm:h-1/2 bg-white p-4 pt-16 justify-between items-center pb-12">
          <div className="text-2xl font-bold text-secondary">
            Hei - jeg heter Hugo
          </div>
          <div className="text-[#797979] text-pretty">
            Hei jeg er AI-assistenten Hugo! Logg på for å snakke med meg.
          </div>
          <Ellipsis className="w-10 h-6 text-secondary" />
          <div className="flex flex-col items-center space-y-4 w-full">
            <Button
              onClick={() => setHasStarted(true)}
              className="rounded-xl w-full"
              disabled={!disclaimerAccepted} // Disable the button until disclaimer is accepted
            >
              Kom i gang
            </Button>
          </div>
        </div>

        {/* Disclaimer Modal */}
        {showDisclaimer && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md">
              <h2 className="text-xl font-bold mb-4">Viktig melding</h2>
              <p className="text-sm mb-4">
                Dette er en ansvarsfraskrivelse. <br />
                Animesh will provide updated text here.
              </p>
              <div className="flex items-center mb-4">
                <input
                  type="checkbox"
                  id="acceptDisclaimer"
                  className="mr-2"
                  checked={disclaimerAccepted}
                  onChange={(e) => setDisclaimerAccepted(e.target.checked)}
                />
                <label htmlFor="acceptDisclaimer" className="text-sm">
                  Jeg godtar ansvarsfraskrivelsen.
                </label>
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleDisclaimerAccept}
                  disabled={!disclaimerAccepted}
                  className="mr-2"
                >
                  Fortsett
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
};
