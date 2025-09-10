"use client";

import React, {
  useState,
  useRef,
  useEffect,
  SyntheticEvent,
  KeyboardEvent,
} from "react";
import { Loader2, ArrowUp } from "lucide-react";
import { Button } from "./button";
import { Textarea } from "./textarea";

const ChatInput = ({
  onSendMessage,
  disabled,
}: {
  onSendMessage: (message: string) => Promise<void>;
  disabled: boolean;
}) => {
  const [message, setMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      // Reset height to auto to get the correct scrollHeight
      textarea.style.height = "auto";
      // Set the height to match the scrollHeight
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [message]);

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      setIsLoading(true);
      onSendMessage(message);
      setMessage("");
      setIsLoading(false);
      // Reset textarea height after sending message
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  useEffect(() => {
    if (!disabled) {
      textareaRef.current?.focus();
    }
  }, [disabled]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <Textarea
        ref={textareaRef}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Skriv melding"
        className={`pr-20 text-base bg-background border rounded-xl resize-none min-h-[80px] max-h-[240px] overflow-y-auto text-pretty ${disabled ? "glass-hour-cursor" : ""
          }`}
        rows={1}
        disabled={disabled}
        maxLength={32000}
      />
      <Button
        type="submit"
        size="icon"
        disabled={isLoading || !message.trim()}
        className="absolute right-1.5 top-1/2 transform -translate-y-1/2 h-8 w-8 rounded-lg bg-primary hover:bg-primary/80 transition-all duration-200"
      >
        {isLoading ? (
          <Loader2 className="h-5 w-5 text-primary-foreground animate-spin" />
        ) : (
          <ArrowUp className="h-5 w-5 text-primary-foreground" />
        )}
        <span className="sr-only">Send</span>
      </Button>
    </form>
  );
};

export default ChatInput;
