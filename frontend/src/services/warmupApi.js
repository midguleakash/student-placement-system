const API_URL = import.meta.env.VITE_API_BASE_URL;

export const warmupServices = async () => {
  const services = [
    {
      name: "Auth",
      url: `${API_URL}/warmup/auth/actuator/health`,
    },
    {
      name: "Student",
      url: `${API_URL}/warmup/student/actuator/health`,
    },
    {
      name: "Placement",
      url: `${API_URL}/warmup/placement/actuator/health`,
    },
  ];

  const results = await Promise.allSettled(
    services.map(async (service) => {
      const response = await fetch(service.url, {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`${service.name} returned ${response.status}`);
      }

      return service.name;
    })
  );

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      console.log(`${services[index].name} service is awake`);
    } else {
      console.error(
        `${services[index].name} warm-up failed`,
        result.reason
      );
    }
  });
};