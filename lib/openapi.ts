export const OPENAPI_SPEC = {
  openapi: '3.1.0',
  info: {
    title: 'Bharat Defence — Unified Indian Defence Forces Management API',
    version: '1.0.0',
    description:
      'REST API documentation for the fictional public demonstration platform representing the Indian Army, Indian Navy, and Indian Air Force. No classified or operational data.',
  },
  servers: [{ url: '/api', description: 'Local / Container API Base' }],
  tags: [
    { name: 'Public', description: 'Unauthenticated public informational endpoints' },
    { name: 'Admin', description: 'RBAC-protected administrative CRUD endpoints' },
    { name: 'System', description: 'Health and metadata endpoints' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Application & database health check',
        responses: { '200': { description: 'Healthy' }, '503': { description: 'Degraded' } },
      },
    },
    '/branches': {
      get: {
        tags: ['Public'],
        summary: 'List all three defence branches with counts',
        responses: { '200': { description: 'List of branches' } },
      },
    },
    '/branches/{slug}': {
      get: {
        tags: ['Public'],
        summary: 'Retrieve detailed public profile for a branch (army, navy, air-force)',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Branch profile' }, '404': { description: 'Not found' } },
      },
    },
    '/army/equipment': {
      get: {
        tags: ['Public'],
        summary: 'List Indian Army equipment catalogue entries',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { '200': { description: 'Paginated Army equipment' } },
      },
    },
    '/navy/fleet': {
      get: {
        tags: ['Public'],
        summary: 'List Indian Navy fleet & naval aviation entries',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { '200': { description: 'Paginated Navy fleet' } },
      },
    },
    '/air-force/aircraft': {
      get: {
        tags: ['Public'],
        summary: 'List Indian Air Force aircraft & rotorcraft entries',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { '200': { description: 'Paginated Air Force aircraft' } },
      },
    },
    '/announcements': {
      get: {
        tags: ['Public'],
        summary: 'List published announcements (optional branch filter)',
        responses: { '200': { description: 'Paginated announcements' } },
      },
    },
    '/gallery': {
      get: {
        tags: ['Public'],
        summary: 'List published gallery assets',
        responses: { '200': { description: 'Gallery items' } },
      },
    },
    '/search': {
      get: {
        tags: ['Public'],
        summary: 'Global search across branches, equipment, announcements, and gallery',
        parameters: [{ name: 'q', in: 'query', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Categorized search results' } },
      },
    },
    '/contact': {
      post: {
        tags: ['Public'],
        summary: 'Submit a public contact inquiry (rate-limited, Zod-validated)',
        responses: { '201': { description: 'Message stored' }, '429': { description: 'Rate limited' } },
      },
    },
    '/admin/dashboard': {
      get: {
        tags: ['Admin'],
        summary: 'Aggregated KPI counts, charts, and recent activity (Auth required)',
        responses: { '200': { description: 'Dashboard metrics' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/admin/branches': {
      post: {
        tags: ['Admin'],
        summary: 'Create a defence branch record (Super Admin)',
        responses: { '201': { description: 'Created' } },
      },
    },
    '/admin/branches/{id}': {
      put: { tags: ['Admin'], summary: 'Update a defence branch', responses: { '200': { description: 'Updated' } } },
      delete: { tags: ['Admin'], summary: 'Soft-delete a defence branch', responses: { '200': { description: 'Deleted' } } },
    },
    '/admin/equipment': {
      get: { tags: ['Admin'], summary: 'List all equipment including drafts', responses: { '200': { description: 'Equipment list' } } },
      post: { tags: ['Admin'], summary: 'Create equipment catalogue entry', responses: { '201': { description: 'Created' } } },
    },
    '/admin/equipment/{id}': {
      put: { tags: ['Admin'], summary: 'Update equipment entry', responses: { '200': { description: 'Updated' } } },
      delete: { tags: ['Admin'], summary: 'Soft-delete equipment entry', responses: { '200': { description: 'Deleted' } } },
    },
  },
};
