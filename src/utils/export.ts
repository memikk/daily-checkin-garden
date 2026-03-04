import type { Entry } from "../types";

/**
 * Exports entries as a human-readable TXT file
 */
export function exportAsTxt(entries: Entry[]): void {
    const sortedEntries = [...entries].sort((a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const lines: string[] = [
        "Daily Check-in Entries",
        "======================",
        "",
        `Total entries: ${entries.length}`,
        `Export date: ${new Date().toLocaleDateString()}`,
        "",
        "---",
        ""
    ];

    sortedEntries.forEach(entry => {
        const date = new Date(entry.date).toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

        lines.push(`Date: ${date}`);
        lines.push(`Mood: ${entry.mood}`);
        lines.push(`Note: ${entry.note || "(no note)"}`);
        lines.push("");
        lines.push("---");
        lines.push("");
    });

    const content = lines.join("\n");
    downloadFile(content, "daily-checkin-entries.txt", "text/plain");
}

/**
 * Exports entries as a JSON file
 */
export function exportAsJson(entries: Entry[]): void {
    const data = {
        exportDate: new Date().toISOString(),
        totalEntries: entries.length,
        entries: entries.sort((a, b) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        )
    };

    const content = JSON.stringify(data, null, 2);
    downloadFile(content, "daily-checkin-entries.json", "application/json");
}

/**
 * Helper function to trigger file download
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
