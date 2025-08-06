// Mock data for HSR Motors Lead Management System
export const mockLeads = [
  {
    id: 1,
    name: "John Smith",
    email: "john.smith@email.com",
    phone: "+1-234-567-8901",
    source: "Facebook",
    status: "new",
    interest: "Sedan",
    budget: "$25,000 - $35,000",
    createdDate: "2025-08-01",
    lastContact: null,
    notes: "Interested in fuel-efficient vehicles",
    assignedTo: "Sarah Johnson",
    priority: "high",
    activities: [
      {
        id: 1,
        date: "2025-08-01 10:30",
        type: "Lead Created",
        description: "New lead from Facebook campaign",
        user: "System"
      }
    ]
  },
  {
    id: 2,
    name: "Emily Davis",
    email: "emily.davis@email.com",
    phone: "+1-234-567-8902",
    source: "Website",
    status: "contacted",
    interest: "SUV",
    budget: "$40,000 - $50,000",
    createdDate: "2025-07-30",
    lastContact: "2025-08-02",
    notes: "Looking for family vehicle with safety features",
    assignedTo: "Mike Wilson",
    priority: "medium",
    activities: [
      {
        id: 1,
        date: "2025-07-30 14:15",
        type: "Lead Created",
        description: "New lead from website contact form",
        user: "System"
      },
      {
        id: 2,
        date: "2025-08-02 09:30",
        type: "Phone Call",
        description: "Initial contact made. Scheduled test drive for next week.",
        user: "Mike Wilson"
      }
    ]
  },
  {
    id: 3,
    name: "Robert Johnson",
    email: "robert.johnson@email.com",
    phone: "+1-234-567-8903",
    source: "Google Ads",
    status: "qualified",
    interest: "Truck",
    budget: "$35,000 - $45,000",
    createdDate: "2025-07-28",
    lastContact: "2025-08-03",
    notes: "Ready to purchase within next month",
    assignedTo: "Sarah Johnson",
    priority: "high",
    activities: [
      {
        id: 1,
        date: "2025-07-28 11:20",
        type: "Lead Created",
        description: "New lead from Google Ads campaign",
        user: "System"
      },
      {
        id: 2,
        date: "2025-08-01 10:00",
        type: "Phone Call",
        description: "Discussed vehicle requirements and budget",
        user: "Sarah Johnson"
      },
      {
        id: 3,
        date: "2025-08-03 14:30",
        type: "Meeting",
        description: "In-person meeting completed. Customer is ready to buy.",
        user: "Sarah Johnson"
      }
    ]
  },
  {
    id: 4,
    name: "Lisa Williams",
    email: "lisa.williams@email.com",
    phone: "+1-234-567-8904",
    source: "Twitter",
    status: "not-interested",
    interest: "Convertible",
    budget: "$20,000 - $30,000",
    createdDate: "2025-07-25",
    lastContact: "2025-08-01",
    notes: "Found a better deal elsewhere",
    assignedTo: "Mike Wilson",
    priority: "low",
    activities: [
      {
        id: 1,
        date: "2025-07-25 16:45",
        type: "Lead Created",
        description: "New lead from Twitter promotion",
        user: "System"
      },
      {
        id: 2,
        date: "2025-07-28 11:15",
        type: "Phone Call",
        description: "Left voicemail, no response",
        user: "Mike Wilson"
      },
      {
        id: 3,
        date: "2025-08-01 09:00",
        type: "Email",
        description: "Customer replied that they found another dealer",
        user: "Mike Wilson"
      }
    ]
  },
  {
    id: 5,
    name: "David Brown",
    email: "david.brown@email.com",
    phone: "+1-234-567-8905",
    source: "Referral",
    status: "new",
    interest: "Hybrid",
    budget: "$30,000 - $40,000",
    createdDate: "2025-08-04",
    lastContact: null,
    notes: "Referred by existing customer",
    assignedTo: "Sarah Johnson",
    priority: "medium",
    activities: [
      {
        id: 1,
        date: "2025-08-04 13:20",
        type: "Lead Created",
        description: "Referral from John Martinez (existing customer)",
        user: "System"
      }
    ]
  },
  {
    id: 6,
    name: "Maria Garcia",
    email: "maria.garcia@email.com",
    phone: "+1-234-567-8906",
    source: "Website",
    status: "contacted",
    interest: "Electric",
    budget: "$45,000 - $55,000",
    createdDate: "2025-08-03",
    lastContact: "2025-08-04",
    notes: "Interested in environmentally friendly options",
    assignedTo: "Mike Wilson",
    priority: "high",
    activities: [
      {
        id: 1,
        date: "2025-08-03 10:30",
        type: "Lead Created",
        description: "New lead from website electric vehicle page",
        user: "System"
      },
      {
        id: 2,
        date: "2025-08-04 15:00",
        type: "Phone Call",
        description: "Discussed electric vehicle options and charging infrastructure",
        user: "Mike Wilson"
      }
    ]
  }
];

export const salesTeam = [
  { id: 1, name: "Sarah Johnson", role: "Senior Sales Representative" },
  { id: 2, name: "Mike Wilson", role: "Sales Representative" },
  { id: 3, name: "Jennifer Lee", role: "Sales Representative" }
];

