import { ApiKeyCard } from "../ApiKeyCard";
import { SiShopify, SiWhatsapp, SiGoogle } from "react-icons/si";

export default function ApiKeyCardExample() {
  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
      <ApiKeyCard
        serviceName="Shopify"
        serviceIcon={<SiShopify className="h-6 w-6" />}
        keyValue="shpat_1234567890abcdef"
        isConnected={true}
        onSave={(key) => console.log("Shopify key saved:", key)}
        onDelete={() => console.log("Shopify key deleted")}
        testId="shopify"
      />
      <ApiKeyCard
        serviceName="WhatsApp Business"
        serviceIcon={<SiWhatsapp className="h-6 w-6" />}
        isConnected={false}
        onSave={(key) => console.log("WhatsApp key saved:", key)}
        testId="whatsapp"
      />
      <ApiKeyCard
        serviceName="Google Gemini"
        serviceIcon={<SiGoogle className="h-6 w-6" />}
        keyValue="AIzaSyD1234567890abcdefghijk"
        isConnected={true}
        onSave={(key) => console.log("Gemini key saved:", key)}
        onDelete={() => console.log("Gemini key deleted")}
        testId="gemini"
      />
    </div>
  );
}
