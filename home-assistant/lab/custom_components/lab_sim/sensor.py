from homeassistant.components.sensor import SensorEntity, SensorDeviceClass
from homeassistant.helpers.device_registry import DeviceInfo

from . import DOMAIN


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([EchoSensor("Charge", 100), EchoSensor("State", "full"),
                        EchoSensor("Source", "ac")])


class EchoSensor(SensorEntity):
    _attr_should_poll = False
    _attr_device_info = DeviceInfo(
        identifiers={(DOMAIN, "example_display")}, name="Example",
        manufacturer="Lab simulator", model="Example (simulated)"
    )

    def __init__(self, metric, value):
        self._attr_name = f"Example {metric}"
        self._attr_unique_id = self._attr_name.lower().replace(" ", "_")
        self._attr_native_value = value
        if metric == "Charge":
            self._attr_device_class = SensorDeviceClass.BATTERY
            self._attr_native_unit_of_measurement = "%"
