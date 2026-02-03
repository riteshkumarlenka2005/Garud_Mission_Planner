"""
Media API endpoints
POST /media/image - Upload captured image
POST /media/video - Upload video clip
GET /media/images - List images
GET /media/videos - List videos
"""

import os
import uuid
from datetime import datetime
from typing import Optional, List
import logging

from fastapi import APIRouter, Request, HTTPException, UploadFile, File, Form
from pydantic import BaseModel

logger = logging.getLogger(__name__)

router = APIRouter()

# Create uploads directory
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(os.path.join(UPLOAD_DIR, "images"), exist_ok=True)
os.makedirs(os.path.join(UPLOAD_DIR, "videos"), exist_ok=True)


class MediaUploadResponse(BaseModel):
    success: bool
    message: str
    mediaId: str
    filename: str
    url: str
    timestamp: datetime


class MediaItem(BaseModel):
    id: str
    filename: str
    url: str
    missionId: Optional[str]
    uploadedAt: datetime
    size: int


# In-memory media store (for demo)
images_store: List[dict] = []
videos_store: List[dict] = []


@router.post("/image", response_model=MediaUploadResponse)
async def upload_image(
    request: Request,
    file: UploadFile = File(...),
    missionId: Optional[str] = Form(default=None),
    caption: Optional[str] = Form(default=None),
    latitude: Optional[float] = Form(default=None),
    longitude: Optional[float] = Form(default=None)
):
    """
    Upload a captured image from the drone.
    Stores image and broadcasts thumbnail to WebSocket clients.
    """
    try:
        # Generate unique ID
        media_id = f"img_{uuid.uuid4().hex[:12]}"
        
        # Get file extension
        ext = os.path.splitext(file.filename)[1] or ".jpg"
        filename = f"{media_id}{ext}"
        filepath = os.path.join(UPLOAD_DIR, "images", filename)
        
        # Save file
        content = await file.read()
        with open(filepath, "wb") as f:
            f.write(content)
        
        # Create metadata
        metadata = {
            "id": media_id,
            "filename": filename,
            "originalName": file.filename,
            "url": f"/uploads/images/{filename}",
            "missionId": missionId,
            "caption": caption,
            "latitude": latitude,
            "longitude": longitude,
            "size": len(content),
            "uploadedAt": datetime.utcnow().isoformat()
        }
        
        # Store metadata
        images_store.insert(0, metadata)
        
        # Broadcast to WebSocket clients
        await request.app.state.broadcast_update("image", metadata)
        
        logger.info(f"Image uploaded: {filename} ({len(content)} bytes)")
        
        return MediaUploadResponse(
            success=True,
            message="Image uploaded successfully",
            mediaId=media_id,
            filename=filename,
            url=metadata["url"],
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Image upload failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/video", response_model=MediaUploadResponse)
async def upload_video(
    request: Request,
    file: UploadFile = File(...),
    missionId: Optional[str] = Form(default=None),
    caption: Optional[str] = Form(default=None),
    durationSeconds: Optional[int] = Form(default=None)
):
    """
    Upload a video clip from the drone.
    """
    try:
        # Generate unique ID
        media_id = f"vid_{uuid.uuid4().hex[:12]}"
        
        # Get file extension
        ext = os.path.splitext(file.filename)[1] or ".mp4"
        filename = f"{media_id}{ext}"
        filepath = os.path.join(UPLOAD_DIR, "videos", filename)
        
        # Save file
        content = await file.read()
        with open(filepath, "wb") as f:
            f.write(content)
        
        # Create metadata
        metadata = {
            "id": media_id,
            "filename": filename,
            "originalName": file.filename,
            "url": f"/uploads/videos/{filename}",
            "missionId": missionId,
            "caption": caption,
            "durationSeconds": durationSeconds,
            "size": len(content),
            "uploadedAt": datetime.utcnow().isoformat()
        }
        
        # Store metadata
        videos_store.insert(0, metadata)
        
        # Broadcast to WebSocket clients
        await request.app.state.broadcast_update("video", metadata)
        
        logger.info(f"Video uploaded: {filename} ({len(content)} bytes)")
        
        return MediaUploadResponse(
            success=True,
            message="Video uploaded successfully",
            mediaId=media_id,
            filename=filename,
            url=metadata["url"],
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Video upload failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/images")
async def list_images(
    limit: int = 20,
    missionId: Optional[str] = None
):
    """List uploaded images"""
    filtered = images_store
    
    if missionId:
        filtered = [i for i in filtered if i.get("missionId") == missionId]
    
    return {
        "items": filtered[:limit],
        "total": len(filtered),
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/videos")
async def list_videos(
    limit: int = 20,
    missionId: Optional[str] = None
):
    """List uploaded videos"""
    filtered = videos_store
    
    if missionId:
        filtered = [v for v in filtered if v.get("missionId") == missionId]
    
    return {
        "items": filtered[:limit],
        "total": len(filtered),
        "timestamp": datetime.utcnow().isoformat()
    }
