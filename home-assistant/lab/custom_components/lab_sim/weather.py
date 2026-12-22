from datetime import timedelta
from homeassistant.components.weather import WeatherEntity, WeatherEntityFeature
from homeassistant.const import UnitOfTemperature
from homeassistant.util import dt as dt_util


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([LabWeather()])


class LabWeather(WeatherEntity):
    _attr_should_poll = False
    _attr_name = "Example"
    _attr_unique_id = "example"
    _attr_condition = "rainy"
    _attr_native_temperature = 48
    _attr_native_temperature_unit = UnitOfTemperature.FAHRENHEIT
    _attr_humidity = 79
    _attr_supported_features = WeatherEntityFeature.FORECAST_DAILY

    async def async_forecast_daily(self):
        today = dt_util.now().replace(hour=12, minute=0, second=0, microsecond=0)
        days = [("rainy", 52, 39), ("cloudy", 50, 37), ("sunny", 55, 40),
                ("partlycloudy", 53, 41), ("rainy", 48, 35)]
        return [
            {"datetime": (today + timedelta(days=i)).isoformat(),
             "condition": condition, "native_temperature": high, "native_templow": low}
            for i, (condition, high, low) in enumerate(days)
        ]
