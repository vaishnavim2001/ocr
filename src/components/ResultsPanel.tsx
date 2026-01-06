import React from "react";
import { CheckCircle } from "lucide-react";
import JsonViewer from "./JsonViewer";
import { NormalizedDocument } from "@/lib/documentFormatter";

interface ResultsPanelProps {
  result: NormalizedDocument;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({ result }) => {
  return (
    <div className="space-y-6 slide-up">
      <div className="p-6 rounded-xl border border-green-500/30 bg-green-500/5">
        <div className="flex items-center gap-4">
          <CheckCircle className="w-6 h-6 text-green-500" />
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Document Processed Successfully
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {result.document_type}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <span className="text-primary font-mono">{"{}"}</span>
          JSON Response
        </h4>
        <JsonViewer data={result} title="document.json" />
      </div>
    </div>
  );
};

export default ResultsPanel;
