import * as v from "valibot";

export const createScheduleSchema = v.object({
  dayOfWeek: v.pipe(
    v.pipe(v.number(), v.finite()),
    v.integer(),
    v.minValue(0),
    v.maxValue(6),
  ),
  startTime: v.pipe(v.string(), v.minLength(1), v.maxLength(20)),
  endTime: v.pipe(v.string(), v.minLength(1), v.maxLength(20)),
  disciplineId: v.pipe(v.string(), v.minLength(1)),
});
export type CreateScheduleInput = v.InferOutput<typeof createScheduleSchema>;

export const updateScheduleSchema = v.partial(
  v.omit(createScheduleSchema, ["disciplineId"]),
);
export type UpdateScheduleInput = v.InferOutput<typeof updateScheduleSchema>;

export const scheduleSchema = v.object({
  id: v.string(),
  dayOfWeek: v.pipe(v.number(), v.finite()),
  startTime: v.nullable(v.string()),
  endTime: v.nullable(v.string()),
  attended: v.optional(v.boolean()),
  attendanceSince: v.optional(v.string()),
  disciplineId: v.string(),
  discipline: v.optional(
    v.nullable(v.object({ id: v.string(), name: v.string() })),
  ),
});
export type Schedule = v.InferOutput<typeof scheduleSchema>;

export const attendanceSchema = v.object({
  id: v.string(), scheduleId: v.string(), date: v.string(), attended: v.boolean(),
});
export const scheduleAttendanceSummarySchema = v.object({
  id: v.string(), scheduleId: v.string(), date: v.string(), attended: v.boolean(),
});
