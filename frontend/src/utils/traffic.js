const TRAFFIC_COLORS = {
  SLOW: '#e37400',
  TRAFFIC_JAM: '#d93025',
}

export function trafficSegments(path, intervals = []) {
  return intervals.flatMap(({ start_index: start, end_index: end, speed }) => {
    const color = TRAFFIC_COLORS[speed]
    if (!color) return []

    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 0 ||
      end <= start ||
      end >= path.length
    ) {
      console.warn('Invalid traffic interval:', { start, end, speed })
      return []
    }

    return [{ path: path.slice(start, end + 1), color }]
  })
}
