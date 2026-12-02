import "dotenv/config";
import { db } from "../lib/db";
import { AGENT_DEFINITIONS } from "../lib/agents/registry";
import { TOOLS } from "../lib/agents/tools";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

async function main() {
  const agents = await db.agent.findMany({ orderBy: { key: "asc" } });
  check("11 agents en base", agents.length === 11, `${agents.length} trouvés`);
  check("11 définitions uniques", new Set(AGENT_DEFINITIONS.map((a) => a.key)).size === 11);

  for (const definition of AGENT_DEFINITIONS) {
    const agent = agents.find((item) => item.key === definition.key);
    check(`${definition.key} configuré`, Boolean(agent), agent?.name);
    if (!agent) continue;
    check(`${definition.key} actif`, agent.isEnabled);
    check(`${definition.key} mission`, agent.mission === definition.mission);
    check(`${definition.key} autonomie`, agent.maxAutonomy === definition.maxAutonomy, agent.maxAutonomy);
    check(`${definition.key} budget`, agent.monthlyBudgetXof === definition.monthlyBudgetXof, `${agent.monthlyBudgetXof} FCFA`);
    check(
      `${definition.key} outils`,
      [...agent.tools].sort().join(",") === [...definition.tools].sort().join(","),
      `${agent.tools.length} outils`,
    );
    for (const tool of agent.tools) {
      check(`${definition.key} → ${tool}`, Boolean(TOOLS[tool]));
    }
  }

  const unknown = agents.filter((agent) => !AGENT_DEFINITIONS.some((definition) => definition.key === agent.key));
  check("Aucun agent hors registre", unknown.length === 0, unknown.map((agent) => agent.key).join(", ") || "aucun");

  await db.$disconnect();
  console.log(`\nAudit agents : ${failures === 0 ? "OK" : `${failures} échec(s)`}`);
  if (failures > 0) process.exit(1);
}

main().catch(async (error) => {
  console.error("Audit agents interrompu :", error);
  await db.$disconnect();
  process.exit(1);
});
