import React, { useState, useCallback } from 'react';
import { Play, RotateCcw, Terminal } from 'lucide-react';
import Header from '@/components/Header';
import DocumentUploader from '@/components/DocumentUploader';
import ResultsPanel from '@/components/ResultsPanel';
import { extractDocument, ProcessedDocument } from '@/services/pulseApi';
import { useToast } from '@/hooks/use-toast';

const Index: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessedDocument | null>(null);
  const { toast } = useToast();

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setResult(null);
  }, []);

  const handleClear = useCallback(() => {
    setSelectedFile(null);
    setResult(null);
  }, []);

  const handleProcess = useCallback(async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setResult(null);

    try {
      const extractionResult = await extractDocument(selectedFile);
      setResult(extractionResult);

      if (extractionResult.status === 'success') {
        toast({
          title: 'Extraction Complete',
          description: `Successfully processed ${extractionResult.pageCount || 'N/A'} pages in ${(extractionResult.processingTime / 1000).toFixed(2)}s`,
        });

        // Log to console as per requirements
        console.log('='.repeat(60));
        console.log('PULSE API OCR EXTRACTION RESULT');
        console.log('='.repeat(60));
        console.log(JSON.stringify(extractionResult.rawResponse, null, 2));
        console.log('='.repeat(60));
      } else {
        toast({
          title: 'Extraction Failed',
          description: extractionResult.error || 'An unknown error occurred',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to process document',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  }, [selectedFile, toast]);

  const handleReset = useCallback(() => {
    setSelectedFile(null);
    setResult(null);
    setIsProcessing(false);
  }, []);

  return (
    <div className="min-h-screen bg-background bg-grid">
      {/* Gradient overlay */}
      <div className="fixed inset-0 bg-gradient-to-b from-background via-background/95 to-background pointer-events-none" />
      
      <div className="relative z-10">
        <Header />

        <main className="max-w-4xl mx-auto px-4 pb-16">
          {/* Upload Section */}
          <section className="mb-8">
            <DocumentUploader
              onFileSelect={handleFileSelect}
              isProcessing={isProcessing}
              selectedFile={selectedFile}
              onClear={handleClear}
            />
          </section>

          {/* Action Buttons */}
          {selectedFile && !isProcessing && (
            <section className="flex justify-center gap-4 mb-8 fade-in">
              <button
                onClick={handleProcess}
                disabled={isProcessing}
                className="flex items-center gap-3 px-8 py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-lg hover:shadow-glow transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <Play className="w-5 h-5" />
                Extract Document
              </button>
              
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-6 py-4 rounded-xl border border-border bg-secondary text-foreground font-medium hover:bg-muted transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            </section>
          )}

          {/* Results Section */}
          {result && (
            <section className="space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <Terminal className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold text-foreground">
                  Extraction Results
                </h2>
              </div>
              
              <ResultsPanel result={result} />
            </section>
          )}

          {/* Empty State */}
          {!selectedFile && !result && (
            <section className="text-center py-12 fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary/50 border border-border">
                <span className="text-sm text-muted-foreground">
                  Upload a document to begin OCR extraction
                </span>
              </div>
            </section>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-border py-6 px-4">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-mono text-primary">{'</'}</span>
              <span>Document OCR PoC</span>
              <span className="font-mono text-primary">{'>'}</span>
            </div>
            <div className="flex items-center gap-4">
              <span>Pulse API Integration</span>
              <span className="text-border">|</span>
              <span>Enterprise-Grade OCR</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Index;
