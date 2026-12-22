"""In-memory fixtures for the local Home Assistant lab."""
from homeassistant.config_entries import SOURCE_IMPORT
from homeassistant.helpers import config_validation as cv

DOMAIN = "lab_sim"
CONFIG_SCHEMA = cv.empty_config_schema(DOMAIN)
PLATFORMS = ["light", "sensor", "weather"]


async def async_setup(hass, config):
    if DOMAIN in config and not hass.config_entries.async_entries(DOMAIN):
        hass.async_create_task(hass.config_entries.flow.async_init(
            DOMAIN, context={"source": SOURCE_IMPORT}, data={}
        ))
    return True


async def async_setup_entry(hass, entry):
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass, entry):
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
