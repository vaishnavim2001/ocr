import React from 'react';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  Layers, 
  AlertTriangle,
  ExternalLink 
} from 'lucide-react';
import JsonViewer from './JsonViewer';
import { ProcessedDocument, formatFileSize } from '@/services/pulseApi';

interface ResultsPanelProps {
  result: ProcessedDocument;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({ result }) => {
  const getStatusIcon = () => {
    switch (result.status) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'error':
        return <XCircle className="w-6 h-6 text-destructive" />;
      default:
        return <Clock className="w-6 h-6 text-primary animate-pulse" />;
    }
  };

  const getStatusText = () => {
    switch (result.status) {
      case 'success':
        return 'Extraction Complete';
      case 'error':
        return 'Extraction Failed';
      default:
        return 'Processing...';
    }
  };

  const stats = [
    {
      label: 'File Name',
      value: result.fileName,
      icon: FileText,
    },
    {
      label: 'File Size',
      value: formatFileSize(result.fileSize),
      icon: Layers,
    },
    {
      label: 'Pages Processed',
      value: result.pageCount?.toString() || 'N/A',
      icon: FileText,
    },
    {
      label: 'Processing Time',
      value: `${(result.processingTime / 1000).toFixed(2)}s`,
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-6 slide-up">
      {/* Status Header */}
      <div className={`p-6 rounded-xl border ${
        result.status === 'success' 
          ? 'border-green-500/30 bg-green-500/5' 
          : result.status === 'error'
          ? 'border-destructive/30 bg-destructive/5'
          : 'border-primary/30 bg-primary/5'
      }`}>
        <div className="flex items-center gap-4">
          {getStatusIcon()}
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {getStatusText()}
            </h3>
            <p className="text-sm text-muted-foreground">
              Job ID: <span className="font-mono text-primary">{result.jobId || 'N/A'}</span>
            </p>
          </div>
          
          {result.extractionUrl && (
            <a
              href={result.extractionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary hover:bg-muted transition-colors text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              View in Pulse
            </a>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="p-4 rounded-lg bg-card border border-border">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <stat.icon className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider">{stat.label}</span>
            </div>
            <p className="font-mono text-foreground truncate" title={stat.value}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Warnings */}
      {result.warnings && result.warnings.length > 0 && (
        <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            <span className="font-medium text-yellow-500">Warnings</span>
          </div>
          <ul className="list-disc list-inside text-sm text-muted-foreground">
            {result.warnings.map((warning, idx) => (
              <li key={idx}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Error Display */}
      {result.status === 'error' && result.error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-5 h-5 text-destructive" />
            <span className="font-medium text-destructive">Error Details</span>
          </div>
          <p className="text-sm text-destructive font-mono">{result.error}</p>
        </div>
      )}

      {/* Plan Info */}
      {result.planInfo && (
        <div className="p-4 rounded-lg bg-secondary border border-border">
          <h4 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">
            Plan Information
          </h4>
          <div className="flex gap-6">
            {result.planInfo.pagesUsed !== undefined && (
              <div>
                <span className="text-xs text-muted-foreground">Pages Used</span>
                <p className="font-mono text-primary">{result.planInfo.pagesUsed}</p>
              </div>
            )}
            {result.planInfo.tier && (
              <div>
                <span className="text-xs text-muted-foreground">Tier</span>
                <p className="font-mono text-foreground capitalize">{result.planInfo.tier}</p>
              </div>
            )}
            {result.planInfo.note && (
              <div>
                <span className="text-xs text-muted-foreground">Note</span>
                <p className="font-mono text-foreground">{result.planInfo.note}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* JSON Output */}
      <div className="space-y-4">
        <h4 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <span className="text-primary font-mono">{'{}'}</span>
          JSON Response
        </h4>
        
        {/* Full Response */}
        <JsonViewer 
          data={result.rawResponse || {
            fileName: result.fileName,
            fileType: result.fileType,
            fileSize: result.fileSize,
            uploadedAt: result.uploadedAt,
            processingTime: result.processingTime,
            status: result.status,
            jobId: result.jobId,
            pageCount: result.pageCount,
            extractedContent: result.extractedContent?.substring(0, 500) + (result.extractedContent && result.extractedContent.length > 500 ? '...' : ''),
            metadata: result.metadata,
            structuredData: result.structuredData,
            warnings: result.warnings,
            extractionUrl: result.extractionUrl,
            planInfo: result.planInfo,
            error: result.error,
          }} 
          title="response.json" 
        />

        {/* Extracted Content Preview */}
        {result.extractedContent && (
          <div className="rounded-xl border border-border overflow-hidden bg-card">
            <div className="px-4 py-3 bg-secondary/50 border-b border-border">
              <span className="text-sm font-mono font-medium text-foreground">
                Extracted Content (Preview)
              </span>
            </div>
            <div className="p-4 max-h-[300px] overflow-auto">
              <pre className="font-mono text-xs text-muted-foreground whitespace-pre-wrap">
                {result.extractedContent.substring(0, 2000)}
                {result.extractedContent.length > 2000 && (
                  <span className="text-primary">... [truncated]</span>
                )}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsPanel;
