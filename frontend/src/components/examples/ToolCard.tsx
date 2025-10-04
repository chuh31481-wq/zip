import { ToolCard, Tool } from "../ToolCard";
import { Package, Mail, Database } from "lucide-react";

export default function ToolCardExample() {
  const mockTools: Tool[] = [
    {
      id: "1",
      name: "Shopify Order Processor",
      description: "Automatically process and fulfill orders from your Shopify store with intelligent routing and inventory management.",
      isGlobal: true,
      usageCount: 245,
      icon: <Package className="h-5 w-5 text-primary" />,
    },
    {
      id: "2",
      name: "Email Campaign Manager",
      description: "Send personalized email campaigns based on customer behavior and preferences using AI-powered content generation.",
      isGlobal: false,
      usageCount: 89,
      icon: <Mail className="h-5 w-5 text-primary" />,
    },
    {
      id: "3",
      name: "Database Sync Tool",
      description: "Synchronize data across multiple databases with conflict resolution and automatic backups.",
      isGlobal: true,
      usageCount: 512,
      icon: <Database className="h-5 w-5 text-primary" />,
    },
  ];

  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {mockTools.map((tool) => (
        <ToolCard
          key={tool.id}
          tool={tool}
          onEdit={(id) => console.log("Edit tool:", id)}
          onDelete={(id) => console.log("Delete tool:", id)}
          onDuplicate={(id) => console.log("Duplicate tool:", id)}
          testId={tool.id}
        />
      ))}
    </div>
  );
}
