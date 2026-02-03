// /**
//  * ImageFeed Component
//  * Real-time image feed grid from drone camera
//  */

// import { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Camera, X, ZoomIn, Clock, MapPin } from 'lucide-react';

// interface CapturedImage {
//     id: string;
//     url: string;
//     thumbnail?: string;
//     caption?: string;
//     latitude?: number;
//     longitude?: number;
//     timestamp: string;
// }

// interface ImageFeedProps {
//     images?: CapturedImage[];
//     maxImages?: number;
//     onImageClick?: (image: CapturedImage) => void;
//     className?: string;
// }

// // Mock images for demo
// const generateMockImages = (count: number): CapturedImage[] => {
//     const mockCaptions = [
//         'Terrain scan complete',
//         'Waypoint captured',
//         'Target acquired',
//         'Area survey',
//         'Obstacle detected',
//         'Clear path ahead',
//     ];

//     return Array.from({ length: count }, (_, i) => ({
//         id: `img_${Date.now()}_${i}`,
//         url: `https://picsum.photos/seed/${Date.now() + i}/400/300`,
//         caption: mockCaptions[i % mockCaptions.length],
//         latitude: 34.0522 + (Math.random() - 0.5) * 0.01,
//         longitude: -118.2437 + (Math.random() - 0.5) * 0.01,
//         timestamp: new Date(Date.now() - i * 30000).toISOString(),
//     }));
// };

// export function ImageFeed({
//     images: externalImages,
//     maxImages = 6,
//     onImageClick,
//     className = '',
// }: ImageFeedProps) {
//     const [images, setImages] = useState<CapturedImage[]>(
//         externalImages || generateMockImages(4)
//     );
//     const [selectedImage, setSelectedImage] = useState<CapturedImage | null>(null);

//     // Update images when external prop changes
//     useEffect(() => {
//         if (externalImages) {
//             setImages(externalImages);
//         }
//     }, [externalImages]);

//     // Mock: Add new image periodically
//     useEffect(() => {
//         if (externalImages) return; // Don't mock if external images provided

//         const interval = setInterval(() => {
//             const newImage: CapturedImage = {
//                 id: `img_${Date.now()}`,
//                 url: `https://picsum.photos/seed/${Date.now()}/400/300`,
//                 caption: 'New capture',
//                 latitude: 34.0522 + (Math.random() - 0.5) * 0.01,
//                 longitude: -118.2437 + (Math.random() - 0.5) * 0.01,
//                 timestamp: new Date().toISOString(),
//             };

//             setImages(prev => [newImage, ...prev].slice(0, maxImages));
//         }, 8000);

//         return () => clearInterval(interval);
//     }, [externalImages, maxImages]);

//     const handleImageClick = (image: CapturedImage) => {
//         setSelectedImage(image);
//         onImageClick?.(image);
//     };

//     const formatTime = (timestamp: string) => {
//         return new Date(timestamp).toLocaleTimeString('en-US', {
//             hour: '2-digit',
//             minute: '2-digit',
//             second: '2-digit',
//         });
//     };

//     return (
//         <>
//             <div className={`space-y-3 ${className}`}>
//                 <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-2 text-foreground/70">
//                         <Camera className="w-4 h-4 text-accent-teal" />
//                         <span className="text-sm font-medium">Captured Images</span>
//                     </div>
//                     <span className="text-xs text-foreground/50">{images.length} images</span>
//                 </div>

//                 <div className="grid grid-cols-2 gap-2">
//                     <AnimatePresence mode="popLayout">
//                         {images.slice(0, maxImages).map((image, index) => (
//                             <motion.div
//                                 key={image.id}
//                                 layout
//                                 initial={{ opacity: 0, scale: 0.8 }}
//                                 animate={{ opacity: 1, scale: 1 }}
//                                 exit={{ opacity: 0, scale: 0.8 }}
//                                 transition={{ duration: 0.3, delay: index * 0.05 }}
//                                 className="relative group cursor-pointer overflow-hidden rounded-lg bg-background/50 border border-glass-border"
//                                 onClick={() => handleImageClick(image)}
//                             >
//                                 <div className="aspect-video">
//                                     <img
//                                         src={image.url}
//                                         alt={image.caption || 'Captured image'}
//                                         className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
//                                         loading="lazy"
//                                     />
//                                 </div>

//                                 {/* Overlay */}
//                                 <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
//                                     <div className="absolute bottom-0 left-0 right-0 p-2">
//                                         <div className="text-xs text-white/90 truncate">
//                                             {image.caption}
//                                         </div>
//                                         <div className="flex items-center gap-1 text-white/60 text-xs mt-0.5">
//                                             <Clock className="w-3 h-3" />
//                                             {formatTime(image.timestamp)}
//                                         </div>
//                                     </div>
//                                 </div>

//                                 {/* Zoom icon */}
//                                 <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                                     <div className="p-1.5 bg-black/50 rounded-full backdrop-blur-sm">
//                                         <ZoomIn className="w-3 h-3 text-white" />
//                                     </div>
//                                 </div>

//                                 {/* New badge for first image */}
//                                 {index === 0 && (
//                                     <motion.div
//                                         initial={{ scale: 0 }}
//                                         animate={{ scale: 1 }}
//                                         className="absolute top-2 left-2"
//                                     >
//                                         <span className="px-2 py-0.5 bg-accent-teal text-xs font-medium rounded-full text-black">
//                                             NEW
//                                         </span>
//                                     </motion.div>
//                                 )}
//                             </motion.div>
//                         ))}
//                     </AnimatePresence>
//                 </div>

