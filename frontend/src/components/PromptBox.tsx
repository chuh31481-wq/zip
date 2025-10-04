import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

interface PromptBoxProps {
  onSubmit: (prompt: string) => void;
  isProcessing?: boolean;
}

export function PromptBox({ onSubmit, isProcessing = false }: PromptBoxProps) {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = () => {
    if (prompt.trim() && !isProcessing) {
      onSubmit(prompt);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Textarea
          placeholder="Describe your business automation goal... (e.g., 'Automate my Shopify order fulfillment and send customer notifications via WhatsApp')"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          className="min-h-[120px] resize-none text-base"
          disabled={isProcessing}
          data-testid="input-prompt"
        />
        <div className="absolute bottom-3 right-3 text-xs text-muted-foreground">
          {prompt.length} characters • Cmd/Ctrl+Enter to submit
        </div>
      </div>
      <Button
        onClick={handleSubmit}
        disabled={!prompt.trim() || isProcessing}
        className="w-full"
        size="lg"
        data-testid="button-automate"
      >
        <Sparkles className="mr-2 h-5 w-5" />
        {isProcessing ? "Processing..." : "Automate"}
      </Button>
    </div>
  );
}
