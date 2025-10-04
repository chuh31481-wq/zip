import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useState } from "react";

interface ApiKeyCardProps {
  serviceName: string;
  serviceIcon?: React.ReactNode;
  keyValue?: string;
  isConnected: boolean;
  onSave: (key: string) => void;
  onDelete?: () => void;
  testId?: string;
}

export function ApiKeyCard({
  serviceName,
  serviceIcon,
  keyValue,
  isConnected,
  onSave,
  onDelete,
  testId,
}: ApiKeyCardProps) {
  const [isEditing, setIsEditing] = useState(!keyValue);
  const [showKey, setShowKey] = useState(false);
  const [inputValue, setInputValue] = useState(keyValue || "");

  const handleSave = () => {
    if (inputValue.trim()) {
      onSave(inputValue);
      setIsEditing(false);
    }
  };

  const maskKey = (key: string) => {
    if (key.length <= 8) return "••••••••";
    return `${key.substring(0, 4)}...${key.substring(key.length - 4)}`;
  };

  return (
    <Card data-testid={testId}>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {serviceIcon && (
                <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                  {serviceIcon}
                </div>
              )}
              <div>
                <h3 className="font-semibold">{serviceName}</h3>
                <Badge
                  variant={isConnected ? "default" : "secondary"}
                  className="mt-1 text-xs"
                >
                  {isConnected ? (
                    <>
                      <span className="mr-1 inline-block h-2 w-2 rounded-full bg-chart-3" />
                      Connected
                    </>
                  ) : (
                    "Not Connected"
                  )}
                </Badge>
              </div>
            </div>
          </div>

          {isEditing ? (
            <div className="space-y-2">
              <Input
                type={showKey ? "text" : "password"}
                placeholder="Enter API key..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                data-testid={`input-api-key-${testId}`}
              />
              <div className="flex gap-2">
                <Button onClick={handleSave} size="sm" data-testid={`button-save-${testId}`}>
                  Save
                </Button>
                {keyValue && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsEditing(false);
                      setInputValue(keyValue);
                    }}
                    data-testid={`button-cancel-${testId}`}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex-1 font-mono text-sm text-muted-foreground">
                {showKey ? keyValue : maskKey(keyValue || "")}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowKey(!showKey)}
                data-testid={`button-toggle-visibility-${testId}`}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsEditing(true)}
                data-testid={`button-edit-${testId}`}
              >
                Edit
              </Button>
              {onDelete && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onDelete}
                  data-testid={`button-delete-${testId}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
