import { useState } from 'react';
import toast from 'react-hot-toast';
import { useUploadFilesMutation } from '../../redux/features/uploadSlice';

export default function FileUpload({ files, setFiles, maxFiles = 5, maxSize = 10 }) {
    const [isDragging, setIsDragging] = useState(false);
    const [uploadFiles, { isLoading }] = useUploadFilesMutation();

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        const droppedFiles = Array.from(e.dataTransfer.files);
        handleFiles(droppedFiles);
    };

    const handleFileInput = (e) => {
        const selectedFiles = Array.from(e.target.files);
        handleFiles(selectedFiles);
    };

    const handleFiles = async (newFiles) => {
        // Check file count
        if (files.length + newFiles.length > maxFiles) {
            toast.error(`Maximum ${maxFiles} files allowed`);
            return;
        }

        // Validate files
        const validFiles = [];
        for (const file of newFiles) {
            // Check file size (in MB)
            if (file.size > maxSize * 1024 * 1024) {
                toast.error(`${file.name} exceeds ${maxSize}MB limit`);
                continue;
            }

            // Check file type
            const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'application/pdf'];
            if (!allowedTypes.includes(file.type)) {
                toast.error(`${file.name} is not a supported file type`);
                continue;
            }

            validFiles.push(file);
        }

        if (validFiles.length === 0) return;

        // Upload files to backend
        try {
            const formData = new FormData();
            validFiles.forEach(file => {
                formData.append('files', file);
            });

            const result = await uploadFiles(formData).unwrap();

            // Add uploaded files to state
            const uploadedFiles = result.files.map(file => ({
                id: Date.now() + Math.random(),
                name: file.originalname,
                size: file.size,
                type: file.mimetype,
                url: `http://localhost:5000${file.url}`,
                filename: file.filename,
                uploadedAt: file.uploadedAt
            }));

            setFiles(prev => [...prev, ...uploadedFiles]);
            toast.success(`${validFiles.length} file(s) uploaded successfully`);
        } catch (error) {
            console.error('Upload error:', error);
            toast.error(error?.data?.message || 'Failed to upload files');
        }
    };

    const removeFile = (fileId) => {
        setFiles(prev => prev.filter(f => f.id !== fileId));
        toast.success('File removed');
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <div className="space-y-4">
            {/* Upload Area */}
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                    border-2 border-dashed rounded-lg p-8 text-center transition-all
                    ${isDragging
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-blue-400'
                    }
                    ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                `}
            >
                <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>

                <label htmlFor="file-upload" className={`cursor-pointer ${isLoading ? 'pointer-events-none' : ''}`}>
                    <span className="text-blue-600 hover:text-blue-700 font-medium">
                        {isLoading ? 'Uploading...' : 'Upload a file'}
                    </span>
                    <span className="text-gray-600"> or drag and drop</span>
                </label>

                <input
                    id="file-upload"
                    type="file"
                    multiple
                    onChange={handleFileInput}
                    accept=".png,.jpg,.jpeg,.gif,.pdf"
                    className="hidden"
                    disabled={isLoading}
                />

                <p className="text-sm text-gray-500 mt-2">
                    PNG, JPG, GIF, PDF up to {maxSize}MB
                </p>

                {isLoading && (
                    <div className="mt-4 flex items-center justify-center">
                        <svg className="animate-spin h-5 w-5 text-blue-600" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span className="ml-2 text-sm text-gray-600">Uploading files...</span>
                    </div>
                )}
            </div>

            {/* Uploaded Files List */}
            {files.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-medium text-gray-700">
                        Uploaded Files ({files.length}/{maxFiles})
                    </h4>
                    {files.map((file) => (
                        <div
                            key={file.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                        >
                            <div className="flex items-center space-x-3 flex-1">
                                {/* File Icon */}
                                <div className="flex-shrink-0">
                                    {file.type?.startsWith('image/') ? (
                                        <img
                                            src={file.url}
                                            alt={file.name}
                                            className="w-10 h-10 object-cover rounded"
                                        />
                                    ) : (
                                        <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </div>

                                {/* File Info */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">
                                        {file.name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {formatFileSize(file.size)}
                                    </p>
                                </div>
                            </div>

                            {/* Remove Button */}
                            <button
                                onClick={() => removeFile(file.id)}
                                className="ml-4 p-1 text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}