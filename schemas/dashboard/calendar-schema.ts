import * as v from "valibot";

export const calendarSchema = v.object({ url: v.nullable(v.string()) });
