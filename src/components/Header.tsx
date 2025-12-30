import React from 'react';
import { Cpu, Zap } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="relative py-8 px-4 overflow-hidden">
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-glow opacity-50" />
      
      <div className="relative max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border mb-6">
          <Zap className="w-4 h-4 text-primary" />
          <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            Powered by Pulse API
          </span>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          <span className="text-gradient">Document OCR</span>
          <br />
          <span className="text-foreground">Processing Engine</span>
        </h1>
        
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          Extract text, metadata, and structured data from PDFs, images, and documents 
          using enterprise-grade OCR technology. Get results in JSON format.
        </p>
        
        <div className="flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Cpu className="w-4 h-4 text-primary" />
            <span>AI-Powered Extraction</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="font-mono text-primary">{'{}'}</span>
            <span>JSON Output</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="text-primary">⚡</span>
            <span>Real-time Processing</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
