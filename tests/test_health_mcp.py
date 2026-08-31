"""The MCP adapter must report exactly what the HTTP adapter reports."""

from fastmcp import Client

from app.mcp.tools import mcp


async def test_health_check_tool_is_registered() -> None:
    async with Client(mcp) as client:
        tools = await client.list_tools()

    assert "health_check" in {tool.name for tool in tools}


async def test_health_check_tool_returns_ok() -> None:
    async with Client(mcp) as client:
        result = await client.call_tool("health_check")

    assert result.data.status == "ok"
    assert result.data.version
