from homeassistant.config_entries import ConfigFlow

from . import DOMAIN


class LabFlow(ConfigFlow, domain=DOMAIN):
    async def async_step_import(self, user_input):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        return self.async_create_entry(title="Simulated home", data={})
