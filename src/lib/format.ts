// Parse "YYYY-MM-DD" as a local date (avoids UTC off-by-one).
function parse(date: string): Date | null {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3]);
}

export function formatDate(date: string) {
    const d = parse(date);
    if (!d) return { day: '', month: '', weekday: date, full: date };
    return {
        day: String(d.getDate()),
        month: d.toLocaleDateString('sv-SE', { month: 'short' }).replace('.', ''),
        weekday: d.toLocaleDateString('sv-SE', { weekday: 'long' }),
        full: d.toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    };
}
