// Mock data for ResQConnect

export const mockUsers = [
  {
    id: '1',
    name: 'Rajesh Kumar',
    email: 'rajesh@example.com',
    phone: '+91-9876543210',
    role: 'user',
    createdAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '2',
    name: 'Animal Welfare Society',
    email: 'aws@example.com',
    phone: '+91-9876543211',
    role: 'ngo',
    ngoName: 'Animal Welfare Society',
    address: 'MG Road, Bangalore',
    serviceRadius: 10,
    status: 'approved',
    createdAt: '2024-01-10T10:00:00Z'
  },
  {
    id: '3',
    name: 'Priya Sharma',
    email: 'priya@example.com',
    phone: '+91-9876543212',
    role: 'volunteer',
    createdAt: '2024-01-20T10:00:00Z'
  }
];

export const mockRescues = [
  {
    id: 'r1',
    reportedBy: '1',
    reporterName: 'Rajesh Kumar',
    category: 'bird',
    species: 'Pigeon',
    severity: 'high',
    description: 'Injured pigeon with broken wing found near the park. Unable to fly.',
    imageUrl: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800',
    location: {
      type: 'Point',
      coordinates: [77.5946, 12.9716],
      address: 'Cubbon Park, Bangalore'
    },
    status: 'reported',
    tags: ['wing injury', 'bleeding'],
    createdAt: '2024-03-15T09:30:00Z',
    updatedAt: '2024-03-15T09:30:00Z',
    distance: 2.3
  },
  {
    id: 'r2',
    reportedBy: '1',
    reporterName: 'Anjali Mehta',
    category: 'animal',
    species: 'Dog',
    severity: 'critical',
    description: 'Stray dog hit by vehicle. Severe leg injury, needs immediate medical attention.',
    imageUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800',
    location: {
      type: 'Point',
      coordinates: [77.6033, 12.9698],
      address: 'Indiranagar, Bangalore'
    },
    status: 'accepted',
    assignedTo: '2',
    assignedNgo: 'Animal Welfare Society',
    tags: ['accident', 'fracture', 'urgent'],
    createdAt: '2024-03-14T14:20:00Z',
    updatedAt: '2024-03-14T15:30:00Z',
    distance: 4.1
  },
  {
    id: 'r3',
    reportedBy: '3',
    reporterName: 'Vikram Singh',
    category: 'bird',
    species: 'Crow',
    severity: 'medium',
    description: 'Young crow fell from nest. Appears healthy but cannot fly yet.',
    imageUrl: 'https://images.unsplash.com/photo-1553532434-5ab5b6b84993?w=800',
    location: {
      type: 'Point',
      coordinates: [77.5833, 12.9784],
      address: 'Malleswaram, Bangalore'
    },
    status: 'in_transit',
    assignedTo: '2',
    assignedNgo: 'Animal Welfare Society',
    tags: ['fallen', 'juvenile'],
    createdAt: '2024-03-13T11:00:00Z',
    updatedAt: '2024-03-13T13:00:00Z',
    distance: 5.8
  },
  {
    id: 'r4',
    reportedBy: '1',
    reporterName: 'Meera Patel',
    category: 'animal',
    species: 'Cat',
    severity: 'low',
    description: 'Stray cat with minor scratch. Seems healthy otherwise.',
    imageUrl: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800',
    location: {
      type: 'Point',
      coordinates: [77.6212, 12.9352],
      address: 'Koramangala, Bangalore'
    },
    status: 'rescued',
    assignedTo: '2',
    assignedNgo: 'Animal Welfare Society',
    tags: ['minor injury'],
    createdAt: '2024-03-12T08:15:00Z',
    updatedAt: '2024-03-12T16:00:00Z',
    rescuedAt: '2024-03-12T16:00:00Z',
    distance: 7.2
  },
  {
    id: 'r5',
    reportedBy: '1',
    reporterName: 'Suresh Reddy',
    category: 'bird',
    species: 'Parrot',
    severity: 'high',
    description: 'Pet parrot escaped and injured. Owner wants to recover.',
    imageUrl: 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=800',
    location: {
      type: 'Point',
      coordinates: [77.6408, 12.9279],
      address: 'HSR Layout, Bangalore'
    },
    status: 'reported',
    tags: ['pet', 'escaped'],
    createdAt: '2024-03-15T07:00:00Z',
    updatedAt: '2024-03-15T07:00:00Z',
    distance: 9.5
  }
];

