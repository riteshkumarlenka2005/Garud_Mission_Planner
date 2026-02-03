"""
Image service - business logic for image processing
"""

import os
from datetime import datetime
from typing import Optional, Dict, Any, List
import logging

logger = logging.getLogger(__name__)


class ImageService:
    """Service for processing and managing drone images"""
    
    def __init__(self, upload_dir: str = "uploads"):
        self.upload_dir = upload_dir
        self.images: List[Dict[str, Any]] = []
        self.videos: List[Dict[str, Any]] = []
    
    def save_image(
        self,
        content: bytes,
        filename: str,
        mission_id: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Save an image and create metadata"""
        image_dir = os.path.join(self.upload_dir, "images")
        os.makedirs(image_dir, exist_ok=True)
        
        filepath = os.path.join(image_dir, filename)
        with open(filepath, "wb") as f:
            f.write(content)
        
        image_data = {
            "id": f"img_{int(datetime.utcnow().timestamp() * 1000)}",
            "filename": filename,
            "filepath": filepath,
            "url": f"/uploads/images/{filename}",
            "size": len(content),
            "missionId": mission_id,
            "uploadedAt": datetime.utcnow().isoformat(),
            **(metadata or {})
        }
        
        self.images.insert(0, image_data)
        logger.info(f"Image saved: {filename}")
        
        return image_data
    
    def save_video(
        self,
        content: bytes,
        filename: str,
        mission_id: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Save a video and create metadata"""
        video_dir = os.path.join(self.upload_dir, "videos")
        os.makedirs(video_dir, exist_ok=True)
        
        filepath = os.path.join(video_dir, filename)
        with open(filepath, "wb") as f:
            f.write(content)
        
        video_data = {
            "id": f"vid_{int(datetime.utcnow().timestamp() * 1000)}",
            "filename": filename,
            "filepath": filepath,
            "url": f"/uploads/videos/{filename}",
            "size": len(content),
            "missionId": mission_id,
            "uploadedAt": datetime.utcnow().isoformat(),
            **(metadata or {})
        }
        
        self.videos.insert(0, video_data)
        logger.info(f"Video saved: {filename}")
        
        return video_data
    
    def get_images(
        self,
        mission_id: Optional[str] = None,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get images, optionally filtered by mission"""
        images = self.images
        if mission_id:
            images = [i for i in images if i.get("missionId") == mission_id]
        return images[:limit]
    
    def get_videos(
        self,
        mission_id: Optional[str] = None,
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get videos, optionally filtered by mission"""
        videos = self.videos
        if mission_id:
            videos = [v for v in videos if v.get("missionId") == mission_id]
        return videos[:limit]
    
    def get_media_count(self) -> Dict[str, int]:
        """Get count of media files"""
        return {
            "images": len(self.images),
            "videos": len(self.videos)
        }


# Singleton instance
image_service = ImageService()
