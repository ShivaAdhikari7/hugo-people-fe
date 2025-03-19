"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import quotes from "../../assets/quotes.json";
import hugo from "../../assets/hugo.png";
import Image from "next/image";

interface Quote {
  quote: string;  
  author: string; 
}


export default function LoadingQuotes() {
  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);

  useEffect(() => {
    const getRandomQuote = () => {
      const randomIndex = Math.floor(Math.random() * quotes.length);
      return quotes[randomIndex];
    };

    const updateQuote = () => {
      const quote = getRandomQuote();
      setCurrentQuote(quote);
    };

    // Initial quote
    updateQuote();

    // Change quote every 5 seconds
    const interval = setInterval(updateQuote, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="flex flex-col items-center justify-center max-w-md w-full space-y-8 text-center">
        <Image src={hugo} alt="Hugo" width={100} height={100} />
        <h2 className="text-2xl font-semibold mb-8">
          Hugo evaluerer bedriften din, vær tålmodig, han er veldig grundig..
        </h2>

        <AnimatePresence mode="wait">
          {currentQuote && (
            <motion.div
              key={currentQuote.quote}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <motion.p className="text-lg italic">
                "{currentQuote.quote}"
              </motion.p>
              <motion.p className="text-sm text-gray-600">
                - {currentQuote.author}
              </motion.p>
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
