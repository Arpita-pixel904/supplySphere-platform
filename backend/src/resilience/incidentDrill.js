const SCENARIOS = {
  db_pool_exhaustion: {
    severity: 'SEV-1',
    mitigation: 'Enable USE_POSTGRES=false fallback or recycle idle pg pool connections and scale read replicas.',
    affectedRoutes: ['/api/v1/reservations', '/api/v1/catalog']
  },
  webhook_timeout: {
    severity: 'SEV-2',
    mitigation: 'Switch WEBHOOK_DRY_RUN=true, queue failed ERP events, and retry with exponential backoff.',
    affectedRoutes: ['/api/v1/integrations/webhooks/dispatch']
  },
  supplier_sla_breach: {
    severity: 'SEV-2',
    mitigation: 'Quarantine affected lots via /api/v1/quality/inspections and trigger backup PO replenishment.',
    affectedRoutes: ['/api/v1/approvals/supplier-scores', '/api/v1/quality/inspections']
  }
};

export function runIncidentSimulation(scenarioKey, context = {}) {
  const scenario = SCENARIOS[scenarioKey];
  if (!scenario) {
    return null;
  }

  return {
    drillId: `DRILL-${Date.now()}`,
    scenario: scenarioKey,
    severity: scenario.severity,
    mitigation: scenario.mitigation,
    affectedRoutes: scenario.affectedRoutes,
    context,
    status: 'MITIGATED_IN_DRILL',
    simulatedAt: new Date().toISOString()
  };
}

export function listIncidentScenarios() {
  return Object.entries(SCENARIOS).map(([key, value]) => ({
    scenario: key,
    ...value
  }));
}