export const mockAdoptions = [
  {
    id: 'a1',
    name: 'Bruno',
    species: 'Dog',
    breed: 'Labrador Mix',
    age: '2 years',
    sex: 'Male',
    imageUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
    description: 'Friendly and energetic dog. Great with kids. Fully vaccinated.',
    healthNotes: 'Healthy, all vaccinations up to date',
    temperament: 'Active, playful, friendly',
    location: 'Animal Welfare Society, Bangalore',
    status: 'available',
    adoptionFee: 2000,
    ngoId: '2'
  },
  {
    id: 'a2',
    name: 'Mittens',
    species: 'Cat',
    breed: 'Persian',
    age: '1 year',
    sex: 'Female',
    imageUrl: 'https://images.unsplash.com/photo-1573865526739-10c1dd482e7b?w=800',
    description: 'Calm and loving cat. Loves to cuddle. Good for apartments.',
    healthNotes: 'Spayed, vaccinated',
    temperament: 'Calm, affectionate',
    location: 'Animal Welfare Society, Bangalore',
    status: 'available',
    adoptionFee: 1500,
    ngoId: '2'
  },
  {
    id: 'a3',
    name: 'Max',
    species: 'Dog',
    breed: 'German Shepherd',
    age: '3 years',
    sex: 'Male',
    imageUrl: 'https://images.unsplash.com/photo-1568572933382-74d440642117?w=800',
    description: 'Loyal and protective. Well-trained guard dog.',
    healthNotes: 'Healthy, trained',
    temperament: 'Loyal, protective, intelligent',
    location: 'Animal Welfare Society, Bangalore',
    status: 'reserved',
    adoptionFee: 3000,
    ngoId: '2'
  },
  {
    id: 'a4',
    name: 'Bella',
    species: 'Cat',
    breed: 'Indian Stray',
    age: '6 months',
    sex: 'Female',
    imageUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800',
    description: 'Young and playful kitten. Very curious and active.',
    healthNotes: 'Healthy, vaccinated',
    temperament: 'Playful, curious, energetic',
    location: 'Animal Welfare Society, Bangalore',
    status: 'available',
    adoptionFee: 500,
    ngoId: '2'
  }
];

export const mockDonations = [
  {
    id: 'd1',
    donorName: 'Anonymous',
    amount: 5000,
    paymentId: 'pay_mock123',
    status: 'success',
    purpose: 'general',
    createdAt: '2024-03-14T10:00:00Z'
  },
  {
    id: 'd2',
    donorName: 'Rajesh Kumar',
    donorEmail: 'rajesh@example.com',
    amount: 2000,
    paymentId: 'pay_mock456',
    status: 'success',
    purpose: 'rescue',
    rescueId: 'r2',
    createdAt: '2024-03-13T15:30:00Z'
  }
];

export const mockStats = {
  totalRescues: 156,
  activeRescues: 23,
  completedRescues: 128,
  totalNgos: 12,
  totalVolunteers: 45,
  totalDonations: 245000,
  totalAdoptions: 67
};

export const mockNotifications = [
  {
    id: 'n1',
    userId: '1',
    type: 'rescue_accepted',
    title: 'Rescue Accepted',
    message: 'Your reported rescue has been accepted by Animal Welfare Society',
    rescueId: 'r2',
    read: false,
    createdAt: '2024-03-14T15:30:00Z'
  },
  {
    id: 'n2',
    userId: '2',
    type: 'new_rescue',
    title: 'New Rescue Nearby',
    message: 'New rescue reported 2.3 km from your location',
    rescueId: 'r1',
    read: false,
    createdAt: '2024-03-15T09:30:00Z'
  }
];

export const mockChats = [
  {
    id: 'c1',
    rescueId: 'r2',
    participants: ['1', '2'],
    messages: [
      {
        id: 'm1',
        senderId: '1',
        senderName: 'Rajesh Kumar',
        message: 'Thank you for accepting this case. The dog is still at the same location.',
        timestamp: '2024-03-14T15:35:00Z',
        read: true
      },
      {
        id: 'm2',
        senderId: '2',
        senderName: 'Animal Welfare Society',
        message: 'We are sending a team immediately. Please share any additional details.',
        timestamp: '2024-03-14T15:40:00Z',
        read: true
      },
      {
        id: 'm3',
        senderId: '1',
        senderName: 'Rajesh Kumar',
        message: 'The dog has moved slightly towards the nearby garden. I can guide your team.',
        timestamp: '2024-03-14T15:45:00Z',
        read: false
      }
    ]
  }
];

// Status configurations
export const rescueStatuses = [
  { value: 'reported', label: 'Reported', color: 'bg-blue-100 text-blue-800' },
  { value: 'accepted', label: 'Accepted', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'in_transit', label: 'In Transit', color: 'bg-purple-100 text-purple-800' },
  { value: 'rescued', label: 'Rescued', color: 'bg-green-100 text-green-800' },
  { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' }
];

export const severityLevels = [
  { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800' },
  { value: 'critical', label: 'Critical', color: 'bg-red-100 text-red-800' }
];

export const categories = [
  { value: 'bird', label: 'Bird' },
  { value: 'animal', label: 'Animal' },
  { value: 'other', label: 'Other' }
];
