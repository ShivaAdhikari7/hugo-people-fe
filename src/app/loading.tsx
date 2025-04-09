"use client";
import { motion } from "framer-motion";

const Loading = () => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
      <div className="flex flex-col items-center space-y-4">
        <motion.div
          className="flex space-x-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="w-3 h-3 bg-secondary rounded-full"
            animate={{ y: [-8, 0, -8] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="w-3 h-3 bg-secondary rounded-full"
            animate={{ y: [-8, 0, -8] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.2,
            }}
          />
          <motion.div
            className="w-3 h-3 bg-secondary rounded-full"
            animate={{ y: [-8, 0, -8] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.4,
            }}
          />
        </motion.div>
        <motion.p
          className="text-sm text-gray-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Ha tålmodiget med Hugo.. Nå jobber han hardt for analysere selskapet
          ditt.. det kan ta litt tid, Hugo er grundig!
        </motion.p>
      </div>
    </div>
  );
};

export default Loading;
