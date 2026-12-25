// this file is used to test the MCP client connection to the BMP MCP server
import {
  Client,
  StreamableHTTPClientTransport,
} from "@modelcontextprotocol/client";
const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhZTc2ZTRiMDc4ZjQ3MDk2YWQzMjgzMSIsInJvbGUiOiJtYW5hZ2VyIiwiY29tcGFueUlkIjoiNmFlNzY5MGYwNzhmNDcwOTZhZDMyODJmIiwiaWF0IjoxNzk3ODczODQ4LCJleHAiOjE3OTc5NjAyNDh9.KJOHQWnkC7bXFXBFrXONNec0IPkSadKO0uW3Rdi3cLU";

const client = new Client({
  name: "bmp-copilot-client",
  version: "1.0.0",
});

const transport = new StreamableHTTPClientTransport(
  new URL("http://127.0.0.1:4100/mcp"),
  {
    requestInit: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  },
);

async function main() {
  try {
    await client.connect(transport);
    console.log("Connect to BMP MCP Server!");

    //discover available tools
    const result = await client.listTools();

    const response = await client.callTool({
      name: "health_check",
      arguments: {},
    });

    console.log("Health Check Response: ", response);

    const ans = await client.callTool({
      name: "get_projects",
      arguments: {},
    });

    console.log("Projects Data:");
    console.log(ans);

    // console.log("Available MBP Aools: ");

    // console.log(result.tools);
  } catch (error) {
    console.error("MCP Client Error: ", error);
  } finally {
    await client.close();
  }
}

main();
