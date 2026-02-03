"""
Mission service - business logic for mission management
"""

from datetime import datetime
from typing import Optional, Dict, Any, List
import logging

logger = logging.getLogger(__name__)


# Mission stages with metadata
MISSION_STAGES = {
    "idle": {"order": 0, "name": "Idle", "description": "System ready, no active mission"},
    "pre_flight_check": {"order": 1, "name": "Pre-Flight Check", "description": "Running pre-flight diagnostics"},
    "launch": {"order": 2, "name": "Launch", "description": "Drone launching and ascending"},
    "gps_flight": {"order": 3, "name": "GPS Flight", "description": "Normal GPS-guided flight"},
    "gps_denied_detected": {"order": 4, "name": "GPS Denied Detected", "description": "GPS signal lost or jammed"},
    "vision_navigation_active": {"order": 5, "name": "Vision Navigation Active", "description": "Using camera-based navigation"},
    "obstacle_interaction": {"order": 6, "name": "Obstacle Interaction", "description": "Detecting/avoiding obstacles"},
    "surveillance_capture": {"order": 7, "name": "Surveillance Capture", "description": "Capturing imagery/video"},
    "payload_delivery": {"order": 8, "name": "Payload Delivery", "description": "Delivering payload at target"},
    "mission_complete": {"order": 9, "name": "Mission Complete", "description": "Mission objectives achieved"},
    "emergency_override": {"order": 10, "name": "Emergency Override", "description": "Emergency mode - manual control"},
}


class MissionService:
    """Service for managing mission state and timeline"""
    
    def __init__(self):
        self.current_state: Dict[str, Any] = {
            "stage": "idle",
            "status": "ready",
            "missionId": None,
            "missionName": None,
            "startTime": None,
            "progress": 0,
            "currentWaypoint": 0,
            "totalWaypoints": 0,
        }
        self.timeline: List[Dict[str, Any]] = []
        self.missions_history: List[Dict[str, Any]] = []
    
    def start_mission(
        self, 
        mission_id: Optional[str] = None,
        mission_name: Optional[str] = None,
        total_waypoints: int = 0
    ) -> Dict[str, Any]:
        """Start a new mission"""
        now = datetime.utcnow()
        
        self.current_state = {
            "stage": "pre_flight_check",
            "status": "active",
            "missionId": mission_id or f"mission_{int(now.timestamp())}",
            "missionName": mission_name or f"Mission {now.strftime('%Y%m%d_%H%M%S')}",
            "startTime": now.isoformat(),
            "progress": 0,
            "currentWaypoint": 0,
            "totalWaypoints": total_waypoints,
        }
        
        self.timeline = []
        self._add_timeline_event("pre_flight_check", "Mission started")
        
        logger.info(f"Mission started: {self.current_state['missionId']}")
        return self.current_state
    
    def update_stage(self, stage: str) -> Dict[str, Any]:
        """Update mission stage"""
        if stage not in MISSION_STAGES:
            raise ValueError(f"Invalid stage: {stage}")
        
        old_stage = self.current_state["stage"]
        self.current_state["stage"] = stage
        
        self._add_timeline_event(stage, f"Stage changed from {old_stage} to {stage}")
        
        # Update progress based on stage order
        stage_info = MISSION_STAGES[stage]
        if stage_info["order"] > 0:
            self.current_state["progress"] = min(
                100, 
                (stage_info["order"] / 9) * 100
            )
        
        logger.info(f"Mission stage updated: {old_stage} -> {stage}")
        return self.current_state
    
    def complete_mission(self, status: str = "completed") -> Dict[str, Any]:
        """Complete or fail the current mission"""
        self.current_state["stage"] = "mission_complete" if status == "completed" else "idle"
        self.current_state["status"] = status
        self.current_state["progress"] = 100 if status == "completed" else self.current_state["progress"]
        
        self._add_timeline_event(
            "mission_complete" if status == "completed" else "idle",
            f"Mission {status}"
        )
        
        # Save to history
        self.missions_history.append({
            **self.current_state,
            "timeline": self.timeline.copy(),
            "endTime": datetime.utcnow().isoformat()
        })
        
        logger.info(f"Mission completed: {self.current_state['missionId']} - {status}")
        return self.current_state
    
    def stop_mission(self) -> Dict[str, Any]:
        """Stop the current mission"""
        return self.complete_mission(status="failed")
    
    def _add_timeline_event(self, stage: str, description: str):
        """Add event to timeline"""
        self.timeline.append({
            "stage": stage,
            "description": description,
            "timestamp": datetime.utcnow().isoformat()
        })
    
    def get_state(self) -> Dict[str, Any]:
        """Get current mission state"""
        return self.current_state
    
    def get_timeline(self) -> List[Dict[str, Any]]:
        """Get mission timeline"""
        return self.timeline
    
    def get_stages(self) -> Dict[str, Any]:
        """Get all mission stages with metadata"""
        return MISSION_STAGES


# Singleton instance
mission_service = MissionService()
