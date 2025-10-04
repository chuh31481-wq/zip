import { useState } from "react";
import { ToolCard, Tool } from "@/components/ToolCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Plus, Search, Package, Mail, Database, FileText, Calendar } from "lucide-react";

export default function ToolLibrary() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const allTools: Tool[] = [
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
    {
      id: "4",
      name: "Report Generator",
      description: "Generate comprehensive business reports with charts and insights from your data sources.",
      isGlobal: false,
      usageCount: 134,
      icon: <FileText className="h-5 w-5 text-primary" />,
    },
    {
      id: "5",
      name: "Meeting Scheduler",
      description: "Automatically schedule meetings based on availability and send calendar invites to participants.",
      isGlobal: true,
      usageCount: 321,
      icon: <Calendar className="h-5 w-5 text-primary" />,
    },
  ];

  const filteredTools = allTools.filter((tool) => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === "global") return matchesSearch && tool.isGlobal;
    if (activeTab === "private") return matchesSearch && !tool.isGlobal;
    return matchesSearch;
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Tool Library</h1>
          <p className="text-muted-foreground mt-2">
            Browse and manage automation tools for your workflows.
          </p>
        </div>
        <Button data-testid="button-create-tool">
          <Plus className="mr-2 h-4 w-4" />
          Create Tool
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tools..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-tools"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all">
            All Tools
          </TabsTrigger>
          <TabsTrigger value="global" data-testid="tab-global">
            Global
          </TabsTrigger>
          <TabsTrigger value="private" data-testid="tab-private">
            Private
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredTools.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No tools found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTools.map((tool) => (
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
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
