import dayjs from "dayjs"

import advancedFormat from "dayjs/plugin/advancedFormat.js"
dayjs.extend(advancedFormat)


export const DAY_MONTH_YEAR = "dddd Do MMMM YYYY"

export function prettyDate(
  date: string | Date,
  locale: string = "sv",
  format: string = DAY_MONTH_YEAR
) {
  return dayjs(date).locale(locale).format(format)
}

