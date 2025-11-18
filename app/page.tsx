'use client'

import { useState, useEffect } from 'react'
import { Users, Calendar, TrendingUp, Download, Upload, BarChart3 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'

interface EventData {
  id: string
  name: string
  date: string
  venue: string
  venueCapacity: number
  eventType: string
  attendees: number
  staffing: {
    security: number
    catering: number
    technical: number
    registration: number
    cleaning: number
    management: number
  }
}

interface StaffingPrediction {
  department: string
  required: number
  confidence: number
}

export default function Home() {
  const [events, setEvents] = useState<EventData[]>([])
  const [selectedEvent, setSelectedEvent] = useState<string>('')
  const [prediction, setPrediction] = useState<StaffingPrediction[]>([])
  const [formData, setFormData] = useState({
    name: '',
    venue: '',
    venueCapacity: '',
    eventType: 'conference',
    attendees: '',
    date: ''
  })

  useEffect(() => {
    const sampleEvents: EventData[] = [
      {
        id: '1',
        name: 'Tech Conference 2024',
        date: '2024-03-15',
        venue: 'Convention Center A',
        venueCapacity: 5000,
        eventType: 'conference',
        attendees: 3500,
        staffing: { security: 25, catering: 40, technical: 15, registration: 12, cleaning: 20, management: 8 }
      },
      {
        id: '2',
        name: 'Corporate Gala',
        date: '2024-02-20',
        venue: 'Grand Hotel Ballroom',
        venueCapacity: 800,
        eventType: 'gala',
        attendees: 650,
        staffing: { security: 8, catering: 35, technical: 6, registration: 4, cleaning: 10, management: 5 }
      },
      {
        id: '3',
        name: 'Music Festival',
        date: '2024-04-10',
        venue: 'Outdoor Arena',
        venueCapacity: 15000,
        eventType: 'concert',
        attendees: 12000,
        staffing: { security: 80, catering: 60, technical: 35, registration: 20, cleaning: 45, management: 15 }
      },
      {
        id: '4',
        name: 'Business Seminar',
        date: '2024-01-25',
        venue: 'Conference Room B',
        venueCapacity: 200,
        eventType: 'conference',
        attendees: 150,
        staffing: { security: 3, catering: 8, technical: 4, registration: 3, cleaning: 4, management: 2 }
      }
    ]
    setEvents(sampleEvents)
  }, [])

  const calculateStaffing = (attendees: number, venueCapacity: number, eventType: string): StaffingPrediction[] => {
    const capacityRatio = attendees / venueCapacity
    const densityFactor = Math.min(capacityRatio * 1.2, 1.5)

    const historicalData = events.filter(e => e.eventType === eventType)
    const avgRatios = historicalData.length > 0 ? {
      security: historicalData.reduce((acc, e) => acc + e.staffing.security / e.attendees, 0) / historicalData.length,
      catering: historicalData.reduce((acc, e) => acc + e.staffing.catering / e.attendees, 0) / historicalData.length,
      technical: historicalData.reduce((acc, e) => acc + e.staffing.technical / e.attendees, 0) / historicalData.length,
      registration: historicalData.reduce((acc, e) => acc + e.staffing.registration / e.attendees, 0) / historicalData.length,
      cleaning: historicalData.reduce((acc, e) => acc + e.staffing.cleaning / e.attendees, 0) / historicalData.length,
      management: historicalData.reduce((acc, e) => acc + e.staffing.management / e.attendees, 0) / historicalData.length,
    } : {
      security: eventType === 'concert' ? 0.0067 : eventType === 'gala' ? 0.012 : 0.007,
      catering: eventType === 'gala' ? 0.054 : eventType === 'conference' ? 0.011 : 0.005,
      technical: eventType === 'concert' ? 0.003 : eventType === 'conference' ? 0.004 : 0.009,
      registration: 0.003,
      cleaning: eventType === 'concert' ? 0.004 : 0.006,
      management: 0.002
    }

    return [
      { department: 'Security', required: Math.ceil(attendees * avgRatios.security * densityFactor), confidence: historicalData.length > 0 ? 92 : 78 },
      { department: 'Catering', required: Math.ceil(attendees * avgRatios.catering * densityFactor), confidence: historicalData.length > 0 ? 88 : 75 },
      { department: 'Technical', required: Math.ceil(attendees * avgRatios.technical * densityFactor), confidence: historicalData.length > 0 ? 85 : 80 },
      { department: 'Registration', required: Math.ceil(attendees * avgRatios.registration * densityFactor), confidence: historicalData.length > 0 ? 90 : 82 },
      { department: 'Cleaning', required: Math.ceil(attendees * avgRatios.cleaning * densityFactor), confidence: historicalData.length > 0 ? 87 : 77 },
      { department: 'Management', required: Math.ceil(attendees * avgRatios.management * densityFactor), confidence: historicalData.length > 0 ? 93 : 85 }
    ]
  }

  const handlePredict = () => {
    const attendees = parseInt(formData.attendees)
    const capacity = parseInt(formData.venueCapacity)

    if (attendees && capacity) {
      const predictions = calculateStaffing(attendees, capacity, formData.eventType)
      setPrediction(predictions)
    }
  }

  const handleExportN8N = () => {
    const n8nWorkflow = {
      name: "Event Staffing Predictor",
      nodes: [
        {
          parameters: {
            httpMethod: "POST",
            path: "predict-staffing",
            responseMode: "responseNode",
            options: {}
          },
          name: "Webhook",
          type: "n8n-nodes-base.webhook",
          typeVersion: 1,
          position: [250, 300]
        },
        {
          parameters: {
            functionCode: `// Event Staffing Prediction Algorithm
const items = $input.all();
const eventData = items[0].json;

// Extract input parameters
const attendees = eventData.attendees;
const venueCapacity = eventData.venueCapacity;
const eventType = eventData.eventType || 'conference';

// Historical data ratios by event type
const staffingRatios = {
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
};

// Calculate density factor
const capacityRatio = attendees / venueCapacity;
const densityFactor = Math.min(capacityRatio * 1.2, 1.5);

// Get ratios for event type
const ratios = staffingRatios[eventType] || staffingRatios.conference;

// Calculate staffing requirements
const staffing = {
  security: Math.ceil(attendees * ratios.security * densityFactor),
  catering: Math.ceil(attendees * ratios.catering * densityFactor),
  technical: Math.ceil(attendees * ratios.technical * densityFactor),
  registration: Math.ceil(attendees * ratios.registration * densityFactor),
  cleaning: Math.ceil(attendees * ratios.cleaning * densityFactor),
  management: Math.ceil(attendees * ratios.management * densityFactor)
};

// Calculate total staff
const totalStaff = Object.values(staffing).reduce((a, b) => a + b, 0);

// Calculate costs (assuming average hourly rates)
const hourlyRates = {
  security: 25,
  catering: 18,
  technical: 35,
  registration: 15,
  cleaning: 16,
  management: 45
};

const estimatedCost = Object.keys(staffing).reduce((total, dept) => {
  return total + (staffing[dept] * hourlyRates[dept] * 8); // 8 hour event
}, 0);

return [{
  json: {
    eventName: eventData.name,
    eventType: eventType,
    attendees: attendees,
    venueCapacity: venueCapacity,
    staffingRequirements: staffing,
    totalStaffRequired: totalStaff,
    estimatedCost: estimatedCost,
    recommendations: [
      capacityRatio > 0.9 ? "High capacity - consider additional staff" : null,
      densityFactor > 1.3 ? "Dense event - increase security and cleaning" : null,
      eventType === 'concert' ? "Outdoor event - prepare weather contingency staff" : null
    ].filter(Boolean),
    confidence: 87,
    timestamp: new Date().toISOString()
  }
}];`
          },
          name: "Calculate Staffing",
          type: "n8n-nodes-base.code",
          typeVersion: 2,
          position: [450, 300]
        },
        {
          parameters: {
            respondWith: "json",
            responseBody: "={{ $json }}"
          },
          name: "Response",
          type: "n8n-nodes-base.respondToWebhook",
          typeVersion: 1,
          position: [650, 300]
        },
        {
          parameters: {
            method: "POST",
            url: "https://your-database-endpoint.com/api/events",
            authentication: "genericCredentialType",
            genericAuthType: "httpHeaderAuth",
            sendBody: true,
            bodyParameters: {
              parameters: [
                {
                  name: "eventData",
                  value: "={{ $json }}"
                }
              ]
            }
          },
          name: "Store Historical Data",
          type: "n8n-nodes-base.httpRequest",
          typeVersion: 4.1,
          position: [650, 450],
          continueOnFail: true
        }
      ],
      connections: {
        "Webhook": {
          "main": [
            [
              {
                "node": "Calculate Staffing",
                "type": "main",
                "index": 0
              }
            ]
          ]
        },
        "Calculate Staffing": {
          "main": [
            [
              {
                "node": "Response",
                "type": "main",
                "index": 0
              },
              {
                "node": "Store Historical Data",
                "type": "main",
                "index": 0
              }
            ]
          ]
        }
      },
      settings: {
        executionOrder: "v1"
      }
    }

    const blob = new Blob([JSON.stringify(n8nWorkflow, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'event-staffing-n8n-workflow.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const chartData = prediction.map(p => ({
    name: p.department,
    staff: p.required,
    confidence: p.confidence
  }))

  const historicalTrends = events.map(e => ({
    name: e.name.substring(0, 15),
    total: Object.values(e.staffing).reduce((a, b) => a + b, 0),
    attendees: e.attendees / 100
  }))

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 flex items-center justify-center gap-3">
            <Users className="w-10 h-10" />
            Event Staffing Manager
          </h1>
          <p className="text-purple-200 text-lg">AI-Powered Staffing Predictions Based on Historical Data</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Calendar className="w-6 h-6" />
              Event Details
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-purple-200 mb-2">Event Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-purple-300"
                  placeholder="Summer Music Festival"
                />
              </div>

              <div>
                <label className="block text-purple-200 mb-2">Venue Name</label>
                <input
                  type="text"
                  value={formData.venue}
                  onChange={(e) => setFormData({...formData, venue: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-purple-300"
                  placeholder="Convention Center"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-purple-200 mb-2">Venue Capacity</label>
                  <input
                    type="number"
                    value={formData.venueCapacity}
                    onChange={(e) => setFormData({...formData, venueCapacity: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-purple-300"
                    placeholder="5000"
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2">Expected Attendees</label>
                  <input
                    type="number"
                    value={formData.attendees}
                    onChange={(e) => setFormData({...formData, attendees: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white placeholder-purple-300"
                    placeholder="3500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-purple-200 mb-2">Event Type</label>
                <select
                  value={formData.eventType}
                  onChange={(e) => setFormData({...formData, eventType: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white"
                >
                  <option value="conference" className="bg-slate-800">Conference</option>
                  <option value="gala" className="bg-slate-800">Gala</option>
                  <option value="concert" className="bg-slate-800">Concert/Festival</option>
                </select>
              </div>

              <div>
                <label className="block text-purple-200 mb-2">Event Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full px-4 py-2 rounded-lg bg-white/20 border border-white/30 text-white"
                />
              </div>

              <button
                onClick={handlePredict}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center justify-center gap-2"
              >
                <TrendingUp className="w-5 h-5" />
                Calculate Staffing Requirements
              </button>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-6 h-6" />
              Staffing Predictions
            </h2>

            {prediction.length > 0 ? (
              <div className="space-y-4">
                {prediction.map((pred, idx) => (
                  <div key={idx} className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-white font-semibold">{pred.department}</span>
                      <span className="text-2xl font-bold text-purple-300">{pred.required}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-white/10 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                          style={{ width: `${pred.confidence}%` }}
                        />
                      </div>
                      <span className="text-purple-200 text-sm">{pred.confidence}%</span>
                    </div>
                  </div>
                ))}

                <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg p-4 border border-purple-400/30 mt-4">
                  <div className="text-center">
                    <p className="text-purple-200 text-sm mb-1">Total Staff Required</p>
                    <p className="text-4xl font-bold text-white">
                      {prediction.reduce((acc, p) => acc + p.required, 0)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-purple-300 py-12">
                <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Enter event details and click Calculate to see staffing predictions</p>
              </div>
            )}
          </div>
        </div>

        {prediction.length > 0 && (
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">Department Breakdown</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                <XAxis dataKey="name" stroke="#fff" />
                <YAxis stroke="#fff" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e1b4b', border: '1px solid #ffffff30', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Bar dataKey="staff" fill="#a855f7" name="Staff Required" />
                <Bar dataKey="confidence" fill="#ec4899" name="Confidence %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Historical Event Trends</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historicalTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="name" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e1b4b', border: '1px solid #ffffff30', borderRadius: '8px' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Line type="monotone" dataKey="total" stroke="#a855f7" name="Total Staff" strokeWidth={2} />
              <Line type="monotone" dataKey="attendees" stroke="#ec4899" name="Attendees (÷100)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-4">n8n Integration</h2>
          <p className="text-purple-200 mb-4">
            Export the staffing calculation workflow for n8n automation platform.
            This workflow includes webhook triggers, AI-based calculations, and database storage.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={handleExportN8N}
              className="bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold py-3 px-6 rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Export n8n Workflow
            </button>

            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <p className="text-purple-200 text-sm">
                <strong className="text-white">Webhook Endpoint:</strong><br />
                POST /predict-staffing
              </p>
            </div>
          </div>

          <div className="mt-4 bg-slate-900/50 rounded-lg p-4 border border-white/10">
            <p className="text-purple-200 text-sm mb-2 font-semibold">Sample API Request:</p>
            <pre className="text-green-300 text-xs overflow-x-auto">
{`{
  "name": "Tech Summit 2024",
  "attendees": 3500,
  "venueCapacity": 5000,
  "eventType": "conference"
}`}
            </pre>
          </div>
        </div>

        <div className="mt-8 text-center text-purple-300 text-sm">
          <p>Powered by AI • Historical Data Analysis • Real-time Predictions</p>
        </div>
      </div>
    </div>
  )
}
