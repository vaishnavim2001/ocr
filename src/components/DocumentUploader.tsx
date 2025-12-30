import React, { useState, useCallback } from 'react';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { 
  isFileTypeSupported, 
  formatFileSize, 
  SUPPORTED_EXTENSIONS 
} from '@/services/pulseApi';

interface DocumentUploaderProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
  selectedFile: File | null;
  onClear: () => void;
}

const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  onFileSelect,
  isProcessing,
  selectedFile,
  onClear,
}) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    setError(null);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (isFileTypeSupported(file)) {
        onFileSelect(file);
      } else {
        setError(`Unsupported file type. Supported: ${SUPPORTED_EXTENSIONS.join(', ')}`);
      }
    }
  }, [onFileSelect]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (isFileTypeSupported(file)) {
        onFileSelect(file);
      } else {
        setError(`Unsupported file type. Supported: ${SUPPORTED_EXTENSIONS.join(', ')}`);
      }
    }
  }, [onFileSelect]);

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'tiff', 'tif'].includes(ext || '')) {
      return '🖼️';
    }
    if (ext === 'pdf') {
      return '📄';
    }
    if (['doc', 'docx'].includes(ext || '')) {
      return '📝';
    }
    return '📁';
  };

  return (
    <div className="w-full">
      {!selectedFile ? (
        <div
          className={`upload-zone cursor-pointer min-h-[280px] flex flex-col items-center justify-center text-center ${
            isDragActive ? 'active border-primary bg-primary/5' : ''
          } ${isProcessing ? 'pointer-events-none opacity-50' : ''}`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <input
            id="file-input"
            type="file"
            className="hidden"
            accept={SUPPORTED_EXTENSIONS.join(',')}
            onChange={handleFileInput}
            disabled={isProcessing}
          />
          
          <div className={`p-4 rounded-full bg-secondary mb-6 ${isDragActive ? 'animate-pulse-glow' : ''}`}>
            <Upload className="w-10 h-10 text-primary" />
          </div>
          
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {isDragActive ? 'Drop your document here' : 'Upload Document'}
          </h3>
          
          <p className="text-muted-foreground mb-4 max-w-sm">
            Drag and drop your file here, or click to browse
          </p>
          
          <div className="flex flex-wrap gap-2 justify-center">
            {['PDF', 'DOC', 'DOCX', 'PNG', 'JPG', 'TIFF'].map((ext) => (
              <span
                key={ext}
                className="px-3 py-1 text-xs font-mono bg-secondary text-muted-foreground rounded-full"
              >
                {ext}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="upload-zone p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-secondary">
                <span className="text-2xl">{getFileIcon(selectedFile.name)}</span>
              </div>
              <div>
                <p className="font-medium text-foreground truncate max-w-[300px]">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>
            
            {!isProcessing && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5 text-muted-foreground hover:text-destructive" />
              </button>
            )}
          </div>
          
          {isProcessing && (
            <div className="mt-4">
              <div className="flex items-center gap-3 text-primary">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full spin-slow" />
                <span className="font-medium">Processing document<span className="typing-dots"></span></span>
              </div>
              <div className="mt-3 h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full animate-shimmer w-1/2" 
                     style={{ 
                       background: 'linear-gradient(90deg, transparent, hsl(var(--primary)), transparent)',
                       animation: 'shimmer 1.5s infinite'
                     }} 
                />
              </div>
            </div>
          )}
        </div>
      )}
      
      {error && (
        <div className="mt-4 p-4 rounded-lg bg-destructive/10 border border-destructive/30 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}
    </div>
  );
};

export default DocumentUploader;
