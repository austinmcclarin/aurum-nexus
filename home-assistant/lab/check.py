"""Run in a disposable, disconnected copy of the lab, never against a server."""
import asyncio
import shutil
import yaml
from pathlib import Path

from homeassistant.bootstrap import async_setup_hass
from homeassistant.runner import RuntimeConfig


async def check(tmp):
    shutil.copytree("/fixtures", tmp, dirs_exist_ok=True)
    for name in ("automations", "scripts", "scenes"):
        Path(tmp, name + ".yaml").touch()
    hass = await async_setup_hass(RuntimeConfig(config_dir=tmp, skip_pip=True))
    assert hass
    try:
        await hass.async_start()
        await hass.async_block_till_done()
        state = hass.states.get
        for name in ("aurum", "echo"):
            path = Path(tmp, "dashboards", name + ".yaml")
            card = yaml.safe_load(await asyncio.to_thread(path.read_text))["views"][0]["cards"][0]
            assert card.get("compact", False) == (name == "echo")
            for entity in [*card["lamps"], *(card[key] for key in ("light_group","weather","battery","status","charger"))]:
                assert state(entity), entity
        first, second, group = "light.example_a", "light.example_b", "light.example_group"
        async def light(entity, action="turn_on", **kw):
            await hass.services.async_call("light", action, {"entity_id": entity, **kw}, blocking=True)
            await hass.async_block_till_done()
        assert state("sensor.example_state").state == "full"
        assert state("sensor.example_source").state == "ac"
        assert state(first).attributes["brightness"] == 51
        assert state(second).attributes["brightness"] == 3
        await light(group, "turn_off")
        assert all(state(e).state == "off" for e in (first, second, group))
        await light(group, brightness=140)
        assert all(state(e).attributes["brightness"] == 140 for e in (first, second))
        await light(first, rgb_color=[255, 0, 0])
        assert tuple(state(first).attributes["rgb_color"]) == (255, 0, 0)
        await light(second, color_temp_kelvin=3200)
        assert state(second).attributes["color_temp_kelvin"] == 3200
        assert state("sensor.example_charge").state == "100"
        assert state("weather.example").state == "rainy"
        forecasts = await hass.services.async_call("weather", "get_forecasts",
            {"entity_id": "weather.example", "type": "daily"},
            blocking=True, return_response=True)
        assert len(forecasts["weather.example"]["forecast"]) == 5
        print("Lab checks passed")
    finally:
        await hass.async_stop(force=True)


# The disposable container removes this directory on exit.
asyncio.run(check("/tmp/ha-test"))
