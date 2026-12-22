import { Router } from 'express';
import { memoryStore } from '../store/memoryStore.js';
import { listIncidentScenarios, runIncidentSimulation } from '../resilience/incidentDrill.js';

const router = Router();

if (!memoryStore.incidentDrills) {
  memoryStore.incidentDrills = [];
}

router.get('/scenarios', (_req, res) => {
  const scenarios = listIncidentScenarios();
  res.json({ data: scenarios, count: scenarios.length });
});

router.get('/drills', (_req, res) => {
  res.json({ data: memoryStore.incidentDrills, count: memoryStore.incidentDrills.length });
});

router.post('/simulate', (req, res) => {
  const scenario = typeof req.body?.scenario === 'string' ? req.body.scenario.trim() : '';
  const drill = runIncidentSimulation(scenario, req.body?.context || {});

  if (!drill) {
    return res.status(400).json({
      error: 'Unknown incident scenario',
      supportedScenarios: listIncidentScenarios().map((s) => s.scenario)
    });
  }

  memoryStore.incidentDrills.push(drill);
  return res.status(201).json({ data: drill });
});

export default router;