// Mock activities data for lead timeline
export const mockActivities = [
  {
    id: 1,
    leadId: 1,
    type: "call",
    description: "Initial contact call completed",
    note: "Customer showed interest in sedan models, particularly fuel-efficient options",
    timestamp: "2025-08-01T10:30:00Z",
    user: "Sarah Johnson"
  },
  {
    id: 2,
    leadId: 1,
    type: "email",
    description: "Follow-up email sent with vehicle brochures",
    note: "Sent information about Honda Civic and Toyota Corolla",
    timestamp: "2025-08-01T14:15:00Z",
    user: "Sarah Johnson"
  },
  {
    id: 3,
    leadId: 2,
    type: "call",
    description: "Initial contact made",
    note: "Scheduled test drive for next week. Customer interested in SUV with safety features",
    timestamp: "2025-08-02T09:30:00Z",
    user: "Mike Wilson"
  },
  {
    id: 4,
    leadId: 2,
    type: "meeting",
    description: "Test drive scheduled",
    note: "Customer will visit showroom on Saturday at 2 PM",
    timestamp: "2025-08-02T11:00:00Z",
    user: "Mike Wilson"
  },
  {
    id: 5,
    leadId: 3,
    type: "call",
    description: "Requirements discussion call",
    note: "Customer needs truck for business use, budget confirmed at $40K",
    timestamp: "2025-08-01T10:00:00Z",
    user: "Sarah Johnson"
  },
  {
    id: 6,
    leadId: 3,
    type: "meeting",
    description: "In-person consultation completed",
    note: "Customer is ready to purchase. Preparing financing options",
    timestamp: "2025-08-03T14:30:00Z",
    user: "Sarah Johnson"
  },
  {
    id: 7,
    leadId: 3,
    type: "status_change",
    description: "Status updated to qualified",
    note: "Customer pre-approved for financing, ready to close deal",
    timestamp: "2025-08-03T15:00:00Z",
    user: "Sarah Johnson"
  },
  {
    id: 8,
    leadId: 4,
    type: "call",
    description: "Attempted contact - voicemail left",
    note: "Left detailed message about convertible options in their price range",
    timestamp: "2025-07-28T11:15:00Z",
    user: "Mike Wilson"
  },
  {
    id: 9,
    leadId: 4,
    type: "email",
    description: "Customer response received",
    note: "Customer found better deal elsewhere, marked as not interested",
    timestamp: "2025-08-01T09:00:00Z",
    user: "Mike Wilson"
  },
  {
    id: 10,
    leadId: 5,
    type: "note",
    description: "Lead created from referral",
    note: "Referred by John Martinez, existing customer. High potential lead",
    timestamp: "2025-08-04T13:20:00Z",
    user: "System"
  },
  {
    id: 11,
    leadId: 6,
    type: "call",
    description: "Electric vehicle consultation",
    note: "Discussed charging infrastructure and range requirements",
    timestamp: "2025-08-04T15:00:00Z",
    user: "Mike Wilson"
  },
  {
    id: 12,
    leadId: 6,
    type: "email",
    description: "EV comparison guide sent",
    note: "Sent detailed comparison of Tesla Model 3 vs other electric options",
    timestamp: "2025-08-04T16:30:00Z",
    user: "Mike Wilson"
  }
];

export const leadSources = ["Facebook", "Twitter", "Google Ads", "Website", "Referral", "Trade Show", "Cold Call"];
export const leadStatuses = ["new", "contacted", "qualified", "not-interested"];
export const vehicleTypes = ["Sedan", "SUV", "Truck", "Convertible", "Hybrid", "Electric", "Coupe", "Hatchback"];
export const priorities = ["low", "medium", "high"];

// Utility functions
export const getLeadStats = () => {
  const stats = mockLeads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});

  return {
    total: mockLeads.length,
    new: stats.new || 0,
    contacted: stats.contacted || 0,
    qualified: stats.qualified || 0,
    notInterested: stats['not-interested'] || 0
  };
};

export const getLeadsBySource = () => {
  return mockLeads.reduce((acc, lead) => {
    acc[lead.source] = (acc[lead.source] || 0) + 1;
    return acc;
  }, {});
};

export const getLeadById = (id) => {
  return mockLeads.find(lead => lead.id === parseInt(id));
};

export const updateLeadStatus = (id, newStatus, note) => {
  const lead = mockLeads.find(lead => lead.id === parseInt(id));
  if (lead) {
    lead.status = newStatus;
    lead.lastContact = new Date().toISOString().split('T')[0];
    if (note) {
      lead.activities.push({
        id: lead.activities.length + 1,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        type: "Status Update",
        description: note,
        user: "Current User"
      });
    }
  }
  return lead;
};

export const addNewLead = (leadData) => {
  const newLead = {
    id: Math.max(...mockLeads.map(l => l.id)) + 1,
    ...leadData,
    createdDate: new Date().toISOString().split('T')[0],
    lastContact: null,
    activities: [
      {
        id: 1,
        date: new Date().toISOString().slice(0, 16).replace('T', ' '),
        type: "Lead Created",
        description: `New lead from ${leadData.source}`,
        user: "System"
      }
    ]
  };
  mockLeads.push(newLead);
  return newLead;
};
