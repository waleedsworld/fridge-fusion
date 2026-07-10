import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { calculateCalorieIntake, generateMealPlan } from "./api-client";

const BASE_URL = "https://mealplan.techrealm.online/api";

function mockFetchOnce(ok: boolean, jsonBody: unknown, statusText = "OK") {
  const fetchMock = vi.fn().mockResolvedValue({
    ok,
    statusText,
    json: async () => jsonBody,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("calculateCalorieIntake", () => {
  const sample = {
    daily_calories: 2000,
    weekly_plan: { calories_per_day: 2000, total_weekly_calories: 14000 },
    monthly_plan: { calories_per_day: 2000, total_monthly_calories: 60000 },
    macronutrient_split: {
      protein: { percentage: 30, grams: 150 },
      carbs: { percentage: 40, grams: 200 },
      fat: { percentage: 30, grams: 66 },
    },
    weight_change_projection: { weekly_change: -0.5, monthly_change: -2, unit: "kg" },
    notes: "test",
  };

  it("POSTs the goal to the calorie-calculator endpoint and returns parsed JSON", async () => {
    const fetchMock = mockFetchOnce(true, sample);

    const result = await calculateCalorieIntake("lose weight");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${BASE_URL}/calorie-calculator`);
    expect(init.method).toBe("POST");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(JSON.parse(init.body)).toEqual({ goal: "lose weight" });
    expect(result).toEqual(sample);
  });

  it("throws a descriptive error when the response is not ok", async () => {
    mockFetchOnce(false, {}, "Bad Request");
    await expect(calculateCalorieIntake("x")).rejects.toThrow(
      "API error: Bad Request"
    );
  });
});

describe("generateMealPlan", () => {
  const sample = {
    total_daily_calories: 1800,
    meals: [
      {
        id: 1,
        name: "Breakfast",
        time: "08:00",
        calories: 400,
        description: "oats",
        foods: ["oats", "milk"],
        macros: { protein: 20, carbs: 50, fat: 10 },
      },
    ],
    notes: "ok",
  };

  it("sends requirements with include_images defaulting to false", async () => {
    const fetchMock = mockFetchOnce(true, sample);

    const result = await generateMealPlan("high protein");

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${BASE_URL}/meal-plan`);
    expect(JSON.parse(init.body)).toEqual({
      requirements: "high protein",
      include_images: false,
    });
    expect(result).toEqual(sample);
  });

  it("forwards include_images when explicitly requested", async () => {
    const fetchMock = mockFetchOnce(true, sample);

    await generateMealPlan("vegan", true);

    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({
      requirements: "vegan",
      include_images: true,
    });
  });

  it("throws when the meal-plan response fails", async () => {
    mockFetchOnce(false, {}, "Internal Server Error");
    await expect(generateMealPlan("x")).rejects.toThrow(
      "API error: Internal Server Error"
    );
  });
});
