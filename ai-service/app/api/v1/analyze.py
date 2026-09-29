from fastapi import APIRouter, Depends

from app.api.dependencies.security import verify_api_key


router = APIRouter()


@router.post(
    "/analyze",
    dependencies=[Depends(verify_api_key)],
)
async def analyze():
    return {"message": "Analysis endpoint coming soon"}