//                 {images.length === 0 && (
//                     <div className="flex flex-col items-center justify-center py-8 text-foreground/40">
//                         <Camera className="w-8 h-8 mb-2" />
//                         <span className="text-sm">No images captured yet</span>
//                     </div>
//                 )}
//             </div>

//             {/* Lightbox Modal */}
//             <AnimatePresence>
//                 {selectedImage && (
//                     <motion.div
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         exit={{ opacity: 0 }}
//                         className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
//                         onClick={() => setSelectedImage(null)}
//                     >
//                         <motion.div
//                             initial={{ scale: 0.8, opacity: 0 }}
//                             animate={{ scale: 1, opacity: 1 }}
//                             exit={{ scale: 0.8, opacity: 0 }}
//                             className="relative max-w-4xl max-h-[90vh] bg-background/95 rounded-2xl overflow-hidden border border-glass-border"
//                             onClick={(e) => e.stopPropagation()}
//                         >
//                             <img
//                                 src={selectedImage.url}
//                                 alt={selectedImage.caption || 'Captured image'}
//                                 className="w-full max-h-[70vh] object-contain"
//                             />
//                             <div className="p-4 space-y-2">
//                                 {selectedImage.caption && (
//                                     <h3 className="font-heading text-lg font-semibold">
//                                         {selectedImage.caption}
//                                     </h3>
//                                 )}
//                                 <div className="flex items-center gap-4 text-sm text-foreground/60">
//                                     <div className="flex items-center gap-1">
//                                         <Clock className="w-4 h-4" />
//                                         {formatTime(selectedImage.timestamp)}
//                                     </div>
//                                     {selectedImage.latitude && (
//                                         <div className="flex items-center gap-1">
//                                             <MapPin className="w-4 h-4" />
//                                             {selectedImage.latitude.toFixed(4)}, {selectedImage.longitude?.toFixed(4)}
//                                         </div>
//                                     )}
//                                 </div>
//                             </div>
//                             <button
//                                 onClick={() => setSelectedImage(null)}
//                                 className="absolute top-4 right-4 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
//                             >
//                                 <X className="w-5 h-5 text-white" />
//                             </button>
//                         </motion.div>
//                     </motion.div>
//                 )}
//             </AnimatePresence>
//         </>
//     );
// }

// export default ImageFeed;


/**
 * ImageFeed Component
 * Real-time image feed grid from drone camera
 * (Camera module not available – UI disabled)
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, ZoomIn, Clock, MapPin } from 'lucide-react';

interface CapturedImage {
    id: string;
    url: string;
    thumbnail?: string;
    caption?: string;
    latitude?: number;
    longitude?: number;
    timestamp: string;
}

interface ImageFeedProps {
    images?: CapturedImage[];
    maxImages?: number;
    onImageClick?: (image: CapturedImage) => void;
    className?: string;
}

// Mock images for demo (kept intact)
const generateMockImages = (count: number): CapturedImage[] => {
    const mockCaptions = [
        'Terrain scan complete',
        'Waypoint captured',
        'Target acquired',
        'Area survey',
        'Obstacle detected',
        'Clear path ahead',
    ];

    return Array.from({ length: count }, (_, i) => ({
        id: `img_${Date.now()}_${i}`,
        url: `https://picsum.photos/seed/${Date.now() + i}/400/300`,
        caption: mockCaptions[i % mockCaptions.length],
        latitude: 34.0522 + (Math.random() - 0.5) * 0.01,
        longitude: -118.2437 + (Math.random() - 0.5) * 0.01,
        timestamp: new Date(Date.now() - i * 30000).toISOString(),
    }));
};

export function ImageFeed({
    images: externalImages,
    maxImages = 6,
    onImageClick,
    className = '',
}: ImageFeedProps) {
    const [images, setImages] = useState<CapturedImage[]>(
        externalImages || generateMockImages(4)
    );
    const [selectedImage, setSelectedImage] = useState<CapturedImage | null>(null);

    // Update images when external prop changes
    useEffect(() => {
        if (externalImages) {
            setImages(externalImages);
        }
    }, [externalImages]);

    // Mock: Add new image periodically (kept, inactive visually)
    useEffect(() => {
        if (externalImages) return;

        const interval = setInterval(() => {
            const newImage: CapturedImage = {
                id: `img_${Date.now()}`,
                url: `https://picsum.photos/seed/${Date.now()}/400/300`,
                caption: 'New capture',
                latitude: 34.0522 + (Math.random() - 0.5) * 0.01,
                longitude: -118.2437 + (Math.random() - 0.5) * 0.01,
                timestamp: new Date().toISOString(),
            };

            setImages(prev => [newImage, ...prev].slice(0, maxImages));
        }, 8000);

        return () => clearInterval(interval);
    }, [externalImages, maxImages]);

    const handleImageClick = (image: CapturedImage) => {
        setSelectedImage(image);
        onImageClick?.(image);
    };

    const formatTime = (timestamp: string) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    // 🚫 Camera / Image UI intentionally disabled
    return null;
}

export default ImageFeed;
