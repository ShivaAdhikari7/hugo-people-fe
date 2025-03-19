"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import jokes from "../../assets/jokes.json";

interface Joke {  
  question: string;
  answer: string;
}

export default function LoadingJokes() {
  const [currentJoke, setCurrentJoke] = useState<Joke | null>(null);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);

  useEffect(() => {
    const getRandomJoke = () : Joke => {
      const randomIndex = Math.floor(Math.random() * jokes.length);
      return jokes[randomIndex];
    };

    const updateJoke = () => {
      setShowAnswer(false);
      const joke = getRandomJoke();
      setCurrentJoke(joke);

      // Show answer after 2 seconds
      setTimeout(() => {
        setShowAnswer(true);
      }, 2000);
    };

    // Initial joke
    updateJoke();

    // Change joke every 5 seconds
    const interval = setInterval(updateJoke, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="max-w-md w-full space-y-8 text-center">
        <h2 className="text-2xl font-semibold mb-8">Genererer rapport...</h2>

        <AnimatePresence mode="wait">
          {currentJoke && (
            <motion.div
              key={currentJoke.question}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <motion.p className="text-lg">{currentJoke.question}</motion.p>

              <AnimatePresence>
                {showAnswer && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-lg font-medium text-blue-600"
                  >
                    {currentJoke.answer}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto" />
        </div>
      </div>
    </div>
  );
}
