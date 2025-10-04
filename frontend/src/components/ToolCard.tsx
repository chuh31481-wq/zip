import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy, Edit, Globe, Lock, Trash2 } from "lucide-react";

export interface Tool {
  id: string;
  name: string;
  description: string;
  isGlobal: boolean;
  usageCount: number;
  icon?: React.ReactNode;
}

interface ToolCardProps {
  tool: Tool;
  onEdit?: (toolId: string) => void;
  onDelete?: (toolId: string) => void;
  onDuplicate?: (toolId: string) => void;
  testId?: string;
}

export function ToolCard({ tool, onEdit, onDelete, onDuplicate, testId }: ToolCardProps) {
  return (
    <Card data-testid={testId} className="hover-elevate">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              {tool.icon && (
                <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center">
                  {tool.icon}
                </div>
              )}
              <div>
                <h3 className="font-semibold" data-testid={`text-tool-name-${testId}`}>
                  {tool.name}
                </h3>
                <Badge
                  variant={tool.isGlobal ? "default" : "secondary"}
                  className="mt-1 text-xs"
                >
                  {tool.isGlobal ? (
                    <>
                      <Globe className="mr-1 h-3 w-3" />
                      Global
                    </>
                  ) : (
                    <>
                      <Lock className="mr-1 h-3 w-3" />
                      Private
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {tool.description}
          </p>
          <div className="text-xs text-muted-foreground">
            Used {tool.usageCount} times
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-6 pt-0 flex gap-2">
        {onEdit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(tool.id)}
            data-testid={`button-edit-tool-${testId}`}
          >
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>
        )}
        {onDuplicate && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDuplicate(tool.id)}
            data-testid={`button-duplicate-tool-${testId}`}
          >
            <Copy className="h-4 w-4 mr-1" />
            Duplicate
          </Button>
        )}
        {onDelete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(tool.id)}
            data-testid={`button-delete-tool-${testId}`}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
