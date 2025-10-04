import { PromptBox } from "../PromptBox";
import { useState } from "react";

export default function PromptBoxExample() {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = (prompt: string) => {
    console.log("Prompt submitted:", prompt);
    setIsProcessing(true);
    setTimeout(() => setIsProcessing(false), 3000);
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <PromptBox onSubmit={handleSubmit} isProcessing={isProcessing} />
    </div>
  );
}
