import User from '../models/User.js'
import Lead from '../models/Lead.js'
import Activity from '../models/Activity.js'

// Create default admin user
export const createDefaultAdmin = async () => {
  try {
    // Check if admin already exists
    const adminExists = await User.findOne({ role: 'admin' })
    
    if (!adminExists) {
      const adminUser = await User.create({
        name: 'HSR Motors Admin',
        email: 'admin@hsrmotors.com',
        password: 'Admin123!',
        role: 'admin',
        department: 'management',
        phone: '+1-555-0001'
      })
      
      console.log('✅ Default admin user created:', adminUser.email)
      console.log('📧 Login with: admin@hsrmotors.com / Admin123!')
    }
  } catch (error) {
    console.error('❌ Error creating default admin:', error.message)
  }
}

// Create sample users
export const createSampleUsers = async () => {
  try {
    const usersCount = await User.countDocuments()
    
    if (usersCount < 10) { // Allow more users to be created
      const sampleUsers = [
        {
          name: 'Sarah Johnson',
          email: 'sarah.johnson@hsrmotors.com',
          password: 'Sarah123!',
          role: 'manager',
          department: 'sales',
          phone: '+1-555-0002'
        },
        {
          name: 'Mike Wilson',
          email: 'mike.wilson@hsrmotors.com',
          password: 'Mike123!',
          role: 'sales_rep',
          department: 'sales',
          phone: '+1-555-0003'
        },
        {
          name: 'Jennifer Lee',
          email: 'jennifer.lee@hsrmotors.com',
          password: 'Jennifer123!',
          role: 'sales_rep',
          department: 'sales',
          phone: '+1-555-0004'
        },
        // Customer users
        {
          name: 'John Customer',
          email: 'customer@hsrmotors.com',
          password: 'Customer123!',
          role: 'customer',
          department: 'sales',
          phone: '+1-555-0005'
        },
        {
          name: 'Jane Smith',
          email: 'jane.smith@example.com',
          password: 'Jane123!',
          role: 'customer',
          department: 'sales',
          phone: '+1-555-0006'
        },
        {
          name: 'Bob Johnson',
          email: 'bob.johnson@example.com',
          password: 'Bob123!',
          role: 'customer',
          department: 'sales',
          phone: '+1-555-0007'
        }
      ]
      
      for (const userData of sampleUsers) {
        const existingUser = await User.findOne({ email: userData.email })
        if (!existingUser) {
          await User.create(userData)
          console.log(`✅ Sample user created: ${userData.email}`)
        }
      }
    }
  } catch (error) {
    console.error('❌ Error creating sample users:', error.message)
  }
}

// Create sample leads
export const createSampleLeads = async () => {
  try {
    const leadsCount = await Lead.countDocuments()
    
    if (leadsCount === 0) {
      // Get sample users
      const salesReps = await User.find({ role: { $in: ['sales_rep', 'manager'] } })
      
      if (salesReps.length === 0) {
        console.log('⚠️ No sales representatives found. Cannot create sample leads.')
        return
      }
      
      const sampleLeads = [
        {
          name: 'John Smith',
          email: 'john.smith@email.com',
          phone: '+1-234-567-8901',
          source: 'Facebook',
          status: 'new',
          interest: 'Sedan',
          budget: { min: 25000, max: 35000, range: '$25,000 - $35,000' },
          location: {
            city: 'New York',
            state: 'NY',
            zipCode: '10001'
          },
          notes: 'Interested in fuel-efficient vehicles',
          assignedTo: salesReps[0]._id,
          priority: 'high',
          estimatedValue: 30000
        },
        {
          name: 'Emily Davis',
          email: 'emily.davis@email.com',
          phone: '+1-234-567-8902',
          source: 'Website',
          status: 'contacted',
          interest: 'SUV',
          budget: { min: 40000, max: 50000, range: '$40,000 - $50,000' },
          location: {
            city: 'Los Angeles',
            state: 'CA',
            zipCode: '90001'
          },
          notes: 'Looking for family vehicle with safety features',
          assignedTo: salesReps[1]?._id || salesReps[0]._id,
          priority: 'medium',
          estimatedValue: 45000,
          lastContact: new Date()
        },
        {
          name: 'Robert Johnson',
          email: 'robert.johnson@email.com',
          phone: '+1-234-567-8903',
          source: 'Google Ads',
          status: 'qualified',
          interest: 'Truck',
          budget: { min: 35000, max: 45000, range: '$35,000 - $45,000' },
          location: {
            city: 'Chicago',
            state: 'IL',
            zipCode: '60601'
          },
          notes: 'Ready to purchase within next month',
          assignedTo: salesReps[0]._id,
          priority: 'high',
          estimatedValue: 40000,
          lastContact: new Date()
        },
        {
          name: 'Maria Garcia',
          email: 'maria.garcia@email.com',
          phone: '+1-234-567-8904',
          source: 'Referral',
          status: 'new',
          interest: 'Electric',
          budget: { min: 45000, max: 55000, range: '$45,000 - $55,000' },
          location: {
            city: 'Miami',
            state: 'FL',
            zipCode: '33101'
          },
          notes: 'Interested in environmentally friendly options',
          assignedTo: salesReps[1]?._id || salesReps[0]._id,
          priority: 'high',
          estimatedValue: 50000
        },
        {
          name: 'David Brown',
          email: 'david.brown@email.com',
          phone: '+1-234-567-8905',
          source: 'Website',
          status: 'contacted',
          interest: 'Hybrid',
          budget: { min: 30000, max: 40000, range: '$30,000 - $40,000' },
          location: {
            city: 'Austin',
            state: 'TX',
            zipCode: '73301'
          },
          notes: 'Comparing different hybrid models',
          assignedTo: salesReps[0]._id,
          priority: 'medium',
          estimatedValue: 35000,
          lastContact: new Date()
        }
      ]
      
      for (const leadData of sampleLeads) {
        const lead = await Lead.create(leadData)
        console.log(`✅ Sample lead created: ${lead.name}`)
        
        // Create initial activity for each lead
        await Activity.create({
          leadId: lead._id,
          userId: lead.assignedTo,
          type: 'system',
          title: 'Lead Created',
          description: `New lead created from ${lead.source}`,
          note: 'Initial lead entry into system'
        })
      }
    }
  } catch (error) {
    console.error('❌ Error creating sample leads:', error.message)
  }
}

// Initialize sample data
export const initializeSampleData = async () => {
  console.log('🚀 Initializing sample data...')
  
  await createDefaultAdmin()
  await createSampleUsers()
  await createSampleLeads()
  
  console.log('✅ Sample data initialization complete!')
}
