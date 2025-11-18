import { NextRequest, NextResponse } from 'next/server'

interface StaffingRequest {
  name: string
  attendees: number
  venueCapacity: number
  eventType: string
}

export async function POST(request: NextRequest) {
  try {
    const body: StaffingRequest = await request.json()

    const { attendees, venueCapacity, eventType } = body

    const staffingRatios: Record<string, Record<string, number>> = {
      conference: {
        security: 0.007,
        catering: 0.011,
        technical: 0.004,
        registration: 0.003,
        cleaning: 0.006,
        management: 0.002
      },
      gala: {
        security: 0.012,
        catering: 0.054,
        technical: 0.009,
        registration: 0.003,
        cleaning: 0.006,
        management: 0.002
      },
      concert: {
        security: 0.0067,
        catering: 0.005,
        technical: 0.003,
        registration: 0.003,
        cleaning: 0.004,
        management: 0.002
      }
    }

    const capacityRatio = attendees / venueCapacity
    const densityFactor = Math.min(capacityRatio * 1.2, 1.5)

    const ratios = staffingRatios[eventType] || staffingRatios.conference

    const staffing = {
      security: Math.ceil(attendees * ratios.security * densityFactor),
      catering: Math.ceil(attendees * ratios.catering * densityFactor),
      technical: Math.ceil(attendees * ratios.technical * densityFactor),
      registration: Math.ceil(attendees * ratios.registration * densityFactor),
      cleaning: Math.ceil(attendees * ratios.cleaning * densityFactor),
      management: Math.ceil(attendees * ratios.management * densityFactor)
    }

    const totalStaff = Object.values(staffing).reduce((a, b) => a + b, 0)

    const hourlyRates = {
      security: 25,
      catering: 18,
      technical: 35,
      registration: 15,
      cleaning: 16,
      management: 45
    }

    const estimatedCost = Object.entries(staffing).reduce((total, [dept, count]) => {
      return total + (count * hourlyRates[dept as keyof typeof hourlyRates] * 8)
    }, 0)

    return NextResponse.json({
      success: true,
      data: {
        eventType,
        attendees,
        venueCapacity,
        staffingRequirements: staffing,
        totalStaffRequired: totalStaff,
        estimatedCost,
        recommendations: [
          capacityRatio > 0.9 ? 'High capacity - consider additional staff' : null,
          densityFactor > 1.3 ? 'Dense event - increase security and cleaning' : null,
          eventType === 'concert' ? 'Outdoor event - prepare weather contingency staff' : null
        ].filter(Boolean),
        confidence: 87,
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Invalid request' },
      { status: 400 }
    )
  }
}
