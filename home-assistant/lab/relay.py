"""Forward localhost preview traffic to the isolated lab, including WebSockets."""
import asyncio


async def copy(reader, writer):
    while data := await reader.read(65536):
        writer.write(data)
        await writer.drain()
    writer.write_eof()


async def handle(reader, writer):
    upstream = None
    try:
        source, upstream = await asyncio.open_connection("homeassistant", 8123)
        await asyncio.gather(copy(reader, upstream), copy(source, writer))
    except OSError:
        pass
    finally:
        writer.close()
        if upstream:
            upstream.close()


async def main():
    server = await asyncio.start_server(handle, "0.0.0.0", 8123)
    async with server:
        await server.serve_forever()


asyncio.run(main())
