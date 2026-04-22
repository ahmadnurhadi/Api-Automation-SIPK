const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const { exec } = require("child_process");
const util = require("util");
const execPromise = util.promisify(exec);

/**
 * MCP Server to interface with Playwright API tests.
 */
const server = new Server({
  name: "playwright-test-manager",
  version: "1.0.0",
}, {
  capabilities: {
    tools: {},
  },
});

/**
 * Define available tools for the AI assistant.
 */
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "run_api_tests",
      description: "Executes the Playwright API automation tests and returns the results.",
      inputSchema: {
        type: "object",
        properties: {
          filter: { type: "string", description: "Optional: Filter tests by name (e.g., 'ptn' or 'jenjang')" }
        }
      },
    },
  ],
}));

/**
 * Handle tool execution requests.
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "run_api_tests") {
    const filter = request.params.arguments?.filter ? `-g "${request.params.arguments.filter}"` : "";
    try {
      const { stdout } = await execPromise(`npx playwright test ${filter}`);
      return {
        content: [{ type: "text", text: stdout }],
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Test Execution Result:\n${error.stdout || error.message}` }],
        isError: true,
      };
    }
  }
  throw new Error("Tool not found");
});

const transport = new StdioServerTransport();
server.connect(transport);
