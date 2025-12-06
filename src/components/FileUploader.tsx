import React, { useState, useCallback, useEffect } from 'react';
import { Upload, X, FileText, AlertCircle, CheckCircle } from 'lucide-react';

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
  disabled?: boolean;
  allowedFileTypes?: string[];
  maxFileSize?: number; // in MB
}

interface ErrorMessage {
  id: string;
  message: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onFilesSelected,
  maxFiles = 20,
  disabled = false,
  allowedFileTypes = ['pdf', 'doc', 'docx', 'txt', 'png', 'jpg', 'jpeg', 'mp3', 'mp4', 'wav'],
  maxFileSize = 50, // 50MB default max file size
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState<ErrorMessage[]>([]);
  const [uploadReady, setUploadReady] = useState(false);

  // Clear errors after 5 seconds
  useEffect(() => {
    if (errors.length > 0) {
      const timer = setTimeout(() => {
        setErrors([]);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [errors]);

  const addError = useCallback((message: string) => {
    const id = Date.now().toString();
    setErrors(prev => [...prev, { id, message }]);
  }, []);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const validateAndAddFiles = useCallback((files: File[]) => {
    // Check total file count
    const totalFiles = selectedFiles.length + files.length;
    if (totalFiles > maxFiles) {
      addError(`Maximum ${maxFiles} files allowed`);
      return;
    }

    // Validate file types and sizes
    const invalidTypeFiles: string[] = [];
    const oversizedFiles: string[] = [];

    files.forEach(file => {
      const extension = file.name.split('.').pop()?.toLowerCase() || '';
      if (!allowedFileTypes.includes(extension)) {
        invalidTypeFiles.push(file.name);
      }
      
      if (file.size > maxFileSize * 1024 * 1024) {
        oversizedFiles.push(`${file.name} (${formatFileSize(file.size)})`);
      }
    });

    if (invalidTypeFiles.length > 0) {
      addError(`Invalid file type(s): ${invalidTypeFiles.join(', ')}\nAllowed types: ${allowedFileTypes.join(', ')}`);
      return;
    }

    if (oversizedFiles.length > 0) {
      addError(`File(s) exceed the ${maxFileSize}MB limit: ${oversizedFiles.join(', ')}`);
      return;
    }

    // All validations passed, add files
    setSelectedFiles(prev => [...prev, ...files]);
    setUploadReady(true);
  }, [selectedFiles.length, maxFiles, allowedFileTypes, maxFileSize, addError]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      if (disabled) return;

      const droppedFiles = Array.from(e.dataTransfer.files);
      validateAndAddFiles(droppedFiles);
    },
    [disabled, validateAndAddFiles]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);
    validateAndAddFiles(newFiles);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => {
      const newFiles = prev.filter((_, i) => i !== index);
      setUploadReady(newFiles.length > 0);
      return newFiles;
    });
  };

  const handleSubmit = () => {
    if (selectedFiles.length > 0) {
      onFilesSelected(selectedFiles);
      setSelectedFiles([]);
      setUploadReady(false);
    }
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase() || '';
    
    switch(extension) {
      case 'pdf':
        return <FileText className="w-5 h-5 text-red-500" />;
      case 'doc':
      case 'docx':
        return <FileText className="w-5 h-5 text-blue-500" />;
      case 'jpg':
      case 'jpeg':
      case 'png':
        return <FileText className="w-5 h-5 text-green-500" />;
      case 'mp3':
      case 'wav':
        return <FileText className="w-5 h-5 text-purple-500" />;
      case 'mp4':
        return <FileText className="w-5 h-5 text-orange-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="w-full">
      {/* Error messages */}
      {errors.length > 0 && (
        <div className="mb-4 space-y-2">
          {errors.map(error => (
            <div key={error.id} className="bg-red-50 border-l-4 border-red-500 p-4 rounded animate-fade-in">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          isDragging
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => {
          if (!disabled) {
            document.getElementById('file-input')?.click();
          }
        }}
      >
        <input
          id="file-input"
          type="file"
          multiple
          disabled={disabled}
          onChange={handleFileInput}
          className="hidden"
          accept={`.${allowedFileTypes.join(',.')}`}
        />

        <Upload className="w-12 h-12 mx-auto mb-4 text-primary-500 dark:text-primary-400" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
          Drag & Drop Files
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          or click to browse
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500">
          Supported formats: {allowedFileTypes.join(', ')} (Max: {maxFileSize}MB)
        </p>
      </div>

      {selectedFiles.length > 0 && (
        <div className="mt-4 animate-fade-in">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Selected Files ({selectedFiles.length})
            </h4>
            {uploadReady && (
              <span className="flex items-center text-xs text-green-600 dark:text-green-400">
                <CheckCircle className="w-3 h-3 mr-1" />
                Ready to upload
              </span>
            )}
          </div>
          <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {selectedFiles.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-md border border-gray-100 dark:border-gray-700 hover:shadow-sm transition-all animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center overflow-hidden">
                  {getFileIcon(file.name)}
                  <div className="ml-2 overflow-hidden">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate max-w-xs">{file.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors ml-2 flex-shrink-0"
                  disabled={disabled}
                  aria-label="Remove file"
                >
                  <X className="w-5 h-5" />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-4">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={disabled || selectedFiles.length === 0}
              className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm hover:shadow focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-50 dark:bg-primary-600 dark:hover:bg-primary-700"
            >
              Upload Files
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
