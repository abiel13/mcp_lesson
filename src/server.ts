import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

serveStdio(() => {
  const server = new McpServer({
    name: "mcp-server",
    version: "0.0.1",
  });

  server.registerTool(
    "greet",
    {
      description: "Return a greeting for a given name",
      inputSchema: z.object({
        name: z.string(),
      }),
    },
    async ({ name }) => {
      return {
        content: [{ type: "text", text: `Hello, ${name}!` }],
      };
    },
  );

  server.registerTool("get-repository", {
    description: "Get public repository information from GitHub",
    inputSchema: z.object({
      owner: z.string(),
      repo: z.string(),
    })},

    async ({owner, repo}) => {
         const response = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
        {
          headers: {
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2026-03-10",
            "User-Agent": "mcp-lesson",
          },
        },
      );

      if (!response.ok) {
       return {
          isError: true,
          content: [
            {
              type: "text",
              text: `GitHub returned ${response.status} for ${owner}/${repo}.`,
            },
          ],
        };
    }

      const data = await response.json();

      return {
        content: [
          {
            type: "text",
            text: `Repository ${data.full_name} has ${data.stargazers_count} stars and ${data.forks_count} forks. `,
          },
        ],
      };

  }

    
    
)

  server.registerResource(
  "lesson-overview",
  "lesson://mcp/overview",
  {
    title: "MCP lesson overview",
    description: "A short explanation of this MCP project.",
    mimeType: "text/plain"
  },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        mimeType: "text/plain",
        text: "This project teaches MCP one lesson  at a time."
      }
    ]
  })
);

  server.registerPrompt(
    "review-lesson",
    {
      title: "Review a lesson",
      description: "a focused prompt for reviewing an MCP lesson",
      argsSchema: z.object({
        topic: z.string(),
      }),
    },
    ({ topic }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `Explain ${topic} from first principles. Use a simple example.`,
          },
        },
      ],
    }),
  );

  return server;
});
