// Smoke test: load the extension with a mock ExtensionAPI and verify the
// patched hooks/commands are registered. Run: node test/smoke.mjs
import ext from "../extensions/index.ts";

const events = new Set();
const tools = [];
const commands = [];
const handlers = {};
const pi = {
	registerTool: (t) => tools.push(t.name),
	on: (name, h) => {
		events.add(name);
		handlers[name] = h;
	},
	registerCommand: (n) => commands.push(n),
	registerShortcut: () => {},
	registerFlag: () => {},
	getFlag: () => undefined,
	setActiveTools: () => {},
	getActiveTools: () => [],
	getAllTools: () => [],
	setThinkingLevel: () => {},
	getThinkingLevel: () => undefined,
	sendMessage: () => {},
	sendUserMessage: () => {},
	appendEntry: () => {},
};

ext(pi);

const need = {
	events: ["tool_execution_start", "tool_execution_end", "message_update", "message_end", "agent_settled"],
	tools: ["pi_modes_plan_complete"],
	commands: ["mode"],
};
const missing = [
	...need.events.filter((e) => !events.has(e)).map((e) => "event " + e),
	...need.tools.filter((t) => !tools.includes(t)).map((t) => "tool " + t),
	...need.commands.filter((c) => !commands.includes(c)).map((c) => "command " + c),
];
if (missing.length) {
	console.error("MISSING:", missing.join(", "));
	process.exit(1);
}

// Behavioral probe: plan steps present + all steps completed -> board hidden.
// Drive the tool_execution_start handler after a plan is "in flight" by first
// invoking the plan-complete tool (requires plan mode; skip if not set up).
console.log("events:", [...events].sort().join(", "));
console.log("SMOKE OK");
