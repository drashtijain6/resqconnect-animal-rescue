import React, { useState } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { X, ZoomIn, Download, Upload, Camera, Video } from 'lucide-react';
import { uploadProof } from '../../services/volunteerDashboard.service';

const ImageGallery = ({ rescue, onUploadSuccess, isVolunteer = true }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [caption, setCaption] = useState('');

  const media = rescue?.RescueMedia || [];

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewFile({
          file,
          preview: reader.result,
          name: file.name,
          type: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!previewFile) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('proof', previewFile.file);
      if (caption) {
        formData.append('caption', caption);
      }

      await uploadProof(rescue.id, formData);
      
      // Reset and close modal
      setPreviewFile(null);
      setCaption('');
      setShowUploadModal(false);
      
      // Notify parent component
      if (onUploadSuccess) {
        onUploadSuccess();
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const getMediaTypeIcon = (mimeType) => {
    if (mimeType?.startsWith('video/')) {
      return <Video className="h-4 w-4" />;
    }
    return <Camera className="h-4 w-4" />;
  };

  const getMediaTypeColor = (mediaType) => {
    const colors = {
      'citizen_report': 'bg-blue-100 text-blue-800',
      'volunteer_proof': 'bg-green-100 text-green-800',
      'ngo_document': 'bg-purple-100 text-purple-800'
    };
    return colors[mediaType] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-4">
      {/* Gallery Header */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Media Gallery</h3>
        {isVolunteer && (
          <Button
            size="sm"
            onClick={() => setShowUploadModal(true)}
            className="flex items-center space-x-2"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Proof</span>
          </Button>
        )}
      </div>

      {/* Media Grid */}
      {media.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No media uploaded yet</p>
            {isVolunteer && (
              <Button
                size="sm"
                onClick={() => setShowUploadModal(true)}
                className="mt-4"
              >
                Upload First Proof
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item) => (
            <Card key={item.id} className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow">
              <div
                className="aspect-square relative bg-gray-100"
                onClick={() => setSelectedImage(item)}
              >
                {item.mime_type?.startsWith('video/') ? (
                  <video
                    src={item.media_url}
                    className="w-full h-full object-cover"
                    muted
                  />
                ) : (
                  <img
                    src={item.media_url}
                    alt={item.caption || 'Rescue media'}
                    className="w-full h-full object-cover"
                  />
                )}
                
                {/* Media type overlay */}
                <div className="absolute top-2 left-2">
                  <Badge className={getMediaTypeColor(item.media_type)}>
                    {getMediaTypeIcon(item.mime_type)}
                    <span className="ml-1 text-xs">
                      {item.media_type.replace('_', ' ')}
                    </span>
                  </Badge>
                </div>

                {/* Zoom icon overlay */}
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-50 rounded-full p-1">
                  <ZoomIn className="h-4 w-4 text-white" />
                </div>
              </div>
              
              <CardContent className="p-3">
                <p className="text-sm font-medium truncate">
                  {item.caption || 'No caption'}
                </p>
                <p className="text-xs text-gray-500">
                  by {item.uploader?.full_name || 'Unknown'}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(item.created_at).toLocaleDateString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Image Viewer Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="max-w-4xl max-h-[90vh] w-full mx-4">
            <div className="bg-white rounded-lg overflow-hidden">
              <div className="flex justify-between items-center p-4 border-b">
                <h3 className="text-lg font-semibold">
                  {selectedImage.caption || 'Media Details'}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedImage(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="p-4">
                {selectedImage.mime_type?.startsWith('video/') ? (
                  <video
                    src={selectedImage.media_url}
                    controls
                    className="w-full max-h-[60vh] rounded"
                  />
                ) : (
                  <img
                    src={selectedImage.media_url}
                    alt={selectedImage.caption || 'Rescue media'}
                    className="w-full max-h-[60vh] object-contain rounded"
                  />
                )}
                
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge className={getMediaTypeColor(selectedImage.media_type)}>
                      {selectedImage.media_type.replace('_', ' ')}
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = selectedImage.media_url;
                        link.download = selectedImage.caption || 'rescue-media';
                        link.click();
                      }}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                  
                  <div>
                    <p className="font-medium">{selectedImage.caption}</p>
                    <p className="text-sm text-gray-600">
                      Uploaded by {selectedImage.uploader?.full_name} on{' '}
                      {new Date(selectedImage.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Upload Proof</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowUploadModal(false);
                    setPreviewFile(null);
                    setCaption('');
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {!previewFile ? (
                <div>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-sm text-gray-600 mb-2">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">
                      Images and videos up to 10MB
                    </p>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload">
                      <Button className="mt-4 cursor-pointer">
                        Select File
                      </Button>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Preview */}
                  <div className="border rounded-lg overflow-hidden">
                    {previewFile.type.startsWith('video/') ? (
                      <video
                        src={previewFile.preview}
                        className="w-full h-48 object-cover"
                        controls
                      />
                    ) : (
                      <img
                        src={previewFile.preview}
                        alt="Preview"
                        className="w-full h-48 object-cover"
                      />
                    )}
                  </div>

                  {/* File Info */}
                  <div>
                    <p className="text-sm font-medium">{previewFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(previewFile.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>

                  {/* Caption */}
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Caption (optional)
                    </label>
                    <textarea
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      className="w-full border rounded-lg p-2 text-sm"
                      rows={3}
                      placeholder="Add a description for this proof..."
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setPreviewFile(null);
                        setCaption('');
                      }}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleUpload}
                      disabled={uploading}
                      className="flex-1"
                    >
                      {uploading ? 'Uploading...' : 'Upload'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
