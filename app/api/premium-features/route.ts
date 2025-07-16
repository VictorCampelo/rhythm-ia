import { NextRequest, NextResponse } from "next/server"
import { PremiumService } from "@/lib/services/premium-service"

export async function GET(request: NextRequest) {
  try {
    const features = await PremiumService.getAllPremiumFeatures()
    return NextResponse.json(features)
  } catch (error) {
    console.error("Error fetching premium features:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
