export const getModalWidth = (width: number | string = 520, compact = false) =>
    compact && typeof width === "number" ? Math.floor(width * 0.87) : width;
