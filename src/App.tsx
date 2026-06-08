"use client";

import { useState } from "react";
import { AppShell, type Page } from "@/components/AppShell";
import { ModelsPage } from "@/pages/ModelsPage";
import { PlaygroundPage } from "@/pages/PlaygroundPage";
import { BatchPage } from "@/pages/BatchPage";
import { ComparePage } from "@/pages/ComparePage";
import { useApiKey } from "@/hooks/useApiKey";
import { useModels } from "@/hooks/useModels";

export default function App() {
  const { apiKey, setApiKey } = useApiKey();
  const { models, loading, error, refetch } = useModels(apiKey);
  const [currentPage, setCurrentPage] = useState<Page>("models");
  const [jumpModel, setJumpModel] = useState<string | undefined>(undefined);

  const handleTryInChat = (modelId: string) => {
    setJumpModel(modelId);
    setCurrentPage("playground");
  };

  const handleNavigate = (page: Page) => {
    if (page !== "playground") setJumpModel(undefined);
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "models":
        return (
          <ModelsPage
            models={models}
            loading={loading}
            error={error}
            onTryInChat={handleTryInChat}
            onRefresh={refetch}
          />
        );
      case "playground":
        return (
          <PlaygroundPage
            apiKey={apiKey}
            models={models}
            initialModel={jumpModel ?? models[0]?.id}
          />
        );
      case "batch":
        return <BatchPage apiKey={apiKey} models={models} />;
      case "compare":
        return <ComparePage apiKey={apiKey} models={models} />;
    }
  };

  return (
    <AppShell
      currentPage={currentPage}
      onNavigate={handleNavigate}
      apiKey={apiKey}
      onApiKeyChange={setApiKey}
      modelCount={models.length}
      modelsLoading={loading}
      onRefreshModels={refetch}
    >
      {renderPage()}
    </AppShell>
  );
}
