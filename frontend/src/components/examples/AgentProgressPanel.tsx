import { AgentProgressPanel, AgentStep } from "../AgentProgressPanel";

export default function AgentProgressPanelExample() {
  const mockSteps: AgentStep[] = [
    {
      id: "1",
      title: "Analyzing business goal",
      status: "completed",
      logs: [
        "[09:12:34] Parsing user prompt...",
        "[09:12:35] Identified automation type: E-commerce order processing",
        "[09:12:36] Required integrations: Shopify API, WhatsApp Business API",
      ],
    },
    {
      id: "2",
      title: "Planning execution steps",
      status: "completed",
      logs: [
        "[09:12:37] Creating workflow blueprint...",
        "[09:12:38] Step 1: Fetch new orders from Shopify",
        "[09:12:38] Step 2: Process order fulfillment",
        "[09:12:39] Step 3: Send WhatsApp notifications",
      ],
    },
    {
      id: "3",
      title: "Writing automation code",
      status: "running",
      logs: [
        "[09:12:40] Generating Shopify integration module...",
        "[09:12:42] Writing order processor logic...",
        "[09:12:44] Implementing WhatsApp notification handler...",
      ],
    },
    {
      id: "4",
      title: "Testing & validation",
      status: "pending",
    },
    {
      id: "5",
      title: "Deploying automation",
      status: "pending",
    },
  ];

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <AgentProgressPanel steps={mockSteps} isVisible={true} />
    </div>
  );
}
