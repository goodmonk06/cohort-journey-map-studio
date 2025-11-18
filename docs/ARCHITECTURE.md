# Architecture Documentation

## System Overview

The Cohort Journey Map Studio is built as a fullstack Next.js application with a clear separation of concerns and extensible design patterns.

```
┌─────────────────────────────────────────────────────────────┐
│                      Client Layer                            │
│  (React Components, Pages, Timeline Visualizations)          │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                      API Layer                               │
│  (Next.js App Router API Routes with Error Handling)        │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                   Business Logic Layer                       │
│  (Domain Events, Validation, Service Functions)             │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                  Integration Layer                           │
│  (Adapters: Notifications, Analytics, AI, Profiles)         │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                    Data Layer                                │
│  (Prisma ORM + PostgreSQL)                                   │
└──────────────────────────────────────────────────────────────┘
```

## Directory Structure

```
cohort-journey-map-studio/
├── app/                        # Next.js App Router
│   ├── api/                    # API route handlers
│   │   ├── cohorts/            # Cohort management endpoints
│   │   ├── templates/          # Template management endpoints
│   │   └── [domain]/           # Other domain endpoints
│   ├── cohorts/                # Cohort pages
│   │   ├── page.tsx            # Cohort list
│   │   └── [id]/               # Cohort detail
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
├── components/                 # React components
│   ├── Header.tsx              # App header
│   ├── Timeline.tsx            # Journey timeline
│   └── ImpactChart.tsx         # Impact visualization
├── lib/                        # Core libraries
│   ├── adapters/               # External system adapters
│   │   ├── types.ts            # Adapter interfaces
│   │   ├── notification.adapter.ts
│   │   ├── analytics.adapter.ts
│   │   ├── ai-recommendation.adapter.ts
│   │   └── index.ts            # Adapter registry
│   ├── events/                 # Domain events system
│   │   ├── types.ts            # Event definitions
│   │   ├── event-bus.ts        # Event bus implementation
│   │   ├── handlers.ts         # Event handlers
│   │   └── index.ts
│   ├── db.ts                   # Prisma client
│   ├── errors.ts               # Error classes
│   ├── api-handler.ts          # API wrapper utilities
│   ├── logger.ts               # Logging utility
│   ├── metrics.ts              # Metrics collection
│   ├── utils.ts                # Helper functions
│   └── validations.ts          # Zod schemas
├── prisma/                     # Database
│   ├── schema.prisma           # Database schema
│   ├── seed.ts                 # Basic seed
│   └── seed-enhanced.ts        # Rich seed data
├── scripts/                    # CLI and utilities
│   ├── cohort-cli.ts           # Command-line interface
│   ├── setup.sh                # Setup script
│   └── reset-db.sh             # Database reset
├── __tests__/                  # Test files
│   ├── milestone-ordering.test.ts
│   ├── impact-aggregation.test.ts
│   ├── adapters.test.ts
│   ├── event-bus.test.ts
│   └── error-handling.test.ts
└── docs/                       # Documentation
    ├── PHASE3_OVERVIEW.md
    ├── ARCHITECTURE.md (this file)
    ├── DOMAIN.md
    └── INTEGRATION_RECIPES.md
```

## Core Design Patterns

### 1. Adapter Pattern

All external integrations use the Adapter pattern for loose coupling:

```typescript
// Define interface
interface INotificationAdapter {
  send(payload: NotificationPayload): Promise<void>;
}

// Implement adapter
class EmailNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload) {
    // Implementation
  }
}

// Register in adapter registry
adapters.setNotification(new EmailNotificationAdapter());
```

**Benefits:**
- Easy to swap implementations
- Testable with stub/mock adapters
- No hard dependencies on external services

### 2. Domain Events

Domain events decouple business logic from side effects:

```typescript
// Emit event when something happens
await eventBus.emit({
  eventType: 'cohort.created',
  eventId: 'evt-123',
  timestamp: new Date(),
  payload: { cohortId, cohortKey, ... }
});

// Handlers react to events
eventBus.on('cohort.created', async (event) => {
  await sendNotification(event.payload);
  await trackAnalytics(event.payload);
});
```

**Benefits:**
- Multiple reactions to single event
- Easy to add new handlers
- Async processing
- Audit trail

