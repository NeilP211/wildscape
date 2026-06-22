/** US EPA Air Quality Index categories (AirNow standard colors). */

export interface AqiCategory {
  label: string;
  color: string;
  /** Tailwind-friendly token name, mapped in the design system. */
  tone: "good" | "moderate" | "usg" | "unhealthy" | "veryUnhealthy" | "hazardous";
  advice: string;
}

export function aqiCategory(aqi: number | null | undefined): AqiCategory {
  if (aqi == null || Number.isNaN(aqi)) {
    return {
      label: "Unknown",
      color: "#9ca3af",
      tone: "moderate",
      advice: "Air quality data is unavailable for this location.",
    };
  }
  if (aqi <= 50)
    return {
      label: "Good",
      color: "#00e400",
      tone: "good",
      advice: "Air quality is excellent. A great day to be outside.",
    };
  if (aqi <= 100)
    return {
      label: "Moderate",
      color: "#e3c700",
      tone: "moderate",
      advice: "Air quality is acceptable for most visitors.",
    };
  if (aqi <= 150)
    return {
      label: "Unhealthy for Sensitive Groups",
      color: "#ff7e00",
      tone: "usg",
      advice: "Sensitive visitors should limit prolonged exertion.",
    };
  if (aqi <= 200)
    return {
      label: "Unhealthy",
      color: "#ff0000",
      tone: "unhealthy",
      advice: "Everyone may feel effects; limit time outdoors.",
    };
  if (aqi <= 300)
    return {
      label: "Very Unhealthy",
      color: "#8f3f97",
      tone: "veryUnhealthy",
      advice: "Health alert. Avoid strenuous outdoor activity.",
    };
  return {
    label: "Hazardous",
    color: "#7e0023",
    tone: "hazardous",
    advice: "Emergency conditions. Stay indoors if possible.",
  };
}
