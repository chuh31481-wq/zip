import { useState } from "react";
import { ApiKeyCard } from "@/components/ApiKeyCard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { SiShopify, SiWhatsapp, SiGoogle } from "react-icons/si";

interface ApiKey {
  id: string;
  serviceName: string;
  keyValue?: string;
  isConnected: boolean;
  icon: React.ReactNode;
}

export default function ApiKeys() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([
    {
      id: "shopify",
      serviceName: "Shopify",
      keyValue: "shpat_1234567890abcdef",
      isConnected: true,
      icon: <SiShopify className="h-6 w-6" />,
    },
    {
      id: "whatsapp",
      serviceName: "WhatsApp Business",
      isConnected: false,
      icon: <SiWhatsapp className="h-6 w-6" />,
    },
    {
      id: "gemini",
      serviceName: "Google Gemini",
      keyValue: "AIzaSyD1234567890abcdefghijk",
      isConnected: true,
      icon: <SiGoogle className="h-6 w-6" />,
    },
  ]);

  const handleSave = (id: string, key: string) => {
    console.log(`Saving key for ${id}:`, key);
    setApiKeys((prev) =>
      prev.map((apiKey) =>
        apiKey.id === id
          ? { ...apiKey, keyValue: key, isConnected: true }
          : apiKey
      )
    );
  };

  const handleDelete = (id: string) => {
    console.log(`Deleting key for ${id}`);
    setApiKeys((prev) =>
      prev.map((apiKey) =>
        apiKey.id === id
          ? { ...apiKey, keyValue: undefined, isConnected: false }
          : apiKey
      )
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">API Keys</h1>
          <p className="text-muted-foreground mt-2">
            Manage your third-party service API keys securely.
          </p>
        </div>
        <Button data-testid="button-add-api-key">
          <Plus className="mr-2 h-4 w-4" />
          Add Service
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {apiKeys.map((apiKey) => (
          <ApiKeyCard
            key={apiKey.id}
            serviceName={apiKey.serviceName}
            serviceIcon={apiKey.icon}
            keyValue={apiKey.keyValue}
            isConnected={apiKey.isConnected}
            onSave={(key) => handleSave(apiKey.id, key)}
            onDelete={
              apiKey.keyValue ? () => handleDelete(apiKey.id) : undefined
            }
            testId={apiKey.id}
          />
        ))}
      </div>
    </div>
  );
}