### 3. Centralized Error Handling

All API routes wrapped with error handler:

```typescript
export const GET = withErrorHandler(async (request) => {
  // Business logic
  const data = await fetchData();
  return successResponse(data);
});
```

**Benefits:**
- Consistent error responses
- Automatic logging
- Proper HTTP status codes
- Type-safe error handling

### 4. Validation Layer

All inputs validated with Zod schemas:

```typescript
const createCohortSchema = z.object({
  name: z.string().min(1),
  startDate: z.string().datetime(),
  // ...
});

const validatedData = createCohortSchema.parse(requestBody);
```

**Benefits:**
- Runtime type checking
- Clear validation errors
- Type inference for TypeScript
- Reusable schemas

## Data Flow

### Creating a Cohort

```
1. Client submits form → POST /api/cohorts
2. API route validates input (Zod)
3. API handler creates cohort (Prisma)
4. Domain event emitted (cohort.created)
5. Event handlers triggered:
   - Analytics tracking
   - Notifications sent
   - Metrics recorded
6. Response returned to client
7. Client updates UI
```

### Fetching Cohort Timeline

```
1. Client requests → GET /api/cohorts/[id]
2. API handler fetches cohort with relations (Prisma)
3. Data includes:
   - Cohort metadata
   - Members
   - Milestones (ordered)
   - Event annotations (chronological)
   - Phases
   - Insights
4. Client receives data
5. Timeline component renders:
   - Phases as sections
   - Milestones as points
   - Events clustered around milestones
   - Impact chart visualization
```

## Observability

### Logging

- Structured logging with context
- Log levels: debug, info, warn, error
- Configurable via `LOG_LEVEL` environment variable

```typescript
logger.info('Creating cohort', { cohortKey, name });
logger.error('Failed to process', error, { cohortId });
```

### Metrics

- Counter metrics: `cohorts_created`, `events_processed`
- Histogram metrics: `api_duration_ms`, `event_processing_duration_ms`
- In-memory collection (can be exported to external systems)

```typescript
metrics.increment('cohorts_created');
metrics.histogram('api_duration_ms', duration, { endpoint: '/api/cohorts' });
```

## Extension Points

### Adding New Adapters

1. Define interface in `lib/adapters/types.ts`
2. Implement adapter class
3. Register in `lib/adapters/index.ts`
4. Use via `adapters.myAdapter.method()`

### Adding New Domain Events

1. Define event type in `lib/events/types.ts`
2. Create handler in `lib/events/handlers.ts`
3. Register in `lib/events/index.ts`
4. Emit from business logic

### Adding New API Endpoints

1. Create route file in `app/api/[path]/route.ts`
2. Define validation schema in `lib/validations.ts`
3. Use `withErrorHandler` wrapper
4. Implement business logic
5. Emit domain events as needed

## Performance Considerations

### Database Queries

- Selective field inclusion
- Eager loading with `include`
- Indexed foreign keys
- Cursor-based pagination for large datasets

### API Response Times

- Metrics tracked automatically
- Async event handlers don't block responses
- Efficient Prisma queries

### Scalability

- Stateless API design
- Event bus can be swapped with distributed queue
- Database can be scaled horizontally
- Adapters can use external services

## Security Considerations

### Input Validation

- All inputs validated with Zod
- SQL injection prevented by Prisma
- XSS prevented by React

### Authentication & Authorization

- Currently no built-in auth (integration point)
- Add auth middleware as needed
- Role-based access via CohortMember.role

### Data Privacy

- Event visibility levels
- Private journey entries
- Member data in metaJson

## Testing Strategy

### Unit Tests

- Domain logic functions
- Adapters
- Event handlers
- Error handling

### Integration Tests

- API endpoints
- Database operations
- Event flow

### Future: E2E Tests

- User flows
- Timeline interactions
- Form submissions

## Deployment

### Docker

```bash
docker-compose up
```

Includes:
- PostgreSQL database
- Next.js application
- Automatic migrations

### Production Checklist

- [ ] Set production DATABASE_URL
- [ ] Configure LOG_LEVEL
- [ ] Set up real adapters (not stubs)
- [ ] Enable authentication
- [ ] Configure CORS
- [ ] Set up monitoring
- [ ] Database backups
- [ ] SSL/TLS certificates
