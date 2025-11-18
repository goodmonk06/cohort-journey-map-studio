# Cohort Journey Map Studio

**期生・クラス・コホートごとの「旅路」をタイムラインで設計し、AIが次の体験を提案するジャーニーマップスタジオ。**

A comprehensive fullstack application for visualizing and annotating cohort journeys through time. Map milestones, events, and emotional beats for your cohorts, classes, and communities.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-15.0-black)
![Prisma](https://img.shields.io/badge/Prisma-6.0-2D3748)

## 🎯 Concept

**Cohort Journey Mapping** is a methodology for tracking and understanding the collective experience of a group (cohort) as they move through a structured program or experience together. This tool helps you:

- **Map Milestones**: Define key moments and phases in the cohort's journey
- **Annotate Events**: Record significant events, rituals, conflicts, and celebrations
- **Track Impact**: Measure emotional and experiential impact over time (-5 to +5 scale)
- **Visualize Trajectories**: See how the cohort's energy and momentum evolves
- **Inform Design**: Use journey data to improve future cohort experiences

This connects to broader concepts of:
- **Community Health Analytics**: Understanding group dynamics and wellness
- **Ritual Event Orchestration**: Designing meaningful collective experiences
- **Transformative Learning Journeys**: Supporting deep personal and collective growth

## 🏗️ Architecture

### Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5
- **Database**: PostgreSQL 16
- **ORM**: Prisma 6
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Testing**: Jest + ts-jest
- **Container**: Docker + Docker Compose

### Domain Model

```typescript
Cohort
├── id: string
├── communityId: string
├── key: string (unique)
├── name: string
├── descriptionMarkdown: string?
├── startDate: DateTime
├── endDate: DateTime?
└── createdAt: DateTime

CohortMember
├── id: string
├── cohortId: string
├── memberId: string
├── joinedAt: DateTime
├── leftAt: DateTime?
├── role: 'PARTICIPANT' | 'ASSISTANT' | 'MENTOR'
└── metaJson: string? (flexible metadata)

JourneyMilestone
├── id: string
├── cohortId: string
├── orderIndex: number (for sequencing)
├── title: string
├── descriptionMarkdown: string?
├── targetDate: DateTime?
├── tagsJson: string?
└── createdAt: DateTime

JourneyEventAnnotation
├── id: string
├── cohortId: string
├── milestoneId: string? (optional link to milestone)
├── ts: DateTime
├── eventType: 'SESSION' | 'RITUAL' | 'CONFLICT' | 'CELEBRATION' | 'OTHER'
├── summaryMarkdown: string
├── impactScore: number (-5 to +5)
└── metaJson: string?
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ and npm
- Docker and Docker Compose
- Git

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/goodmonk06/cohort-journey-map-studio.git
   cd cohort-journey-map-studio
   ```

2. **Run the setup script**
   ```bash
   chmod +x scripts/setup.sh
   ./scripts/setup.sh
   ```

   This script will:
   - Create `.env.local` from example
   - Start PostgreSQL in Docker
   - Install npm dependencies
   - Generate Prisma client
   - Push database schema
   - Seed sample data

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open the app**
   - Navigate to [http://localhost:3000](http://localhost:3000)
   - View Prisma Studio: `npm run db:studio` → [http://localhost:5555](http://localhost:5555)

### Manual Setup (without script)

```bash
# Copy environment file
cp .env.local.example .env.local

# Start PostgreSQL
docker-compose up -d

# Install dependencies
npm install

# Setup database
npm run db:generate
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

## 📖 Features

### 1. Cohort Management

**Create and manage cohorts** with start/end dates, descriptions, and community associations.

- **List View** (`/cohorts`): See all cohorts with member/milestone/event counts
- **Detail View** (`/cohorts/[id]`): Deep dive into a specific cohort's journey

**API Endpoints:**
- `GET /api/cohorts` - List all cohorts
- `POST /api/cohorts` - Create new cohort
- `GET /api/cohorts/[id]` - Get cohort details
- `PATCH /api/cohorts/[id]` - Update cohort
- `DELETE /api/cohorts/[id]` - Delete cohort

### 2. Member Management

**Track participants, assistants, and mentors** within each cohort.

**API Endpoints:**
- `POST /api/cohorts/[id]/members` - Add member to cohort

### 3. Journey Planning

**Create and reorder milestones** to structure the cohort's journey.

- Define milestone titles and descriptions
- Set target dates
- Add tags for categorization
- Reorder milestones as the journey evolves

**API Endpoints:**
- `POST /api/cohorts/[id]/milestones` - Create milestone
- `PATCH /api/cohorts/[id]/milestones/[milestoneId]` - Update milestone
- `DELETE /api/cohorts/[id]/milestones/[milestoneId]` - Delete milestone
- `POST /api/cohorts/[id]/milestones/reorder` - Reorder milestones

### 4. Event Annotations

**Log events and their emotional impact** throughout the journey.

- Five event types: Session, Ritual, Conflict, Celebration, Other
- Impact scoring from -5 (very negative) to +5 (very positive)
- Optional milestone association
- Markdown descriptions

**API Endpoints:**
- `POST /api/cohorts/[id]/events` - Create event annotation
- `GET /api/cohorts/[id]/events` - Get events with impact aggregation

### 5. Timeline Visualization

**Visual journey timeline** showing:
- Milestones in chronological order
- Events clustered around milestones
- Impact scores color-coded (green = positive, red = negative)
- Unassigned events section

### 6. Impact Analytics

**Interactive charts and statistics:**
- Cumulative impact over time (line chart)
- Individual event impacts
- Total/average impact scores
- Positive vs. negative event counts
- Impact aggregation by milestone

## 🧪 Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

**Test Coverage:**
- `__tests__/milestone-ordering.test.ts`: Milestone sequencing and reordering
- `__tests__/impact-aggregation.test.ts`: Impact score calculations and aggregation

## 🛠️ Development

### Project Structure

```
cohort-journey-map-studio/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes
│   │   └── cohorts/         # Cohort endpoints
│   ├── cohorts/             # Cohort pages
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page
│   └── globals.css          # Global styles
├── components/              # React components
│   ├── Header.tsx
│   ├── ImpactChart.tsx
│   └── Timeline.tsx
├── lib/                     # Utilities
│   ├── db.ts               # Prisma client
│   ├── utils.ts            # Helper functions
│   └── validations.ts      # Zod schemas
├── prisma/                  # Database
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Seed script
├── scripts/                 # Shell scripts
│   ├── setup.sh
│   └── reset-db.sh
├── __tests__/              # Tests
├── docker-compose.yml       # PostgreSQL container
└── package.json
```

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:seed      # Seed database with sample data
npm run db:studio    # Open Prisma Studio

npm test             # Run tests
npm run test:watch   # Run tests in watch mode
```

### Database Operations

**Reset database:**
```bash
./scripts/reset-db.sh
```

**Prisma Studio** (GUI for database):
```bash
npm run db:studio
```

## 🔗 Integration Patterns

This tool is designed to integrate with related systems:

### 1. Ritual Event Orchestrator

Connect milestones to actual scheduled rituals and events:

```typescript
// Store external event references in milestone.metaJson
{
  "externalRef": {
    "system": "ritual-event-orchestrator",
    "eventId": "evt_12345"
  }
}
```

### 2. Community Health Analytics

Feed journey data into health monitoring systems:

```typescript
// Use impact scores and event patterns to inform health metrics
const healthIndicators = {
  momentum: calculateMomentum(impactScores),
  conflictResolution: trackConflictToResolution(events),
  celebrationFrequency: countEventsByType('CELEBRATION')
};
```

### 3. AI Experience Recommendations

Use journey patterns to suggest next experiences:

```typescript
// Analyze historical journey patterns
const recommendNextMilestone = (currentJourney) => {
  // AI analyzes impact patterns, timing, and event sequences
  // Suggests optimal next milestones and interventions
};
```

## 🎨 Design Philosophy

**1. Journey as Primary Metaphor**
- Cohorts move through time and space
- Milestones mark significant moments
- Events are the texture of experience

**2. Impact-Centric**
- Not just "what happened" but "how did it feel"
- Negative events aren't failures—they're learning moments
- Tracking emotional trajectory over time

**3. Flexible & Open-Ended**
- `metaJson` fields for extensibility
- Tags for custom categorization
- Markdown for rich descriptions

**4. Visual First**
- Timeline visualization makes patterns visible
- Charts reveal momentum and energy
- Color-coding for quick pattern recognition

## 📊 Sample Data

The seed script creates:

**Cohort 1: Winter 2024 Leadership Program**
- 6-month intensive program
- 14 members (1 mentor, 1 assistant, 12 participants)
- 6 milestones (Orientation → Completion)
- 17 events (sessions, rituals, conflicts, celebrations)
- Impact journey from initial excitement through mid-program conflict to powerful completion

**Cohort 2: Spring 2024 Innovation Lab**
- Ongoing experimental cohort
- 8 participants
- 1 milestone with 2 events
- Demonstrates a cohort in progress

## 🤝 Contributing

Contributions are welcome! Areas for expansion:

- Export journey data to PDF/CSV
- Real-time collaboration features
- Mobile-responsive enhancements
- AI-powered journey insights
- Integration with calendar systems
- Notification system for milestones
- Advanced filtering and search

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

Inspired by:
- **Learning Journey Mapping** methodologies
- **Community Health** frameworks
- **Ritual Design** practices
- **Transformative Learning** theory

Built with love for communities doing deep transformative work together.

---

**Questions or feedback?** Open an issue or reach out to the maintainers.

**Ready to map your cohort's journey?** 🗺️✨
