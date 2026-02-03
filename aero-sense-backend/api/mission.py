"""
Mission API endpoints
GET /mission/state - Get current mission state
POST /mission/state - Update mission state
GET /mission/stages - Get available mission stages
"""

from datetime import datetime
from typing import Optional
import logging

from fastapi import APIRouter, Request, HTTPException
from models.mission import MissionState, MissionStateUpdate, MissionResponse, MissionStage

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/state", response_model=MissionState)
async def get_mission_state(request: Request):
    """Get the current mission state"""
    state_data = request.app.state.latest_mission_state
    
    return MissionState(
        stage=state_data.get("stage", "idle"),
        status=state_data.get("status", "ready"),
        missionId=state_data.get("missionId"),
        missionName=state_data.get("missionName"),
        startTime=state_data.get("startTime"),
        elapsedSeconds=state_data.get("elapsedSeconds", 0),
        progress=state_data.get("progress", 0),
        currentWaypoint=state_data.get("currentWaypoint", 0),
        totalWaypoints=state_data.get("totalWaypoints", 0),
        targetLatitude=state_data.get("targetLatitude"),
        targetLongitude=state_data.get("targetLongitude")
    )


@router.post("/state", response_model=MissionResponse)
async def update_mission_state(update: MissionStateUpdate, request: Request):
    """
    Update the current mission state.
    Broadcasts state change to connected WebSocket clients.
    """
    try:
        state = request.app.state.latest_mission_state
        
        # Update only provided fields
        if update.stage is not None:
            state["stage"] = update.stage
        if update.status is not None:
            state["status"] = update.status
        if update.missionId is not None:
            state["missionId"] = update.missionId
        if update.missionName is not None:
            state["missionName"] = update.missionName
        if update.progress is not None:
            state["progress"] = update.progress
        if update.currentWaypoint is not None:
            state["currentWaypoint"] = update.currentWaypoint
        if update.totalWaypoints is not None:
            state["totalWaypoints"] = update.totalWaypoints
        
        # Set start time on first activation
        if update.status == "active" and not state.get("startTime"):
            state["startTime"] = datetime.utcnow().isoformat()
        
        # Broadcast state change
        await request.app.state.broadcast_update("missionState", state)
        
        logger.info(f"Mission state updated: stage={state.get('stage')}, status={state.get('status')}")
        
        return MissionResponse(
            success=True,
            message="Mission state updated",
            missionState=MissionState(**state)
        )
        
    except Exception as e:
        logger.error(f"Mission state update failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stages")
async def get_mission_stages():
    """Get all available mission stages"""
    stages = [
        {"id": "pre_flight_check", "name": "Pre-Flight Check", "order": 1},
        {"id": "launch", "name": "Launch", "order": 2},
        {"id": "gps_flight", "name": "GPS Flight", "order": 3},
        {"id": "gps_denied_detected", "name": "GPS Denied Detected", "order": 4},
        {"id": "vision_navigation_active", "name": "Vision Navigation Active", "order": 5},
        {"id": "obstacle_interaction", "name": "Obstacle Interaction", "order": 6},
        {"id": "surveillance_capture", "name": "Surveillance Capture", "order": 7},
        {"id": "payload_delivery", "name": "Payload Delivery", "order": 8},
        {"id": "mission_complete", "name": "Mission Complete", "order": 9},
        {"id": "emergency_override", "name": "Emergency Override", "order": 10},
        {"id": "idle", "name": "Idle", "order": 0},
    ]
    
    return {
        "stages": stages,
        "count": len(stages)
    }


@router.post("/start")
async def start_mission(
    request: Request,
    missionId: Optional[str] = None,
    missionName: Optional[str] = None
):
    """Start a new mission"""
    state = request.app.state.latest_mission_state
    
    state["stage"] = "pre_flight_check"
    state["status"] = "active"
    state["missionId"] = missionId or f"mission_{int(datetime.utcnow().timestamp())}"
    state["missionName"] = missionName or f"Mission {datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
    state["startTime"] = datetime.utcnow().isoformat()
    state["progress"] = 0
    state["currentWaypoint"] = 0
    
    await request.app.state.broadcast_update("missionState", state)
    
    logger.info(f"Mission started: {state['missionId']}")
    
    return MissionResponse(
        success=True,
        message=f"Mission {state['missionId']} started",
        missionState=MissionState(**state)
    )


@router.post("/stop")
async def stop_mission(request: Request):
    """Stop the current mission"""
    state = request.app.state.latest_mission_state
    
    previous_id = state.get("missionId")
    
    state["stage"] = "idle"
    state["status"] = "ready"
    state["progress"] = 0
    
    await request.app.state.broadcast_update("missionState", state)
    
    logger.info(f"Mission stopped: {previous_id}")
    
    return MissionResponse(
        success=True,
        message=f"Mission {previous_id} stopped",
        missionState=MissionState(**state)
    )
